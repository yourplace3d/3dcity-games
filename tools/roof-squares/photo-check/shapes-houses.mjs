// The roof shapes against aerial photos, step 1: the houses of each place with the roof the game gives them, read
// from the game itself (a dev server, the place's square as a player gets it). A seeded sample of the houses near
// the start (25 to 600 m², up to 15 m, standing on the ground: the ones `roofShapes.ts` decides), and the share of
// pitched roofs among all of them.
//   NODE_USE_ENV_PROXY=1 node shapes-houses.mjs <repo> <out.json> [--n 48] [--within 350] Name=lat,lon ...
// Then shapes-photos.py cuts each house out of an aerial photo, for looking at; shapes-score.py counts.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  if (i < 0) return d;
  const v = Number(args[i + 1]);
  args.splice(i, 2);
  return v;
};
const N = opt('--n', 48);
const WITHIN = opt('--within', 350);
const [repo, OUT, ...places] = args;
const REPO = resolve(repo);
const req = createRequire(`${REPO}/package.json`);
const { createServer } = await import(pathToFileURL(req.resolve('vite')).href);
const { chromium } = req('playwright');
const server = await createServer({ root: REPO, server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const out = {};
try {
  for (const p of places) {
    const [name, at] = p.split('=');
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    page.setDefaultTimeout(240000);
    await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline' } }));
    await page.goto(`${base}?check=1&try=nosnow#${at}`);
    await page.waitForFunction(() => {
      const anyway = document.getElementById('btn-anyway');
      if (anyway && document.getElementById('thin')?.hidden === false) anyway.click();
      return window.game?.world && document.body.dataset.screen === 'play';
    }, null, { timeout: 240000, polling: 1000 });
    out[name] = await page.evaluate(([n, within]) => {
      const w = window.game.world;
      const proj = w.proj;
      const [px, py] = window.game.pos();
      const seen = new Set();
      const houses = [];
      let all = 0;
      let pitched = 0;
      const area = (r) => {
        let a = 0;
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
        return Math.abs(a / 2);
      };
      // every whole building, for the neighbours of the sampled houses
      const every = [];
      for (const s of w.model.specs) {
        const whole = s.whole ?? s.poly;
        if (seen.has(whole)) continue;
        seen.add(whole);
        const a = area(whole.outer);
        every.push({ whole, height: s.height, area: a });
        if (a < 25 || a > 600 || s.height > 15 || s.minHeight > 0.5) continue;
        all++;
        if (s.roof) pitched++;
        const r = whole.outer;
        const cx = r.reduce((t, q) => t + q[0], 0) / r.length;
        const cy = r.reduce((t, q) => t + q[1], 0) / r.length;
        if (Math.hypot(cx - px, cy - py) > within) continue;
        houses.push({
          whole,
          ring: r.map(([x, y]) => {
            const g = proj.toLngLat(x, y);
            return [Math.round(g.lon * 1e7) / 1e7, Math.round(g.lat * 1e7) / 1e7];
          }),
          area: Math.round(a),
          height: Math.round(s.height * 10) / 10,
          roof: s.roof ? s.roof.shape : 'flat',
        });
      }
      // a seeded shuffle (mulberry32): the same sample on every run of the same game
      let seed = 20261211;
      const rnd = () => {
        seed = (seed + 0x6d2b79f5) >>> 0;
        let t = seed;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      houses.sort((a, b) => a.ring[0][0] - b.ring[0][0] || a.ring[0][1] - b.ring[0][1]);
      for (let i = houses.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [houses[i], houses[j]] = [houses[j], houses[i]];
      }
      // what each sampled house stands against: the tallest and the largest building within 1 m of its walls
      const box = (r) => [Math.min(...r.map((q) => q[0])), Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[0])), Math.max(...r.map((q) => q[1]))];
      const toSeg = (p, a, b) => {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const l = dx * dx + dy * dy;
        const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
        return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
      };
      const gap = (r1, r2) => {
        let d = Infinity;
        for (const [x, y] of [[r1, r2], [r2, r1]]) for (const p of x) for (let k = 0; k < y.length; k++) d = Math.min(d, toSeg(p, y[k], y[(k + 1) % y.length]));
        return d;
      };
      const boxes = every.map((e) => box(e.whole.outer));
      const sample = houses.slice(0, n).map(({ whole, ...h }) => {
        const [x0, y0, x1, y1] = box(whole.outer);
        let high = 0, big = 0, next = 0;
        every.forEach((e, i) => {
          if (e.whole === whole) return;
          const b = boxes[i];
          if (b[0] > x1 + 1 || b[2] < x0 - 1 || b[1] > y1 + 1 || b[3] < y0 - 1) return;
          if (gap(whole.outer, e.whole.outer) > 1) return;
          next++;
          high = Math.max(high, e.height);
          big = Math.max(big, e.area);
        });
        return { ...h, next, nextHigh: Math.round(high * 10) / 10, nextBig: Math.round(big) };
      });
      return { at: proj.toLngLat(px, py), houses: all, pitched, near: houses.length, sample };
    }, [N, WITHIN]);
    const o = out[name];
    console.log(`${name}: ${o.houses} houses in the square, ${o.pitched} pitched (${Math.round((100 * o.pitched) / Math.max(1, o.houses))} %); ${o.near} near the start, ${o.sample.length} sampled`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
writeFileSync(OUT, JSON.stringify(out));
