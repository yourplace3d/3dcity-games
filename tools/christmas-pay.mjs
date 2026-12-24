// What a Christmas run pays against a plain run of three, measured on real map tiles (the owner, 8 December 2026:
// "it shouldn't work differently than the normal three runs"). From the same spots in a town, three runs are laid
// out, none of them driven:
//   plain    a run of three packages, as the game lays it: three rings near the player, the nearest taken, its
//            drop-off as planned, and the next three from there
//   on car   a Christmas run with the tree on the car the player stands beside (every visit's first run)
//   fetched  a Christmas run with no car near, so that the tree is fetched too: from a florist, a garden centre or
//            a hardware store, else from a street (a run begun later in a visit, on foot)
// For each: every leg's way by road (m) and what it pays before the time left, by the game's own rule
// (`Game.terms`, at most `JOB_MAX` a delivery), and the way from the spot to the first ring. The Christmas runs go to
// a family's home: the player has none here.
//
//   node tools/christmas-pay.mjs                      Nuremberg and Berlin, 24 spots each
//   PLACES="Nuremberg=49.4521,11.0767;Paris=48.8566,2.3522" SPOTS=40 node tools/christmas-pay.mjs
//   OUT=<file.json>  every run's numbers as JSON
//
// Nothing reaches the live service: every request to *.supabase.co is answered here, 503. Needs Playwright.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');

const PLACES = (process.env.PLACES || 'Nuremberg=49.4521,11.0767;Berlin=52.52,13.405').split(';').map((p) => {
  const [name, at] = p.split('=');
  return { name, hash: at.trim() };
});
const SPOTS = Number(process.env.SPOTS || 24);
const OUT = process.env.OUT || '';

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const base = server.resolvedUrls.local[0];
  const { JOB_MAX } = await server.ssrLoadModule('/src/game/services.ts');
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
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Never write test saves or counts to the live service.
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    await page.goto(`${base}?try=classic`);
    await page.evaluate((s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, seed);
    await page.goto(`${base}?try=classic,christmas,nosnow&n=${Math.random()}#${place.hash}`);
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 240000 });
    const runs = await page.evaluate(
      ([SPOTS, JOB_MAX]) => {
        // nothing is drawn and no other part of town is loaded: the runs are laid out in this one
        game.render = false;
        game.world.needsRecentre = () => null;
        const w = game.world;
        const roads = w.roads;
        const local = (at) => game.local({ at });
        /** the way by road from one spot to another (m), as a job's pay is worked out */
        const way = (from, to) => {
          const f = roads.field(to[0], to[1]);
          const r = f && roads.route(f, from[0], from[1]);
          return r ? Math.round(r.metres) : null;
        };
        /** what a run's delivery of that number pays for a way, before the time left: the game's own rule */
        const pays = (metres, i) => {
          const run = game.run;
          game.run = { ...run, over: false, done: i };
          const pay = game.terms('plain', metres, 7)[1];
          game.run = run;
          return Math.min(JOB_MAX, pay);
        };
        /** a Christmas run laid out from where the player stands: its legs' ways and pay, and the way to its first ring */
        const christmas = (kind) => {
          const laid = xmas.course();
          if (!laid) return null;
          const [px, py] = game.pos();
          const legs = laid.course.legs.map((l, i) => {
            const metres = way(local(l.from), local(l.to));
            return { gift: l.gift, metres, pay: metres === null ? null : pays(metres, i) };
          });
          if (legs.some((l) => l.metres === null)) return null;
          return { kind, where: laid.where, toFirst: way([px, py], local(laid.course.legs[0].from)), legs };
        };
        /** a plain run of three, laid as the game lays it and taken ring by ring, the nearest each time */
        const plain = () => {
          game.newRun();
          const legs = [];
          let toFirst = null;
          for (let i = 0; i < 3; i++) {
            for (let k = 0; k < 400 && game.pickups.length < 3; k++) game.jobs(0.016);
            if (!game.pickups.length) return null;
            const [px, py] = game.pos();
            const near = game.pickups.map((m) => ({ m, at: game.local(m) })).sort((a, b) => Math.hypot(a.at[0] - px, a.at[1] - py) - Math.hypot(b.at[0] - px, b.at[1] - py))[0];
            if (i === 0) toFirst = way([px, py], near.at);
            const planned = near.m.plan;
            Object.assign(game.me, { x: near.at[0], y: near.at[1], vx: 0, vy: 0 });
            game.jobs(0.016);
            if (!game.job || !planned) return null;
            legs.push({ metres: Math.round(planned.metres), pay: Math.min(JOB_MAX, game.job.pay) });
            const [tx, ty] = game.local(game.job.to);
            Object.assign(game.me, { x: tx, y: ty, vx: 0, vy: 0 });
            game.jobs(0.016);
            if (game.job) return null;
          }
          return { kind: 'plain', toFirst, legs };
        };
        // spots on streets within 430 m of the middle, 100 m apart at the least
        const spots = [];
        for (let k = 0; k < 4000 && spots.length < SPOTS; k++) {
          const p = roads.randomPlace('traffic', 0, 0, 0, 430);
          if (!p) continue;
          const [x, y] = roads.point(p.line, p.s);
          if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 100)) continue;
          spots.push({ p, x, y });
        }
        const out = [];
        const cars = game.cars;
        for (const s of spots) {
          // on foot at the spot, the car they started with parked beside them (`moveStart`)
          const here = () => {
            game.openPlay();
            game.car = null;
            game.moveStart(s.p);
          };
          here();
          const onCar = christmas('on car');
          // no car anywhere: the tree is fetched too
          here();
          game.cars = [];
          const fetched = christmas('fetched');
          game.cars = cars;
          here();
          const three = plain();
          out.push({ spot: [Math.round(s.x), Math.round(s.y)], runs: [three, onCar, fetched] });
        }
        game.openPlay();
        game.moveStart(spots[0].p);
        return out;
      },
      [SPOTS, JOB_MAX],
    );
    if (errors.length) throw new Error(`page errors in ${place.name}: ${errors.join('; ')}`);
    all[place.name] = runs;
    await page.close();

    console.log(`${place.name}: ${runs.length} spots`);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
    for (const [i, kind] of ['plain', 'on car', 'fetched'].entries()) {
      const got = runs.map((r) => r.runs[i]).filter(Boolean);
      if (!got.length) {
        console.log(`  ${kind.padEnd(8)} none laid out`);
        continue;
      }
      const legs = [0, 1, 2].map((n) => Math.round(mean(got.map((r) => r.legs[n].metres))));
      const pay = got.map((r) => r.legs.reduce((a, l) => a + l.pay, 0));
      console.log(
        `  ${kind.padEnd(8)} ${String(got.length).padStart(2)} runs: legs ${legs.map((m) => `${m} m`).join(', ')} (${legs.reduce((a, b) => a + b, 0)} m in all); ` +
          `$${Math.round(mean(pay))} a run before the time left (the lowest $${Math.min(...pay)}); the longest leg ${Math.max(...got.flatMap((r) => r.legs.map((l) => l.metres)))} m; ` +
          `${Math.round(mean(got.map((r) => r.toFirst ?? 0)))} m to the first ring`,
      );
    }
  }
  if (OUT) writeFileSync(OUT, JSON.stringify(all, null, 1));
} finally {
  await browser?.close();
  await server.close();
}
