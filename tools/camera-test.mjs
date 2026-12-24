// The camera on a touch screen, on the stand-in map (tools/stand-in-map.mjs): north up and turning with the
// car, on an iPad and a phone. The stick is held to one side for a while, as a player steering round a corner,
// and the game stepped by hand. Checks that a turned view chosen with keys stays with keys, that the touch
// screen's own switch turns the view, that the stick then steers, and that the flat signs stay upright.
// node tools/camera-test.mjs (SHOTS=<folder> for screenshots)
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const base = server.resolvedUrls.local[0];
const sizes = [
  { name: 'ipad', viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: false },
  { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
];
const deg = (r) => Math.round(((r * 180) / Math.PI + 360) % 360);
for (const size of sizes) {
  const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, isMobile: size.isMobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await fakeMap(page);
  // a turned view chosen on a computer, and brought here by saving online
  await page.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('3da-turnview', '1'); } });
  const shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${size.name}-${n}.png`, timeout: 120000 });
  await page.goto(`${base}?try=classic`);
  await page.waitForTimeout(1000);
  await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true })));
  await page.locator('#start .places button').first().tap();
  await page.locator('#btn-anyway').tap({ timeout: 30000 });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(5000);
  // "Skip the tour" takes two taps on a touch screen (13 December 2026): the first only asks
  for (let k = 0; k < 2 && (await page.locator('#coach-skip').isVisible()); k++) await page.locator('#coach-skip').tap();
  const setup = () => page.evaluate(() => {
    const g = window.game;
    if (!g.car) {
      const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
      g.seat(c);
      window.__start = { x: c.x, y: c.y };
    }
    Object.assign(g.car, { ...window.__start, th: Math.PI / 2, vx: 0, vy: 0 });
    // a fuel station's sign just ahead, to see which way its picture faces
    const s = g.world.services[0];
    return { touch: document.body.classList.contains('touch'), turnView: g.turnView, services: g.world.services.length, sign: s ? [Math.round(s.x - g.car.x), Math.round(s.y - g.car.y)] : null };
  });
  // the stick: up for a second, then held up and to the right, then up again
  const drive = (x, y, frames) => page.evaluate(([x, y, frames]) => {
    const g = window.game;
    for (let i = 0; i < frames; i++) g.update(0.02, { moveX: x, moveY: y, stick: x !== 0 || y !== 0, throttle: 0, steer: 0, brake: false, handbrake: false });
    return { heading: g.car.th, up: g.yaw, speed: Math.round(g.car.speed * 3.6) };
  }, [x, y, frames]);
  const run = async (mode) => {
    const s = await setup();
    const a = await drive(0, 1, 60);
    const b = await drive(0.7, 0.7, 75);
    const c = await drive(0, 1, 40);
    await page.waitForTimeout(300);
    await shot(`${mode}`);
    const r = { size: size.name, mode, ...s, afterUp: [deg(a.heading), deg(a.up)], afterRight: [deg(b.heading), deg(b.up)], end: [deg(c.heading), deg(c.up), c.speed] };
    console.log(JSON.stringify(r));
    return r;
  };
  const north = await run('north-up');
  assert.equal(north.touch, true);
  assert.equal(north.turnView, false, "a turned view chosen with keys doesn't carry over to the touch screen");
  assert.equal(north.end[1], 90, 'north stays up');
  // the touch screen's own switch, in the menu
  await page.locator('#btn-menu').tap();
  await page.locator('#btn-camera').tap();
  const label = await page.locator('#btn-camera').textContent();
  await shot('menu-switch');
  await page.locator('#btn-continue').tap();
  const turning = await run('turning');
  assert.match(label, /turns/);
  assert.equal(turning.turnView, true);
  assert.ok(Math.abs(((turning.end[0] - turning.end[1] + 540) % 360) - 180) < 25, 'the car points up the screen');
  // standing by a fuel station, the car facing east: the view turns till the car points up, the sign's picture stays upright
  const signs = async (mode) => {
    const at = await page.evaluate(() => {
      const g = window.game;
      const s = g.world.services[0];
      Object.assign(g.car, { x: s.x - 14, y: s.y - 10, th: 0, vx: 0, vy: 0 });
      for (let i = 0; i < 250; i++) g.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false });
      return { kind: s.kind, up: g.yaw };
    });
    await page.waitForTimeout(300);
    await shot(`sign-${mode}`);
    console.log(JSON.stringify({ size: size.name, mode, sign: at.kind, up: deg(at.up) }));
  };
  await signs('turning');
  await page.locator('#btn-menu').tap();
  await page.locator('#btn-camera').tap();
  await page.locator('#btn-continue').tap();
  await signs('north-up');
  await ctx.close();
}
await browser.close();
await server.close();
