// Steps of the preview check (tools/preview-check.mjs) for the change being looked at: they run once the
// city has reached play, at each screen size, and take pictures of what the change shows. Replace them
// with your own change's steps; delete the file for none.
//   export default async (page, { size, place, out, note }) => { … }
//
// Now: tunnels you can drive through. In each place, the tunnels the square has; then a car put on the road
// just short of a portal, driven in and on along the tunnel, and out at the far end if it is in the square.
// Pictures at the mouth, inside (the car shown over the ground as a shadow), and after. The game is stepped
// by hand (`game.update`), so it doesn't depend on how fast the test browser draws.

const PLACES = {
  // the loaded city first (Hamburg), then Monaco's tunnels, then the Gotthard road tunnel's north portal
  ipad: [null, ['monaco', '43.7390,7.4265'], ['goeschenen', '46.6610,8.5885']],
  phone: [['monaco', '43.7390,7.4265']],
};

async function go(page, hash) {
  const url = new URL(page.url());
  url.hash = hash;
  await page.goto('about:blank');
  await page.goto(url.toString());
  await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.getElementById('thin')?.hidden, null, { timeout: 120000 });
  // a village is "thin": play there anyway
  await page.evaluate(() => { if (!document.getElementById('thin')?.hidden) document.getElementById('btn-anyway')?.click(); });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
  await page.waitForTimeout(6000);
}

export default async function steps(page, { size, out, note }) {
  for (const p of PLACES[size] ?? []) {
    const name = p ? p[0] : 'hamburg';
    try {
      if (p) await go(page, p[1]);
      await visit(page, name, size, out, note);
    } catch (e) {
      note(`${name}: failed: ${String(e.message).slice(0, 200)}`);
    }
  }
}

