import { afterEach, describe, expect, it, vi } from 'vitest';
import { locationFor, wireRadio } from '../src/radio';
import { format, rate, score, stations, type Track } from '../src/radio/music';
import { render } from '../src/radio/render';
import { wav } from '../src/radio/wav';
import { Announcer, localVoice, News } from '../src/radio/news';
import { dialKey, readDial, saveDial } from '../src/radio/preferences';
import { nextNumber } from '../src/radio/player';
import { OPEN_MS } from '../src/radio/drawer';
import { T } from '../src/i18n';
import { playableStations, wireStationTrial } from '../src/radio/stationTrial';

const berlin = { lat: 52.52, lon: 13.405 };
const rio = { lat: -22.9068, lon: -43.1729 };
const tokyo = { lat: 35.6812, lon: 139.7671 };
const track: Track = { station: 'Local FM', number: 1, ...locationFor(berlin) };
const conditions = () => ({ snow: true, traffic: 14 });
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('regional music', () => {
  it('uses the game map for the sound, even in an English game', () => {
    expect(track).toMatchObject({ city: 'Berlin', region: 'german' });
    expect(format(track)).toBe('club');
    expect(format({ ...track, ...locationFor(rio) })).toBe('coast');
    expect(format({ ...track, ...locationFor(tokyo) })).toBe('pop');
    expect(locationFor({ lat: 0, lon: 0 })).toEqual({ city: null, region: 'shared' });
    expect(format({ ...track, ...locationFor({ lat: 0, lon: 0 }) })).toBe('night');
  });

  it('reproduces a saved track while varying the next song and its sections', () => {
    const song = render(track, 0);
    const same = (other: Float32Array) => song.length === other.length && song.every((v, i) => v === other[i]);
    expect(same(render(track, 0))).toBe(true);
    expect(same(render(track, 1))).toBe(false);
    expect(score(track).motif).not.toEqual(score({ ...track, number: 2 }).motif);
    expect(nextNumber(9999)).toBe(1);
  });

  it.each(stations)('renders %s with audible bounded samples, clean edges and eight bars', (station) => {
    const recipe = { ...track, station };
    const part = render(recipe, 1);
    expect(part.length).toBe(Math.round(32 * 60 / score(recipe).bpm * rate));
    let peak = 0;
    let sum = 0;
    for (const v of part) {
      peak = Math.max(peak, Math.abs(v));
      sum += v * v;
    }
    expect(peak).toBeLessThan(1);
    expect(Math.sqrt(sum / part.length)).toBeGreaterThan(.03);
    expect(Math.abs(part[0]) + Math.abs(part[part.length - 1])).toBe(0);
  });

  it('exports complete sections in order as mono signed PCM', () => {
    const bytes = wav([new Float32Array([0, .5]), new Float32Array([-1, 1])]);
    const view = new DataView(bytes);
    expect(new TextDecoder().decode(bytes.slice(0, 4))).toBe('RIFF');
    expect(view.getUint32(4, true)).toBe(bytes.byteLength - 8);
    expect(view.getUint32(24, true)).toBe(rate);
    expect(view.getUint32(40, true)).toBe(8);
    expect(view.getInt16(48, true)).toBe(-32767);
  });
});

