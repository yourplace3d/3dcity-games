// Alternate the flat and detailed render paths on warm tiles. CPU and buffers only.
// The browser waits in World.load are included. No frames are rendered here.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error',
  plugins: [{ name: 'blank-page', configureServer(s) {
    s.middlewares.use('/probe.html', (_, res) => {
      res.setHeader('content-type', 'text/html');
      res.end('<!doctype html><body></body>');
    });
  } }],
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}) });
  const page = await browser.newPage();
  await page.route('**/*.supabase.co/**', r => r.abort());
  await page.goto(server.resolvedUrls.local[0] + 'probe.html?try=nosnow' + (process.argv.includes('--sync') ? ',noworker' : ''));
  const sightsOnly = process.argv.includes('--sights');
  const sites = sightsOnly ? [
    ['Giza', 29.9792, 31.1342], ['Washington', 38.8895, -77.0353], ['Obelisk', -34.6037, -58.3816],
    ['Arc', 48.8738, 2.295], ['Gate', 52.5163, 13.3777],
  ] : [
    ['Tiergarten', 52.5145, 13.3501], ['Zehlendorf', 52.434, 13.259], ['Tokyo', 35.646, 139.653],
    ['Arc', 48.8738, 2.295], ['Gate', 52.5163, 13.3777],
  ];
  for (const [name, lat, lon] of sites) {
    if (process.argv.includes('--stress')) {
      if (!['Zehlendorf', 'Tokyo'].includes(name)) continue;
      const stats = await page.evaluate(async ({ lat, lon }) => {
        const { World, areaCentre } = await import('/src/game/world.ts');
        const w = await World.load(areaCentre({ lat, lon }), 1024, false);
        const [x,y] = w.proj.toLocal(lon,lat);
        const jobs = [];
        let over16 = 0, maxBytes = 0, maxJobs = 0;
        for (let i=0; i<420; i++) {
          await new Promise(requestAnimationFrame);
          // Simulate 30 descents. The timed interval covers only near-view work.
          if (i % 14 === 0) w.updateGraphics(x,y,1100,1100,800,0,1);
          const old = w.detail.details, start = performance.now();
          w.updateGraphics(x,y,90,90,800,0,1);
          const ms = +(performance.now()-start).toFixed(1);
          if (w.detail.details > old) jobs.push(ms);
          if (ms > 16.7) over16++;
          maxJobs = Math.max(w.detail.details, maxJobs);
          maxBytes = Math.max(maxBytes, w.detail.bytes);
        }
        w.dispose();
        jobs.sort((a,b) => a-b);
        return { jobs: jobs.length, workerJobs: w.detail.workerJobs, median: jobs[Math.floor(jobs.length * 0.5)],
          p95: jobs[Math.floor(jobs.length * 0.95)], max: jobs.at(-1), over16, maxJobs,
          maxBytes, afterDispose: w.detail.bytes };
      }, { lat, lon });
      console.log(name, JSON.stringify(stats));
      assert.ok(stats.jobs > 0 && stats.maxJobs <= 12 && stats.maxBytes <= 6 * 1024 * 1024);
      assert.equal(stats.afterDispose, 0);
      continue;
    }
    const data = await page.evaluate(async ({ lat, lon, sightsOnly }) => {
      const { World, areaCentre } = await import('/src/game/world.ts');
      const { monumentAt, monumentsIn } = await import('/src/game/monuments.ts');
      const center = areaCentre({ lat, lon });
      const base = [], changed = [], jobTimes = [];
      const median = values => values.sort((a,b) => a-b)[Math.floor(values.length/2)];
      let stats;
      const run = async (original, warmup = false) => {
        const start = performance.now();
        const w = await World.load(center, 1024, original);
        const load = Math.round(performance.now()-start);
        if (!warmup) (original ? base : changed).push(load);
        if (!original) {
          const [x,y] = w.proj.toLocal(lon,lat);
          const { specs, build } = w.model.buildingLayer;
          const sites = monumentsIn(w.sights);
          let parts = 0, windows = 0;
          for (let i=0; i<specs.length; i++) {
            if (!monumentAt(specs[i].whole ?? specs[i].poly, sites)) continue;
            parts++;
            for (let k=build.starts[i]; k<build.starts[i+1]; k++) {
              if (build.geometry.attributes.aWinA.getX(k)) windows++;
            }
          }
          const deadline = performance.now() + 10000;
          for (;;) {
            const start = performance.now();
            w.updateGraphics(x,y,90,90,800,0,1);
            const t = performance.now()-start;
            if (!warmup && w.detail.pending && t > 0) jobTimes.push(t);
            if (!w.detail.pending) break;
            if (performance.now() > deadline) throw new Error('Detail failed to settle');
            await new Promise(r => setTimeout(r, 0));
          }
          const high = w.detail.bytes, jobs = w.detail.details, boxes = w.detail.equipmentCount;
          const ready = Math.round(performance.now()-start-load);
          for (let step=0; step<100; step++) w.updateGraphics(x,y,90,90,800,0,0.5);
          stats = { buildings: build.count, parts, windows, indexBytes: build.geometry.index.count * 4,
            jobs, high, boxes, ready, workerJobs: w.detail.workerJobs, low: w.detail.bytes, lowJobs: w.detail.details };
        }
        w.dispose();
      };
      if (sightsOnly) {
        await run(false);
        return stats;
      }
      await run(true, true);
      await run(false, true);
      for (let i=0; i<5; i++) {
        await run(i % 2 === 0);
        await run(i % 2 !== 0);
      }
      return { ...stats, base: median(base), changed: median(changed),
        stepMedian: median(jobTimes), stepMax: Math.max(...jobTimes), baseTimes: base, changedTimes: changed };
    }, { lat, lon, sightsOnly });
    console.log(name, JSON.stringify(data));
    if (sightsOnly || name === 'Arc' || name === 'Gate') assert.ok(data.parts > 0);
    assert.equal(data.windows, 0);
    assert.ok(data.jobs <= 12 && data.lowJobs <= 4 && data.high <= 6*1024*1024 && data.low <= 2*1024*1024);
  }
} finally {
  await browser?.close();
  await server.close();
}
