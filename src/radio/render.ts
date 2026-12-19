import { rate, score, sections, type Track } from './music';

const wave = Float32Array.from({ length: 4096 }, (_, i) => Math.sin(2 * Math.PI * i / 4096));
const sin = (cycles: number) => wave[(cycles * 4096) & 4095];
const frames = (seconds: number) => Math.round(seconds * rate);
type Instrument = 'bass' | 'keys' | 'lead' | 'pluck' | 'synth';

/** Eight bars per section. No samples or network reads. This module is used only in the worker and tests. */
export function render(track: Track, section: number): Float32Array<ArrayBuffer> {
  const { style, groove, bpm, root, scale, chords, motif, rand } = score(track);
  const step = 15 / bpm;
  const out = new Float32Array(frames(128 * step));
  const note = (degree: number) => root + scale[degree % 7] + 12 * Math.floor(degree / 7);
  const bright = style === 'neon' || style === 'club';
  const soft = style === 'night' || style === 'wire';
  const wood = style === 'coast' || style === 'sun' || style === 'plaza' || style === 'dusk';
  const news = style === 'wire';
  const noise = () => rand(65536) / 32768 - 1;

  function tone(at: number, midi: number, length: number, amplitude: number, kind: Instrument) {
    const freq = 440 * 2 ** ((midi - 69) / 12) / rate;
    const count = frames(length * step);
    const attack = kind === 'keys' ? 600 : kind === 'bass' ? 100 : 180;
    const tail = Math.min(count * .4, kind === 'bass' ? 300 : 1800);
    const damping = Math.exp(-(kind === 'pluck' ? 8 : kind === 'bass' ? 1.8 : kind === 'synth' ? 1 : 3.2) / rate);
    let envelope = amplitude;
    for (let i = 0; i < count && at + i < out.length; i++) {
      const p = i * freq;
      const shape = Math.min(1, i / attack, (count - i) / tail);
      const fundamental = sin(p);
      let value: number;
      switch (kind) {
        case 'bass': value = fundamental + .38 * sin(2 * p) + .17 * sin(3 * p); break;
        case 'pluck': value = fundamental + .42 * sin(2.003 * p) + .19 * sin(3.01 * p) + .09 * sin(5 * p); break;
        case 'synth': value = .55 * (fundamental + sin(p * 1.006)) + .29 * sin(2 * p) + .17 * sin(3 * p) + .09 * sin(4 * p); break;
        case 'keys': value = sin(p + .09 * shape * sin(2.001 * p)) + .21 * sin(p * .997); break;
        case 'lead': value = sin(p + .022 * sin(i * 5 / rate)) + .18 * sin(2.004 * p); break;
      }
      out[at + i] += value * shape * envelope;
      envelope *= damping;
    }
  }

  function drum(at: number, kind: 'kick' | 'snare' | 'hat', volume: number) {
    const kick = kind === 'kick';
    const snare = kind === 'snare';
    const count = frames(kick ? .32 : snare ? .16 : .08);
    let last = 0;
    for (let i = 0; i < count && at + i < out.length; i++) {
      const t = i / rate;
      if (kick) {
        out[at + i] += volume * Math.exp(-16 * t) * sin(49 * t + 2.2 * (1 - Math.exp(-52 * t)));
      } else {
        const sample = noise();
        const high = sample - last;
        last = sample;
        out[at + i] += volume * (snare
          ? (.55 * sample + .4 * sin(182 * t) + .15 * high) * Math.exp(-27 * t)
          : high * Math.exp(-62 * t));
      }
    }
  }

  for (let bar = 0; bar < 8; bar++) {
    const at = (beat: number) => frames((bar * 16 + beat + (beat % 2 ? groove.swing : 0)) * step);
    const chord = chords[bar % 4];
    const breakdown = section === 2 && bar < 4;
    const ending = section === sections - 1 && bar >= 6;
    if (!breakdown || bar >= 2) {
      for (const pos of groove.kick) drum(at(pos), 'kick', soft ? .29 : .44);
      for (const pos of groove.snare) drum(at(pos), 'snare', wood ? .14 : .23);
    }
    for (let pos = 0; pos < 16; pos += wood || section === 1 ? 1 : 2) {
      drum(at(pos), 'hat', (pos % 4 === 2 ? .066 : .025) * (.8 + rand(40) / 100));
    }
    if (bar === 7 && !ending && !news) {
      for (const pos of [13,14,15]) drum(at(pos), 'snare', .04 + .025 * (pos - 13));
    }
    if (!breakdown) groove.bass.forEach((pos, i) => {
      const lift = style === 'neon' && i % 2 ? 7 : (wood && i % 2) || (bar % 2 && pos >= 14) ? 4 : 0;
      tone(at(pos), note(chord + lift), Math.min(3.8, (groove.bass[i + 1] ?? 16) - pos - .2), .21, 'bass');
    });
    const voicing = bright ? [0,2,4] : [0,2,4,6];
    for (const pos of groove.keys) {
      voicing.forEach((d, j) => {
        // Keep upper voices close when the bass changes, and stagger the strings of a strum.
        const degree = chord + d;
        const pitch = note(degree + (degree < 5 ? 14 : 7));
        tone(at(pos) + (wood ? j * 140 : 0), pitch, wood ? 2.6 : soft || style === 'neon' ? 7.5 : 2,
          news ? .035 : .057, wood ? 'pluck' : bright ? 'synth' : 'keys');
      });
    }
    if (!ending && (!news || bar % 4 === 0) && (section || bar >= 1)) {
      groove.lead.forEach((pos, i) => {
        if ((bar % 2 && i === 1) || (breakdown && i % 2)) return;
        const answer = bar % 4 === 3 || section === 1 && bar % 2;
        const degree = chord + motif[answer ? motif.length - i - 1 : i];
        const pitch = note(degree + (degree < 7 ? 21 : 14));
        const start = at(pos);
        const length = Math.min(3, (groove.lead[i + 1] ?? 16) - pos + .4);
        const instrument = wood ? 'pluck' : bright ? 'synth' : 'lead';
        tone(start, pitch, length, soft ? .081 : .11, instrument);
        tone(start + frames(3 * step), pitch, length, .027, instrument);
      });
    }
  }
  const fade = frames(section === sections - 1 ? step * 6 : .023);
  for (let i = 0; i < out.length; i++) {
    const v = out[i] * (news ? .65 : 1);
    out[i] = v / (1 + Math.abs(v) * .65) * Math.min(1, i / 90, (out.length - 1 - i) / fade);
  }
  return out;
}
