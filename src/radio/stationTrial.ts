/** The original direct-stream tuner, for an explicit test on PR 118 only.
 * No relay, recording, directory click reports or persistent enablement. */
import { T } from '../i18n';
import type { LngLat } from '../geo/projection';
import type { wireRadio } from '../radio';
import { drawer } from './drawer';
import { wav } from './wav';

interface Station { name: string; url: string }
const servers = ['de1', 'nl1', 'at1'];
const startMs = 9000;

/** Reject broken, duplicate and unsupported streams before handing them to the browser. */
export function playableStations(rows: unknown, hls: boolean): Station[] {
  const seen = new Set<string>();
  const stations: Station[] = [];
  if (!Array.isArray(rows)) return stations;
  for (const row of rows) {
    if (typeof row?.name !== 'string' || typeof row.url_resolved !== 'string') continue;
    const name = row.name.trim().slice(0, 60);
    if (!name || seen.has(name.toLowerCase())) continue;
    let url: URL;
    try { url = new URL(row.url_resolved); } catch { continue; }
    if (url.protocol !== 'https:' || url.username || url.password) continue;
    if (!hls && (Number(row.hls) === 1 || /\.m3u8$/i.test(url.pathname))) continue;
    seen.add(name.toLowerCase());
    stations.push({ name, url: url.href });
  }
  return stations;
}

async function nearby(place: LngLat, hls: boolean, signal: AbortSignal) {
  // Round the map centre to roughly a kilometre. Never request device location.
  for (const radius of [60000, 300000]) {
    const query = new URLSearchParams({
      geo_lat: place.lat.toFixed(2), geo_long: place.lon.toFixed(2), geo_distance: String(radius),
      hidebroken: 'true', is_https: 'true', order: 'clickcount', reverse: 'true', limit: '40',
    });
    for (const server of servers) {
      if (signal.aborted) return [];
      const controller = new AbortController();
      const abort = () => controller.abort();
      signal.addEventListener('abort', abort);
      const timeout = window.setTimeout(abort, 4000);
      try {
        const res = await fetch(`https://${server}.api.radio-browser.info/json/stations/search?${query}`, {
          signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        });
        if (!res.ok) continue;
        const stations = playableStations(await res.json(), hls);
        if (stations.length) return stations;
        break;
      } catch {
        // A directory mirror may be down. Try the next while FM is still on.
      } finally {
        clearTimeout(timeout);
        signal.removeEventListener('abort', abort);
      }
    }
  }
  return [];
}

