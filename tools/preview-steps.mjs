// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the arrow in a car points the way the road goes next (5 December 2026, from a player on
// r/WebGames). In a car on a street some 300 m from the nearest package, out of the picture: the arrow at
// the screen's edge, with where the way goes next and where the package lies as the crow flies in the notes.
// People being solid to someone on foot is played in tools/arrow-people-test.mjs.

export default async function steps(page, { size, out, note }) {
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  const placed = await page.evaluate(() => {
    const g = window.game;
    if (!g.car) {
      const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
      if (c) g.seat(c);
    }
    if (!g.car || !g.pickups.length) return null;
    const rings = g.pickups.map((m) => g.world.proj.toLocal(m.at.lon, m.at.lat));
    const far = (x, y) => Math.min(...rings.map(([rx, ry]) => Math.hypot(rx - x, ry - y)));
    let best = null;
    for (const l of g.world.roads.lines) {
      if (!l.drive || l.bridge) continue;
      for (const [x, y] of l.pts) {
        const d = far(x, y);
        if (Math.abs(x) < g.world.half - 150 && Math.abs(y) < g.world.half - 150 && d > 260 && d < 420 && (!best || Math.abs(d - 320) < Math.abs(best.d - 320))) best = { x, y, d };
      }
    }
    if (!best) return null;
    Object.assign(g.car, { x: best.x, y: best.y, vx: 0, vy: 0 });
    return Math.round(best.d);
  });
  note(placed === null ? 'no street found some 300 m from a package' : `the car on a street ${placed} m from the nearest package`);
  await page.waitForTimeout(3000);
  const seen = await page.evaluate(() => {
    const t = window.game.hud().target;
    if (!t) return null;
    const deg = (x, y) => Math.round((Math.atan2(x * innerWidth, y * innerHeight) * 180) / Math.PI);
    return { way: t.way ? deg(t.way[0], t.way[1]) : null, straight: deg(t.ndcX, t.ndcY), inView: Math.max(Math.abs(t.ndcX), Math.abs(t.ndcY)) < 0.86, rot: document.querySelector('#arrow').style.getPropertyValue('--rot') };
  });
  note(seen ? `arrow ${seen.rot}: the way ahead ${seen.way ?? 'none'}°, the package as the crow flies ${seen.straight}°${seen.inView ? ' (in the picture: the arrow is over the ring)' : ''}` : 'no goal for the arrow');
  await page.screenshot({ path: `${out}/${size}-arrow-way.png`, timeout: 90000 });
}
