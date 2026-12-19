import { constructRoofs, type RoofJob, type RoofResult } from './roofJob';

/** One in flight, no backlog. Completions are consumed on a render tick only
 * when the same job is still the nearest wanted one. A blocked or broken
 * worker switches to the identical time-sliced path for this square. */
export class RoofQueue<T> {
  private worker?: Worker;
  private running?: { key: T; started: number; result?: RoofResult };
  private disabled: boolean;
  completed = 0;

  constructor(enabled: boolean) {
    this.disabled = !enabled || typeof Worker === 'undefined';
  }

  private stop() {
    this.worker?.terminate();
    this.worker = undefined;
    this.running = undefined;
  }

  private fail = () => {
    this.stop();
    this.disabled = true;
  };

  cancel() {
    if (this.running) this.stop();
  }

  dispose() {
    this.stop();
  }

  // undefined means busy, null means the finished group has no detail.
  get(key: T, prepare: () => RoofJob): RoofResult | undefined {
    if (this.running) {
      const current = this.running;
      if (current.result !== undefined) {
        this.running = undefined;
        if (key === current.key) {
          this.completed++;
          return current.result;
        }
      } else if (performance.now() - current.started < 3000) return undefined;
      else this.fail();
    }
    const job = prepare();
    if (!this.disabled) {
      try {
        if (!this.worker) {
          const worker = new Worker(new URL('./roof.worker.ts', import.meta.url), { type: 'module' });
          this.worker = worker;
          worker.onmessage = ({ data }: MessageEvent<RoofResult>) => {
            if (worker === this.worker && this.running) this.running.result = data;
          };
          worker.onerror = e => {
            e.preventDefault();
            if (worker === this.worker) this.fail();
          };
          worker.onmessageerror = () => { if (worker === this.worker) this.fail(); };
        }
        this.running = { key, started: performance.now() };
        this.worker.postMessage(job);
        return undefined;
      } catch {
        this.fail();
      }
    }
    return constructRoofs(job);
  }
}
