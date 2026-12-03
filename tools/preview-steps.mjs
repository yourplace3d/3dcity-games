// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the first play for the launch (3 December 2026). The run's three rings with the chosen one flashing
// white and bigger, one steady yellow arrow, and the smaller station badges.

export default async function steps(page, { size, out, note }) {
  const shot = (what) => page.screenshot({ path: `${out}/${size}-launch-${what}.png`, timeout: 90000 });
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  await page.evaluate(() => {
    const g = window.game;
    const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    if (c) g.seat(c);
  });
  await page.waitForFunction(() => window.game.pickups.length >= 1, null, { timeout: 30000 }).catch(() => {});
  note(`rings: ${await page.evaluate(() => window.game.pickups.length)}, arrow: ${await page.evaluate(() => getComputedStyle(document.querySelector('#arrow path')).fill)}`);
  await page.waitForTimeout(2000);
  await shot('1-rings');
}
