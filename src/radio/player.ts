import { rate, sections, type Track } from './music';

export const worker = () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
export interface Position { section: number; offset: number }
export const nextNumber = (n: number) => n % 9999 + 1;

// A tester on a tablet can exercise the real timeout once per page load without
// changing device settings. Normal previews and manual retries use the real worker.
let stallOnce = !!import.meta.env.VITE_PREVIEW && typeof location !== 'undefined'
  && new URLSearchParams(location.search).get('radioTest') === 'stall';

/** Schedule the next buffer in advance on the audio clock. An ended callback only
 * requests the following section, so a busy animation frame won't interrupt the beat. */
export class Player {
  private work: Worker;
  private gain: GainNode;
  private queue: { source: AudioBufferSourceNode; section: number; origin: number }[] = [];
  private end = 0;
  private closed = false;
  private deadline?: number;

  constructor(readonly output: GainNode, track: Track, onTrack: (track: Track) => void, failed: () => void, resume?: Position) {
    const ctx = output.context;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(output);
    this.work = worker();
    let section = resume?.section ?? 0;
    let offset = resume?.offset ?? 0;
    // A running audio context does not guarantee that the music worker is producing samples.
    // Time only the render request. Waiting for the next bar is part of normal playback.
    const unavailable = () => { if (!this.closed) failed(); };
    const request = () => {
      this.deadline = window.setTimeout(unavailable, 6000);
      if (stallOnce) {
        stallOnce = false;
        return;
      }
      this.work.postMessage({ track, section });
    };
    this.work.onerror = unavailable;
    this.work.onmessageerror = unavailable;
    this.work.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      if (this.closed) return;
      window.clearTimeout(this.deadline);
      try {
        const samples = new Float32Array(data);
        const source = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, samples.length, rate);
        buffer.copyToChannel(samples, 0);
        source.buffer = buffer;
        source.connect(this.gain);
        const start = Math.max(this.end, ctx.currentTime);
        offset = Math.min(offset, buffer.duration - 1 / rate);
        source.start(start, offset);
        this.queue.push({ source, section, origin: start - offset });
        this.end = start + buffer.duration - offset;
        offset = 0;
        const upcoming = section === sections - 1 ? { ...track, number: nextNumber(track.number) } : null;
        source.onended = () => {
          if (this.closed) return;
          this.queue.shift();
          if (upcoming) onTrack(upcoming);
          if (this.queue.length === 1) {
            try { request(); } catch { unavailable(); }
          }
        };
        if (upcoming) track = upcoming;
        section = (section + 1) % sections;
        if (this.queue.length === 1) request();
      } catch {
        failed();
      }
    };
    try { request(); } catch (error) { this.stop(); throw error; }
  }

  level(volume: number, speaking: boolean): void {
    this.gain.gain.setTargetAtTime(volume * (speaking ? .002 : .009), this.output.context.currentTime, .045);
  }

  stop(): Position | undefined {
    const current = this.queue[0];
    const time = this.output.context.currentTime;
    this.closed = true;
    window.clearTimeout(this.deadline);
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
