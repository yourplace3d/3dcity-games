// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the rocks (10 December 2026; `src/game/rocks.ts`). The check's own city has none, as a town stays as it
// is, so the page goes on to the Gotthard pass, where the old road climbs through bare rock and scree. A picture
// from straight above and a leaned-back one where the rocks stand thickest near the start, then the same two
// without them (`?try=norocks`); in the notes, how many rocks the square has, their triangles, and the time to
// place them and to build their meshes.

const GOTTHARD = '46.546,8.565';

export default async function steps(page, { size, out, note }) {
  const here = new URL(page.url());
  let spot = null;
  for (const label of ['rocks', 'norocks']) {
    await page.goto(`${here.origin}${here.pathname}?try=nosnow,nochristmas${label === 'norocks' ? ',norocks' : ''}&n=${Math.random()}#${GOTTHARD}`);
    // few houses up there: the game asks first whether to play there anyway
    const playing = () => page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 });
    const first = await Promise.race([playing().then(() => 'play'), page.locator('#btn-anyway').click({ timeout: 240000 }).then(() => 'anyway').catch(() => 'none')]);
    if (first !== 'play') await playing();
    for (let i = 0; i < 40 && !(await page.evaluate(() => window.game.landed)); i++) await page.waitForTimeout(2000);
    if (label === 'rocks') {
      const seen = await page.evaluate(findRocks);
      spot = seen.spot;
      note(seen.told ? `the Gotthard pass: ${seen.told.count} rocks, ${seen.told.triangles} triangles in all, placed in ${seen.told.placeMs} ms and their ${seen.told.draws} meshes built in ${seen.told.meshMs} ms` : 'the Gotthard pass: no rocks');
    } else {
      note(`without them (?try=norocks): ${await page.evaluate(() => (window.game.world.signs.children.some((o) => o.name === 'rocks') ? 'rocks all the same' : 'none'))}`);
    }
    const at = spot ?? (await page.evaluate(() => ({ x: window.game.me.x, y: window.game.me.y })));
    for (const [tag, h, tilt, dy] of [['above', 150, 0, 0], ['low', 60, 0.95, -55]]) {
      await page.evaluate(([x, y, h, tilt]) => (window.game.director = () => ({ x, y, h, tilt, yaw: Math.PI / 2 })), [at.x, at.y + dy, h, tilt]);
      await page.waitForTimeout(4000);
      await page.screenshot({ path: `${out}/${size}-rocks-${tag}${label === 'norocks' ? '-without' : ''}.png`, timeout: 180000 });
    }
  }
}

/** In the page: what the square says of its rocks, and the 60 m circle with the most of them within 650 m of the player. */
function findRocks() {
  const g = window.game;
  const group = g.world.signs.children.find((o) => o.name === 'rocks');
  const pts = [];
  for (const mesh of group?.children ?? []) {
    if (!mesh.geometry.getAttribute('color')) continue; // the shade beside them
    const m = mesh.instanceMatrix.array;
    for (let k = 0; k < mesh.count; k++) pts.push([m[k * 16 + 12], -m[k * 16 + 14], Math.hypot(m[k * 16], m[k * 16 + 1], m[k * 16 + 2])]);
  }
  let spot = null;
  for (const [x, y] of pts) {
    if (Math.hypot(x - g.me.x, y - g.me.y) > 650) continue;
    let n = 0;
    for (const [ox, oy, w] of pts) if (Math.hypot(ox - x, oy - y) < 60) n += 1 + w / 4;
    if (!spot || n > spot.n) spot = { x, y, n };
  }
  return { told: g.world.model.rocks ?? null, spot };
}
