// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: the route keeps to one-way streets. In Dresden on Wilsdruffer Straße, which the map has as two one-way
// carriageways with the tram tracks between (where a player reported it): in a car on one carriageway, the way
// to a place on the other one, and to a place behind the car on its own. Each note gives the route's length and
// how many metres of it run against a one-way street (none, where the map has a way round). The game is
// stepped by hand (`game.update`), so it doesn't depend on how fast the test browser draws.

const SPOT = { lat: 51.0498, lon: 13.74 };

export default async function steps(page, { size, out, note }) {
  const shot = (name) => page.screenshot({ path: `${out}/${size}-route-${name}.png`, timeout: 90000 });
  // the place search answers with the spot on Wilsdruffer Straße
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [SPOT.lon, SPOT.lat] }, properties: { name: 'Dresden', osm_key: 'place', osm_value: 'city' } }] } }));
  await page.goto(`${new URL(page.url()).origin}${new URL(page.url()).pathname}?check=1&n=${Date.now()}#Dresden`);
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status')?.classList.contains('error'), null, { timeout: 120000 });
  if ((await page.evaluate(() => document.body.dataset.screen)) !== 'play') {
    note(`Dresden did not load: ${await page.evaluate(() => document.querySelector('#status')?.textContent ?? '')}`);
    return;
  }
  const found = await page.evaluate((SPOT) => {
    for (const id of ['coach-skip']) document.getElementById(id)?.click();
    const g = window.game;
    const net = g.world.roads;
    const [cx, cy] = g.world.proj.toLocal(SPOT.lon, SPOT.lat);
    // the two carriageways: one-way streets within 60 m of the spot that run opposite ways
    const near = new Map();
    net.each(cx, cy, 60, (line, seg) => {
      const l = net.lines[line];
      if (!l.traffic || !l.oneway) return;
      const n = net.project(line, seg, cx, cy);
      if (n.d <= 60 && (!near.get(line) || n.d < near.get(line).d)) near.set(line, n);
    });
    const ways = [...near.values()].map((n) => ({ ...n, h: net.heading({ line: n.line, s: n.s, dir: net.lines[n.line].oneway }) })).sort((p, q) => p.d - q.d);
    const a = ways[0];
    const b = a && ways.find((w) => w.h[0] * a.h[0] + w.h[1] * a.h[1] < -0.8);
    if (!a || !b) return null;
    const c = g.cars.filter((c) => c.driver === 'none' || c.driver === 'ai').filter((c) => ['sedan', 'sport', 'van'].includes(c.kind))
      .sort((p, q) => Math.hypot(p.x - g.me.x, p.y - g.me.y) - Math.hypot(q.x - g.me.x, q.y - g.me.y))[0];
    g.seat(c);
    // on the first carriageway, facing the way it goes
    Object.assign(g.car, { x: a.x, y: a.y, th: Math.atan2(a.h[1], a.h[0]), vx: 0, vy: 0 });
    g.showRoute = true;
    // how many metres of a route run against a one-way street
    window.__against = (pts) => {
      let m = 0;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1];
        const [bx, by] = pts[i];
        const len = Math.hypot(bx - ax, by - ay);
        if (len < 0.5) continue;
        let wrong = false;
        net.each((ax + bx) / 2, (ay + by) / 2, 1, (line, seg) => {
          const l = net.lines[line];
          if (!l.drive || !l.oneway || net.project(line, seg, (ax + bx) / 2, (ay + by) / 2).d > 0.3) return;
          const [px, py] = l.pts[seg];
          const [qx, qy] = l.pts[seg + 1];
          if ((((qx - px) * (bx - ax) + (qy - py) * (by - ay)) / (Math.hypot(qx - px, qy - py) * len)) * l.oneway < -0.7) wrong = true;
        });
        if (wrong) m += len;
      }
      return m;
    };
    // the goals: 150 m on along the other carriageway (behind the car, across the tracks), and 60 m behind
    // the car on its own
    return { other: [b.x + b.h[0] * 150, b.y + b.h[1] * 150], behind: [a.x - a.h[0] * 60, a.y - a.h[1] * 60] };
  }, SPOT);
  if (!found) {
    note('no two carriageways found at the spot');
    return;
  }
  const lay = (to) => page.evaluate(([x, y]) => {
    const g = window.game;
    const net = g.world.roads;
    g.guide = { x, y };
    // the picture is drawn once at the end: a real city in software graphics is slow to draw
    g.render = false;
    // long enough for the camera to come to the car
    for (let i = 0; i < 150; i++) g.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: true, handbrake: true });
    g.render = true;
    g.watch(0);
    const f = net.field(x, y);
    const r = f && net.route(f, g.car.x, g.car.y);
    return r ? `${Math.round(r.metres)} m by road (${Math.round(Math.hypot(x - g.car.x, y - g.car.y))} m away), ${Math.round(window.__against(r.pts))} m of it against a one-way street` : 'no route';
  }, to);
  note(`to a place on the other carriageway: ${await lay(found.other)}`);
  await shot('1-other-carriageway');
  note(`to a place 60 m behind the car on its own carriageway: ${await lay(found.behind)}`);
  await shot('2-behind');
}
