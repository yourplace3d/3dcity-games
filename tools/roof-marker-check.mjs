// CHROME_PATH=/usr/bin/chromium node tools/roof-marker-check.mjs
// Requires Playwright and map access. Use WORKER=1 to wait for each worker job.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
if (process.env.LAB) process.env.VITE_PREVIEW = 'pr-test';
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
  await page.goto(server.resolvedUrls.local[0] + 'probe.html?try=nosnow' + (process.env.LAB==='3' ? ',rooftrial' : process.env.LAB ? ',batchtrial' : '') + (process.env.WORKER ? '' : ',noworker'));
  const result = await page.evaluate(async () => {
    const { World, areaCentre } = await import('/src/game/world.ts');
    const { Raycaster, Vector3, PerspectiveCamera, DirectionalLight } = await import('/node_modules/three/build/three.module.js');
    const roofTrial = location.search.includes('rooftrial');
    const w = await World.load(areaCentre(roofTrial ? { lat: 52.5185713, lon: 13.4094147 } : { lat: 52.434, lon: 13.259 }), 1024);
    const camera = new PerspectiveCamera(), light = new DirectionalLight();
    const icon = document.createElement('canvas'), ray = new Raycaster();
    let checked = 0, under = 0, rims = 0, clipped = 0, flatChecks = 0;
    for (const { x, y } of w.lots) {
      const marker = w.mark(icon, x, y);
      const mesh = w.signs.children.at(-1);
      const timeout = performance.now() + 10000;
      do {
        w.updateGraphics(x, y, 90, 90, 800, 0, 1);
        if (!w.detail.pending) break;
        if (performance.now() > timeout) throw new Error('Detail failed to settle');
        await new Promise(resolve => setTimeout(resolve, 0));
      } while (true);
      w.detail.prepare(camera, light);
      ray.set(new Vector3(x, 500, -y), new Vector3(0, -1, 0));
      const objects = [...w.detail.active].map(j => j.detail.mesh).filter(Boolean);
      const flat = w.model.group.getObjectByName('flat roof finishes');
      if (flat?.visible) { objects.push(flat); flatChecks++; }
      if (w.detail.equipmentCount) objects.push(w.detail.equipment);
      const hits = ray.intersectObjects(objects, true);
      if (hits.length) {
        checked++;
        if (hits[0].point.y > mesh.position.y) under++;
      }
      for (let k=0; k<8; k++) {
        const a = k*Math.PI/4;
        ray.set(new Vector3(x+3.4*Math.cos(a),500,-y+3.4*Math.sin(a)), new Vector3(0,-1,0));
        const hit = ray.intersectObjects(objects,true)[0];
        if (!hit) continue;
        rims++;
        if (hit.point.y > mesh.position.y) clipped++;
      }
      marker.remove();
    }
    const result = { lots: w.lots.length, flatChecks, checked, under, rims, clipped, workerJobs: w.detail.workerJobs };
    w.dispose();
    return result;
  });
  console.log(result);
  assert.equal(result.workerJobs > 0, !!process.env.WORKER);
  if (process.env.LAB==='3') assert.ok(result.flatChecks>0);
  assert.ok(result.checked > 0);
  assert.equal(result.under, 0);
  assert.equal(result.clipped, 0);
} finally {
  await browser?.close();
  await server.close();
}
