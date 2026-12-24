// A new player's first visit timed, in a browser on real map tiles: from getting into a car to the first flat
// repaired, step by step. The run of three, its result, the card "Private mission: your first home", the drive
// to the marked worn-down flats, buying one, the drive to a station's green ring and back with its package.
//
// The game drives itself (`game.auto`, as for filming) and is stepped by hand with the picture off, so the test
// browser's slow drawing does not matter: what is measured is game time and metres, never wall time. For each
// step: game seconds, metres driven, and the way by road where the game works one out (a job's own `metres`,
// the route to the arrow's goal). Cards are answered at once, so reading time is not in it. Where the car makes
// no headway for 20 game seconds it is put 25 m on along its way, and that is counted ("nudges").
//
//   node tools/firsthome-time.mjs                       Cologne, Berlin, Dresden, Hamburg and a village
//   PLACES="Cologne;Dresden=51.0504,13.7373" node tools/firsthome-time.mjs
//   SHOTS=<folder>  a picture at each step         OUT=<file.json>  the numbers as JSON
//   AFTER_RUN=1     only the way after the run: the run is put down where the player starts, with two deliveries
//                   and $900 counted as made (as tools/story-test.mjs does), so a place takes minutes, not a run
//
// Once the flat is bought it also says how far the nearest station of each kind is from it by road, beside the
// way to the ring the arrow leads to: the station's rings wait where they were laid as the run ended.
//
// Nothing reaches the live service: every request to *.supabase.co is answered here, 503, but for the check
// that a home is still free (`home_claim`), answered "ok" so that the flat can be bought.
// Builds on tools/story-test.mjs, which plays the same way with the steps put in by hand. Needs Playwright.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');

const PLACES = (process.env.PLACES || 'Cologne;Berlin;Dresden=51.0504,13.7373;Hamburg;Altenmarkt an der Alz=48.0006,12.5378').split(';').map((p) => {
  const [name, at] = p.includes('=') ? p.split('=') : [p, p];
  return { name, hash: at.trim().replace(/ /g, '_') };
});
const SHOTS = process.env.SHOTS || '';
const OUT = process.env.OUT || '';
/** the longest a step may take, in game seconds, before the place is given up */
const STEP_MAX_S = Number(process.env.STEP_MAX_S || 900);
/** no headway for this long (game seconds): the car is put on along its way */
const STUCK_S = 20;
const AFTER_RUN = !!process.env.AFTER_RUN;

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const results = [];
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const place of PLACES) {
    try {
      results.push(await timePlace(place));
    } catch (err) {
      console.log(`  ${place.name}: ${err.message.split('\n')[0]}`);
      results.push({ place: place.name, error: err.message.split('\n')[0], steps: err.steps ?? [] });
    }
    if (OUT) writeFileSync(OUT, JSON.stringify(results, null, 2));
  }
} finally {
  await browser?.close();
  await server.close();
}
report(results);

