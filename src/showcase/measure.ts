import { frameStats } from '../benchmark/metrics';

type Sample = { triangles: number; calls: number };
const frame = () => new Promise<number>((resolve) => requestAnimationFrame(() => resolve(performance.now())));
export async function measure(
  view: HTMLCanvasElement,
  source: string,
  count: number,
  run: (mode: string, t: number) => Sample,
  progress: (msg: string) => void,
  modes = ['original', 'cinema'],
) {
  const { width, height } = view;
  let interrupted = false;
  const stop = () => (interrupted = true);
  document.addEventListener('visibilitychange', stop);
  window.addEventListener('resize', stop);
  view.addEventListener('webglcontextlost', stop);
  async function next() {
    const now = await frame();
    if (interrupted || document.hidden || view.width !== width || view.height !== height)
      throw Error('View changed. Keep this tab visible and retry.');
    return now;
  }
  try {
    progress('Warming up six shots…');
    for (const mode of modes)
      for (let i = 0; i < 6; i++) {
        run(mode, i * 5);
        await next();
      }
    const passes = [];
    for (const mode of [...modes, ...modes.slice().reverse()]) {
      progress(
        'Pass ' + (passes.length + 1) + ' / ' + 2 * modes.length + ' · ' + (mode === 'cinema' ? 'Cinematic' : mode),
      );
      run(mode, 0);
      await next();
      const intervals: number[] = [];
      let triangles = 0,
        calls = 0,
        prev = await next();
      for (let i = 0; i < count; i++) {
        const sample = run(mode, (i * 30) / count);
        triangles += sample.triangles;
        calls += sample.calls;
        const now = await next();
        intervals.push(now - prev);
        prev = now;
      }
      passes.push({ mode, ...frameStats(intervals), triangles: triangles / count, calls: calls / count, intervals });
    }
    return { source, width, height, secondsPerSample: 30 / count, passes };
  } finally {
    document.removeEventListener('visibilitychange', stop);
    window.removeEventListener('resize', stop);
    view.removeEventListener('webglcontextlost', stop);
  }
}
