// The trial `?try=besttime` (`src/dayRun.ts`, `src/dayRunUi.ts`), in a browser on real map tiles (Berlin): one
// run of three a day in each well-known city, the same for everyone, with the day's best runs. Checked:
//   without the switch: nothing of it under "Scoreboard" nor in a run's result, and no request to its functions
//   a player who has never delivered: nothing asked, nothing shown
//   the first of the day: a plain run from the city's start ends, the result offers "Make it today's run" and
//     has sent nothing but the city's name; on the press the run is sent once (its places, score, time and a
//     random number), and "You set today's run in Berlin" stands over the day's best
//   its name: the field over the button begins with the name the player gave their own runs, and the line under
//     it says that everyone sees a name; no name leaves the browser before the press; what is typed there (16
//     characters, as the field takes them) goes with the run and stands on the board
//   the next player: "Scoreboard" on the start screen says how the day stands, each of the best with its name
//     or "No name"; "Play today's run" loads the city and lays the first player's three deliveries; its end is
//     sent once, and its place on the day's board is said. They emptied the field: no name is sent, though
//     their own runs have one
//   a name is text: one the server hands out with markup in it is shown as its letters, and the page's own
//     painter given such a name outright makes no element of it and runs nothing
//   at Christmas: "Set today's run" starts a plain run of three from the city's start, no tree; its end sets it
//   the built game (`npm run build` first; as the live one is built): the word in the address switches nothing
//     on, under "Scoreboard" or as a city loads
// The two functions are answered here by a stand-in that keeps a day as `docs/supabase/day_runs.sql` does (the
// first run sent is the day's course, one run a browser, the best first, a name cleaned as it comes and replaced
// by a later run's); every other request to *.supabase.co
// gets a 503, and the place search is answered here too: nothing is counted, saved or looked up. The player is
// moved by hand from ring to ring, and each delivery is given half a minute on its clock, so that the run is
// one that can have been (`possible`). Needs Playwright (see tools/ui-test.mjs).
// SHOTS=<folder> keeps pictures. ONLY=0,2 runs some of the parts. HTTPS_PROXY, where the map tiles are reached
// through one.
// node tools/day-run-test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer, preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
/** the start screen's button for Berlin (`PLACES` in main.ts) */
const BERLIN = { lat: 52.5163, lon: 13.3777 };
const TODAY = new Date().toISOString().slice(0, 10);
const nth = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
const money = (n) => `$${n.toLocaleString('en-US')}`;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** the server's rule for a name (`day_name` in the SQL), which is the game's: set once the game's module is loaded */
let cleanName = (name) => name;

/** A city's day as the server keeps it: the course of the first run sent, and each browser's best run and name. */
class Day {
  course = null;
  times = new Map();
  asked = [];
  sent = [];
  /** best first: the higher score, then the shorter time */
  order() {
    return [...this.times.entries()].sort(([, a], [, b]) => b.score - a.score || a.ms - b.ms);
  }
  standing(player) {
    const rows = this.order();
    const i = rows.findIndex(([p]) => p === player);
    const mine = i < 0 ? null : rows[i][1];
    return {
      day: TODAY,
      course: this.course,
      runs: rows.length,
      best: rows.slice(0, 5).map(([, t]) => [t.score, t.ms, t.name ?? null]),
      mine: mine ? [mine.score, mine.ms, mine.name ?? null] : null,
      rank: mine ? 1 + rows.filter(([, t]) => t.score > mine.score || (t.score === mine.score && t.ms < mine.ms)).length : null,
    };
  }
  /** `day_run`, `day_run_send`: the answer as JSON */
  answer(fn, body) {
    if (fn === 'day_run') {
      this.asked.push(body);
      return this.standing(body.player ?? null);
    }
    this.sent.push(body);
    if (body.day !== TODAY) return { ...this.standing(body.player), taken: false, set: false, why: 'day' };
    const fresh = !this.course;
    if (fresh) this.course = body.course;
    if (JSON.stringify(this.course) !== JSON.stringify(body.course)) return { ...this.standing(body.player), taken: false, set: false, why: 'course' };
    const had = this.times.get(body.player);
    // the name is the one that came with the latest run, ahead or not; none where none came
    const name = cleanName(typeof body.name === 'string' ? body.name : '') || null;
    const ahead = !had || body.score > had.score || (body.score === had.score && body.ms < had.ms);
    this.times.set(body.player, ahead ? { score: body.score, ms: body.ms, name } : { ...had, name });
    return { ...this.standing(body.player), taken: true, set: fresh };
  }
}