describe('on-device programming', () => {
  it('prioritizes the home story, merges repeat deliveries, expires old news and spaces captions', () => {
    const news = new News();
    expect(news.next(0, track, conditions)).toContain('Berlin');
    news.report('delivered', 100);
    news.report('delivered', 200);
    news.report('home', 300);
    expect(news.next(1000, track, conditions)).toBeNull();
    expect(news.next(12000, track, conditions)).toContain('first home');
    expect(news.next(24000, track, conditions)).toContain('delivery');
    expect(news.next(36000, track, conditions)).toBeNull();
    news.report('late', 37000);
    expect(news.next(130000, track, conditions)).toContain('Snow');
  });
  it('programs game conditions more often on the news channel', () => {
    const news = new News();
    const wire = { ...track, station: '3DA News' as const };
    news.next(0, wire, conditions);
    expect(news.next(19999, wire, conditions)).toBeNull();
    expect(news.next(20000, wire, conditions)).toContain('Snow');
    expect(news.next(40000, wire, conditions)).toContain('14 moving');
    news.report('tree', 41000);
    expect(news.next(52000, wire, conditions)).toContain('Christmas tree');
  });
  it('keeps captions alone if a matching installed voice is unavailable', () => {
    const voices = [{ lang: 'de', localService: true }, { lang: 'en-US', localService: false }] as SpeechSynthesisVoice[];
    expect(localVoice(voices)).toBeUndefined();
    const voice = { lang: 'en-GB', localService: true } as SpeechSynthesisVoice;
    expect(localVoice([...voices, voice])).toBe(voice);
  });
  it('ducks music only during speech and recovers even if the device omits the end event', () => {
    vi.useFakeTimers();
    const speak = vi.fn();
    const cancel = vi.fn();
    const voice = { lang: 'en-US', localService: true };
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [voice], speak, cancel }, setTimeout, clearTimeout });
    const announcer = new Announcer();
    const duck = vi.fn();
    announcer.say('News', 0, duck);
    expect(speak).not.toHaveBeenCalled();
    announcer.say('News', 70, duck);
    const phrase = speak.mock.calls[0][0];
    expect(phrase.voice).toBe(voice);
    phrase.onstart();
    expect(duck).toHaveBeenLastCalledWith(true);
    vi.advanceTimersByTime(11000);
    expect(duck).toHaveBeenLastCalledWith(false);
    expect(cancel).toHaveBeenCalledOnce();
  });
  it('saves only the dial and validates malformed or unavailable storage', () => {
    let saved = '{';
    vi.stubGlobal('localStorage', { getItem: () => saved, setItem: (key: string, value: string) => {
      expect(key).toBe(dialKey);
      expect(key.startsWith('3da-')).toBe(false);
      saved = value;
    } });
    expect(readDial().station).toBe('Local FM');
    saved = JSON.stringify({ station: 'Retro Drive', volume: -4, voice: true, numbers: [5,0,1.5,99999], city: 'Rio' });
    const dial = readDial();
    saveDial(dial);
    expect(JSON.parse(saved)).toEqual({ station: 'Retro Drive', volume: 65, voice: true, numbers: [5,1,1,1,1] });
    vi.stubGlobal('localStorage', undefined);
    expect(() => saveDial(dial)).not.toThrow();
    expect(readDial().voice).toBe(false);
  });
});

class Element extends EventTarget {
  hidden = true;
  textContent = '';
  classList = { add: vi.fn(), remove: vi.fn(), toggle: vi.fn() };
  setAttribute = vi.fn();
  blur = vi.fn();
  contains(other: unknown) { return other === this; }
  click() { this.dispatchEvent(new Event('click')); }
}
class RenderWorker {
  postMessage = vi.fn();
  terminate = vi.fn();
  onmessage!: (e: { data: ArrayBuffer }) => void;
  onerror!: () => void;
  respond() { this.onmessage({ data: new ArrayBuffer(16) }); }
}

function tunerElements() {
  const button = new Element();
  const fields = new Map<string, Element>();
  const bar = Object.assign(new Element(), { querySelector: (key: string) => {
    const el = new Element();
    fields.set(key, el);
    return el;
  } });
  const doc = Object.assign(new EventTarget(), { body: new Element(), hidden: false });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { setTimeout, clearTimeout }));
  vi.stubGlobal('document', doc);
  return { button, bar, fields, doc };
}

