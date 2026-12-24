// Trams keep to the track of their side on double track, in a browser on real map tiles: Augsburg
// (Königsplatz) and Dresden (Postplatz), where traffic keeps right, and Melbourne (Swanston Street), where
// it keeps left. Trams are put on the tracks all around and run for two game-minutes; every second each one
// that has exactly one other track beside it is looked at: is that track on the side it should be?
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps a picture of each place.
// node tools/tram-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const PLACES = [
  { name: 'Augsburg', lat: 48.3656, lon: 10.894, left: false },
  { name: 'Dresden', lat: 51.0507, lon: 13.7337, left: false },
  { name: 'Melbourne', lat: -37.8136, lon: 144.9655, left: true },
];
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Never write test saves to the live service.
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  // the place search answers with the spot to look at
  let spot = PLACES[0];
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [spot.lon, spot.lat] }, properties: { name: spot.name, osm_key: 'place', osm_value: 'city' } }] } }));
  const base = server.resolvedUrls.local[0];
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-mode', 'jobs');
    localStorage.setItem('3da-coached', '1');
  });
  for (spot of PLACES) {
    await page.goto(`${base}?try=classic&n=${Math.random()}#${spot.name} tram test`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    console.log(spot.name);
    const got = await page.evaluate(async () => {
      const g = window.game;
      const net = g.world.roads;
      // the side of a place on a track where another tram track runs beside it: 'L', 'R', or '' for none or
      // both. Looked up here from the lines themselves, not from what the game worked out.
      const beside = (x, y, hx, hy, own) => {
        let left = false;
        let right = false;
        net.each(x, y, 7.5, (line, i) => {
          const l = net.lines[line];
          if (!l.tram) return;
          const n = net.project(line, i, x, y);
          const dx = n.x - x;
          const dy = n.y - y;
          if (n.d < 2.2 || n.d > 7.5 || Math.abs(dx * hx + dy * hy) > 1.5) return;
          if (own && line === own.line && Math.abs(n.s - own.s) < 30) return;
          const [ax, ay] = l.pts[i];
          const [bx, by] = l.pts[i + 1];
          if (Math.abs((bx - ax) * hx + (by - ay) * hy) / (Math.hypot(bx - ax, by - ay) || 1) < 0.94) return;
          if (hx * dy - hy * dx > 0) left = true;
          else right = true;
        });
        return left === right ? '' : left ? 'L' : 'R';
      };
      const out = { leftHand: g.world.leftHand, trackM: 0, toldM: 0, spawned: 0, spawn: { L: 0, R: 0, '': 0 }, run: { L: 0, R: 0, '': 0 }, gone: 0 };
      for (const l of net.lines) {
        if (!l.tram || l.short) continue;
        out.trackM += l.len;
        if (l.railWay) out.toldM += (l.railWay.reduce((a, v) => a + (v ? 1 : 0), 0) / l.railWay.length) * l.len;
      }
      // trams all around, each as the game puts one on the tracks
      const trams = [];
      for (let k = 0; k < 400 && trams.length < 14; k++) {
        const c = g.spawnTraffic('tram', 30, 650);
        if (!c) continue;
        trams.push(c);
        const n = net.nearest(c.x, c.y, 4, 'tram');
        out.spawn[beside(c.x, c.y, Math.cos(c.th), Math.sin(c.th), n)]++;
      }
      out.spawned = trams.length;
      g.render = false;
      const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
      for (let t = 0; t < 120 * 30; t++) {
        g.update(1 / 30, idle);
        if (t % 30 === 0) {
          for (const c of g.cars) {
            if (c.kind !== 'tram' || c.gone || c.speed < 1) continue;
            const n = net.nearest(c.x, c.y, 4, 'tram');
            out.run[beside(c.x, c.y, Math.cos(c.th), Math.sin(c.th), n)]++;
          }
        }
        if (t % 60 === 0) await new Promise((r) => setTimeout(r, 0));
      }
      out.gone = trams.filter((c) => c.gone).length;
      g.render = true;
      g.watch(0);
      return out;
    });
    // keeping right, the other track is on a tram's left; keeping left, on its right
    const good = spot.left ? 'R' : 'L';
    const bad = spot.left ? 'L' : 'R';
    console.log(`  ${Math.round(got.trackM)} m of tram track, ${Math.round((got.toldM / Math.max(1, got.trackM)) * 100)} % of it one of two side by side`);
    console.log(`  ${got.spawned} trams put on: ${got.spawn[good]} on the track of their side, ${got.spawn[bad]} on the other, ${got.spawn['']} on single track`);
    console.log(`  two minutes on (${got.gone} of them gone): ${got.run[good]} tram-seconds on the track of their side, ${got.run[bad]} on the other, ${got.run['']} on single track or at points`);
    assert.equal(got.leftHand, spot.left, 'the side traffic keeps to');
    assert.ok(got.spawned >= 6 && got.spawn[good] >= 4, 'trams on double track');
    assert.equal(got.spawn[bad], 0, 'no tram set off on the wrong track');
    assert.ok(got.run[bad] <= (got.run[good] + got.run[bad]) * 0.03, 'trams keep to the track of their side');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/tram-${spot.name}.png` });
  }
  assert.deepEqual(errors, [], 'no page errors');
  console.log('ok');
} finally {
  await browser?.close();
  await server.close();
}
