/**
 * The game's sounds, made in the browser as they are needed: no sound files. An engine that rises
 * with the speed, tyres on a handbrake turn, the siren of the police on your tail, a train's horn
 * as it comes near, and short notes for a package, a delivery, a crash and a fine.
 *
 * A browser lets a page make sound only after the player has touched or pressed something, so
 * nothing starts before that. Off is remembered.
 */

import { HAPPY_BIRTHDAY_TUNE, type Tune } from './game/invite';

export type Sfx = 'pickup' | 'deliver' | 'run' | 'late' | 'fine' | 'splash' | 'crash' | 'door' | 'bell' | 'subway' | Mumble | Skill;
/** driving skill (`game/skill.ts`): a move (higher with each in the chain), a chain banked, a chain lost, a new level */
export type Skill = 'skill' | 'bank' | 'chainLost' | 'level';
/** voices behind a door, words not to be made out (`Sound.mumble`): cross, worried, or glad */
export type Mumble = 'mumbleAngry' | 'mumbleSad' | 'mumbleHappy';

/** What can be heard around the player right now. */
export interface Ears {
  /** in a car that still runs */
  driving: boolean;
  /** m/s */
  speed: number;
  /** how hard the pedal is down, 0 to 1 */
  throttle: number;
  skid: boolean;
  /** how near the police on your tail are, 0 (none) to 1 */
  siren: number;
  /** how near a moving train is, 0 to 1 */
  train: number;
}

const KEY = '3da-sound';
/** the tune's key: G3 is its lowest note (semitone 7 above C3, 130.8 Hz), and a beat's length (s) */
const SONG_C = 130.81 * 2;
const SONG_BEAT = 0.42;
/** a breath between one time through and the next (s) */
const SONG_GAP = 2.2;

export class Sound {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private engine: { a: OscillatorNode; b: OscillatorNode; tone: BiquadFilterNode; gain: GainNode } | null = null;
  private skid: GainNode | null = null;
  private siren: { osc: OscillatorNode; gain: GainNode } | null = null;
  private noise: AudioBuffer | null = null;
  private hornAt = -99;
  private crashAt = -99;
  on = true;
  /** a tune on the car radio: its own volume, when the time through now ends, its notes still to sound, and which tune */
  private songOut: GainNode | null = null;
  private songEnd = 0;
  private songNotes: AudioScheduledSourceNode[] = [];
  private songTune: Tune | null = null;
  /** The page has been out of sight since the sound was last woken: see `wake`. */
  private away = false;

  /** Whether the browser is letting the page be heard right now (for the button, and for tests). */
  get heard(): boolean {
    return this.on && this.ctx?.state === 'running';
  }

  /** Share the player-activated context, master volume and limiter with the tuner. */
  get radioBus(): GainNode | null {
    return this.on ? this.out : null;
  }

