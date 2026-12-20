// How far a player's very first delivery is, measured on real map tiles (`src/game/firstDelivery.ts`: a newcomer's
// first delivery is a short one, about 300 m of road; the owner, 13 December 2026). From street corners in a
// town, a plain run and a Christmas run are laid out as the game lays them, none of them driven, once for a
// player who has never delivered and once for one who has:
//   plain      the ring the arrow leads to (the nearest by road), the way to it from the car beside the player,
//              its planned drop-off's way, and what it pays before the time left; and at how many spots the way
//              on to the drop-off goes on from the ring (its first 25 m do not lead back the way the player came)
//   christmas  the tree is on the car beside the player: its way home by road, and what it pays
// and for both, at how many spots that way sets off the way the car faces (no turning round in the street first),
// at how many it runs against a one-way street somewhere, and at how many it leaves the middle of the part of
// town loaded, so that the next one is loaded on the way.
// The car stands as the game puts it when it begins (`wayToFace`): the way its street goes on.
// And for the trial `?try=owndoor` (`src/game/ownDoor.ts`): each spot taken as a newcomer's own door (the home
// nearest it within 80 m, where the map has one, else the spot itself): at how many the first delivery is laid to
// it, a plain run's and the tree's, how long those ways are, at how many the car is put down where the next part
// of town is asked for at once, and where the first delivery of today is laid instead.
// Each line gives the lowest, the quarter, the middle one, the three-quarter and the highest of the spots.
//
//   node tools/first-delivery.mjs                      Berlin, Hamburg and Nuremberg, 24 spots each
//   PLACES="Paris=48.8566,2.3522;Lisbon=38.7139,-9.1394" SPOTS=40 node tools/first-delivery.mjs
//   OUT=<file.json>  every spot's numbers as JSON
//
// Nothing reaches the live service: every request to *.supabase.co is answered here, 503. Needs Playwright.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');