function setup(denySpeech = false, minimal = false) {
  vi.useFakeTimers();
  const work: RenderWorker[] = [];
  vi.stubGlobal('Worker', class extends RenderWorker { constructor() { super(); work.push(this); } });
  const { button, bar, fields, doc } = tunerElements();
  if (denySpeech) Object.defineProperty(window, 'speechSynthesis', {
    configurable: true, get() { throw new DOMException('Speech unavailable', 'NotAllowedError'); },
  });
  vi.stubGlobal('fetch', vi.fn());
  vi.stubGlobal('location', { search: '?try=radio' });
  const sources: { onended?: () => void; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const bus = { context: {
    state: 'running', currentTime: 5,
    createGain: () => ({ connect: vi.fn(), disconnect: vi.fn(), gain: { setTargetAtTime: vi.fn() } }),
    createBuffer: () => ({ duration: 15, copyToChannel: vi.fn() }),
    createBufferSource: () => {
      const source = { start: vi.fn(), stop: vi.fn(), connect: vi.fn() };
      sources.push(source);
      return source;
    },
  } };
  const changed = vi.fn();
  const message = vi.fn();
  const radio = wireRadio({ power: button as unknown as HTMLButtonElement, bar: bar as unknown as HTMLElement,
    output: () => bus as unknown as GainNode, message, conditions, changed, minimal });
  return { button, bar, radio, fields, sources, doc, bus, work, changed, message };
}
describe('car radio lifecycle', () => {
  it('requires a gesture, drops late render replies and never contacts the old directory', () => {
    const { radio, button, bar, fields, work, sources, message } = setup();
    radio.update(berlin, true);
    expect(work).toHaveLength(0);
    button.click();
    expect(bar.hidden).toBe(false);
    fields.get('.next')!.click();
    expect(work[0].terminate).toHaveBeenCalled();
    work[0].respond();
    work[0].onerror();
    expect(message).not.toHaveBeenCalled();
    expect(sources).toHaveLength(0);
    work[1].respond();
    expect(sources).toHaveLength(1);
    button.click();
    expect(sources[0].stop).toHaveBeenCalled();
    expect(bar.hidden).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('can replay a specific recipe on the current station without accepting invalid track numbers', () => {
    const { radio, button, changed } = setup();
    radio.update(berlin, true);
    button.click();
    radio.replay(83);
    expect(changed).toHaveBeenLastCalledWith({ ...track, number: 83 });
    radio.replay(0);
    radio.replay(10000);
    radio.replay(5.5);
    expect(changed).toHaveBeenLastCalledWith({ ...track, number: 83 });
  });

  it('holds one section ahead and advances the number exactly at the track boundary', () => {
    const { radio, button, work, sources, changed } = setup();
    radio.update(berlin, true);
    button.click();
    work[0].respond();
    work[0].respond();
    expect(sources[1].start).toHaveBeenCalledWith(20, 0);
    for (let i = 0; i < 3; i++) {
      sources[i].onended!();
      work[0].respond();
      expect(changed).toHaveBeenCalledTimes(1);
    }
    expect(work[0].postMessage.mock.calls[4][0]).toMatchObject({ section: 0, track: { number: 2 } });
    sources[3].onended!();
    expect(changed).toHaveBeenLastCalledWith({ ...track, number: 2 });
  });

  it('resumes within a track after a pause and starts from zero on a new station', () => {
    const { radio, button, work, sources, bus } = setup();
    radio.update(berlin, true);
    button.click();
    work[0].respond();
    bus.context.currentTime = 12;
    radio.update(berlin, false);
    bus.context.currentTime = 51;
    radio.update(berlin, true);
    work[1].respond();
    work[1].respond();
    expect(sources[1].start).toHaveBeenCalledWith(51, 7);
    expect(sources[2].start).toHaveBeenCalledWith(59, 0);
    radio.tune('3DA News');
    work[2].respond();
    expect(sources[3].start).toHaveBeenCalledWith(51, 0);
  });

  it('pauses outside the car or tab, hides a secret map and discards the previous town’s news', () => {
    const { radio, button, bar, fields, doc } = setup();
    radio.update(berlin, false);
    expect(button.hidden).toBe(true);
    radio.update(berlin, true);
    button.click();
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(bar.hidden).toBe(true);
    doc.hidden = false;
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(radio.active()).toBe(true);
    radio.report('home');
    radio.update(berlin, false);
    expect(radio.active()).toBe(false);
    radio.update(null, true);
    expect(button.hidden).toBe(true);
    radio.update(rio, true);
    expect(fields.get('.bulletin')!.textContent).toContain('Rio de Janeiro');
    expect(fields.get('.bulletin')!.textContent).not.toContain('home');
  });

  it('keeps the game and captioned FM usable even when reading the speech API throws', () => {
    const { radio, button, fields, work } = setup(true);
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    radio.update(berlin, true);
    button.click();
    work[0].respond();
    expect(radio.active()).toBe(true);
    expect(fields.get('.bulletin')!.textContent).toContain('Berlin');
    fields.get('.announce')!.click();
    expect(radio.active()).toBe(true);
  });

  it('switches off a stalled station once, then allows a manual retry', () => {
    const { button, work, radio, message } = setup();
    radio.update(berlin, true);
    button.click();
    vi.advanceTimersByTime(6200);
    expect(work[0].terminate).toHaveBeenCalledOnce();
    expect(radio.active()).toBe(false);
    radio.update(berlin, true);
    vi.advanceTimersByTime(10000);
    expect(work).toHaveLength(1);
    expect(message).toHaveBeenCalledOnce();
    expect(message).toHaveBeenCalledWith('FM switched off. You can keep driving or tap FM to retry.');
    button.click();
    work[1].respond();
    work[1].respond();
    vi.advanceTimersByTime(12000);
    expect(radio.active()).toBe(true);
    expect(message).toHaveBeenCalledOnce();
  });

  it('cancels the stall timer on manual power-off without showing an automatic notice', () => {
    const { button, radio, message } = setup();
    radio.update(berlin, true);
    button.click();
    button.click();
    vi.advanceTimersByTime(8000);
    expect(message).not.toHaveBeenCalled();
    expect(radio.active()).toBe(false);
  });

  it('stops cleanly if a later section never arrives', () => {
    const { button, work, radio, message, sources } = setup();
    radio.update(berlin, true);
    button.click();
    work[0].respond();
    work[0].respond();
    sources[0].onended!();
    vi.advanceTimersByTime(6200);
    expect(radio.active()).toBe(false);
    expect(message).toHaveBeenCalledOnce();
  });

  it('releases audio on worker failure or blocked start and allows retry', () => {
    const { radio, button, bus, work, message } = setup();
    radio.update(berlin, true);
    button.click();
    work[0].onerror();
    expect(radio.active()).toBe(false);
    bus.context.state = 'suspended';
    button.click();
    vi.advanceTimersByTime(3200);
    expect(message).toHaveBeenCalledTimes(2);
    bus.context.state = 'running';
    button.click();
    expect(radio.active()).toBe(true);
  });
});

describe('the tuner in the game: only the lit FM button stays', () => {
  it('shuts by itself, opens again on FM and switches off on a tap while it shows', () => {
    const { radio, button, bar } = setup(false, true);
    radio.update(berlin, true);
    button.click();
    expect(bar.hidden).toBe(false);
    vi.advanceTimersByTime(OPEN_MS);
    expect(bar.hidden).toBe(true);
    expect(radio.active()).toBe(true);
    button.click();
    expect(bar.hidden).toBe(false);
    expect(radio.active()).toBe(true);
    expect(button.setAttribute).toHaveBeenLastCalledWith('aria-expanded', 'true');
    button.click();
    expect(radio.active()).toBe(false);
    expect(bar.hidden).toBe(true);
  });

  it('stays open while its controls are in use and for a finger held on it', () => {
    const { radio, button, bar, fields, work } = setup(false, true);
    radio.update(berlin, true);
    button.click();
    vi.advanceTimersByTime(OPEN_MS - 500);
    fields.get('.next')!.click();
    bar.dispatchEvent(new Event('click'));
    // the new station's first two sections arrive: nothing stalls while the clock runs on
    work[1].respond();
    work[1].respond();
    vi.advanceTimersByTime(OPEN_MS - 500);
    expect(bar.hidden).toBe(false);
    bar.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(OPEN_MS * 3);
    expect(bar.hidden).toBe(false);
    window.dispatchEvent(new Event('pointerup'));
    vi.advanceTimersByTime(OPEN_MS - 1);
    expect(bar.hidden).toBe(false);
    vi.advanceTimersByTime(1);
    expect(bar.hidden).toBe(true);
    expect(radio.active()).toBe(true);
  });

  it('gets out of the way at a touch elsewhere and stays shut when the music returns in the next car', () => {
    const { radio, button, bar, doc } = setup(false, true);
    radio.update(berlin, true);
    button.click();
    doc.dispatchEvent(new Event('pointerdown'));
    expect(bar.hidden).toBe(true);
    expect(radio.active()).toBe(true);
    radio.update(berlin, false);
    radio.update(berlin, true);
    expect(radio.active()).toBe(true);
    expect(bar.hidden).toBe(true);
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    doc.hidden = false;
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(radio.active()).toBe(true);
    expect(bar.hidden).toBe(true);
  });

  it('keeps the listening room’s tuner open for as long as the radio plays', () => {
    const { radio, button, bar, work } = setup();
    radio.update(berlin, true);
    button.click();
    work[0].respond();
    work[0].respond();
    vi.advanceTimersByTime(OPEN_MS * 2);
    expect(bar.hidden).toBe(false);
    radio.update(berlin, false);
    radio.update(berlin, true);
    expect(bar.hidden).toBe(false);
  });
});

describe('explicit station trial', () => {
  const local = { name: 'Local', url_resolved: 'https://station.example/local' };
  const next = { name: 'Next', url_resolved: 'https://station.example/next' };
  function trial(minimal = false) {
    vi.useFakeTimers();
    const { button, bar, fields, doc } = tunerElements();
    const urls: string[] = [];
    const pause = vi.fn();
    vi.stubGlobal('Audio', class {
      src = '';
      pause = pause;
      canPlayType() { return ''; }
      play() { if (this.src.startsWith('https:')) urls.push(this.src); return Promise.resolve(); }
      removeAttribute() {}
      load() {}
    });
    const fetch = vi.fn(async () => new Response(JSON.stringify([local, next])));
    vi.stubGlobal('fetch', fetch);
    const message = vi.fn();
    const output = vi.fn((): GainNode | null => ({} as GainNode));
    const radio = wireStationTrial({ power: button as unknown as HTMLButtonElement, bar: bar as unknown as HTMLElement,
      output, message, conditions, minimal });
    return { radio, button, bar, fields, doc, output, message, fetch, pause, urls };
  }

  it('only offers distinct HTTPS stations in formats the browser can play', () => {
    const list = [null, {}, local, { ...next, name: ' LOCAL ' }, { name: 'Insecure', url_resolved: 'http://example.org' },
      { ...next, hls: 1 }, { name: 'Playlist', url_resolved: 'https://example.org/a.m3u8?x=1' }];
    expect(playableStations(list, false)).toEqual([{ name: 'Local', url: local.url_resolved }]);
    expect(playableStations(list, true)).toHaveLength(3);
  });

  it('waits for FM, stops after a fine or mute and resumes the chosen station in the new car', async () => {
    const { radio, button, bar, fields, doc, output, fetch, pause, urls } = trial();
    radio.update(null, true);
    button.click();
    radio.update(berlin, false);
    button.click();
    radio.update(berlin, true);
    expect(fetch).not.toHaveBeenCalled();
    button.click();
    await vi.advanceTimersByTimeAsync(1);
    expect(urls).toEqual([local.url_resolved]);
    fields.get('.next')!.click();
    expect(urls.at(-1)).toBe(next.url_resolved);
    radio.update(berlin, false);
    expect(pause).toHaveBeenCalledOnce();
    expect(bar.hidden).toBe(true);
    radio.update(berlin, true);
    expect(urls).toEqual([local.url_resolved, next.url_resolved, next.url_resolved]);
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(radio.active()).toBe(false);
    doc.hidden = false;
    output.mockReturnValue(null);
    radio.update(berlin, true);
    expect(radio.active()).toBe(false);
    radio.update(null, true);
    expect(button.hidden).toBe(true);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('in the game shuts its tuner by itself, shows it on FM and switches off on a tap while it shows', async () => {
    const { radio, button, bar, pause } = trial(true);
    radio.update(berlin, true);
    button.click();
    await vi.advanceTimersByTimeAsync(1);
    expect(bar.hidden).toBe(false);
    await vi.advanceTimersByTimeAsync(OPEN_MS);
    expect(bar.hidden).toBe(true);
    expect(radio.active()).toBe(true);
    radio.update(berlin, false);
    radio.update(berlin, true);
    expect(radio.active()).toBe(true);
    expect(bar.hidden).toBe(true);
    pause.mockClear();
    button.click();
    expect(bar.hidden).toBe(false);
    expect(pause).not.toHaveBeenCalled();
    button.click();
    expect(radio.active()).toBe(false);
    expect(bar.hidden).toBe(true);
  });

  it('plays again in the next car on iPad, where only an element first played on a tap may play without one', async () => {
    const { radio, button, message, urls } = trial();
    let gesture = false;
    let made = 0;
    vi.stubGlobal('Audio', class {
      src = '';
      unlocked = false;
      constructor() { made++; }
      pause() {}
      canPlayType() { return ''; }
      play() {
        if (gesture) this.unlocked = true;
        if (!this.unlocked) return Promise.reject(new DOMException('No gesture', 'NotAllowedError'));
        if (this.src.startsWith('https:')) urls.push(this.src);
        return Promise.resolve();
      }
      removeAttribute() {}
      load() {}
    });
    const tap = () => { gesture = true; button.click(); gesture = false; };
    radio.update(berlin, true);
    tap();
    await vi.advanceTimersByTimeAsync(1);
    expect(urls).toEqual([local.url_resolved]);
    radio.update(berlin, false);
    radio.update(berlin, true);
    await vi.advanceTimersByTimeAsync(1);
    expect(urls).toEqual([local.url_resolved, local.url_resolved]);
    expect(made).toBe(1);
    expect(message).not.toHaveBeenCalled();
    expect(button.setAttribute.mock.lastCall).toEqual(['aria-pressed', 'true']);
  });

  it('keeps FM on when the browser refuses to play without a tap, and plays on the next tap', async () => {
    const { radio, button, message, urls } = trial();
    let refuse = false;
    vi.stubGlobal('Audio', class {
      src = '';
      pause() {}
      canPlayType() { return ''; }
      play() {
        if (refuse && this.src.startsWith('https:')) return Promise.reject(new DOMException('No gesture', 'NotAllowedError'));
        if (this.src.startsWith('https:')) urls.push(this.src);
        return Promise.resolve();
      }
      removeAttribute() {}
      load() {}
    });
    radio.update(berlin, true);
    button.click();
    await vi.advanceTimersByTimeAsync(1);
    refuse = true;
    radio.update(berlin, false);
    radio.update(berlin, true);
    await vi.advanceTimersByTimeAsync(1);
    expect(message).toHaveBeenCalledWith(T.radioTapToResume);
    expect(button.setAttribute.mock.lastCall).toEqual(['aria-pressed', 'true']);
    expect(radio.active()).toBe(false);
    radio.update(berlin, true);
    await vi.advanceTimersByTimeAsync(1);
    expect(message).toHaveBeenCalledOnce();
    refuse = false;
    button.click();
    await vi.advanceTimersByTimeAsync(1);
    expect(urls).toEqual([local.url_resolved, local.url_resolved]);
    expect(button.setAttribute.mock.lastCall).toEqual(['aria-pressed', 'true']);
  });

  it('ignores a late directory response after switching off, skipping a stall on the next try', async () => {
    const { radio, button, urls, message } = trial();
    radio.update(berlin, true);
    button.click();
    button.click();
    await vi.advanceTimersByTimeAsync(30000);
    expect(urls).toEqual([]);
    expect(message).not.toHaveBeenCalled();
    button.click();
    await vi.advanceTimersByTimeAsync(30000);
    expect(urls).toEqual([local.url_resolved, next.url_resolved]);
    expect(message).toHaveBeenCalledOnce();
    expect(radio.active()).toBe(false);
    button.click();
    expect(radio.active()).toBe(true);
  });
});
