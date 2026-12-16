import { lang, T } from '../i18n';
import { type Track } from './music';

export type Story = 'delivered' | 'late' | 'home' | 'found' | 'tree' | 'gifts' | 'sled';
type Item = { story: Story; time: number };

/** A short-lived local newsroom. Reports are captions even without a speech engine. */
export class News {
  private items: Item[] = [];
  private last = -Infinity;
  private first = true;
  private rotation = 0;

  report(story: Story, now: number): void {
    this.items = this.items.filter((item) => item.story !== story);
    this.items.push({ story, time: now });
  }

  tune(): void {
    this.first = true;
  }

  next(now: number, track: Track, conditions: () => { snow: boolean; traffic: number }): string | null {
    if (!this.first && now - this.last < 12000) return null;
    this.items = this.items.filter((item) => now - item.time < 90000);
    const priority = this.items.find((item) => item.story === 'home') ?? this.items[0];
    const frequency = track.station === '3DA News' ? 20000 : 75000;
    if (!this.first && !priority && now - this.last < frequency) return null;
    const prefix = track.city ? track.city + ' · ' : '3DA · ';
    const ident = this.first;
    this.last = now;
    this.first = false;
    if (priority) {
      this.items = this.items.filter((item) => item !== priority);
      return prefix + T.broadcast[priority.story];
    }
    if (ident) return T.broadcast.ident(track.city, track.station);
    const reports = [T.broadcast.roads, T.broadcast.homes, T.broadcast.streets];
    const { snow, traffic } = conditions();
    if (traffic > 1) reports.unshift(T.broadcast.traffic(traffic));
    if (snow) reports.unshift(T.broadcast.snow);
    return prefix + reports[this.rotation++ % reports.length];
  }
}

export function localVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const local = voices.filter((v) => v.localService === true && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  const preferred = { en: 'en-us', de: 'de-de', pt: 'pt-br' }[lang];
  return local.find((v) => v.lang.toLowerCase().replace('_', '-') === preferred) ?? local[0];
}

export class Announcer {
  private active?: SpeechSynthesisUtterance;
  private timeout?: number;

  available(): SpeechSynthesisVoice | undefined {
    try {
      if (typeof SpeechSynthesisUtterance !== 'undefined') return localVoice(window.speechSynthesis?.getVoices() ?? []);
    } catch { /* captions only */ }
  }

  stop(): void {
    if (!this.active) return;
    this.active = undefined;
    window.clearTimeout(this.timeout);
    try { window.speechSynthesis.cancel(); } catch { /* speech permission may have changed */ }
  }

  say(text: string, volume: number, duck: (speaking: boolean) => void): void {
    this.stop();
    const voice = this.available();
    if (!voice || !volume) return;
    try {
      const phrase = new SpeechSynthesisUtterance(text);
      phrase.voice = voice;
      phrase.lang = voice.lang;
      phrase.volume = volume / 100;
      this.active = phrase;
      phrase.onstart = () => { if (this.active === phrase) duck(true); };
      phrase.onend = phrase.onerror = () => {
        if (this.active !== phrase) return;
        this.active = undefined;
        window.clearTimeout(this.timeout);
        duck(false);
      };
      this.timeout = window.setTimeout(() => {
        if (this.active === phrase) { this.stop(); duck(false); }
      }, 11000);
      window.speechSynthesis.speak(phrase);
    } catch {
      this.stop();
      duck(false);
    }
  }
}
