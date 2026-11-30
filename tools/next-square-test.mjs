// The next square, in a browser on real map tiles (Dresden, Prager Straße): driven straight out of the
// square at 15, 30, 40 and 60 m/s, the next one is asked for ahead and is there when it is needed, or soon after
// (a browser without a graphics chip takes some 10 s to build one, a real device a second or two).
// Needs Playwright (see tools/ui-test.mjs).
// node tools/next-square-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const spot = { lat: 51.0445, lon: 13.7355 };
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [spot.lon, spot.lat] }, properties: { name: 'Dresden', osm_key: 'place', osm_value: 'city' } }] } }));
  // map requests still on their way, and when the last one came back
  await page.addInitScript(() => {
    const net = (window.__net = { open: 0, last: 0, n: 0 });
    const real = window.fetch;
    window.fetch = (url, init) => {
      const map = /openfreemap|elevation-tiles|arcgis|esa/.test(String(url));
      if (map) { net.open++; net.n++; }
      return real(url, init).finally(() => { if (map) { net.open--; net.last = performance.now(); } });
    };
  });
  const base = server.resolvedUrls.local[0];
  await page.goto(base);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-mode', 'jobs');
    localStorage.setItem('3da-coached', '1');
  });
  await page.goto(`${base}?n=${Math.random()}#Dresden Prager`);
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
  assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
  await page.waitForFunction(() => game.landed);
  await page.waitForTimeout(3000);
  const results = [];
  for (const [dx, dy, v] of [[1, 0, 15], [0, 1, 30], [-1, 0, 40], [0, -1, 60]]) {
    const got = await page.evaluate(async ([dx, dy, v]) => {
      const frames = [];
      const was = game.world;
      const who = game.car ?? game.me;
      const n0 = __net.n;
      let t = performance.now(), c = game.clock, d = 0, needAt = 0, shown = 0, clockAt = 0;
      // from the middle of the square outwards at a steady speed, the way a drive goes
      await new Promise((done) => {
        const tick = () => {
          const n = performance.now();
          if (game.world !== was) return done();
          frames.push(n - t);
          // by the game's own clock, which a slow browser lets run behind the wall's
          d += v * (game.clock - c);
          c = game.clock;
          t = n;
          who.x = dx * d;
          who.y = dy * d;
          if (d > 450 && !needAt) { needAt = n; clockAt = game.clock; }
          if (!document.querySelector('#next').hidden) shown += frames.at(-1);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      return { at: Math.round(d), late: needAt ? Math.round((game.clock - clockAt) * 10) / 10 : 0, wait: needAt ? Math.round(performance.now() - needAt) : 0, shown: Math.round(shown), requests: __net.n - n0, longest: Math.round(Math.max(...frames)), usual: Math.round(frames.slice().sort((a, b) => a - b)[frames.length >> 1]) };
    }, [dx, dy, v]);
    console.log(`${v} m/s to ${dx},${dy}: the next square came ${got.at} m out, ${got.late} s of play (${got.wait} ms by the wall) after it was needed; the wait was shown for ${got.shown} ms; ${got.requests} map requests; frames usually ${got.usual} ms, longest ${got.longest} ms`);
    results.push(got);
    await page.waitForTimeout(3000);
  }
  // the next square is there by the time it is needed
  assert.ok(results.every((r) => r.shown === 0 && r.late < 1), 'the next square was waited for');
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
