// The route and one-way streets, in a browser on real map tiles (Dresden): on Wilsdruffer Straße, which the
// map has as two one-way carriageways, a route each way keeps to the carriageway that goes its way; there and
// around the Hauptbahnhof no route between a few hundred pairs of places runs against a one-way street where
// the map has a way that doesn't. Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps a picture
// of each place with a route laid.
// node tools/route-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const PLACES = [
  { name: 'Wilsdruffer', lat: 51.0498, lon: 13.74, twin: true },
  { name: 'Hauptbahnhof', lat: 51.0405, lon: 13.732 },
];
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Never write test saves to the live service.
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  // the place search answers with the spot to look at
  let spot = PLACES[0];
  await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ geometry: { coordinates: [spot.lon, spot.lat] }, properties: { name: 'Dresden', osm_key: 'place', osm_value: 'city' } }] } }));
  const base = server.resolvedUrls.local[0];
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-mode', 'jobs');
    localStorage.setItem('3da-coached', '1');
  });
  for (spot of PLACES) {
    await page.goto(`${base}?try=classic&n=${Math.random()}#Dresden ${spot.name}`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    console.log(`Dresden, ${spot.name}`);
    const got = await page.evaluate((spot) => {
      const net = game.world.roads;
      const [cx, cy] = game.world.proj.toLocal(spot.lon, spot.lat);
      // how many metres of a route run against a one-way street: each leg, where it lies on one
      const against = (pts) => {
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
            const dot = (((qx - px) * (bx - ax) + (qy - py) * (by - ay)) / (Math.hypot(qx - px, qy - py) * len)) * l.oneway;
            if (dot < -0.7) wrong = true;
          });
          if (wrong) m += len;
        }
        return m;
      };
      // whether the map has a way from one place to another that keeps to the one-way streets: a search of
      // its own over the network's graph, from the car's place forwards
      const legal = (from, to) => {
        const ok = (line, way) => way === 0 || !net.lines[line].oneway || net.lines[line].oneway === way;
        const [gp, gq] = net.around(to.line, to.s);
        const [sp, sq] = net.around(from.line, from.s);
        if (from.line === to.line && sp[0] === gp[0] && ok(from.line, to.s >= from.s ? 1 : -1)) return true;
        const seen = new Set();
        const todo = [];
        if (ok(from.line, -1)) todo.push(sp[0]);
        if (ok(from.line, 1)) todo.push(sq[0]);
        while (todo.length) {
          const u = todo.pop();
          if (seen.has(u)) continue;
          seen.add(u);
          if ((u === gp[0] && ok(to.line, 1)) || (u === gq[0] && ok(to.line, -1))) return true;
          for (const [v, , way] of net.adj[u]) if (ok(net.nodeLine[u], way)) todo.push(v);
        }
        return false;
      };
      let seed = 7;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
      const places = [];
      for (let k = 0; k < 400 && places.length < 24; k++) {
        const p = net.randomPlace('traffic', cx, cy, 0, 520, rnd);
        if (p) places.push({ ...p, at: net.point(p.line, p.s) });
      }
      const out = { oneways: net.lines.filter((l) => l.drive && l.oneway).length, places: places.length, routes: 0, none: 0, wrong: 0, forced: 0, bad: [], metres: 0 };
      for (const to of places) {
        const f = net.field(to.at[0], to.at[1]);
        if (!f) continue;
        const goal = { line: f.line, s: f.s };
        for (const from of places) {
          if (from === to) continue;
          const r = net.route(f, from.at[0], from.at[1]);
          if (!r) { out.none++; continue; }
          out.routes++;
          out.metres += r.metres;
          const m = against(r.pts);
          // up to 12 m at either end are free: a car that near a junction is still in it
          if (m <= 24.5) continue;
          out.wrong++;
          const n = net.nearest(from.at[0], from.at[1], 120, 'drive');
          if (legal(n, goal)) out.bad.push({ from: from.at.map(Math.round), to: to.at.map(Math.round), against: Math.round(m), metres: Math.round(r.metres) });
          else out.forced++;
        }
      }
      if (spot.twin) {
        // the two carriageways here, the tram tracks between them: one-way streets within 60 m that run opposite ways
        const near = new Map();
        net.each(cx, cy, 60, (line, seg) => {
          const l = net.lines[line];
          if (!l.traffic || !l.oneway) return;
          const n = net.project(line, seg, cx, cy);
          if (n.d <= 60 && (!near.get(line) || n.d < near.get(line).d)) near.set(line, n);
        });
        const ways = [...near.values()].map((n) => ({ ...n, h: net.heading({ line: n.line, s: n.s, dir: net.lines[n.line].oneway }) }));
        const a = ways.sort((p, q) => p.d - q.d)[0];
        const b = a && ways.find((w) => w.h[0] * a.h[0] + w.h[1] * a.h[1] < -0.8);
        out.twin = [];
        for (const w of a && b ? [a, b] : []) {
          // a goal 200 m on the way this carriageway goes; from the other carriageway, level with here
          const other = w === a ? b : a;
          const [gx, gy] = [w.x + w.h[0] * 200, w.y + w.h[1] * 200];
          let on = null;
          net.each(gx, gy, 40, (line, seg) => {
            const l = net.lines[line];
            if (!l.traffic || !l.oneway) return;
            const n = net.project(line, seg, gx, gy);
            const h = net.heading({ line, s: n.s, dir: l.oneway });
            if (n.d <= 40 && h[0] * w.h[0] + h[1] * w.h[1] > 0.8 && (!on || n.d < on.d)) on = n;
          });
          const f = on && net.field(on.x, on.y);
          const r = f && net.route(f, other.x, other.y);
          const own = f && net.route(f, w.x, w.y);
          out.twin.push({ heading: w.h.map((v) => +v.toFixed(2)), own: own && { metres: Math.round(own.metres), against: Math.round(against(own.pts)) }, fromOther: r && { metres: Math.round(r.metres), against: Math.round(against(r.pts)) } });
        }
      }
      return out;
    }, spot);
    console.log(' ', JSON.stringify({ ...got, bad: got.bad.length, metres: Math.round(got.metres / Math.max(1, got.routes)) }));
    for (const b of got.bad.slice(0, 8)) console.log('  against a one-way street with a legal way there:', JSON.stringify(b));
    if (spot.twin) for (const t of got.twin) console.log('  carriageway', JSON.stringify(t));
    assert.ok(got.oneways > 0, 'the map has one-way streets here');
    assert.ok(got.routes > 200, `routes between the places (${got.routes})`);
    assert.equal(got.bad.length, 0, 'no route against a one-way street where the map has a legal way');
    if (spot.twin) {
      assert.equal(got.twin.length, 2, 'two carriageways running opposite ways');
      for (const t of got.twin) {
        assert.ok(t.own && t.own.against <= 12 && t.own.metres < 260, 'straight on along the carriageway that goes that way');
        assert.ok(t.fromOther && t.fromOther.against <= 24, 'from the other carriageway: round, not against it');
      }
    }
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/route-${spot.name}.png` });
  }
  assert.deepEqual(errors, [], 'no page errors');
  console.log('ok');
} finally {
  await browser?.close();
  await server.close();
}
