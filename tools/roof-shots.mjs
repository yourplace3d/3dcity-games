// Pictures of the roofs (`roofShapes.ts`), before and after, on real tiles; and what they cost. From the repository:
//   node tools/roof-shots.mjs <out folder> Zehlendorf=52.434,13.259 Tokyo=35.646,139.653 ...
// For each place, with the roofs (after) and with `?try=noroofs` (before), both with `nosnow` added (snow lies on
// every roof at Christmas and hides their colours; SNOW=1 leaves it): <name>-<after|before>-play.png, the game's
// own view (straight down from 50 m, as when driving slowly); -above.png, straight down from 160 m; -lean.png,
// leaned back from 70 m, to see the roofs' shapes. PHONE=1 takes them at a phone's size (390 × 844, as an iPhone
// 14), where the build times are measured too. `Name=lat,lon@x,y` (metres from the square's middle) moves the
// camera off the start; `@houses` to the spot within 300 m of it with the most houses. Prints per place: the roof counts, the buildings' triangles and the build times.
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const [OUT, ...places] = process.argv.slice(2);
const phone = !!process.env.PHONE;
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const only = (process.env.ONLY ?? 'after,before').split(',');
try {
  for (const p of places) {
    const [name, where] = p.split('=');
    const [at, off] = where.split('@');
    for (const tag of only) {
      const tries = [tag === 'before' ? 'noroofs' : '', process.env.SNOW ? '' : 'nosnow', process.env.TRY ?? ''].filter(Boolean).join(',');
      const page = await browser.newPage(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
      page.setDefaultTimeout(240000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline' } }));
      await page.goto(`${base}?check=1${tries ? `&try=${tries}` : ''}#${at}`);
      // a place with little on the map asks first (São Paulo's outskirts): play it anyway
      await page.waitForFunction(() => {
        const anyway = document.getElementById('btn-anyway');
        if (anyway && document.getElementById('thin')?.hidden === false) anyway.click();
        return window.game?.world && document.body.dataset.screen === 'play';
      }, null, { timeout: 240000, polling: 1000 });
      await page.waitForTimeout(2500);
      // the cards over the picture (a home for sale, the tour) are not what is looked at
      await page.addStyleTag({ content: '.card, #sale, .sale, .tour, #tour, .toast, #forsale, #openjobs, #hint { display: none !important; }' });
      const shots = [['play', 50, 0], ['above', 160, 0], ['lean', 70, 0.95]];
      for (const [view, h, tilt] of shots) {
        await page.evaluate(([h, tilt, off]) => {
          const g = window.game;
          let [x, y] = g.pos();
          if (off === 'houses') {
            // the spot within 300 m of the start with the most houses within 45 m (by size and height, so the same
            // spot with roofs and without)
            if (!window.housesAt) {
              const seen = new Set();
              const mids = [];
              for (const s of g.world.model.specs) {
                const w = s.whole ?? s.poly;
                if (seen.has(w)) continue;
                seen.add(w);
                const r = w.outer;
                let a = 0;
                for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
                if (Math.abs(a / 2) < 25 || Math.abs(a / 2) > 600 || s.height > 15 || s.minHeight > 0.5) continue;
                mids.push([r.reduce((t, q) => t + q[0], 0) / r.length, r.reduce((t, q) => t + q[1], 0) / r.length]);
              }
              let best = [x, y];
              let most = -1;
              for (const m of mids) {
                if (Math.hypot(m[0] - x, m[1] - y) > 300) continue;
                const n = mids.filter((q) => Math.hypot(q[0] - m[0], q[1] - m[1]) < 45).length;
                if (n > most) [most, best] = [n, m];
              }
              window.housesAt = best;
            }
            [x, y] = window.housesAt;
          } else if (off) [x, y] = off.split(',').map(Number);
          g.director = (dt, f) => ({ ...f, x, y, h, tilt, yaw: Math.PI / 2 });
        }, [h, tilt, off ?? '']);
        await page.waitForTimeout(1800);
        await page.screenshot({ path: `${OUT}/${name}-${tag}-${view}.png` });
      }
      const info = await page.evaluate(() => {
        const m = window.game.world.model;
        const s = m.stats();
        return { buildings: s.buildings, pitched: s.pitched, triangles: s.triangles, roofTriangles: s.roofTriangles, times: m.buildTimes, shapes: m.roofCounts?.shapes, colours: { satellite: m.roofCounts?.satellite, red: m.roofCounts?.satelliteRed } };
      });
      const r = (v) => (typeof v === 'number' ? Math.round(v) : v);
      console.log(`${name} ${tag}: buildings ${info.buildings}, pitched ${info.pitched}, triangles ${info.triangles} (roofs ${info.roofTriangles}), times ms ${JSON.stringify(Object.fromEntries(Object.entries(info.times ?? {}).filter(([k]) => k !== 'since').map(([k, v]) => [k, r(v)])))}`);
      if (info.shapes) console.log(`  shapes ${JSON.stringify(info.shapes)} colours ${JSON.stringify(info.colours)}`);
      if (errors.length) console.log('  errors', errors.slice(0, 3));
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