/** In the page: what the measuring needs, put in once the game is there. */
function instrument() {
  const g = window.game;
  const vis = (id) => {
    const e = document.getElementById(id);
    return !!e && !e.hidden;
  };
  const fh = (window.__fh = { t: 0, m: 0, nudges: 0, nudgedM: 0, stuckS: 0, lost: 0, loadS: 0, vis });
  // game time and metres, counted in every step of the game (the page's own frames too), only while it plays
  const update = g.update.bind(g);
  let job = null;
  let delivered = g.delivered;
  g.update = (dt, input) => {
    const held = g.held;
    const w = g.world;
    const [x0, y0] = g.pos();
    update(dt, input);
    if (held || g.held || !w) return;
    fh.t += Math.max(0, Math.min(dt, 0.05));
    const [x1, y1] = g.pos();
    // a jump (a new square, a car put somewhere) is not driving
    if (g.world === w && Math.hypot(x1 - x0, y1 - y0) < 5) fh.m += Math.hypot(x1 - x0, y1 - y0);
    // a package lost on the way: its clock ran out, a clean run's offence, a car wrecked
    if (job && !g.job && g.delivered === delivered) fh.lost++;
    job = g.job;
    delivered = g.delivered;
  };
  /** the way by road to where the arrow leads now, in metres; null where there is none */
  fh.way = () => {
    const goal = g.goal();
    const f = goal && g.fieldOf(goal);
    const [x, y] = g.pos();
    const r = f && g.world.roads.route(f, x, y);
    return r ? r.metres : null;
  };
  /** the car put `ahead` metres on along the way to the goal, standing, facing along it */
  fh.nudge = (ahead) => {
    const goal = g.goal();
    const c = g.car;
    const f = goal && c && g.fieldOf(goal);
    const r = f && g.world.roads.route(f, c.x, c.y);
    if (!r || r.pts.length < 2) return false;
    let left = ahead;
    let [tx, ty] = r.pts[0];
    let th = c.th;
    for (let i = 1; i < r.pts.length; i++) {
      const [ax, ay] = r.pts[i - 1];
      const [bx, by] = r.pts[i];
      const d = Math.hypot(bx - ax, by - ay);
      if (d < 1e-3) continue;
      const t = Math.min(1, left / d);
      tx = ax + (bx - ax) * t;
      ty = ay + (by - ay) * t;
      th = Math.atan2(by - ay, bx - ax);
      left -= d;
      if (left <= 0) break;
    }
    fh.nudgedM += Math.hypot(tx - c.x, ty - c.y);
    Object.assign(c, { x: tx, y: ty, th, vx: 0, vy: 0 });
    fh.nudges++;
    return true;
  };
  // A player picks the ring the arrow shows and drives to it. The game's own driver goes for the nearest ring
  // as the crow flies at every moment, and where the nearer one by air is the further one by road it turns
  // back and forth between two (seen in Cologne). So while no package is on board, the goal is held to the
  // ring the arrow pointed at when the leg began, for as long as that ring is there.
  const goal = g.goal.bind(g);
  fh.held = null;
  g.goal = () => (!g.job && !g.find && fh.held && g.pickups.includes(fh.held) ? fh.held : goal());
  fh.hold = () => {
    fh.held = null;
    const m = goal();
    if (m && g.pickups.includes(m)) fh.held = m;
  };
  // whether the game plays now: no card over it, no result, not held
  fh.free = () => document.body.dataset.screen === 'play' && !vis('result') && !vis('mission') && !vis('firsthome') && !vis('pause') && !vis('thin') && !g.held;
  g.auto = true;
}

