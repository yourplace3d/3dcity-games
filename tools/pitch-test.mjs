// Sports grounds on real map tiles, in a browser: the turf lies on the ground everywhere (a car driven
// onto a field on a slope sank under it before the ground was laid level), and is never under it.
// Needs Playwright (see tools/ui-test.mjs).
// node tools/pitch-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const PLACES = [
  { name: 'Dresden Ostragehege', lat: 51.0536, lon: 13.7185 },
  { name: 'San Francisco Golden Gate Park', lat: 37.7694, lon: -122.4862 },
  { name: 'Stuttgart Neckarpark', lat: 48.7915, lon: 9.2175 },
  { name: 'Lisbon Estádio da Luz', lat: 38.7527, lon: -9.1847 },
];
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  let spot = PLACES[0];
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [spot.lon, spot.lat] }, properties: { name: spot.name, osm_key: 'place', osm_value: 'city' } }] } }));
  const base = server.resolvedUrls.local[0];
  await page.goto(base);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-mode', 'jobs');
    localStorage.setItem('3da-coached', '1');
  });
  let total = 0;
  for (spot of PLACES) {
    await page.goto(`${base}?n=${Math.random()}#${spot.name}`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    const got = await page.evaluate(() => {
      const w = game.world;
      let meshes = 0, verts = 0, under = 0, worst = 0, lowest = Infinity;
      w.signs.traverse((o) => {
        const m = o.material;
        if (!o.isMesh || !m || m.polygonOffsetFactor !== -2 || !o.geometry.getAttribute('color')) return;
        meshes++;
        const p = o.geometry.getAttribute('position');
        // each turf vertex lies 4 cm over the ground, the chalk and clay higher: the turf is the lowest layer
        for (let i = 0; i < p.count; i++) {
          const d = p.getY(i) - w.groundY(p.getX(i), -p.getZ(i));
          verts++;
          if (d < 0.02) under++;
          lowest = Math.min(lowest, d);
          if (d > 0.3) worst = Math.max(worst, d);
        }
      });
      return { meshes, verts, under, worst: Math.round(worst * 100) / 100, lowest: Math.round(lowest * 1000) / 1000 };
    });
    console.log(`${spot.name}: ${got.meshes} pitch shapes, ${got.verts} vertices; ${got.under} not over the ground; lowest ${got.lowest} m over it; highest above the chalk ${got.worst} m`);
    assert.equal(got.under, 0, `${spot.name}: turf under the ground`);
    total += got.verts;
  }
  assert.ok(total > 0, 'no pitch was found in any of the places');
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