const HOST = '3da.test';
const server = await createServer({ server: { host: '127.0.0.1', port: 0, allowedHosts: [HOST], hmr: false }, logLevel: 'error' });
await server.listen();
const port = new URL(server.resolvedUrls.local[0]).port;
const base = `http://${HOST}:${port}/`;
let browser;
try {
  cleanName = (await server.ssrLoadModule('/src/dayRun.ts')).cleanDayName;
  assert.equal(cleanName('  <b>Ada</b>  L. '), 'bAdab L.');
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: `127.0.0.1,localhost,${HOST}` } } : {}),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--host-resolver-rules=MAP ${HOST} 127.0.0.1`],
  });

  /**
   * A fresh browser on the page. `tries`: the words after `try=`; `day`: the stand-in for the two functions;
   * `delivered`: deliveries made before; `city`: the city whose day's run was last asked for here; `name`: the
   * name the player gave their own runs.
   */
  const open = async ({ tries, day, delivered = 40, city = '', name = '', at = base }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(180000);
    const errors = [];
    /** every request to the server, by its function's name */
    const calls = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
    // every line the game shows, kept as it appears
    await page.addInitScript(() => {
      window.__lines = [];
      new MutationObserver((changes) => {
        for (const c of changes) for (const n of c.addedNodes) if (n.nodeType === 1 && n.parentElement?.id === 'toasts') window.__lines.push(n.textContent);
      }).observe(document, { childList: true, subtree: true });
    });
    // never the live service: the day's two functions are answered by the stand-in, everything else is refused
    await page.route('**/*.supabase.co/**', (route) => {
      const fn = new URL(route.request().url()).pathname.split('/').pop();
      calls.push(fn);
      if (fn !== 'day_run' && fn !== 'day_run_send') return route.fulfill({ status: 503, json: { message: 'Offline for this test' } });
      return route.fulfill({ json: day.answer(fn, route.request().postDataJSON()) });
    });
    // nor the public place search
    await page.route('**/photon.komoot.io/**', (route) => route.fulfill({ json: { features: [{ properties: { city: 'Berlin' } }] } }));
    await page.route('**/nominatim.openstreetmap.org/**', (route) => route.fulfill({ json: [] }));
    await page.goto(at);
    await page.evaluate(([delivered, city, ymd, name]) => {
      localStorage.clear();
      if (name) localStorage.setItem('3da-name', name);
      if (!delivered) return;
      // a game kept in this browser: deliveries made, the tour done, a run of three as the way of playing, and
      // nothing of the homes or the story to come between
      const keep = {
        'drive-it-3d': JSON.stringify({ cash: 500, delivered }),
        '3da-mode': 'run',
        '3da-coached': '1',
        '3da-pointsnote': '1',
        '3da-rentnotes': '9',
        '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
      };
      for (const [k, v] of Object.entries(keep)) localStorage.setItem(k, v);
      if (city) localStorage.setItem('3da-day-city', city);
    }, [delivered, city, new Date().toLocaleDateString('sv'), name]);
    await page.goto(`${at}?try=${tries}`);
    return { ctx, page, errors, calls };
  };
  const playing = async (page) => {
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'));
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    await page.waitForFunction(() => window.game.landed);
  };
  /** into the parked car nearest the player */
  const getIn = (page) => page.evaluate(() => {
    const g = window.game;
    const [px, py] = g.pos();
    const c = g.cars.filter((o) => o.driver === 'none' && o.kind === 'sedan' && !o.gone && o.hp > 0).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    g.me.x = c.x + Math.cos(c.th + Math.PI / 2) * 2.2;
    g.me.y = c.y + Math.sin(c.th + Math.PI / 2) * 2.2;
    g.action();
    return !!g.car;
  });
  /** the car stood by hand on a ring, the next package's or the drop-off's, until it is taken there */
  const driveTo = async (page, which) => {
    for (let k = 0; k < 60; k++) {
      const done = await page.evaluate((w) => {
        const g = window.game;
        const m = w === 'drop' ? g.job?.to : g.pickups[0];
        if (w === 'drop' ? !g.job : !!g.job) return true;
        if (!m) return false;
        const [x, y] = g.local(m);
        Object.assign(g.car ?? g.me, { x, y, vx: 0, vy: 0 });
        return false;
      }, which);
      if (done) return;
      await page.waitForTimeout(500);
    }
    throw new Error(`never got to the ${which}`);
  };
  /** the game on by hand for so many seconds of play, the car standing */
  const wait = (page, seconds) => page.evaluate(async (seconds) => {
    const g = window.game;
    const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
    g.render = false;
    for (let t = 0; t < seconds; t += 1 / 30) {
      g.update(1 / 30, idle);
      if (Math.round(t * 30) % 90 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    g.render = true;
  }, seconds);
  /** A run of three by hand, to its result on the screen; what it earned and how long it took, as the game has them. */
  const drive = async (page) => {
    assert.ok(await getIn(page), 'in a car');
    for (let i = 0; i < 3; i++) {
      await page.waitForFunction(() => window.game.pickups.length >= 1 || !!window.game.job);
      await driveTo(page, 'pickup');
      // half a minute of its clock: a run of three in a minute and a half can have been
      await page.evaluate(() => { window.game.job.left = Math.max(window.game.job.left, 120); });
      await wait(page, 30);
      await driveTo(page, 'drop');
      await page.waitForFunction((n) => window.game.run.done >= n || window.game.run.over, i + 1);
    }
    await page.waitForFunction(() => window.game.run.over);
    const run = await page.evaluate(() => ({ score: window.game.run.score, seconds: window.game.run.seconds, legs: window.game.course.legs.map((l) => [l.from, l.to]), start: window.game.course.start }));
    await page.waitForFunction(() => !document.querySelector('#result').hidden);
    return run;
  };
  /** the lines of the day's run on the screen, or null where there are none */
  const lines = (page) => page.evaluate(() => {
    const el = document.querySelector('#day-run');
    if (!el || el.hidden) return null;
    return {
      title: el.querySelector('.day-title')?.textContent ?? '',
      text: [...el.querySelectorAll('p')].map((p) => p.textContent),
      best: [...el.querySelectorAll('li')].map((li) => ({ who: li.querySelector('.who')?.textContent ?? '', text: li.querySelector('b')?.textContent ?? '', mine: li.classList.contains('mine') })),
      button: el.querySelector('button')?.textContent ?? null,
      act: el.querySelector('button')?.dataset.act ?? null,
      // what the name field over the button holds; null where there is none
      name: el.querySelector('input')?.value ?? null,
      // every kind of element in the lines
      tags: [...new Set([...el.querySelectorAll('*')].map((e) => e.tagName.toLowerCase()))].sort(),
    };
  });
  /** what this browser keeps of names: the player's own runs', and the one last left for the day's board */
  const keptNames = (page) => page.evaluate(() => [localStorage.getItem('3da-name'), localStorage.getItem('3da-day-name')]);
  const titled = (page, title) => page.waitForFunction((t) => document.querySelector('#day-run .day-title')?.textContent === t && !document.querySelector('#day-run').hidden, title, { timeout: 30000 });
  const said = (page, text) => page.waitForFunction((t) => window.__lines.includes(t), text, { timeout: 30000 });
  /** the 14 numbers a course is sent as */
  const packed = (run) => [run.start, ...run.legs.flat()].flatMap((p) => [Math.round(p.lat * 1e5), Math.round(p.lon * 1e5)]);
  const NOTE = 'A finished run of the day is sent: its places, score and time, and a random number kept in this browser. No name, nothing about you or your device.';
  const NOTE_NAMED = 'A finished run of the day is sent: its places, score and time, a random number kept in this browser, and the name above. Everyone who opens this city’s run today can see the name. Nothing else about you or your device.';
  /** a name with markup in it, which would say so if a page ever read it as markup */
  const HOSTILE = '<img src=x onerror="window.__hit=1">';
  const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/day-run-${name}.png` }); };
  const part = (i, name) => {
    if (only && !only.includes(i)) return false;
    console.log(`${i}: ${name}`);
    return true;
  };

  if (part(0, 'without the switch: nothing under "Scoreboard", nothing in a run’s result, its functions never asked')) {
    const day = new Day();
    const { ctx, page, errors, calls } = await open({ tries: 'nochristmas', day, city: 'Berlin', name: 'Zoë' });
    await page.locator('#btn-scores').click();
    await page.waitForFunction(() => !document.querySelector('#result').hidden);
    await page.waitForTimeout(1500);
    assert.equal(await lines(page), null, 'nothing under "Scoreboard"');
    await page.locator('#btn-close').click();
    await page.locator('#places button', { hasText: 'Berlin' }).click();
    await playing(page);
    const run = await drive(page);
    await page.waitForTimeout(2500);
    assert.equal(await lines(page), null, 'nothing in the result');
    assert.equal(await page.locator('#result-title').textContent(), 'Run complete');
    assert.deepEqual(calls.filter((c) => c.startsWith('day_')), [], 'the day’s functions are never asked');
    assert.deepEqual([day.asked, day.sent], [[], []]);
    assert.equal(await page.evaluate(() => localStorage.getItem('3da-day-id')), null, 'no random number is made');
    assert.deepEqual(await keptNames(page), ['Zoë', null], 'the name of their own runs stays where it is, and none is kept for a board');
    assert.equal(await page.locator('#day-run input').count(), 0, 'no name field');
    console.log(`  a run of ${money(run.score)} in ${clock(run.seconds)}; ${calls.length} requests to the server, none of them the day’s`);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (part(1, 'a player who has never delivered: nothing asked, nothing shown')) {
    const day = new Day();
    const { ctx, page, errors, calls } = await open({ tries: 'besttime,nochristmas', day, delivered: 0 });
    await page.evaluate(() => localStorage.setItem('3da-day-city', 'Berlin'));
    await page.reload();
    await page.locator('#btn-scores').click();
    await page.waitForFunction(() => !document.querySelector('#result').hidden);
    await page.waitForTimeout(1500);
    assert.equal(await lines(page), null);
    assert.deepEqual(calls.filter((c) => c.startsWith('day_')), []);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  // the day that parts 2 and 3 share: the first player sets its run, the next plays it
  const day = new Day();
  let first = null;
  if (part(2, 'the first of the day: a run from the city’s start, "Make it today’s run", sent on the press with the name typed')) {
    const { ctx, page, errors, calls } = await open({ tries: 'besttime,nochristmas', day, name: 'Zoë!' });
    await page.locator('#places button', { hasText: 'Berlin' }).click();
    await playing(page);
    assert.deepEqual(calls.filter((c) => c.startsWith('day_')), [], 'nothing is asked as the place loads');
    const run = await drive(page);
    await titled(page, 'No run in Berlin yet today');
    await shot(page, '2-make');
    let s = await lines(page);
    assert.deepEqual([s.button, s.act], ['Make it today’s run', 'make']);
    // the field begins with the name of their own runs, as the board would take it, and the line says who sees it
    assert.equal(s.name, 'Zoë');
    assert.deepEqual(s.text, ['The run you just finished can be it: the same three deliveries for everyone here today.', NOTE_NAMED]);
    const field = page.locator('#day-run input');
    assert.deepEqual([await field.getAttribute('maxlength'), await field.getAttribute('placeholder'), await field.getAttribute('aria-label')], ['16', 'Your name (optional)', 'Your name (optional)']);
    // emptied, the line is the one for a run without a name; typed, the field takes 16 characters
    await field.fill('');
    assert.equal((await lines(page)).text[1], NOTE);
    await field.pressSequentially('Ada Lovelace of Berlin');
    assert.equal(await field.inputValue(), 'Ada Lovelace of ');
    assert.equal((await lines(page)).text[1], NOTE_NAMED);
    await shot(page, '2-named');
    // so far the city's name has been sent, and nothing else: no run, no name
    assert.deepEqual(day.asked, [{ city: 'Berlin' }]);
    assert.deepEqual(day.sent, [], 'nothing of the run is sent before the press');
    assert.equal(await page.evaluate(() => localStorage.getItem('3da-day-id')), null, 'no random number before the press');
    assert.deepEqual(await keptNames(page), ['Zoë!', null], 'nothing is kept of a name before the press');
    await page.locator('#day-run button').click();
    await titled(page, 'You set today’s run in Berlin');
    await shot(page, '2-set');
    assert.equal(day.sent.length, 1, 'sent once');
    const body = day.sent[0];
    assert.deepEqual(Object.keys(body).sort(), ['city', 'course', 'day', 'ms', 'name', 'player', 'score']);
    assert.equal(body.name, 'Ada Lovelace of', 'the name in the field at the press, without the space it ended on');
    assert.deepEqual(await keptNames(page), ['Ada Lovelace of', 'Ada Lovelace of'], 'kept for the next time, and for their own runs');
    assert.deepEqual([body.city, body.day, body.score, body.ms], ['Berlin', TODAY, run.score, Math.round(run.seconds * 1000)]);
    assert.deepEqual(body.course, packed(run), 'its places: where it began, and each package and drop-off');
    assert.match(body.player, /^[A-Za-z0-9]{40}$/);
    assert.equal(body.player, await page.evaluate(() => localStorage.getItem('3da-day-id')), 'the random number kept in this browser');
    s = await lines(page);
    assert.deepEqual(s.best, [{ who: 'Ada Lovelace of', text: `${money(run.score)} · ${clock(run.seconds)}`, mine: true }]);
    assert.deepEqual([s.button, s.name], ['Play it again', 'Ada Lovelace of']);
    first = { run, player: body.player };
    console.log(`  set by a run of ${money(run.score)} in ${clock(run.seconds)}: ${JSON.stringify(body.course)}`);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (part(3, 'the next player: "Scoreboard" says how the day stands, "Play today’s run" lays the same three deliveries')) {
    assert.ok(first, 'part 2 has set the day’s run');
    // two more have played it since: one ahead of any run, under a name the server should never have kept, and
    // one behind without a name
    day.times.set('x'.repeat(40), { score: 6000, ms: 100000, name: HOSTILE });
    day.times.set('y'.repeat(40), { score: 0, ms: 500000, name: null });
    const { ctx, page, errors, calls } = await open({ tries: 'besttime,nochristmas', day, city: 'Berlin', name: 'Zoë' });
    const before = day.asked.length;
    await page.locator('#btn-scores').click();
    await titled(page, 'Today’s run in Berlin: 3 runs, best $6,000 in 1:40');
    await shot(page, '3-scoreboard');
    let s = await lines(page);
    assert.deepEqual([s.button, s.act, s.name], ['Play today’s run', 'play', 'Zoë']);
    // the first player's name, the word for none, and of the name with markup its letters
    assert.deepEqual(s.best.map((b) => b.who), ['img srcx onerror', 'Ada Lovelace of', 'No name']);
    assert.deepEqual(s.tags, ['b', 'bdi', 'button', 'input', 'li', 'ol', 'p'], 'nothing in the lines but what the game lays there');
    assert.deepEqual(day.asked.slice(before), [{ city: 'Berlin' }], 'asked with the city’s name alone');
    // the page's own painter, given that name as it came: text in the line and in the field, no picture, nothing run
    const painted = await page.evaluate(async (name) => {
      const { paintDayRun } = await import('/src/dayRunUi.ts');
      const el = document.createElement('div');
      document.body.append(el);
      paintDayRun(el, { title: name, line: name, best: [{ name, text: name, you: true }], button: { text: name, act: 'play' }, name, note: name, noteNamed: name }, () => {});
      await new Promise((r) => setTimeout(r, 500));
      const out = { who: el.querySelector('bdi').textContent, field: el.querySelector('input').value, tags: [...new Set([...el.querySelectorAll('*')].map((e) => e.tagName.toLowerCase()))].sort(), hit: window.__hit ?? null };
      el.remove();
      return out;
    }, HOSTILE);
    assert.deepEqual(painted, { who: HOSTILE, field: HOSTILE, tags: ['b', 'bdi', 'button', 'input', 'li', 'ol', 'p', 'small'], hit: null });
    assert.equal(await page.evaluate(() => window.__hit ?? null), null, 'nothing in a name was run');
    // this player wants no name on the board: the field emptied, and the line says so
    await page.locator('#day-run input').fill('');
    assert.equal((await lines(page)).text.at(-1), NOTE);
    await page.locator('#day-run button').click();
    await playing(page);
    await said(page, 'Today’s run in Berlin: the same three deliveries for everyone');
    const laid = await page.evaluate(() => ({ start: window.game.set.start, legs: window.game.set.legs.map((l) => [l.from, l.to]), of: window.game.run.of, xmas: !!window.game.xmas }));
    assert.deepEqual(packed(laid), day.course, 'the first player’s three deliveries');
    assert.deepEqual([laid.of, laid.xmas], [3, false]);
    // nobody's name to beat: the place's own line, not a friend's
    assert.equal(await page.locator('#result-rival').isVisible(), false);
    const run = await drive(page);
    const rank = day.standing(day.sent.at(-1)?.player).rank;
    await titled(page, `${nth(rank)} of 4 in Berlin today`);
    await shot(page, '3-ranked');
    assert.equal(day.sent.length, 2, 'sent once');
    const body = day.sent[1];
    assert.deepEqual([body.city, body.day, body.score, body.ms], ['Berlin', TODAY, run.score, Math.round(run.seconds * 1000)]);
    assert.deepEqual(body.course, day.course);
    assert.notEqual(body.player, first.player, 'another browser, another random number');
    // no name went with it, though their own runs have one, and the field stays empty for the next time
    assert.deepEqual(Object.keys(body).sort(), ['city', 'course', 'day', 'ms', 'player', 'score']);
    assert.ok(!JSON.stringify([day.asked, day.sent]).includes('Zoë'), 'the name of their own runs was sent nowhere');
    assert.deepEqual(await keptNames(page), ['Zoë', '']);
    assert.equal(await page.locator('#result-title').textContent(), 'Run complete');
    s = await lines(page);
    assert.equal(s.best.length, 4);
    assert.deepEqual(s.best.map((b) => b.mine), [0, 1, 2, 3].map((i) => i === rank - 1), 'their own run marked among the best');
    assert.equal(s.best[rank - 1].text, `${money(run.score)} · ${clock(run.seconds)}`);
    assert.equal(s.best[rank - 1].who, 'No name');
    assert.deepEqual(s.best.map((b) => b.who).filter((w) => w !== 'No name').sort(), ['Ada Lovelace of', 'img srcx onerror']);
    assert.deepEqual([s.button, s.name], ['Play it again', '']);
    assert.equal(await page.evaluate(() => window.__hit ?? null), null, 'nothing in a name was run');
    assert.deepEqual(calls.filter((c) => c.startsWith('day_')), ['day_run', 'day_run_send']);
    console.log(`  the day’s run in ${money(run.score)} and ${clock(run.seconds)}: ${nth(rank)} of 4`);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (part(4, 'at Christmas: "Set today’s run" is a plain run of three from the city’s start, and its end sets it')) {
    const xmasDay = new Day();
    const { ctx, page, errors } = await open({ tries: 'besttime,christmas', day: xmasDay, city: 'Berlin' });
    await page.locator('#btn-scores').click();
    await titled(page, 'No run in Berlin yet today');
    let s = await lines(page);
    assert.deepEqual([s.button, s.act, s.name], ['Set today’s run', 'set', '']);
    assert.deepEqual(s.text, ['Three deliveries from the city’s start. Finished, they are today’s run for everyone.', NOTE]);
    await page.locator('#day-run button').click();
    await playing(page);
    await said(page, 'Three deliveries: finished, they are today’s run in Berlin');
    assert.equal(await page.evaluate(() => location.hash), `#${BERLIN.lat.toFixed(5)},${BERLIN.lon.toFixed(5)}`, 'at the city’s own start');
    assert.deepEqual(await page.evaluate(() => [!!window.game.xmas, !!window.game.set, window.game.run.of, window.game.run.over]), [false, false, 3, false], 'a plain run of three, no tree');
    const run = await drive(page);
    await titled(page, 'You set today’s run in Berlin');
    await shot(page, '4-set-at-christmas');
    assert.equal(xmasDay.sent.length, 1, 'sent once');
    assert.deepEqual(xmasDay.sent[0].course, packed(run));
    assert.ok(!('name' in xmasDay.sent[0]), 'no name where none was typed');
    assert.equal(await page.locator('#result-title').textContent(), 'Run complete');
    console.log(`  set at Christmas by a plain run of ${money(run.score)} in ${clock(run.seconds)}`);
    assert.deepEqual(errors, [], 'no page errors');
    await ctx.close();
  }

  if (part(5, 'the built game, as the live one is built: the word in the address switches nothing on')) {
    const index = new URL('../dist/index.html', import.meta.url);
    if (!existsSync(index)) console.log('  (left out: nothing built in dist/; `npm run build` first)');
    else if (readFileSync(index, 'utf8').includes('3da-preview/')) console.log('  (left out: dist/ holds a preview’s build, where the trial may be on)');
    else {
      const built = await preview({ preview: { host: '127.0.0.1', port: 0, allowedHosts: [HOST] }, logLevel: 'error' });
      try {
        const day = new Day();
        const { ctx, page, errors, calls } = await open({ tries: 'besttime,nochristmas', day, city: 'Berlin', at: `http://${HOST}:${new URL(built.resolvedUrls.local[0]).port}/` });
        await page.locator('#btn-scores').click();
        await page.waitForFunction(() => !document.querySelector('#result').hidden);
        await page.waitForTimeout(1500);
        assert.equal(await lines(page), null, 'nothing under "Scoreboard"');
        await page.locator('#btn-close').click();
        await page.locator('#places button', { hasText: 'Berlin' }).click();
        await page.waitForFunction(() => document.body.dataset.screen === 'play' || document.querySelector('#status').classList.contains('error'));
        assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
        await page.waitForTimeout(3000);
        assert.deepEqual(calls.filter((c) => c.startsWith('day_')), [], 'the day’s functions are never asked');
        assert.deepEqual([day.asked, day.sent], [[], []]);
        assert.equal(await page.evaluate(() => localStorage.getItem('3da-day-id')), null);
        console.log(`  ${calls.length} requests to the server as Berlin loaded, none of them the day’s`);
        assert.deepEqual(errors, [], 'no page errors');
        await ctx.close();
      } finally {
        await new Promise((done) => built.httpServer.close(done));
      }
    }
  }
  console.log('day run: all parts pass');
} finally {
  await browser?.close();
  await server.close();
}
