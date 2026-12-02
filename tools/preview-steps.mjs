// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: subway entrances on the pavement, not in the road (game/subwaySign.ts, entranceSpot). Seoul by City
// Hall, where a stairwell stood in the lanes: the camera looks straight down on the entrances nearest the
// hall, and the note says how many of the square's entrances still touch a street.

const HALL = { lat: 37.5663, lon: 126.9779 };

export default async function steps(page, { size, out, note }) {
  const base = new URL(page.url());
  base.search = '?check=1';
  base.hash = 'Seoul';
  await page.goto('about:blank');
  await page.goto(String(base));
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.getElementById('thin')?.hidden, null, { timeout: 120000 });
  await page.evaluate(() => { if (!document.getElementById('thin')?.hidden) document.getElementById('btn-anyway')?.click(); });
  await page.waitForTimeout(6000);
  const spots = await page.evaluate(({ lat, lon }) => {
    const w = window.game.world;
    const [hx, hy] = w.proj.toLocal(lon, lat);
    // the stairwells as drawn: the second instanced shape of each entrance group is the well
    const wells = [];
    w.signs.traverse((o) => {
      if (!o.isInstancedMesh || o.geometry.type !== 'PlaneGeometry' || !o.material.map || o.material.transparent) return;
      const m = new o.matrix.constructor();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        wells.push([m.elements[12], -m.elements[14]]);
      }
    });
    // how many still stand on a street's lanes
    let onRoad = 0;
    for (const [x, y] of wells) {
      const n = w.roads.nearest(x, y, 40, 'drive');
      if (n && n.d < w.roads.lines[n.line].w / 2) onRoad++;
    }
    wells.sort((a, b) => Math.hypot(a[0] - hx, a[1] - hy) - Math.hypot(b[0] - hx, b[1] - hy));
    return { hall: [hx, hy], wells: wells.length, onRoad, near: wells.slice(0, 3) };
  }, HALL);
  note(`Seoul: ${spots.wells} stairwells, ${spots.onRoad} on a street's lanes`);
  let k = 0;
  for (const [x, y] of spots.near) {
    k++;
    await page.evaluate(({ x, y }) => { window.game.director = () => ({ x, y, h: 70, yaw: 0, tilt: 0 }); }, { x, y });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${size}-subway-${k}.png`, timeout: 90000 });
  }
  await page.evaluate(() => { window.game.director = null; });
}
