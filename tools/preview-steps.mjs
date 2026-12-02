// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the camera on a touch screen (2 December). A turned view chosen with keys no longer carries over to
// the touch screen; the touch screen has its own switch in the ☰ menu. Pictures: north up, then turning
// with the car after the stick is held to one side, each by the nearest fuel, fire or police sign.

const deg = (r) => Math.round(((r * 180) / Math.PI + 360) % 360);

export default async function steps(page, { size, out, note }) {
  const shot = (what) => page.screenshot({ path: `${out}/${size}-camera-${what}.png`, timeout: 90000 });
  // a turned view chosen on a computer, brought here by saving online
  await page.evaluate(() => localStorage.setItem('3da-turnview', '1'));
  await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true })));
  const place = () => page.evaluate(() => {
    const g = window.game;
    if (!g.car) {
      const c = g.cars.filter((c) => (c.driver === 'none' || c.driver === 'ai') && ['sedan', 'sport', 'van'].includes(c.kind))
        .sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
      g.seat(c);
    }
    const s = [...g.world.services].sort((a, b) => Math.hypot(a.x - g.car.x, a.y - g.car.y) - Math.hypot(b.x - g.car.x, b.y - g.car.y))[0];
    if (s) Object.assign(g.car, { x: s.x - 12, y: s.y - 8 });
    Object.assign(g.car, { th: 0.5, vx: 0, vy: 0 });
    for (let i = 0; i < 250; i++) g.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false });
    return { sign: s?.kind ?? 'none', turnView: g.turnView, up: g.yaw };
  });
  const a = await place();
  await page.waitForTimeout(2500);
  note(`north up: kept turn view from keys ignored = ${!a.turnView}, up ${deg(a.up)}° (90 is north), by ${a.sign}`);
  await shot('1-north-up');
  await page.tap('#btn-menu');
  await page.tap('#btn-camera');
  note(`the switch on the touch screen: ${await page.textContent('#btn-camera')}`);
  await shot('2-switch');
  await page.tap('#btn-continue');
  const b = await place();
  await page.waitForTimeout(2500);
  note(`turning: up ${deg(b.up)}° (the car's nose at 29°), by ${b.sign}`);
  await shot('3-turning');
}