const PLACES = (process.env.PLACES || 'Berlin=52.52,13.405;Hamburg=53.5511,9.9937;Nuremberg=49.4521,11.0767').split(';').map((p) => {
  const [name, at] = p.split('=');
  return { name, hash: at.trim() };
});
const SPOTS = Number(process.env.SPOTS || 24);
const OUT = process.env.OUT || '';

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const base = server.resolvedUrls.local[0];
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const seed = {
    '3da-mode': 'run',
    '3da-coached': '1',
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  };
  const all = {};
  for (const place of PLACES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(240000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Never write test saves or counts to the live service.
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    await page.goto(base);
    await page.evaluate((s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, seed);
    await page.goto(`${base}?try=christmas,nosnow&n=${Math.random()}#${place.hash}`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 240000 });
    if ((await page.locator('body').getAttribute('data-screen')) !== 'play') throw new Error(`${place.name} did not load: ${await page.locator('#status').textContent()}`);
    const runs = await page.evaluate(async (SPOTS) => {
      const { wayToFace } = await import('/src/game/firstDelivery.ts');
      const { T } = await import('/src/i18n.ts');
      // nothing is drawn and no other part of town is loaded: the runs are laid out in this one
      game.render = false;
      const asksNext = game.world.needsRecentre.bind(game.world);
      game.world.needsRecentre = () => null;
      /** with the game's own answer to "is the next part of town asked for here?", as a start for a door is found */
      const asking = (fn) => {
        game.world.needsRecentre = asksNext;
        try {
          return fn();
        } finally {
          game.world.needsRecentre = () => null;
        }
      };
      const roads = game.world.roads;
      const local = (at) => game.local({ at });
      /** the way by road from one spot to another (m), as a job's pay is worked out */
      const way = (from, to) => {
        const f = roads.field(to[0], to[1]);
        const r = f && roads.route(f, from[0], from[1]);
        return r ? Math.round(r.metres) : null;
      };
      /**
       * what else that way does: `against`, it runs against a one-way street somewhere (the map of this part of
       * town leaves no way that does not); `next`, it leaves the middle of this part of town, so that the next
       * one is loaded on the way
       */
      const also = (from, to) => {
        const f = roads.field(to[0], to[1]);
        const r = f && roads.route(f, from[0], from[1]);
        return { against: !!r?.against, next: !!r && r.pts.some(([x, y]) => !!asksNext(x, y)) };
      };
      const either = (a, b) => ({ against: a.against || b.against, next: a.next || b.next });
      /** whether that way sets off the way a car facing `th` faces: where it has got to after 25 m is ahead of it */
      const ahead = (from, to, th) => {
        const f = roads.field(to[0], to[1]);
        const pts = (f && roads.route(f, from[0], from[1])?.pts) || [];
        if (pts.length < 2) return true;
        let [x, y] = pts[0];
        let left = 25;
        for (let i = 1; i < pts.length && left > 0; i++) {
          const [ax, ay] = pts[i - 1];
          const [bx, by] = pts[i];
          const d = Math.hypot(bx - ax, by - ay);
          const t = d > 0 ? Math.min(1, left / d) : 0;
          [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
          left -= d;
        }
        return (x - pts[0][0]) * Math.cos(th) + (y - pts[0][1]) * Math.sin(th) > 0;
      };
      /** where a way has got to after 25 m, as a step from its start (its points in order) */
      const step = (pts) => {
        let [x, y] = pts[0];
        let left = 25;
        for (let i = 1; i < pts.length && left > 0; i++) {
          const [ax, ay] = pts[i - 1];
          const [bx, by] = pts[i];
          const d = Math.hypot(bx - ax, by - ay);
          const t = d > 0 ? Math.min(1, left / d) : 0;
          [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
          left -= d;
        }
        return [x - pts[0][0], y - pts[0][1]];
      };
      /**
       * whether the way on from a ring (to `to`) turns the player round there: its first 25 m lead back against
       * the last 25 m of the way they came to it (from `from`), more than 135 degrees off. A turn at a corner is
       * not turning round; this asks it another way than the game does when it picks the place (`dropFrom`)
       */
      const turnsRound = (from, ring, to) => {
        const fi = roads.field(ring[0], ring[1]);
        const came = (fi && roads.route(fi, from[0], from[1])?.pts) || [];
        const fo = roads.field(to[0], to[1]);
        const on = (fo && roads.route(fo, ring[0], ring[1])?.pts) || [];
        if (came.length < 2 || on.length < 2) return false;
        // the last 25 m of the way come, as a step towards the ring
        const [bx, by] = step([...came].reverse());
        const [ix, iy] = [-bx, -by];
        const [ox, oy] = step(on);
        const li = Math.hypot(ix, iy);
        const lo = Math.hypot(ox, oy);
        return li > 1 && lo > 1 && (ix * ox + iy * oy) / (li * lo) < -Math.SQRT1_2;
      };
      /** a first delivery's clock (s) and pay ($, before the time left) for a way: the game's own rule */
      const terms = (metres) => {
        const run = game.run;
        game.run = { ...run, over: false, done: 0 };
        const [clock, pay] = game.terms('plain', metres, 7);
        game.run = run;
        return { clock: Math.round(clock), pay };
      };
      // spots on streets within 430 m of the middle, 90 m apart at the least
      const spots = [];
      for (let k = 0; k < 6000 && spots.length < SPOTS; k++) {
        const p = roads.randomPlace('traffic', 0, 0, 0, 430);
        if (!p) continue;
        const [x, y] = roads.point(p.line, p.s);
        if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 90)) continue;
        // the car as the game puts it when it begins (`Game.start`): the way its street goes on
        p.dir = wayToFace(roads, p.line, p.s);
        spots.push({ p, x, y });
      }
      const out = [];
      for (const s of spots) {
        const row = { spot: [Math.round(s.x), Math.round(s.y)] };
        for (const [who, delivered] of [['newcomer', 0], ['usual', 1]]) {
          // on foot at the spot, the car they started with parked beside them (`moveStart`)
          const here = () => {
            game.openPlay();
            game.car = null;
            game.moveStart(s.p);
            game.delivered = delivered;
          };
          // ---- a Christmas run, the tree on the car beside the player
          here();
          let christmas = null;
          const t0 = performance.now();
          const laid = xmas.course();
          const ms = Math.round(performance.now() - t0);
          if (laid && laid.course.legs[0]?.gift === 'tree') {
            const l = laid.course.legs[0];
            const metres = way(local(l.from), local(l.to));
            const c = game.treeCar();
            if (metres !== null) christmas = { metres, ahead: !c || ahead([c.x, c.y], local(l.to), c.th), ...also(local(l.from), local(l.to)), ...terms(metres), ms };
          }
          // ---- a plain run: the rings as the game lays them, a frame at a time
          here();
          game.newRun();
          let plain = null;
          let most = 0;
          const t1 = performance.now();
          for (let k = 0; k < 300; k++) {
            const f0 = performance.now();
            game.jobs(0.016);
            most = Math.max(most, performance.now() - f0);
            if (game.pickups.length >= 3 || (game.pickups.length && k > 60)) break;
          }
          if (game.pickups.length) {
            // from the car beside the player: that is where the drive begins
            const c = game.treeCar();
            const from = c ? [c.x, c.y] : game.pos();
            game.aim = null;
            const pick = game.nearestPickup() ?? game.pickups[0];
            const toRing = way(from, game.local(pick));
            const leg = pick.plan ? Math.round(pick.plan.metres) : null;
            // whether the way on to its drop-off goes on from the ring, not back the way the player came to it
            const on = !pick.plan || !turnsRound(from, game.local(pick), game.local(pick.plan.to));
            const ways = pick.plan ? either(also(from, game.local(pick)), also(game.local(pick), game.local(pick.plan.to))) : also(from, game.local(pick));
            if (toRing !== null && leg !== null) plain = { rings: game.pickups.length, toRing, leg, both: toRing + leg, ahead: !c || ahead(from, game.local(pick), c.th), on, ...ways, tries: game.firstTries, ...terms(leg), ms: Math.round(performance.now() - t1), frame: Math.round(most) };
          }
          row[who] = { christmas, plain };
        }
        // ---- trial `?try=owndoor`: the spot is a newcomer's own door (the home nearest it, where the map has one)
        {
          const lot = (game.world.lots ?? []).map((l) => ({ l, d: Math.hypot(l.x - s.x, l.y - s.y) })).filter((v) => v.d < 80).sort((a, b) => a.d - b.d)[0]?.l;
          const at = lot ? [lot.x, lot.y] : [s.x, s.y];
          const door = game.world.proj.toLngLat(at[0], at[1]);
          // put down at the door, as the game begins there
          const fresh = () => {
            game.openPlay();
            game.car = null;
            game.moveStart(s.p);
            game.delivered = 0;
          };
          // a plain run: moved a first delivery's way off, one ring on the way, its drop-off the door
          fresh();
          const t0 = performance.now();
          const moved = asking(() => game.startFromDoor(door));
          const startMs = Math.round(performance.now() - t0);
          game.newRun();
          const c0 = game.treeCar();
          // whether the car stands where the next part of town is asked for at once
          const startNext = moved && !!c0 && !!asksNext(c0.x, c0.y);
          for (let k = 0; k < 300; k++) {
            game.jobs(0.016);
            if (game.pickups.length >= 3 || (game.pickups.length && k > 60)) break;
          }
          let plain = { moved, door: false, startMs, startNext };
          if (game.pickups.length) {
            const c = game.treeCar();
            const from = c ? [c.x, c.y] : game.pos();
            game.aim = null;
            const pick = game.nearestPickup() ?? game.pickups[0];
            const toRing = way(from, game.local(pick));
            const leg = pick.plan ? Math.round(pick.plan.metres) : null;
            if (toRing !== null && leg !== null) {
              const to = game.local(pick.plan.to);
              plain = { moved, door: !!pick.plan.door, startMs, startNext, toRing, leg, both: toRing + leg, ahead: !c || ahead(from, game.local(pick), c.th), on: !turnsRound(from, game.local(pick), to), ...either(also(from, game.local(pick)), also(game.local(pick), to)), off: Math.round(Math.hypot(to[0] - at[0], to[1] - at[1])), ...terms(leg) };
            }
          }
          // a Christmas run: the tree to the door
          fresh();
          let christmas = { door: false };
          const laid = asking(() => xmas.course({ door }));
          if (laid && laid.course.legs[0]?.gift === 'tree') {
            const l = laid.course.legs[0];
            const metres = way(local(l.from), local(l.to));
            const c = game.treeCar();
            const to = local(l.to);
            if (metres !== null) christmas = { door: laid.where === T.xmasOwnDoor(), startNext: !!c && !!asksNext(c.x, c.y), metres, ahead: !c || ahead([c.x, c.y], to, c.th), ...also(local(l.from), to), off: Math.round(Math.hypot(to[0] - at[0], to[1] - at[1])), ...terms(metres) };
          }
          row.owndoor = { home: !!lot, plain, christmas };
        }
        out.push(row);
      }
      game.openPlay();
      game.moveStart(spots[0].p);
      return out;
    }, SPOTS);
    if (errors.length) throw new Error(`page errors in ${place.name}: ${errors.join('; ')}`);
    all[place.name] = runs;
    await page.close();

    const q = (xs, p) => {
      const s = xs.filter((x) => x !== null && x !== undefined).sort((a, b) => a - b);
      return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN;
    };
    const five = (xs) => [0, 0.25, 0.5, 0.75, 0.999].map((p) => q(xs, p)).join(' / ');
    console.log(`${place.name}: ${runs.length} spots (lowest / quarter / middle / three quarters / highest)`);
    for (const who of ['newcomer', 'usual']) {
      const pl = runs.map((r) => r[who].plain).filter(Boolean);
      const xm = runs.map((r) => r[who].christmas).filter(Boolean);
      console.log(`  ${who}`);
      console.log(
        `    plain      ${pl.length} laid, ${pl.filter((r) => r.rings === 1).length} with one ring near by${who === 'newcomer' ? ` (found at try ${five(pl.filter((r) => r.rings === 1).map((r) => r.tries))})` : ''}, ${pl.filter((r) => r.ahead).length} ahead of the car, ${pl.filter((r) => r.on).length} with the delivery on from there, ${pl.filter((r) => r.against).length} against a one-way street, ${pl.filter((r) => r.next).length} into the next part of town: to the ring ${five(pl.map((r) => r.toRing))} m; its delivery ${five(pl.map((r) => r.leg))} m; ` +
          `both ${five(pl.map((r) => r.both))} m; pays $${five(pl.map((r) => r.pay))}; clock ${five(pl.map((r) => r.clock))} s; laying it out took ${five(pl.map((r) => r.ms))} ms, the longest frame of it ${five(pl.map((r) => r.frame))} ms`,
      );
      console.log(
        `    christmas  ${xm.length} laid, ${xm.filter((r) => r.ahead).length} ahead of the car, ${xm.filter((r) => r.against).length} against a one-way street, ${xm.filter((r) => r.next).length} into the next part of town: the tree's way ${five(xm.map((r) => r.metres))} m (${xm.filter((r) => r.metres > 400).length} over 400 m, ${xm.filter((r) => r.metres > 600).length} over 600 m); ` +
          `pays $${five(xm.map((r) => r.pay))}; clock ${five(xm.map((r) => r.clock))} s; laying it out took ${five(xm.map((r) => r.ms))} ms`,
      );
    }
    // the trial `?try=owndoor`: each spot as a newcomer's own door
    const own = runs.map((r) => r.owndoor);
    const pd = own.map((o) => o.plain).filter((r) => r.door);
    const xd = own.map((o) => o.christmas).filter((r) => r.door);
    console.log(`  own door (trial ?try=owndoor): ${own.filter((o) => o.home).length} of ${own.length} spots with a home within 80 m`);
    console.log(
      `    plain      ${pd.length} of ${own.length} laid to the door (${own.filter((o) => !o.plain.moved).length} with no start for it, ${own.filter((o) => o.plain.moved && !o.plain.door).length} with a start and no ring on the way), ${pd.filter((r) => r.ahead).length} ahead of the car, ${pd.filter((r) => r.on).length} with the delivery on from the ring, ${pd.filter((r) => r.against).length} against a one-way street, ${pd.filter((r) => r.startNext).length} begun where the next part of town is asked for, ${pd.filter((r) => r.next).length} into the next part of town on the way: to the ring ${five(pd.map((r) => r.toRing))} m; its delivery ${five(pd.map((r) => r.leg))} m; ` +
        `both ${five(pd.map((r) => r.both))} m; the drop-off ${five(pd.map((r) => r.off))} m from the place named; pays $${five(pd.map((r) => r.pay))}; clock ${five(pd.map((r) => r.clock))} s; finding the start took ${five(own.map((o) => o.plain.startMs))} ms`,
    );
    console.log(
      `    christmas  ${xd.length} of ${own.length} laid to the door, ${xd.filter((r) => r.ahead).length} ahead of the car, ${xd.filter((r) => r.against).length} against a one-way street, ${xd.filter((r) => r.startNext).length} begun where the next part of town is asked for, ${xd.filter((r) => r.next).length} into the next part of town on the way: the tree's way ${five(xd.map((r) => r.metres))} m; its ring ${five(xd.map((r) => r.off))} m from the place named; pays $${five(xd.map((r) => r.pay))}; clock ${five(xd.map((r) => r.clock))} s`,
    );
  }
  if (OUT) writeFileSync(OUT, JSON.stringify(all, null, 1));
} finally {
  await browser?.close();
  await server.close();
}
