// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the way back to a game from before the move to mindmacher.com (4 December 2026). Back on the start
// screen, the line for a browser with no home here ("Played before 29 November? …") in view. What its link
// does is played in tools/bring-test.mjs: a preview has a store of its own and takes no game over.

export default async function steps(page, { size, out, note }) {
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  await page.locator('#btn-menu').click();
  await page.locator('#btn-city').click();
  await page.waitForFunction(() => document.body.dataset.screen === 'start', null, { timeout: 30000 });
  const line = page.locator('#bring');
  const hidden = await line.isHidden();
  note(`the line: ${hidden ? 'not shown' : (await line.textContent()).trim()}`);
  if (!hidden) await line.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${size}-bring-line.png`, timeout: 90000 });
}
