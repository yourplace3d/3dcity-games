// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the arrow keeps clear of the boxes and buttons (6 December 2026, the owner's "Do 2. Now" on a picture
// of the arrow half under the house button; `src/arrowClear.ts`). Two scenes on real tiles, each with its
// picture and, in the notes, how much of the arrow lies under a box or a button:
//   1. a ring near the top edge, just under the house button: the arrow used to sit half under the button;
//      now it sits below the ring, pointing up;
//   2. the goal some 260 m north, out of the picture: the arrow at the top edge comes in along its line until
//      it is clear (on a phone, below the cash box, which fills the top middle).
// The car stands on a street; a package's ring is laid where the scene needs it (rings are drawn where
// their place says, each frame).

export default async function steps(page, { size, out, note }) {
  // pressed from inside the page, as the check presses the menu: no wait for the button to hold still (a tap
  // waited out its 30 s on GitHub), and no pointer, which would turn a touch screen's layout to mouse and keys
  const press = async (sel) => {
    const pressed = await page.evaluate((sel) => {
      const b = document.querySelector(sel);
      if (!b || b.hidden || !b.getClientRects().length || b.closest('[hidden]')) return false;
      b.click();
      return true;
    }, sel);
    if (pressed) await page.waitForTimeout(500);
  };
  // "Skip the tour" takes two taps on a touch screen (13 December 2026): the first only asks. With a mouse the
  // first skips, and the second finds no card to press.
  const skip = async () => {
    await press('#coach-skip');
    await press('#coach-skip');
  };
  // the scenes are of a run of three in the game as it was before the haulage opening (`try=classic`, which a
  // preview reads): the first picture of the check, before these steps, is the game with its opening
  await page.goto(page.url().replace('?check=1', '?check=1&try=classic'));
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
  await skip();
  // The initial screenshot keeps the seasonal game. Boarding the Christmas car takes
  // its tree immediately, so use a normal parcel run for the two movable ring scenes.
  await page.evaluate(() => {
    if (window.game.xmas) window.game.newRun();
  });
  await page.waitForFunction(() => window.game.pickups.length > 0);
  for (const scene of ['top-ring', 'top-edge']) {
    const set = await page.evaluate(placeScene, scene);
    // the tour's next card, once in a car
    await skip();
    await page.waitForTimeout(3000);
    const seen = await page.evaluate(measure);
    note(set.error ? `${scene}: ${set.error}` : `${scene}: ${describe(scene, set, seen)}`);
    await page.screenshot({ path: `${out}/${size}-arrow-${scene}.png`, timeout: 180000 });
  }
}

const describe = (scene, set, s) =>
  `${scene === 'top-ring' ? `a ring ${set.metres} m ahead near the top edge, the arrow ${s.rot === '0deg' ? 'below it, pointing up' : `turned ${s.rot}`}` : `the goal ${set.metres} m north, the arrow at ${s.at.join(', ')} px`}; ` +
  `${s.arrowUnder} px² of the arrow under a box or button`;

/**
 * In the page: the car on a street, the nearest package's ring where the scene wants it, the camera over the car.
 * Cheap on purpose: the game is stepped only until the camera has come to rest, and no way to a ring is worked
 * out (the rings get none, so the arrow points straight at them): in the slow test browser working one out took
 * up to 90 s a frame, and the pictures after it ran out of time.
 */
function placeScene(scene) {
  const g = window.game;
  if (!g.car) {
    const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    if (c) g.seat(c);
  }
  if (!g.car) return { error: 'no car to get into' };
  if (!g.pickups.length) return { error: 'no package waiting' };
  // no way to any ring (`fieldOf` keeps what it has for this part of town)
  for (const m of g.pickups) {
    m.field = null;
    m.fieldIn = g.world;
  }
  const input = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
  // the car put there, and the game stepped until the camera is over it and at its height (`view` moves it)
  const settle = (x, y) => {
    Object.assign(g.cam, { x, y });
    // update already advances the camera. Skip drawing the intermediate frames so the
    // browser can capture the settled view without waiting for hundreds of GPU jobs.
    const render = g.render;
    g.render = false;
    try {
      for (let i = 0; i < 500; i++) {
        Object.assign(g.car, { x, y, vx: 0, vy: 0, th: 0 });
        const h0 = g.cam.h;
        g.update(0.02, input);
        // The initial aerial hold also has a constant height.
        if (g.landed && i >= 5 && Math.abs(g.cam.h - h0) < 0.02 && Math.hypot(g.cam.x - x, g.cam.y - y) < 0.05) break;
      }
    } finally {
      g.render = render;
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
  // Keep the car from collecting a parcel while we measure the camera at each street.
  const measureAt = (x, y) => {
    g.pickups.forEach((m, i) => lay(m, x + i * 20, y + 260 + i * 40));
    settle(x, y);
  };
  if (scene === 'top-edge') {
    // the car on a street south of the middle; every package far to the north, the nearest 260 m off
    let car = null;
    const from = (p) => Math.hypot(p[0], p[1] + 150);
    for (const [[ax, ay], [bx, by]] of segs) {
      const mid = [(ax + bx) / 2, (ay + by) / 2];
      if (from(mid) < 200 && (!car || from(mid) < from(car))) car = mid;
    }
    if (!car) return { error: 'no street near the middle' };
    measureAt(car[0], car[1]);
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
  measureAt(g.car.x, g.car.y);
  const off0 = offset();
  // a spot on a street for the car, near the middle of the square, with another street where the ring goes
  let spot = null;
  for (const [[ax, ay], [bx, by]] of segs) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
      const c = Math.hypot(x, y);
      if (c > 300 || (spot && c >= spot.c)) continue;
      const s = onStreet(x + off0[0], y + off0[1]);
      if (s && s.d < 1.5) spot = { x, y, c };
    }
  }
  if (!spot) return { error: 'no two streets at the right spacing' };
  // the camera stands higher where buildings are tall: measured again with the car there, the ring laid there
  measureAt(spot.x, spot.y);
  const off = offset();
  const s = onStreet(spot.x + off[0], spot.y + off[1]);
  const ring = s && s.d < 2 ? [s.x, s.y] : [spot.x + off[0], spot.y + off[1]];
  lay(g.pickups[0], ring[0], ring[1]);
  settle(spot.x, spot.y);
  const t = g.hud().target;
  return { metres: t ? Math.round(t.metres) : null };
}

/** In the page: where the arrow is, which way it points, and how much of it lies under the boxes and buttons. */
function measure() {
  const boxes = [...document.querySelectorAll('#hud > .panel, #minimap, #touch button')]
    .filter((el) => !el.classList.contains('off'))
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width && r.height);
  const under = (r) => boxes.reduce((s, b) => s + Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)) * Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top)), 0);
  const arrow = document.querySelector('#arrow');
  const path = document.querySelector('#arrow path').getBoundingClientRect();
  return {
    rot: arrow.style.getPropertyValue('--rot'),
    at: [Math.round((path.left + path.right) / 2), Math.round((path.top + path.bottom) / 2)],
    arrowUnder: Math.round(under(path)),
  };
}