async function timePlace(place) {
  console.log(`\n${place.name}`);
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // the page's own frames, slowed once the game is measured: the little map and the numbers are drawn on every
  // frame, which keeps the test browser busy; the game itself is stepped by the script
  await context.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => (window.__slow ? setTimeout(() => cb(performance.now()), 250) : raf(cb));
  });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) =>
    route.request().url().includes('/rpc/home_claim') ? route.fulfill({ status: 200, json: 'ok' }) : route.fulfill({ status: 503, json: { message: 'Offline for this test' } }),
  );
  const shot = async (name) => {
    if (!SHOTS) return;
    // a frame drawn with the picture on, and then off again: drawing is what makes the test browser slow
    await page.evaluate(() => {
      game.render = true;
      window.__slow = false;
    });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${SHOTS}/${place.name.replace(/\W+/g, '-')}-${name}.png`, timeout: 180000 }).catch(() => undefined);
    await page.evaluate(() => {
      game.render = false;
      window.__slow = true;
    });
  };
  const steps = [];
  try {
    // a new player: nothing kept
    await page.goto(`${base}?try=classic`);
    await page.evaluate(() => localStorage.clear());
    // a plain run of three, as the steps below are timed for: from 1 to 26 December a visit begins with the
    // Christmas run instead (`christmas.ts`)
    await page.goto(`${base}?try=classic,nochristmas&n=${Math.random()}#${place.hash}`);
    // the picture off from the start: the view coming down over the town is drawn in game time
    await page.waitForFunction(() => !!window.game, null, { timeout: 180000 });
    await page.evaluate(() => (game.render = false));
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status')?.classList.contains('error'), null, { timeout: 240000 });
    if ((await page.locator('body').getAttribute('data-screen')) !== 'play') throw new Error(`did not load: ${await page.locator('#status').textContent()}`);
    // the tour's cards are read, not played: skipped, as in tools/story-test.mjs
    await page.locator('#coach-skip').click({ timeout: 60000 }).catch(() => undefined);
    await page.evaluate(instrument);
    await page.evaluate(() => (window.__slow = true));

    const now = () => page.evaluate(() => ({ t: __fh.t, m: __fh.m, nudges: __fh.nudges, nudgedM: __fh.nudgedM, stuckS: __fh.stuckS, lost: __fh.lost, loadS: __fh.loadS }));
    let last = await now();
    /** a step ends: what it took since the last one; `way`, the way by road the game had for it (m) */
    const mark = async (what, extra = {}) => {
      const n = await now();
      const step = { what, s: Math.round(n.t - last.t), m: Math.round(n.m - last.m), ...extra };
      if (n.nudges > last.nudges) Object.assign(step, { nudges: n.nudges - last.nudges, nudgedM: Math.round(n.nudgedM - last.nudgedM), stuckS: Math.round(n.stuckS - last.stuckS) });
      if (n.lost > last.lost) step.lost = n.lost - last.lost;
      if (n.loadS - last.loadS >= 1) step.loadS = Math.round(n.loadS - last.loadS);
      steps.push(step);
      const more = [step.way !== undefined ? `way ${step.way} m` : '', step.nudges ? `${step.nudges} nudges (${step.nudgedM} m, ${step.stuckS} s stuck)` : '', step.lost ? `${step.lost} package lost` : '', step.loadS ? `${step.loadS} s of it while the next square came in` : '', extra.note ?? ''].filter(Boolean).join('; ');
      console.log(`  ${what.padEnd(36)} ${String(step.s).padStart(5)} s ${String(step.m).padStart(6)} m${more ? `   ${more}` : ''}`);
      last = n;
      return step;
    };
    /** play on until `until` (run in the page) holds; a card stops it too, and is answered here */
    const drive = async (until, label) => {
      const t0 = (await now()).t;
      let best = Infinity;
      let bestT = t0;
      for (;;) {
        const r = await page.evaluate(async (src) => {
          const done = new Function(`return (${src})`)();
          const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
          let loaded = false;
          if (!game.job && !(__fh.held && game.pickups.includes(__fh.held))) __fh.hold();
          for (let k = 0; k < 100; k++) {
            if (done()) return { at: 'done' };
            if (!__fh.free()) return { at: 'card' };
            if (game.loading) {
              // the next square is on its way: meanwhile the game goes on at its own pace, as in play, where
              // it comes in while one drives towards it (stepped faster, the car would wait at the edge)
              const t0 = __fh.t;
              const w0 = performance.now();
              while (game.loading && performance.now() - w0 < 30000 && __fh.free() && !done()) {
                game.update(0.05, idle);
                await new Promise((res) => setTimeout(res, 50));
              }
              __fh.loadS += __fh.t - t0;
              loaded = true;
              continue;
            }
            game.update(0.05, idle);
          }
          return { at: done() ? 'done' : 'on', way: __fh.way(), t: __fh.t, car: !!game.car, loaded };
        }, until.toString());
        if (r.at === 'done') return;
        if (r.at === 'card') {
          await page.waitForTimeout(300);
          const card = await page.evaluate(() => ['result', 'mission', 'firsthome', 'pause', 'thin'].find((id) => __fh.vis(id)) ?? (game.held ? 'held' : ''));
          if (card === 'mission') {
            console.log(`    a card: "${await page.locator('#mission-title').textContent()}"; answered with its first button`);
            await page.locator('#btn-mission-yes').click();
          } else if (card === 'firsthome') await page.locator('#btn-firsthome-go').click();
          else if (card === 'result') return 'result';
          else if (card === 'held' || card === '') await page.waitForTimeout(500);
          else throw new Error(`stopped by "${card}" while ${label}`);
          continue;
        }
        // headway: the way to the goal grows shorter. None for a while in a car: put on along the way
        if (r.loaded) bestT = r.t;
        if (r.way !== null && r.way < best - 5) {
          best = r.way;
          bestT = r.t;
        } else if (r.car && r.t - bestT > STUCK_S) {
          await page.evaluate((s) => {
            __fh.stuckS += s;
            __fh.nudge(25);
          }, r.t - bestT);
          best = Infinity;
          bestT = r.t;
        }
        await page.waitForTimeout(20);
        if (r.t - t0 > STEP_MAX_S) throw new Error(`more than ${STEP_MAX_S} game seconds ${label}`);
        // a step that takes long: where things stand, every two game minutes of it
        if (Math.floor((r.t - t0) / 120) > Math.floor((r.t - t0 - 5) / 120))
          console.log(`    (${label}, ${Math.round(r.t - t0)} s: ${JSON.stringify(await page.evaluate(() => ({ car: !!game.car, hp: game.car ? Math.round(game.car.hp) : null, speed: +game.speed().toFixed(1), pos: game.pos().map(Math.round), job: game.job?.kind ?? null, left: game.job ? Math.round(game.job.left) : null, pickups: game.pickups.length, way: __fh.way() === null ? null : Math.round(__fh.way()), run: `${game.run.done}/${game.run.of}${game.run.over ? ' over' : ''}` })))})`);
      }
    };
    const job = () => page.evaluate(() => (game.job ? { kind: game.job.kind, way: Math.round(game.job.metres) } : null));

    await shot('0-start');
    await drive(() => !!game.car, 'getting into a car');
    await mark('walk to the car, get in');
    if (AFTER_RUN) {
      // the run put down here, as if its two deliveries had been made: the first-home card comes next
      await page.evaluate(() => {
        game.openPlay();
        game.delivered = 2;
        game.cash = 900;
      });
    }
    for (let n = 1; n <= 3 && !AFTER_RUN; n++) {
      const way = await page.evaluate(() => __fh.way());
      await drive(() => !!game.job, `driving to package ${n}`);
      await mark(`run: to package ${n}`, { way: way === null ? undefined : Math.round(way) });
      const j = await job();
      const end = await drive(new Function(`return () => game.delivered >= ${n} || game.run.over`)(), `delivering package ${n}`);
      await mark(`run: delivery ${n}`, { way: j?.way });
      if (end === 'result') break;
    }
    if (!(await page.evaluate(() => game.run.over))) throw Object.assign(new Error('the run did not end'), { steps });
    if (!AFTER_RUN) {
      // the run's result: its last moment goes slowly, then the card with the score
      await page.waitForFunction(() => __fh.vis('result'), null, { timeout: 90000 });
      await shot('1-result');
      await page.locator('#btn-close').click();
    }
    // the first-home card comes once the result has been seen
    await page.waitForFunction(() => __fh.vis('mission'), null, { timeout: 90000 });
    const title = await page.locator('#mission-title').textContent();
    const cash = await page.evaluate(() => game.cash);
    await mark('result seen, the first-home card', { note: `"${title}", cash $${cash}` });
    await shot('2-card');
    await page.locator('#btn-mission-yes').click();
    await page.waitForFunction(() => !!homes.area, null, { timeout: 60000 }).catch(() => undefined);
    const area = await page.evaluate(() => {
      const a = homes.area;
      if (!a) return null;
      const [px, py] = game.pos();
      return { flats: a.lots.length, crow: Math.round(Math.hypot(a.x - px, a.y - py)), price: homes.reno?.price, way: __fh.way() };
    });
    if (!area) throw Object.assign(new Error('no worn-down flats were marked (no part of town with flats within 800 m)'), { steps });
    console.log(`    ${area.flats} flats marked, ${area.crow} m away as the crow flies, at $${area.price}`);
    await drive(() => !!homes.area?.here, 'driving to the marked flats');
    await mark('drive to the marked flats', { way: area.way === null ? undefined : Math.round(area.way), crow: area.crow });
    await shot('3-arrived');
    // on to the nearest worn-down flat: stop beside it, as a player does to see its panel. (Close to it the
    // arrow's goal becomes the building itself, which a car cannot reach: so beside its walls is there.)
    const wayFlat = await page.evaluate(() => __fh.way());
    await drive(() => {
      const g = game.guide;
      const [px, py] = game.pos();
      const beside = (homes.area?.lots ?? []).some((l) => {
        const r = l.poly.outer;
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const [ax, ay] = r[j];
          const [bx, by] = r[i];
          const dx = bx - ax;
          const dy = by - ay;
          const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
          if (Math.hypot(ax + dx * t - px, ay + dy * t - py) < 14) return true;
        }
        return false;
      });
      return beside || (!!g && Math.hypot(g.x - px, g.y - py) < 12);
    }, 'driving to the flat');
    await page.evaluate(() => {
      game.auto = false;
      const brake = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: true, handbrake: false };
      for (let k = 0; k < 200 && game.speed() > 0.3; k++) game.update(0.05, brake);
    });
    await mark('to the flat itself, stopped', { way: wayFlat === null ? undefined : Math.round(wayFlat) });
    const bought = await page.evaluate(() => {
      const [px, py] = game.pos();
      const lots = homes.area.lots.slice().sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
      for (const lot of lots) {
        if (homes.buy(lot, 'flat')) return { now: true };
        if (homes.claiming === lot) return { now: false };
      }
      return null;
    });
    if (!bought) throw Object.assign(new Error('none of the marked flats could be bought'), { steps });
    await page.waitForFunction(() => __fh.vis('firsthome'), null, { timeout: 90000 });
    await mark('bought (the card "Your first home")');
    await shot('4-bought');
    await page.locator('#btn-firsthome-go').click();
    await page.evaluate(() => (game.auto = true));
    // the green rings: where they wait, as the crow flies from the flat
    await drive(() => game.pickups.some((m) => game.wanted(m)), 'waiting for the green rings');
    const rings = await page.evaluate(() => {
      const [fx, fy] = game.pos();
      return game.pickups.filter((m) => game.wanted(m)).map((m) => {
        const [x, y] = game.local(m);
        return { kind: m.kind, crow: Math.round(Math.hypot(x - fx, y - fy)) };
      });
    });
    const wayStation = await page.evaluate(() => __fh.way());
    console.log(`    green rings: ${rings.map((r) => `${r.kind} ${r.crow} m`).join(', ')} from the flat as the crow flies`);
    // the nearest station of each kind to the flat, by road, in the part of town loaded (made-up ones too)
    const nearest = await page.evaluate(() => {
      const w = game.world;
      const [fx, fy] = game.pos();
      const out = {};
      for (const s of w.services) {
        const n = w.roads.nearest(s.x, s.y, 150, 'traffic');
        if (!n) continue;
        const [x, y] = w.roads.point(n.line, n.s);
        const r = w.roads.route(w.roads.field(x, y), fx, fy);
        if (r && (out[s.kind] === undefined || r.metres < out[s.kind])) out[s.kind] = Math.round(r.metres);
      }
      return out;
    });
    console.log(`    nearest station by road from the flat: ${Object.entries(nearest).map(([k, m]) => `${k} ${m} m`).join(', ')}; the arrow's ring: ${wayStation === null ? '?' : Math.round(wayStation)} m`);
    await drive(() => !!game.job, 'driving to a station for the package');
    const j = await job();
    await mark('drive to a station, package on board', { way: wayStation === null ? undefined : Math.round(wayStation), note: `${j?.kind}`, station: j?.kind, rings, nearest });
    await shot('5-package');
    await drive(() => homes.reno?.stage === 'buy', 'bringing the package to the flat');
    await mark('drive back to the flat: repaired', { way: j?.way });
    await shot('6-repaired');
    const total = await now();
    console.log(`  total ${Math.round(total.t)} game seconds, ${Math.round(total.m)} m driven${total.nudges ? `, ${total.nudges} nudges` : ''}${errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
    return { place: place.name, steps, total: { s: Math.round(total.t), m: Math.round(total.m), nudges: total.nudges }, area, errors: errors.slice(0, 5) };
  } catch (err) {
    err.steps = steps;
    throw err;
  } finally {
    await context.close();
  }
}

function report(all) {
  console.log('\nSummary (game seconds / metres driven, the game driving itself):');
  for (const r of all) {
    const line = r.steps.map((s) => `${s.what} ${s.s} s/${s.m} m`).join(' · ');
    console.log(`  ${r.place}: ${line}${r.error ? ` · stopped: ${r.error}` : ` · total ${r.total.s} s, ${r.total.m} m`}`);
  }
}
