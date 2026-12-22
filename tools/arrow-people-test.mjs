// Two things a player on r/WebGames found (5 December 2026), in a browser on the stand-in map
// (tools/stand-in-map.mjs): someone on foot walked through other people, and the yellow arrow pointed at
// the goal as the crow flies, where the way was only on the little map.
// 1. On foot: walk straight into someone standing still; you stop at them and step round, never through.
// 2. In a car far from the goal: the arrow at the screen's edge points straight at the goal (the owner, 22
//    December 2026, the #142 trial: "it should point directly that helps find the spawned target"). From 5
//    December until then it pointed the way the route goes next (`hud().target.way`), which is still worked
//    out for the way drawn on the street.
// node tools/arrow-people-test.mjs (SHOTS=<folder> for pictures)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'en-GB' });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await fakeMap(page);
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  // a plain visit whatever the day: until 26 December a visit begins with a Christmas run, which lays no open jobs
  const base = server.resolvedUrls.local[0] + '?try=nochristmas';
  await page.goto(base);
  // the tour done and open jobs: nothing on the screen but the game
  await page.evaluate(() => { localStorage.setItem('3da-coached', '1'); localStorage.setItem('3da-mode', 'jobs'); });
  await page.goto(base);
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 30000 });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
  await page.waitForFunction(() => window.game.descent <= 0 && !window.game.rising, null, { timeout: 120000 });
  const shot = (name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png`, timeout: 180000 });

  console.log('1. On foot, straight into someone standing still');
  // the game is stepped here by hand, as tools/camera-test.mjs does: the same input every step
  const held = await page.evaluate(() => ({ held: window.game.held, frozen: window.game.frozen, card: [...document.querySelectorAll('.card, .toast')].filter((e) => e.offsetParent).map((e) => e.id || e.className).slice(0, 4) }));
  console.log('  game state:', JSON.stringify(held));
  const met = await page.evaluate(() => {
    const g = window.game;
    const step = (x, n, each) => {
      for (let i = 0; i < n; i++) {
        g.update(0.02, { moveX: x, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false });
        each?.();
      }
    };
    // which way a step to the right walks, as the camera stands
    const x0 = g.me.x;
    const y0 = g.me.y;
    step(1, 10);
    const dx = g.me.x - x0;
    const dy = g.me.y - y0;
    const len = Math.hypot(dx, dy);
    if (len < 0.3) return { len };
    const [ux, uy] = [dx / len, dy / len];
    // someone 2 m ahead, standing still; everybody else well away
    const p = g.people[0];
    for (const o of g.people) if (o !== p) Object.assign(o, { x: g.me.x - 60 * ux, y: g.me.y - 60 * uy });
    Object.assign(p, { x: g.me.x + 2 * ux, y: g.me.y + 2 * uy, state: 'walk', pace: 0, vx: 0, vy: 0 });
    let closest = Infinity;
    step(1, 120, () => (closest = Math.min(closest, Math.hypot(g.me.x - p.x, g.me.y - p.y))));
    return { len, closest, gap: Math.hypot(g.me.x - p.x, g.me.y - p.y) };
  });
  assert.ok(met.len >= 0.3, `a step walks (moved ${met.len.toFixed(2)} m)`);
  console.log(`  closest ${met.closest.toFixed(2)} m, now ${met.gap.toFixed(2)} m apart`);
  assert.ok(met.closest > 0.55, 'never inside the other person');
  await page.waitForTimeout(800);
  await shot('people-on-foot');

  console.log('2. In a car, far from the goal: the arrow points straight at the goal');
  await page.evaluate(() => {
    const g = window.game;
    const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    g.seat(c);
  });
  await page.waitForFunction(() => window.game.pickups.length >= 1, null, { timeout: 30000 });
  // the car on a street some 300 m from the nearest package, standing still
  const placed = await page.evaluate(() => {
    const g = window.game;
    const rings = g.pickups.map((m) => g.world.proj.toLocal(m.at.lon, m.at.lat));
    const far = (x, y) => Math.min(...rings.map(([rx, ry]) => Math.hypot(rx - x, ry - y)));
    let best = null;
    for (const l of g.world.roads.lines) {
      if (!l.drive) continue;
      for (const [x, y] of l.pts) {
        const d = far(x, y);
        if (Math.abs(x) < g.world.half - 150 && Math.abs(y) < g.world.half - 150 && d > 260 && d < 420 && (!best || Math.abs(d - 320) < Math.abs(best.d - 320))) best = { x, y, d };
      }
    }
    if (!best) return null;
    Object.assign(g.car, { x: best.x, y: best.y, vx: 0, vy: 0 });
    return best;
  });
  assert.ok(placed, 'a street some 300 m from the packages');
  console.log(`  the car ${placed.d.toFixed(0)} m from the nearest package`);
  await page.waitForTimeout(3000);
  const seen = await page.evaluate(() => {
    const h = window.game.hud();
    const arrow = document.querySelector('#arrow');
    return { target: h.target, rot: parseFloat(getComputedStyle(arrow.querySelector('svg')).getPropertyValue('--rot') || arrow.style.getPropertyValue('--rot')), hidden: arrow.hidden, w: innerWidth, h: innerHeight };
  });
  const t = seen.target;
  assert.ok(t, 'the arrow has a goal');
  assert.ok(Math.max(Math.abs(t.ndcX), Math.abs(t.ndcY)) >= 0.86, 'the goal is out of the picture');
  assert.ok(t.way, 'in a car, the way ahead is known (for the way drawn on the street)');
  const wayDeg = (Math.atan2(t.way[0] * seen.w, t.way[1] * seen.h) * 180) / Math.PI;
  const straightDeg = (Math.atan2(t.ndcX * seen.w, t.ndcY * seen.h) * 180) / Math.PI;
  console.log(`  the arrow turns ${seen.rot.toFixed(0)}°: the way ahead ${wayDeg.toFixed(0)}°, the goal as the crow flies ${straightDeg.toFixed(0)}°`);
  assert.ok(Math.abs(((seen.rot - straightDeg + 540) % 360) - 180) < 2, 'the arrow on the screen points straight at the goal');
  await shot('arrow-in-car');

  console.log('3. Back on foot: the arrow points straight at the goal again');
  await page.evaluate(() => {
    const g = window.game;
    Object.assign(g.car, { vx: 0, vy: 0 });
    g.action();
  });
  await page.waitForFunction(() => !window.game.car, null, { timeout: 20000 });
  await page.waitForTimeout(1000);
  const foot = await page.evaluate(() => window.game.hud().target);
  assert.ok(foot && foot.way === null, 'on foot there is no way ahead: straight, as one can cut across');

  assert.deepEqual(errors, [], 'no errors on the page');
  console.log('Arrow and people checks passed');
} finally {
  await browser.close();
  await server.close();
}