  constructor() {
    try {
      this.on = localStorage.getItem(KEY) !== '0';
    } catch {
      /* no place to remember it: on */
    }
    // An iPad counts the lifting of a finger as the player's doing, not the putting down: listening
    // for the press alone left the game silent there.
    const wake = () => this.wake();
    for (const ev of ['pointerup', 'touchend', 'click', 'keydown', 'pointerdown']) addEventListener(ev, wake, true);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.away = true;
        void this.ctx.suspend();
      } else if (this.on) void this.ctx.resume();
    });
  }

  /** Sound on or off; remembered. */
  toggle(): boolean {
    this.on = !this.on;
    try {
      localStorage.setItem(KEY, this.on ? '1' : '0');
    } catch {
      /* it lasts as long as the page */
    }
    if (this.on) this.wake();
    else if (this.out && this.ctx) this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    return this.on;
  }

  /** The first touch or key: from now on the browser lets the page be heard. */
  private wake(): void {
    if (!this.on) return;
    try {
      // An iPhone back from the Home Screen says its sound is running and plays nothing. The first
      // touch after a time out of sight starts the sound afresh instead of trusting what is there.
      if (this.away && this.ctx) {
        void this.ctx.close();
        this.ctx = this.out = this.engine = this.skid = this.siren = this.noise = this.songOut = null;
        this.songNotes = [];
        this.songEnd = 0;
      }
      this.away = false;
      if (!this.ctx) this.build();
      // an iPhone or iPad with its ringer switched to silent mutes a web page's sounds unless the page
      // says they are what it is for, as a game's are
      const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (session && session.type !== 'playback') session.type = 'playback';
      if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume();
      if (this.ctx && this.out) this.out.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.05);
    } catch (err) {
      // a browser without sound: the game goes on silent
      console.warn('no sound', err);
      this.on = false;
    }
  }

  private build(): void {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    const out = ctx.createGain();
    out.gain.value = 0;
    // keeps a crash and a horn together from clipping
    const limit = ctx.createDynamicsCompressor();
    out.connect(limit).connect(ctx.destination);
    this.out = out;

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = noise;

    // the engine: two rough tones an octave apart, through a filter that opens with the revs
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 300;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const a = ctx.createOscillator();
    a.type = 'sawtooth';
    const b = ctx.createOscillator();
    b.type = 'square';
    const half = ctx.createGain();
    half.gain.value = 0.5;
    a.connect(tone);
    b.connect(half).connect(tone);
    tone.connect(gain).connect(out);
    a.start();
    b.start();
    this.engine = { a, b, tone, gain };

    // tyres: hiss in a narrow band
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1700;
    band.Q.value = 2.5;
    const sg = ctx.createGain();
    sg.gain.value = 0;
    src.connect(band).connect(sg).connect(out);
    src.start();
    this.skid = sg;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const ng = ctx.createGain();
    ng.gain.value = 0;
    osc.connect(ng).connect(out);
    osc.start();
    this.siren = { osc, gain: ng };
  }

  /** Each frame: what is around the player. null while the game waits (a menu, the map, a result). */
  hear(e: Ears | null): void {
    const ctx = this.ctx;
    if (!ctx || !this.engine || !this.skid || !this.siren) return;
    const t = ctx.currentTime;
    const drive = e?.driving ?? false;
    const speed = e?.speed ?? 0;
    // gears: the note climbs, drops back and climbs again as the car gets faster
    // a shift every 20 km/h or so: a car in town is heard going up through four or five gears
    const SHIFT = 5.6;
    const gear = Math.min(6, Math.floor(speed / SHIFT));
    const within = Math.min(1.5, (speed - gear * SHIFT) / SHIFT);
    const hz = 46 + gear * 6 + within * 50 + (e?.throttle ?? 0) * 8;
    this.engine.a.frequency.setTargetAtTime(hz, t, 0.06);
    this.engine.b.frequency.setTargetAtTime(hz / 2, t, 0.06);
    this.engine.tone.frequency.setTargetAtTime(240 + speed * 26 + (e?.throttle ?? 0) * 320, t, 0.08);
    // kept low: it runs the whole time, and the notes and the siren have to stand out over it
    this.engine.gain.gain.setTargetAtTime(drive ? 0.028 + 0.05 * (e?.throttle ?? 0) : 0, t, 0.09);
    this.skid.gain.setTargetAtTime(e?.skid ? 0.16 : 0, t, 0.05);
    const near = e?.siren ?? 0;
    // a wail, up and down every second and a half
    this.siren.osc.frequency.setTargetAtTime(760 + 190 * Math.sin(t * 4.2), t, 0.03);
    this.siren.gain.gain.setTargetAtTime(near > 0 ? 0.025 + 0.085 * near : 0, t, 0.15);
    if (e && e.train > 0.3 && t - this.hornAt > 7) {
      this.hornAt = t;
      this.horn(0.1 + 0.2 * e.train);
    }
  }

  private horn(vol: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.out) return;
    const t = ctx.currentTime;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol, t + 0.85);
    g.gain.linearRampToValueAtTime(0, t + 1.1);
    f.connect(g).connect(this.out);
    for (const hz of [277, 349, 415]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz;
      o.connect(f);
      o.start(t);
      o.stop(t + 1.15);
    }
  }

  private note(hz: number, at: number, len: number, vol: number, type: OscillatorType = 'triangle'): void {
    const ctx = this.ctx;
    if (!ctx || !this.out) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = hz;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + len + 0.03);
  }

  /**
   * Two people talking behind a door, made here and nowhere recorded: a buzz through a mouth-like filter,
   * one syllable after another, the pitch and the filter moving with each, so it sounds like speech no one
   * can make out (the owner, 28 November 2026: "an indistinguishable mumbling comic sound, depending on the
   * mission happy or angry"; "make it two people talk, so there is like one answer"). The tenant speaks
   * first, in their mood (cross: low, loud, clipped, falling; worried: soft and sinking; glad: high,
   * bouncing up), then you answer once: a deeper, rounder, calm voice. About `len` seconds.
   */
  private mumble(mood: Mumble, len: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.out) return;
    const tenant = {
      mumbleAngry: { base: 175, spread: 0.4, vol: 0.55, syl: 0.1, gap: 0.025, slide: -0.3, wave: 'sawtooth' as OscillatorType, vowel: 900 },
      mumbleSad: { base: 210, spread: 0.15, vol: 0.45, syl: 0.16, gap: 0.07, slide: -0.25, wave: 'sawtooth' as OscillatorType, vowel: 800 },
      mumbleHappy: { base: 250, spread: 0.3, vol: 0.45, syl: 0.11, gap: 0.04, slide: 0.35, wave: 'square' as OscillatorType, vowel: 1000 },
    }[mood];
    // you: an octave-ish lower, steady, rounder vowels, a little rise at the end as if asking
    const you = { base: 105, spread: 0.12, vol: 0.6, syl: 0.14, gap: 0.05, slide: 0.15, wave: 'sawtooth' as OscillatorType, vowel: 550 };
    const phrase = (v: typeof you, from: number, until: number): number => {
      let at = from;
      const words = Math.max(2, Math.round((until - from) / (v.syl + v.gap)));
      for (let i = 0; i < words && at < until; i++) {
        const t = ctx.currentTime + at;
        const d = v.syl * (0.7 + Math.random() * 0.7);
        const hz = v.base * (1 + (Math.random() - 0.5) * v.spread);
        const o = ctx.createOscillator();
        o.type = v.wave;
        o.frequency.setValueAtTime(hz, t);
        o.frequency.linearRampToValueAtTime(hz * (1 + (v.slide * (i + 1)) / words), t + d);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.Q.value = 4;
        // the mouth opening and closing: the vowel moves within a syllable
        const vowel = v.vowel * (0.6 + Math.random() * 0.9);
        f.frequency.setValueAtTime(vowel, t);
        f.frequency.linearRampToValueAtTime(vowel * (0.6 + Math.random() * 0.8), t + d);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v.vol, t + 0.02);
        g.gain.setValueAtTime(v.vol, t + d * 0.6);
        g.gain.linearRampToValueAtTime(0, t + d);
        o.connect(f).connect(g).connect(this.out!);
        o.start(t);
        o.stop(t + d + 0.02);
        at += d + v.gap * (0.5 + Math.random());
      }
      return at;
    };
    // the tenant says their piece (with a breath in the middle), a pause, and your answer
    const mid = phrase(tenant, 0.05, len * 0.3);
    const said = phrase(tenant, mid + 0.12, len * 0.6);
    phrase(you, said + 0.3, len);
  }

  private burst(len: number, vol: number, hz: number, kind: BiquadFilterType = 'lowpass'): void {
    const ctx = this.ctx;
    if (!ctx || !this.out || !this.noise) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = kind;
    f.frequency.value = hz;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    src.connect(f).connect(g).connect(this.out);
    src.start(t, Math.random() * 0.5);
    src.stop(t + len + 0.03);
  }

  /** A short sound for something that has just happened; `strength` from 0 to 1 where it varies. */
  /**
   * A tune on the car radio, over and over while `on`: Happy Birthday (`game/invite.ts`) on a birthday
   * invitation's pizza run, O Tannenbaum (`game/christmas.ts`) while a Christmas run's load is on board. Called
   * every frame; off fades it out, and another tune begins after it has. Made here like every other sound: a
   * little band of a tune and its chords, through a filter that makes it sound like a car's speaker.
   */
  song(on: boolean, tune: Tune = HAPPY_BIRTHDAY_TUNE): void {
    const ctx = this.ctx;
    if (!ctx || !this.out) return;
    const t = ctx.currentTime;
    // another tune: the one playing stops first
    const other = on && this.songTune !== null && this.songTune !== tune && this.songNotes.length > 0;
    if (!on || other || !this.on || ctx.state !== 'running') {
      this.songTune = null;
      if (this.songNotes.length) {
        this.songOut?.gain.setTargetAtTime(0, t, 0.08);
        for (const n of this.songNotes) {
          try {
            n.stop(t + 0.4);
          } catch {
            /* ended already */
          }
        }
        this.songNotes = [];
        this.songEnd = 0;
      }
      return;
    }
    if (!this.songOut) {
      // a car's speaker: no deep bass, no shine on top
      const low = ctx.createBiquadFilter();
      low.type = 'highpass';
      low.frequency.value = 140;
      const high = ctx.createBiquadFilter();
      high.type = 'lowpass';
      high.frequency.value = 3200;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(low).connect(high).connect(this.out);
      this.songOut = g;
    }
    this.songOut.gain.setTargetAtTime(0.8, t, 0.15);
    this.songTune = tune;
    // the next time through is laid out a second before this one ends
    if (this.songEnd > t + 1) return;
    const start = Math.max(t + 0.15, this.songEnd);
    this.songNotes = this.songNotes.filter((n) => (n as unknown as { endAt?: number }).endAt === undefined || (n as unknown as { endAt: number }).endAt > t);
    const hz = (semi: number) => SONG_C * 2 ** (semi / 12);
    const add = (freq: number, at: number, len: number, vol: number, type: OscillatorType) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.02);
      g.gain.setTargetAtTime(vol * 0.6, at + 0.05, 0.12);
      g.gain.setTargetAtTime(0, at + len * 0.92, 0.05);
      o.connect(g).connect(this.songOut!);
      o.start(at);
      o.stop(at + len + 0.3);
      (o as unknown as { endAt: number }).endAt = at + len + 0.3;
      this.songNotes.push(o);
    };
    // the tune, an octave and a bit up, with a soft second voice in it
    let beat = 0;
    for (const [semi, len] of tune.notes) {
      const at = start + beat * SONG_BEAT;
      add(hz(semi + 12), at, len * SONG_BEAT, 0.16, 'triangle');
      add(hz(semi + 24), at, len * SONG_BEAT, 0.025, 'sine');
      beat += len;
    }
    // the chords: a bass note on each bar's first beat, and the chord after it on the bar's other beats
    const meter = tune.meter ?? 3;
    for (let i = 0; i < tune.chords.length; i++) {
      const [root, from] = tune.chords[i];
      const to = tune.chords[i + 1]?.[1] ?? tune.beats;
      for (let b = from; b < to; b++) {
        const at = start + b * SONG_BEAT;
        if ((b - from) % meter === 0) add(hz(root - 12), at, SONG_BEAT * 0.9, 0.12, 'triangle');
        else for (const iv of [4, 7]) add(hz(root + iv), at, SONG_BEAT * 0.5, 0.035, 'square');
      }
    }
    this.songEnd = start + tune.beats * SONG_BEAT + SONG_GAP;
  }

  play(what: Sfx, strength = 1): void {
    const ctx = this.ctx;
    if (!ctx || !this.on || ctx.state !== 'running') return;
    switch (what) {
      case 'pickup':
        this.note(660, 0, 0.16, 0.16);
        this.note(880, 0.09, 0.22, 0.16);
        break;
      case 'deliver':
        this.note(659, 0, 0.14, 0.17);
        this.note(784, 0.1, 0.14, 0.17);
        this.note(1047, 0.2, 0.34, 0.18);
        break;
      case 'run':
        [523, 659, 784, 1047, 1319].forEach((hz, i) => this.note(hz, i * 0.11, 0.5, 0.15));
        break;
      case 'late':
        this.note(330, 0, 0.22, 0.15, 'square');
        this.note(247, 0.18, 0.4, 0.15, 'square');
        break;
      case 'fine':
        this.note(196, 0, 0.3, 0.2, 'sawtooth');
        this.note(147, 0.22, 0.6, 0.2, 'sawtooth');
        break;
      case 'splash':
        this.burst(0.7, 0.3, 2400, 'highpass');
        break;
      case 'crash': {
        if (ctx.currentTime - this.crashAt < 0.12) return;
        this.crashAt = ctx.currentTime;
        this.burst(0.18 + 0.3 * strength, 0.12 + 0.4 * strength, 500 + 900 * strength);
        this.note(70, 0, 0.16, 0.2 * strength, 'sine');
        break;
      }
      case 'door':
        this.burst(0.07, 0.2, 700);
        break;
      case 'bell':
        // a doorbell: ding-dong, twice, each a bell's tone (a note, its octave and a bright overtone, dying
        // away), louder than the other notes: it must carry over the car radio, which cannot be turned down
        for (const [hz, at] of [[659, 0], [523, 0.45], [659, 1.25], [523, 1.7]]) {
          this.note(hz, at, 1.2, 0.3, 'triangle');
          this.note(hz * 2, at, 0.8, 0.09, 'sine');
          this.note(hz * 2.76, at, 0.4, 0.05, 'sine');
        }
        break;
      case 'subway':
        this.burst(1.3, 0.14, 420);
        break;
      case 'skill': {
        // a quick rising pair, a step higher for each move in the chain
        const hz = 520 * 2 ** (Math.min(5, Math.max(1, Math.round(strength * 5))) * 2 / 12);
        this.note(hz, 0, 0.08, 0.1, 'triangle');
        this.note(hz * 1.5, 0.05, 0.14, 0.1, 'triangle');
        break;
      }
      case 'bank':
        this.note(988, 0, 0.12, 0.12);
        this.note(1319, 0.07, 0.28, 0.12);
        break;
      case 'chainLost':
        this.note(392, 0, 0.12, 0.1, 'triangle');
        this.note(294, 0.09, 0.26, 0.1, 'triangle');
        break;
      case 'level':
        [784, 988, 1175, 1568].forEach((hz, i) => this.note(hz, i * 0.09, 0.4, 0.13, 'triangle'));
        break;
      case 'mumbleAngry':
      case 'mumbleSad':
      case 'mumbleHappy':
        this.mumble(what, 2.3);
        break;
    }
  }
}
