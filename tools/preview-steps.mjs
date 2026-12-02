// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: what was taken from Svrljig Auto Theft (2 December 2026). The first flat's clock under the cash, the
// pay over each package's ring, and a package for a shop of a kind ("Flour for the bakery") on real map tiles.

export default async function steps(page, { size, out, note }) {
  const shot = (what) => page.screenshot({ path: `${out}/${size}-svrljig-${what}.png`, timeout: 90000 });
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  await page.evaluate(() => {
    const g = window.game;
    const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    if (c) g.seat(c);
  });
  await page.waitForFunction(() => window.game.pickups.length >= 1, null, { timeout: 30000 }).catch(() => {});
  note(`shops of a kind in this square: ${await page.evaluate(() => window.game.world.places.length)}`);
  note(`clock: ${await page.textContent('#movein')}`);
  note(`packages and their pay: ${JSON.stringify(await page.evaluate(() => window.game.pickups.map((m) => m.plan?.pay ?? null)))}`);
  // a little way short of the nearest package, so its ring and pay are in the picture
  const near = () => page.evaluate((off) => {
    const g = window.game;
    const ms = g.pickups.slice().sort((a, b) => {
      const [ax, ay] = g.world.proj.toLocal(a.at.lon, a.at.lat);
      const [bx, by] = g.world.proj.toLocal(b.at.lon, b.at.lat);
      return Math.hypot(ax - g.car.x, ay - g.car.y) - Math.hypot(bx - g.car.x, by - g.car.y);
    });
    const m = ms[0];
    if (!m) return null;
    const [x, y] = g.world.proj.toLocal(m.at.lon, m.at.lat);
    Object.assign(g.car, { x: x - off, y, vx: 0, vy: 0 });
    return m.plan?.pay ?? null;
  }, 12);
  note(`near a package paying ${await near()}`);
  await page.waitForTimeout(2500);
  note(`pay over rings: ${JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#tags div')].filter((d) => !d.hidden).map((d) => d.textContent)))}`);
  await shot('1-pay');
  // through it: the job line says what the package is where it goes to a shop
  await page.evaluate(() => {
    const g = window.game;
    const m = g.pickups.slice().sort((a, b) => {
      const [ax, ay] = g.world.proj.toLocal(a.at.lon, a.at.lat);
      const [bx, by] = g.world.proj.toLocal(b.at.lon, b.at.lat);
      return Math.hypot(ax - g.car.x, ay - g.car.y) - Math.hypot(bx - g.car.x, by - g.car.y);
    })[0];
    if (!m) return;
    const [x, y] = g.world.proj.toLocal(m.at.lon, m.at.lat);
    Object.assign(g.car, { x, y, vx: 0, vy: 0 });
  });
  await page.waitForTimeout(1200);
  note(`on board: ${await page.textContent('#job')} · said: ${await page.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '))}`);
  await shot('2-on-board');
}