async function visit(page, name, size, out, note) {
  const shot = (what) => page.screenshot({ path: `${out}/${size}-tunnel-${name}-${what}.png`, timeout: 90000 });
  const found = await page.evaluate(() => {
    for (const id of ['coach-skip']) document.getElementById(id)?.click();
    const g = window.game;
    const net = g.world.roads;
    const half = g.world.half - 60;
    const all = net.lines.map((l, i) => ({ l, i })).filter((o) => o.l.tunnel && o.l.drive);
    const portals = [];
    for (const { l, i } of all)
      for (const e of [0, 1]) {
        if (!l.portal[e]) continue;
        const [x, y] = net.point(i, e ? l.len : 0);
        if (Math.abs(x) < half && Math.abs(y) < half) portals.push({ i, e, len: l.len });
      }
    // the longest tunnel with a portal well inside the square
    portals.sort((a, b) => b.len - a.len);
    window.__portal = portals[0] ?? null;
    // the portal with the most others close by, where portals side by side share one face
    const near = (a) => portals.filter((b) => Math.hypot(...[0, 1].map((k) => net.point(a.i, a.e ? net.lines[a.i].len : 0)[k] - net.point(b.i, b.e ? net.lines[b.i].len : 0)[k])) < 30).length;
    window.__busy = portals.map((a) => ({ ...a, n: near(a) })).sort((a, b) => b.n - a.n)[0] ?? null;
    // portals whose mouth lies in from the line's end, past a junction (`RoadLine.mouth`)
    const moved = all.flatMap((o) => [0, 1].filter((e) => o.l.portal[e] && o.l.mouth[e] > 0).map((e) => Math.round(o.l.mouth[e])));
    return { tunnels: all.length, metres: Math.round(all.reduce((a, o) => a + o.l.len, 0)), portals: portals.length, longest: Math.round(portals[0]?.len ?? 0), moved };
  });
  note(`${name}: ${found.tunnels} tunnel pieces, ${found.metres} m in all, ${found.portals} portals in the square; driving the longest (${found.longest} m)`);
  note(`${name}: ${found.moved.length} mouths past a junction, by ${found.moved.join(', ') || '-'} m`);
  if (!found.portals) {
    await shot('none');
    return;
  }
  // a car on the road 30 m short of the portal, pointing in, at 10 m/s
  await page.evaluate(() => {
    const g = window.game;
    const net = g.world.roads;
    const { i, e } = window.__portal;
    const l = net.lines[i];
    const [hx, hy] = net.heading({ line: i, s: e ? l.len : 0, dir: e ? -1 : 1 });
    const [px, py] = net.point(i, e ? l.len : 0);
    if (!g.car) {
      const c = g.cars.filter((c) => (c.driver === 'none' || c.driver === 'ai') && ['sedan', 'sport', 'van'].includes(c.kind))
        .sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
      g.seat(c);
    }
    Object.assign(g.car, { x: px - hx * 30, y: py - hy * 30, th: Math.atan2(hy, hx), vx: hx * 10, vy: hy * 10, hp: 100, under: false });
    window.__log = { frames: 0, under: 0, firstUnder: -1, out: -1, knock: 0, others: 0 };
  });
  // drive: steer at a point 10 m on along the road (the tunnel's, once in it), keep to about 14 m/s
  const drive = (frames) => page.evaluate((frames) => {
    const g = window.game;
    const net = g.world.roads;
    const log = window.__log;
    g.render = false;
    for (let k = 0; k < frames; k++) {
      const c = g.car;
      const n = net.nearest(c.x, c.y, 40, 'drive', false, c.under) ?? net.nearest(c.x, c.y, 40, 'drive');
      let steer = 0;
      if (n) {
        const p = { line: n.line, s: n.s, dir: 1 };
        const [hx, hy] = net.heading(p);
        if (hx * Math.cos(c.th) + hy * Math.sin(c.th) < 0) p.dir = -1;
        const l = net.lines[n.line];
        const [tx, ty] = net.point(n.line, Math.max(0, Math.min(l.len, n.s + p.dir * 10)));
        const err = Math.atan2(Math.sin(Math.atan2(ty - c.y, tx - c.x) - c.th), Math.cos(Math.atan2(ty - c.y, tx - c.x) - c.th));
        steer = Math.max(-1, Math.min(1, err * 2.5));
      }
      const fast = Math.hypot(c.vx, c.vy) > 14;
      g.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: fast ? 0 : 1, steer, brake: false, handbrake: false });
      log.frames++;
      if (c.under) {
        log.under++;
        if (log.firstUnder < 0) log.firstUnder = log.frames;
      } else if (log.firstUnder >= 0 && log.out < 0) log.out = log.frames;
      log.knock = Math.max(log.knock, c.knock);
      log.others = Math.max(log.others, g.cars.filter((o) => o !== c && !o.gone && o.under).length);
    }
    g.render = true;
    g.watch(0);
    return { ...log, under: c0(g), hp: Math.round(g.car.hp) };
    function c0(g) { return g.car.under; }
  }, frames);
  let r = await drive(110);
  await shot('1-mouth');
  r = await drive(90);
  await shot('2-inside');
  note(`${name}: after 4 s, in the tunnel: ${r.under} (in at frame ${r.firstUnder})`);
  // on until out, or 30 s more
  for (let k = 0; k < 6 && (r.out < 0 || r.frames - r.out < 60); k++) r = await drive(250);
  await shot('3-after');
  if (await page.evaluate(() => (window.__busy?.n ?? 0) > 1)) {
    // stand 20 m short of the busiest portal and look
    const n = await page.evaluate(() => {
      const g = window.game;
      const net = g.world.roads;
      const { i, e, n } = window.__busy;
      const l = net.lines[i];
      const [hx, hy] = net.heading({ line: i, s: e ? l.len : 0, dir: e ? -1 : 1 });
      const [px, py] = net.point(i, e ? l.len : 0);
      Object.assign(g.car, { x: px - hx * 20, y: py - hy * 20, th: Math.atan2(hy, hx), vx: 0, vy: 0, under: false });
      for (let k = 0; k < 40; k++) g.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: true, handbrake: false });
      g.watch(0);
      return n;
    });
    await page.waitForTimeout(8000);
    await shot('4-busiest');
    note(`${name}: busiest portal has ${n} portals within 30 m`);
  }
  note(`${name}: ${r.firstUnder < 0 ? 'never went in' : r.out < 0 ? `still in after ${(r.frames * 0.02).toFixed(0)} s` : `through in ${((r.out - r.firstUnder) * 0.02).toFixed(1)} s`}; hardest knock on the walls ${r.knock.toFixed(1)} m/s, car ${r.hp}%; other cars seen down in tunnels at once: ${r.others}`);
}
