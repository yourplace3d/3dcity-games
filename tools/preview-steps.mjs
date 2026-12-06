// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the doorbell (6 December 2026, the owner's design). A building of the player's some way from the start;
// during a run of three, with a package on board, its tenants ring: nothing shows while the run is on (the owner,
// having played it). The run put down for the open jobs: the ding-dong, the bell, and their note with "Go there
// now" on it. Tapped: the package goes, and the arrow is the door's. Near the door the tenant waits in a green
// ring; stopped there, their words, then their card. The whole of it, the run finished and its result closed,
// the friends' ring for a party too, is played in tools/doorbell-test.mjs on the stand-in map.

export default async function steps(page, { size, out, note }) {
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  const shot = (name) => page.screenshot({ path: `${out}/${size}-${name}.png`, timeout: 90000 });
  const home = await page.evaluate(() => {
    const g = window.game;
    const homes = window.homes;
    if (!homes || !window.doorbell) return null;
    if (!g.car) {
      const c = g.cars.filter((c) => c.driver === 'none').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
      if (c) g.seat(c);
    }
    const [px, py] = g.pos();
    const lot = [...g.world.lots].filter((l) => Math.hypot(l.x - px, l.y - py) > 250 && Math.hypot(l.x - px, l.y - py) < 600 && Math.max(Math.abs(l.x), Math.abs(l.y)) < g.world.half - 150).sort((a, b) => b.units - a.units)[0];
    if (!lot) return null;
    const ll = g.world.proj.toLngLat(lot.x, lot.y);
    const h = { id: lot.id, lat: ll.lat, lon: ll.lon, kind: 'building', paid: 9000, rent: 420, street: lot.street || '', place: '', at: Date.now() - 30 * 86400000 };
    homes.homes.homes.push(h);
    homes.reno = { stage: 'done' };
    homes.enter(g.world);
    g.newRun();
    return { street: h.street, metres: Math.round(Math.hypot(lot.x - px, lot.y - py)) };
  });
  if (!home) {
    note('no building found for a home some 250 to 600 m from the start');
    return;
  }
  note(`a building of the player's on ${home.street || 'a street with no name'}, ${home.metres} m from the start`);
  await page.waitForFunction(() => window.game.pickups.length >= 1, null, { timeout: 60000 }).catch(() => undefined);
  await page.evaluate(() => window.game.pickups.length && window.game.take(window.game.pickups[0]));
  // the tenants ring during the run: nothing shows
  await page.evaluate(() => window.homes.beginDispute(window.homes.homes.homes.at(-1), false));
  await page.waitForTimeout(5000);
  const quiet = await page.evaluate(() => document.querySelector('#btn-bell').hidden);
  note(quiet ? 'during the run: no bell' : 'during the run: the bell showed (it should wait)');
  await shot('doorbell-quiet-in-run');
  // the run put down for the open jobs, the package kept: the bell rings
  await page.evaluate(() => {
    window.game.run.over = true;
  });
  const rang = await page.waitForFunction(() => !document.querySelector('#btn-bell').hidden && document.querySelector('#toasts .bell-go'), null, { timeout: 60000 }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  const s1 = await page.evaluate(() => ({ job: !!window.game.job, line: [...document.querySelectorAll('#toasts > *')].map((t) => t.innerText.replace(/\n+/g, ' / ')).join(' | ') }));
  note(rang ? `the bell rang: package on board ${s1.job}; "${s1.line}"` : 'the bell did not show');
  await shot('doorbell-rings');
  if (!rang) return;
  // tapped, on their note
  await page.locator('#toasts .bell-go').click();
  await page.waitForTimeout(1500);
  const s2 = await page.evaluate(() => ({ run: !window.game.run.over, job: !!window.game.job, target: window.game.hud().target?.kind, line: document.querySelector('#job').innerText }));
  note(`tapped: run on ${s2.run}, package on board ${s2.job}, the arrow's goal ${s2.target}; the line "${s2.line}"`);
  await shot('doorbell-tapped');
  // near the door, then stopped at it
  const near = await page.evaluate(() => {
    const g = window.game;
    const d = window.doorbell.waiting?.door;
    if (!d) return null;
    const [dx, dy] = g.world.proj.toLocal(d.lon, d.lat);
    const n = g.world.roads.nearest(dx, dy, 200, 'traffic');
    if (!n) return null;
    const [rx, ry] = g.world.roads.point(n.line, n.s);
    // some 45 m back along the street from the spot by the door
    const len = g.world.roads.lines[n.line].len;
    const [bx, by] = g.world.roads.point(n.line, n.s > 50 ? n.s - 45 : Math.min(len, n.s + 45));
    Object.assign(g.car ?? g.me, { x: bx, y: by, vx: 0, vy: 0 });
    return [rx, ry, Math.round(Math.hypot(dx - rx, dy - ry))];
  });
  if (!near) {
    note('no door found for the home');
    return;
  }
  note(`the door is ${near[2]} m from the street`);
  await page.waitForTimeout(2500);
  await shot('doorbell-on-the-way');
  await page.evaluate(([rx, ry]) => Object.assign(window.game.car ?? window.game.me, { x: rx, y: ry, vx: 0, vy: 0 }), near);
  const met = await page.waitForFunction(() => document.querySelector('.msg[data-who="tenants"]'), null, { timeout: 30000 }).then(() => true, () => false);
  await page.waitForTimeout(600);
  note(met ? 'at the door: their words on their note' : 'stopped by the door: no meeting (the door may be further than 30 m from the street)');
  await shot('doorbell-at-the-door');
  if (!met) return;
  await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 30000 }).catch(() => undefined);
  await page.waitForTimeout(600);
  await shot('doorbell-card');
}
