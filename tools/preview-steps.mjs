// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the tour's first step, getting into the car. The check's browser has not done the tour, so its card
// is up: once the camera has landed, a picture of the card, the ring round the starting car and the Get in
// button; then walked off out of the car's reach (the card says how to walk back); then back, in by the
// button (touch), and the second card.

export default async function steps(page, { size, out, note }) {
  const shot = (name) => page.screenshot({ path: `${out}/${size}-first-${name}.png`, timeout: 90000 });
  const card = () => page.evaluate(() => `${document.getElementById('coach').hidden ? '(no card) ' : ''}${document.getElementById('coach-n').textContent}: ${document.getElementById('coach-text').textContent}`);
  // (the ring is drawn the frame after the card comes up)
  await page.waitForFunction(() => window.game.landed && !document.getElementById('coach').hidden && window.game.startMesh.visible, null, { timeout: 60000 });
  note(`landed: ${await card()}; ring ${await page.evaluate(() => window.game.startMesh.visible)}, Get in button ${await page.evaluate(() => { const b = document.getElementById('btn-action'); return `${b.classList.contains('off') ? 'hidden' : 'shown'}${b.classList.contains('pulse') ? ', pulsing' : ''}`; })}`);
  await shot('1-get-in');
  const home = await page.evaluate(() => { const g = window.game; const at = [g.me.x, g.me.y]; const c = g.startCar; const d = Math.hypot(g.me.x - c.x, g.me.y - c.y) || 1; g.me.x += ((g.me.x - c.x) / d) * 9; g.me.y += ((g.me.y - c.y) / d) * 9; return at; });
  await page.waitForFunction(() => document.getElementById('btn-action').classList.contains('off'), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  note(`walked off: ${await card()}`);
  await shot('2-walked-off');
  await page.evaluate(([x, y]) => { window.game.me.x = x; window.game.me.y = y; }, home);
  await page.waitForFunction(() => !document.getElementById('btn-action').classList.contains('off'), null, { timeout: 60000 });
  await page.locator('#btn-action').tap({ force: true });
  await page.waitForFunction(() => !!window.game.car && document.getElementById('coach-n').textContent.startsWith('2'), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  note(`in the car: ${await card()}`);
  await shot('3-in-the-car');
}
