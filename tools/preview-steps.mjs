// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the arrow and the pay over the rings keep clear of the boxes and buttons (6 December 2026, the owner's
// "Do 2. Now" on a picture of the arrow half under the house button; `src/arrowClear.ts`). Two scenes on real
// tiles, each with its picture and, in the notes, how much of the arrow lies under a box or a button and
// whether any pay does:
//   1. a ring near the top edge, just under the house button: the arrow used to sit half under the button;
//      now it sits below the ring, pointing up;
//   2. the goal some 260 m north, out of the picture: the arrow at the top edge comes in along its line until
//      it is clear (on a phone, below the cash box, which fills the top middle).
// The car stands on a street; a package's ring is laid where the scene needs it (rings are drawn where
// their place says, each frame).

export default async function steps(page, { size, out, note }) {
  const touch = await page.evaluate(() => document.body.classList.contains('touch'));
  // a tap on a touch screen: a click would turn the game to its mouse-and-keys layout
  const press = async (sel) => {
    const l = page.locator(sel);
    if (await l.isVisible()) {
      await (touch ? l.tap() : l.click());
      await page.waitForTimeout(500);
    }
  };
  await press('#coach-skip');
  for (const scene of ['top-ring', 'top-edge']) {
    const set = await page.evaluate(placeScene, scene);
    // the tour's next card, once in a car
    await press('#coach-skip');
    await page.waitForTimeout(3000);
    const seen = await page.evaluate(measure);
    note(set.error ? `${scene}: ${set.error}` : `${scene}: ${describe(scene, set, seen)}`);
    await page.screenshot({ path: `${out}/${size}-arrow-${scene}.png`, timeout: 180000 });
  }
}

const describe = (scene, set, s) =>
  `${scene === 'top-ring' ? `a ring ${set.metres} m ahead near the top edge, the arrow ${s.rot === '0deg' ? 'below it, pointing up' : `turned ${s.rot}`}` : `the goal ${set.metres} m north, the arrow at ${s.at.join(', ')} px`}; ` +
  `${s.arrowUnder} px² of the arrow under a box or button; ${s.tags} pay shown, ${s.tagsUnder} of them over a box or button`;

/** In the page: the car on a street, the nearest package's ring where the scene wants it, the camera over the car. */
function placeScene(scene) {
  const g = window.game;
  if (!g.car) {
    const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    if (c) g.seat(c);
  }
  if (!g.car) return { error: 'no car to get into' };
  if (!g.pickups.length) return { error: 'no package waiting' };
  const input = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
  // the game moves its camera as it draws (`view`): both stepped, so the camera is over the car
  const settle = (x, y) => {
    for (let i = 0; i < 80; i++) {
      Object.assign(g.car, { x, y, vx: 0, vy: 0, th: 0 });
      g.update(0.02, input);
      g.view(0.02);
    }
    g.camera.updateMatrixWorld();
  };
  const segs = [];
  for (const l of g.world.roads.lines) {
    if (!l.drive || l.bridge || l.tunnel) continue;
    for (let i = 1; i < l.pts.length; i++) segs.push([l.pts[i - 1], l.pts[i]]);
  }
  const onStreet = (x, y) => {
    let best = null;
    for (const [[ax, ay], [bx, by]] of segs) {
      if (Math.min(ax, bx) > x + 10 || Math.max(ax, bx) < x - 10 || Math.min(ay, by) > y + 10 || Math.max(ay, by) < y - 10) continue;
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9)));
      const d = Math.hypot(ax + dx * t - x, ay + dy * t - y);
      if (!best || d < best.d) best = { x: ax + dx * t, y: ay + dy * t, d };
    }
    return best;
  };
  const lay = (m, x, y) => (m.at = g.world.proj.toLngLat(x, y));
  if (scene === 'top-edge') {
    // the car on a street that runs north, south of the middle (so that in a car, where the arrow follows the
    // road, the way goes north too); every package far to the north, the nearest 260 m off
    let car = null;
    const from = (p) => Math.hypot(p[0], p[1] + 150);
    for (const [[ax, ay], [bx, by]] of segs) {
      if (Math.abs(bx - ax) > 0.3 * Math.abs(by - ay) || Math.abs(by - ay) < 20) continue;
      const mid = [(ax + bx) / 2, (ay + by) / 2];
      if (from(mid) < 200 && (!car || from(mid) < from(car))) car = mid;
    }
    if (!car) return { error: 'no street running north near the middle' };
    g.pickups.forEach((m, i) => lay(m, car[0] + i * 20, car[1] + 260 + i * 40));
    settle(car[0], car[1]);
    const t = g.hud().target;
    return { metres: t ? Math.round(t.metres) : null };
  }
  // where the old spot of the arrow (46 px over the ring) would have been half under the house button
  const b = document.querySelector('#btn-estate').getBoundingClientRect();
  const want = [((b.left + b.width / 2 - 26) / innerWidth) * 2 - 1, 1 - ((b.top + b.height / 2 + 46) / innerHeight) * 2];
  const offset = () => {
    const V = g.camera.position.constructor;
    const p = new V(want[0], want[1], 0.5).unproject(g.camera);
    const o = g.camera.position;
    const k = (g.world.groundY(g.car.x, g.car.y) - o.y) / (p.y - o.y);
    return [o.x + (p.x - o.x) * k - g.car.x, -(o.z + (p.z - o.z) * k) - g.car.y];
  };
  settle(g.car.x, g.car.y);
  const off0 = offset();
  // spots on a street for the car, near the middle of the square, with another street where the ring goes
  const spots = [];
  for (const [[ax, ay], [bx, by]] of segs) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
      if (Math.hypot(x, y) > 300) continue;
      const s = onStreet(x + off0[0], y + off0[1]);
      if (s && s.d < 1.5) spots.push({ x, y, c: Math.hypot(x, y) });
    }
  }
  spots.sort((a, b) => a.c - b.c);
  if (!spots.length) return { error: 'no two streets at the right spacing' };
  // the camera stands higher where buildings are tall: measured again with the car there, the ring laid there
  for (const sp of spots.slice(0, 40)) {
    settle(sp.x, sp.y);
    const off = offset();
    const s = onStreet(sp.x + off[0], sp.y + off[1]);
    if (s && s.d < 2) {
      lay(g.pickups[0], s.x, s.y);
      settle(sp.x, sp.y);
      const t = g.hud().target;
      return { metres: t ? Math.round(t.metres) : null };
    }
  }
  return { error: 'no spot found for the ring' };
}

/** In the page: how much of the arrow lies under the boxes and buttons, and how many pay labels show and lie over them. */
function measure() {
  const boxes = [...document.querySelectorAll('#hud > .panel, #minimap, #touch button')]
    .filter((el) => !el.classList.contains('off'))
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width && r.height);
  const under = (r) => boxes.reduce((s, b) => s + Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)) * Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top)), 0);
  const arrow = document.querySelector('#arrow');
  const path = document.querySelector('#arrow path').getBoundingClientRect();
  const tags = [...document.querySelectorAll('#tags div')].filter((el) => !el.hidden).map((el) => el.getBoundingClientRect());
  return {
    rot: arrow.style.getPropertyValue('--rot'),
    at: [Math.round((path.left + path.right) / 2), Math.round((path.top + path.bottom) / 2)],
    arrowUnder: Math.round(under(path)),
    tags: tags.length,
    tagsUnder: tags.filter((r) => under(r) > 0).length,
  };
}
