// Funiculars on real map tiles, in a browser: each gets its one short, slow car (`FUNICULAR` in cars.ts), lying
// along its slope, up and down and waiting at each end. Lisbon's Glória, Bica and Lavra (the owner, 11 December 2026:
// "maybe you can be inspired by Lisboa?") and the Peak Tram in Hong Kong. The player is kept beside the funicular while the
// game is stepped for three game-minutes (`game.update`, the clock run by hand: see HANDOFF.md on the test browser).
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps a picture of each car, from the game's camera.
// node tools/funicular-test.mjs (PLACE=Hong for one place)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const PLACES = [
  { name: 'Lisbon Gloria', lat: 38.7158, lon: -9.1437 },
  { name: 'Lisbon Bica', lat: 38.7089, lon: -9.1466 },
  { name: 'Lisbon Lavra', lat: 38.7191, lon: -9.1404 },
  { name: 'Hong Kong Peak', lat: 22.2745, lon: 114.1545 },
];
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
let failed = false;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 690 } });
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Never write test saves or counts to the live service.
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  let spot = PLACES[0];
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [spot.lon, spot.lat] }, properties: { name: spot.name, osm_key: 'place', osm_value: 'city' } }] } }));
  const base = server.resolvedUrls.local[0];
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-mode', 'jobs');
    localStorage.setItem('3da-coached', '1');
  });
  // PLACE=<part of a name>: only those places
  for (spot of PLACES.filter((p) => !process.env.PLACE || p.name.includes(process.env.PLACE))) {
    await page.goto(`${base}?try=classic,nochristmas&n=${Math.random()}#${spot.name} funicular test`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    const got = await page.evaluate((spot) => {
      const g = window.game;
      const net = g.world.roads;
      // the funicular's track: its pieces, each with its length and how far it climbs
      const pieces = new Map();
      net.lines.forEach((l, i) => {
        if (!l.funicular) return;
        const p = pieces.get(l.piece) ?? { len: 0, lines: [], short: l.short };
        p.len += l.len;
        p.lines.push(i);
        pieces.set(l.piece, p);
      });
      const list = [...pieces.values()].sort((a, b) => b.len - a.len);
      if (!list.length) return { pieces: [] };
      // the one nearest the place asked for (one square of Lisbon has the Glória, the Bica and the Lavra)
      const [sx, sy] = g.world.proj.toLocal(spot.lon, spot.lat);
      const off = (p) => Math.min(...p.lines.flatMap((i) => net.lines[i].pts.map(([x, y]) => Math.hypot(x - sx, y - sy))));
      const main = list.reduce((a, b) => (off(b) < off(a) ? b : a));
      const along = main.lines.flatMap((i) => net.lines[i].pts);
      const ys = along.map(([x, y]) => g.world.groundY(x, y));
      const rise = Math.max(...ys) - Math.min(...ys);
      // its two ends: the points farthest apart; how far a car gets is measured along the line between them
      let A = along[0];
      let B = along[0];
      for (const p of along) for (const q of along) if (Math.hypot(p[0] - q[0], p[1] - q[1]) > Math.hypot(A[0] - B[0], A[1] - B[1])) [A, B] = [p, q];
      const span = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const ux = (B[0] - A[0]) / span;
      const uy = (B[1] - A[1]) / span;
      const mine = new Set(main.lines);
      const mid = along[Math.floor(along.length / 2)];
      const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
      g.render = false;
      const seen = new Map();
      let wrongTrain = 0;
      let most = 0;
      for (let k = 0; k < 3600; k++) {
        // the player beside the middle of it until a car is on it, then beside the car, so that it stays in view
        const on = g.cars.filter((c) => !c.gone && c.kind === 'train' && mine.has(c.rail?.p.line ?? c.path?.line ?? -1));
        most = Math.max(most, on.length);
        const c0 = on[0];
        g.me.x = (c0 ? c0.x : mid[0]) + 12;
        g.me.y = (c0 ? c0.y : mid[1]) + 12;
        g.update(0.05, idle);
        for (const c of on) {
          if (c.look !== 'funicular') wrongTrain++;
          let s = seen.get(c);
          if (!s) seen.set(c, (s = { len: c.spec.len, fastest: 0, still: 0, longestStill: 0, steepest: 0, steps: 0, lo: Infinity, hi: -Infinity }));
          s.steps++;
          // past its first seconds: the speed it was put down at is not its own
          if (s.steps > 100) s.fastest = Math.max(s.fastest, c.speed);
          s.still = c.speed < 0.05 ? s.still + 0.05 : 0;
          s.longestStill = Math.max(s.longestStill, s.still);
          s.steepest = Math.max(s.steepest, Math.abs((c.mesh.rotation.z * 180) / Math.PI));
          const a = (c.x - A[0]) * ux + (c.y - A[1]) * uy;
          s.lo = Math.min(s.lo, a);
          s.hi = Math.max(s.hi, a);
        }
      }
      g.render = true;
      const cars = [...seen.values()].map((s) => ({ len: s.len, fastest: +s.fastest.toFixed(1), longestStill: +s.longestStill.toFixed(1), steepest: +s.steepest.toFixed(1), seconds: +(s.steps * 0.05).toFixed(0), covered: Math.round(s.hi - s.lo) }));
      return { pieces: list.map((p) => ({ len: Math.round(p.len), short: p.short })), piece: Math.round(main.len), span: Math.round(span), rise: Math.round(rise), cars, wrongTrain, most };
    }, spot);
    console.log(spot.name, JSON.stringify(got));
    // one car at a time, short and slow; the one that ran longest went most of the way (in three minutes, at least
    // 300 m of the Peak's, measured along the straight line between its ends: 437 m on 12 December, its track bending
    // 1,698 m over 1,085) and never stood for good: 8 s at an end, and in Lisbon's narrow streets a while more
    // for whoever is on the track (as a tram, it waits, then edges through: up to 16 s at the Bica)
    const long = got.cars.reduce((a, b) => (b.seconds > (a?.seconds ?? -1) ? b : a), null);
    const ok = got.pieces.length > 0 && got.most === 1 && got.wrongTrain === 0 && got.cars.every((c) => c.len < 10 && c.fastest <= 5.3) && long.covered >= Math.min(0.7 * got.span, 300) && long.longestStill < 30 && long.fastest > 3;
    if (!ok) failed = true;
    console.log(ok ? '  ok' : '  NOT OK');
    if (SHOTS && got.cars.length) {
      // a picture with the car in it: the player beside wherever it is now
      await page.evaluate(() => {
        const g = window.game;
        const c = g.cars.find((o) => !o.gone && o.look === 'funicular');
        if (!c) return;
        const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
        // long enough for the camera to come along
        for (let k = 0; k < 120; k++) {
          g.me.x = c.x + 9 * Math.sin(c.th);
          g.me.y = c.y - 9 * Math.cos(c.th);
          g.update(0.05, idle);
        }
      });
      await page.waitForTimeout(1500);
      // the open jobs' card, which comes a few seconds into a visit, is not what the picture is of
      await page.evaluate(() => document.getElementById('btn-openjobs')?.click());
      await page.screenshot({ path: `${SHOTS}/${spot.name.replace(/ /g, '-')}.png` });
    }
  }
  if (errors.length) {
    console.log('page errors', errors);
    failed = true;
  }
} finally {
  await browser?.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