export function wireStationTrial({ power, bar, output, message, minimal = false }: Parameters<typeof wireRadio>[0]) {
  bar.innerHTML = '<div class="tuner"><div class="station"><b></b><small></small></div><button class="next"></button></div>';
  const name = bar.querySelector('b')!;
  const info = bar.querySelector('small')!;
  const next = bar.querySelector<HTMLButtonElement>('.next')!;
  next.textContent = T.radioNext;
  next.setAttribute('aria-label', T.radioNextLabel);
  power.setAttribute('aria-pressed', 'false');
  const panel = drawer(power, bar, minimal);
  let place: LngLat | null = null;
  let stations: Station[] = [];
  let index = 0;
  let failures = 0;
  let eligible = false;
  let enabled = false;
  let away = false;
  /** the stream playing now, if any: always `element` */
  let audio: HTMLAudioElement | undefined;
  /**
   * One media element for the whole visit, made and first played on an FM tap. iPad Safari lets an element that
   * once played on a tap play again later without one (back in a car, back to the tab); a new one it refuses.
   */
  let element: HTMLAudioElement | undefined;
  /** the browser refused to play without a tap: wait for the next FM tap rather than switch FM off */
  let blocked = false;
  /** the start now being made comes from an FM tap */
  let tapped = false;
  let lookup: AbortController | undefined;
  let timer: number | undefined;
  let attempt = 0;

  function stop() {
    attempt++;
    clearTimeout(timer);
    lookup?.abort();
    lookup = undefined;
    if (audio) {
      audio.onplaying = audio.onwaiting = audio.onerror = audio.onended = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio = undefined;
    }
    panel.shut();
    document.body.classList.remove('radio-on');
  }
  function toggle(on: boolean) {
    enabled = on;
    power.setAttribute('aria-pressed', String(on));
    power.classList.toggle('on', on);
    if (!on) stop();
  }
  function failed(text = T.radioSwitchedOff) {
    toggle(false);
    message(text);
  }
  /** `byTap`: started by a tap of the player's, so a refusal from the browser is final */
  function play(byTap = false) {
    if (!audio) return;
    const token = ++attempt;
    const station = stations[index];
    name.textContent = station.name;
    info.textContent = `LIVE · ${index + 1} / ${stations.length}`;
    next.hidden = stations.length < 2;
    if (byTap) panel.open();
    const skip = () => {
      if (token !== attempt) return;
      if (++failures >= Math.min(3, stations.length)) return failed();
      index = (index + 1) % stations.length;
      play(byTap);
    };
    clearTimeout(timer);
    timer = window.setTimeout(skip, startMs);
    audio.onplaying = () => {
      clearTimeout(timer);
      timer = undefined;
      failures = 0;
    };
    audio.onwaiting = () => { timer ??= window.setTimeout(skip, startMs); };
    audio.onended = skip;
    audio.onerror = skip;
    audio.src = station.url;
    void audio.play().catch((err) => {
      if (token !== attempt) return;
      if (err?.name !== 'NotAllowedError') skip();
      else if (byTap) failed();
      else {
        // no tap to start on (back in a car, back to the tab): FM stays on, and a tap on it plays again
        blocked = true;
        stop();
        message(T.radioTapToResume);
      }
    });
  }
  async function start(at: LngLat) {
    const byTap = tapped;
    tapped = false;
    const player = audio = element ??= new Audio();
    player.preload = 'none';
    failures = 0;
    // Back in a car or back to the tab, the stream returns without the tuner. A tap opens it.
    if (byTap || !minimal) panel.open();
    document.body.classList.add('radio-on');
    if (!stations.length) {
      name.textContent = T.radioLooking;
      info.textContent = 'Radio Browser';
      next.hidden = true;
      // Prime this same media element on the FM tap before waiting for a network reply on iPad.
      const silence = URL.createObjectURL(new Blob([wav([new Float32Array(2400)])], { type: 'audio/wav' }));
      player.src = silence;
      void player.play().catch(() => {}).finally(() => URL.revokeObjectURL(silence));
      const controller = lookup = new AbortController();
      const list = await nearby(at, !!player.canPlayType('application/vnd.apple.mpegurl'), controller.signal);
      if (controller.signal.aborted || player !== audio) return;
      lookup = undefined;
      if (!list.length) return failed(T.radioFailed);
      stations = list;
      index = 0;
    }
    play(byTap);
  }
  function sync() {
    if (!enabled || !eligible || away || document.hidden || !place || !output()) {
      if (audio) stop();
    } else if (!audio && !blocked) {
      void start(place).catch(() => { if (audio) failed(); });
    }
  }
  power.addEventListener('click', () => {
    power.blur();
    if (!eligible || !place) return;
    if (!enabled && !output()) return message(T.radioMuted);
    // playing with the tuner shut: the first tap shows it, a tap while it shows switches off
    if (minimal && enabled && audio && !panel.shown()) return panel.open();
    tapped = true;
    if (enabled && blocked) {
      // FM was on and held up by the browser: this tap plays it again
      blocked = false;
      sync();
      return;
    }
    blocked = false;
    toggle(!enabled);
    sync();
    tapped = false;
  });
  next.addEventListener('click', () => {
    next.blur();
    if (!audio || !stations.length) return;
    failures = 0;
    index = (index + 1) % stations.length;
    play(true);
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; sync(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });
  return {
    update(at: LngLat | null, inCar: boolean) {
      // A neighbouring map tile should not interrupt the stream. A new city gets a fresh list.
      if (place && at !== place && (!at ||
          Math.hypot(place.lat - at.lat, (place.lon - at.lon) * Math.cos(at.lat * Math.PI / 180)) * 111 > 30)) {
        stop();
        stations = [];
        place = null;
      }
      place ??= at;
      eligible = inCar && !!at;
      if (power.hidden === eligible) power.hidden = !eligible;
      sync();
    },
    active: () => !!audio,
    report() { /* Real stations do not use game bulletins. */ },
  };
}
