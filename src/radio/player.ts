import { rate, sections, type Track } from './music';

export const worker = () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
export interface Position { section: number; offset: number }
export const nextNumber = (n: number) => n % 9999 + 1;

/** Schedule the next buffer in advance on the audio clock. An ended callback only
 * requests the following section, so a busy animation frame won't interrupt the beat. */
export class Player {
  private work: Worker;
  private gain: GainNode;
  private queue: { source: AudioBufferSourceNode; section: number; origin: number }[] = [];
  private end = 0;
  private closed = false;

  constructor(readonly output: GainNode, track: Track, onTrack: (track: Track) => void, failed: () => void, resume?: Position) {
    const ctx = output.context;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(output);
    this.work = worker();
    let section = resume?.section ?? 0;
    let offset = resume?.offset ?? 0;
    const request = () => this.work.postMessage({ track, section });
    this.work.onerror = () => { if (!this.closed) failed(); };
    this.work.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      if (this.closed) return;
      try {
        const samples = new Float32Array(data);
        const source = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, samples.length, rate);
        buffer.copyToChannel(samples, 0);
        source.buffer = buffer;
        source.connect(this.gain);
        const start = Math.max(this.end, ctx.currentTime);
        offset = Math.min(offset, buffer.duration - 1 / rate);
        this.queue.push({ source, section, origin: start - offset });
        this.end = start + buffer.duration - offset;
        source.start(start, offset);
        offset = 0;
        const upcoming = section === sections - 1 ? { ...track, number: nextNumber(track.number) } : null;
        source.onended = () => {
          if (this.closed) return;
          this.queue.shift();
          if (upcoming) onTrack(upcoming);
          if (this.queue.length === 1) request();
        };
        if (upcoming) track = upcoming;
        section = (section + 1) % sections;
        if (this.queue.length === 1) request();
      } catch {
        failed();
      }
    };
    request();
  }

  level(volume: number, speaking: boolean): void {
    this.gain.gain.setTargetAtTime(volume * (speaking ? .002 : .009), this.output.context.currentTime, .045);
  }

  stop(): Position | undefined {
    const current = this.queue[0];
    const time = this.output.context.currentTime;
    this.closed = true;
    this.work.terminate();
    for (const { source } of this.queue) {
      source.onended = null;
      source.stop();
    }
    this.queue = [];
    this.gain.disconnect();
    if (current) return { section: current.section, offset: Math.max(0, time - current.origin) };
  }
}
