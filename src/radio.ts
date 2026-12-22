import './radio/tuner.css';
import { regionAt } from './game/names';
import type { LngLat } from './geo/projection';
import { T } from './i18n';
import { nearCity } from './places';
import { drawer } from './radio/drawer';
import { stations, title, type Track, type Station } from './radio/music';
import { Announcer, News, type Story } from './radio/news';
import { nextNumber, Player, type Position } from './radio/player';
import { readDial, saveDial } from './radio/preferences';

interface Controls {
  power: HTMLButtonElement;
  bar: HTMLElement;
  output: () => GainNode | null;
  message: (text: string) => void;
  noOutput?: string;
  conditions: () => { snow: boolean; traffic: number };
  changed?: (track: Track | null) => void;
  /** In the game: the tuner shuts by itself and the lit FM button is all that stays (`radio/drawer.ts`). */
  minimal?: boolean;
}

export function locationFor(at: LngLat) {
  return { region: regionAt(at.lat, at.lon).key, city: nearCity(at) };
}

/** The game and the preview's listening room use the same tuner and audio pipeline. */
export function wireRadio({ power, bar, output, message, noOutput = T.radioMuted, conditions, changed, minimal = false }: Controls) {
  bar.innerHTML = `
    <div class="tuner">
      <div class="station"><b></b><small></small></div>
      <button class="next"></button>
      <button class="skip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14l11-7zM17 5h2v14h-2z"/></svg></button>
    </div>
    <div class="mix">
      <input type="range" min="0" max="100">
      <button class="announce"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>
    </div>
    <div class="bulletin" role="status" hidden></div>`;
  const name = bar.querySelector('b')!;
  const song = bar.querySelector('small')!;
  const station = bar.querySelector<HTMLButtonElement>('.next')!;
  const skip = bar.querySelector<HTMLButtonElement>('.skip')!;
  const volume = bar.querySelector('input')!;
  const voice = bar.querySelector<HTMLButtonElement>('.announce')!;
  const caption = bar.querySelector<HTMLElement>('.bulletin')!;
  const label = (el: HTMLElement, text: string) => {
    el.title = text;
    el.setAttribute('aria-label', text);
  };
  label(power, T.radioLabel);
  label(station, T.radioNextLabel);
  label(skip, T.radioSkip);
  label(volume, T.radioVolume);
  label(voice, T.radioVoice);
  station.textContent = T.radioNext;

  const panel = drawer(power, bar, minimal);
  const dial = readDial();
  const announcer = new Announcer();
  let news = new News();
  let player: Player | undefined;
  let resume: Position | undefined;
  let playing: Track | null = null;
  let place: LngLat | null = null;
  let local: ReturnType<typeof locationFor> | null = null;
  let enabled = false;
  let eligible = false;
  let away = false;
  let captionUntil = 0;
  let lastCheck = 0;
  let startup: number | undefined;
  volume.value = String(dial.volume);
  power.setAttribute('aria-pressed', 'false');
  const index = () => stations.indexOf(dial.station);
  const duck = (speaking: boolean) => player?.level(dial.volume, speaking);
  const cancelVoice = () => { announcer.stop(); duck(false); };
  function updateVoice() {
    const available = !!announcer.available();
    voice.setAttribute('aria-pressed', String(dial.voice && available));
    voice.classList.toggle('absent', !available);
    label(voice, available ? T.radioVoice : T.radioCaptions);
  }
  // Some browser privacy settings can throw on access. Never ask for speech at game startup.
  let listening = false;
  function watchVoices() {
    if (listening) return;
    listening = true;
    try {
      window.speechSynthesis?.addEventListener?.('voiceschanged', updateVoice);
    } catch { /* captions only */ }
  }
  function show(track: Track) {
    playing = track;
    name.textContent = track.station;
    song.textContent = [track.city, title(track)].filter(Boolean).join(' · ');
    changed?.(track);
  }
  function stop() {
    if (!player) return;
    window.clearTimeout(startup);
    announcer.stop();
    resume = player.stop();
    player = undefined;
    playing = null;
    caption.hidden = true;
    panel.shut();
    document.body.classList.remove('radio-on');
    changed?.(null);
  }
  function disable() {
    enabled = false;
    power.setAttribute('aria-pressed', 'false');
    power.classList.remove('on');
    stop();
  }
  function failed() {
    disable();
    message(T.radioSwitchedOff);
  }
  function checkNews(now: number) {
    if (!playing) return;
    const line = news.next(now, playing, conditions);
    if (line) {
      caption.textContent = line;
      caption.hidden = false;
      captionUntil = now + 8500;
      if (dial.voice) announcer.say(line, dial.volume, duck);
    } else if (now >= captionUntil && !caption.hidden) caption.hidden = true;
  }
  function sync() {
    const bus = enabled && eligible && !away && !document.hidden && local ? output() : null;
    if (player && player.output !== bus) stop();
    if (!bus || !local || player) return;
    const track = { ...local, station: dial.station, number: dial.numbers[index()] };
    try {
      player = new Player(bus, track, (next) => {
        dial.numbers[index()] = next.number;
        saveDial(dial);
        show(next);
      }, failed, resume);
      startup = window.setTimeout(() => {
        if (bus.context.state !== 'running') failed();
      }, 3000);
    } catch {
      failed();
      return;
    }
    duck(false);
    watchVoices();
    updateVoice();
    show(track);
    // Back in a car or back to the tab, the music returns without the tuner. A tap opens it (`tune`).
    if (!minimal) panel.open();
    document.body.classList.add('radio-on');
    checkNews(performance.now());
  }
  function tune(next: Station) {
    if (!eligible || !local) return;
    if (!output()) { message(noOutput); return; }
    stop();
    resume = undefined;
    enabled = true;
    power.classList.add('on');
    power.setAttribute('aria-pressed', 'true');
    news.tune();
    dial.station = next;
    saveDial(dial);
    sync();
    if (player) panel.open();
  }
  power.addEventListener('click', () => {
    power.blur();
    if (!enabled) tune(dial.station);
    // playing with the tuner shut: the first tap shows it, a tap while it shows switches off
    else if (minimal && player && !panel.shown()) panel.open();
    else disable();
  });
  station.addEventListener('click', () => {
    station.blur();
    tune(stations[(index() + 1) % stations.length]);
  });
  function replay(number: number) {
    if (!Number.isInteger(number) || number < 1 || number > 9999) return;
    dial.numbers[index()] = number;
    tune(dial.station);
  }
  skip.addEventListener('click', () => {
    skip.blur();
    replay(nextNumber(dial.numbers[index()]));
  });
  volume.addEventListener('input', () => {
    dial.volume = Number(volume.value);
    cancelVoice();
    saveDial(dial);
  });
  voice.addEventListener('click', () => {
    voice.blur();
    if (!announcer.available()) { message(T.radioCaptions); return; }
    dial.voice = !dial.voice;
    updateVoice();
    saveDial(dial);
    cancelVoice();
    if (dial.voice && playing) announcer.say(caption.hidden ? T.broadcast.ident(playing.city, playing.station) : caption.textContent!, dial.volume, duck);
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; stop(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });

  return {
    /** Called once per game frame. A secret map never enters the regional lookup. */
    update(at: LngLat | null, inCar: boolean) {
      if (at !== place) {
        place = at;
        const next = at ? locationFor(at) : null;
        if (next?.region !== local?.region || next?.city !== local?.city) {
          stop();
          resume = undefined;
          news = new News();
          local = next;
        }
      }
      eligible = !!local && inCar;
      if (power.hidden === eligible) power.hidden = !eligible;
      sync();
      const now = performance.now();
      if (player && now - lastCheck >= 500) {
        lastCheck = now;
        checkNews(now);
      }
    },
    report(story: Story) {
      if (local) news.report(story, performance.now());
    },
    tune, replay,
    active: () => !!player,
  };
}
