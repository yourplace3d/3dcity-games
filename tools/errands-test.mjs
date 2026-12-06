// Errands (6 December 2026), in a browser on the stand-in map (tools/stand-in-map.mjs), which has no shops, water or
// parks: those are put in by hand, as the depot's test puts in its businesses. A player well into the story, with a
// home, playing open jobs.
// 1. A swim, with a river and a lake near and no pool: the friend's text names the river; "Go there" ties the arrow
//    (in the swim's blue) to a ring on the street by it, with the line "Swim at the river"; stopped there, it is
//    done: the friend's words and the pay.
// 2. Nothing of the chain near: the indoor pool is made up on a big building, with a dashed ring on its symbol.
// 3. "Not now" puts it off; a run begun puts a taken errand down.
// 4. When nothing is tried: an errand comes by itself once the story has been quiet a while.
// node tools/errands-test.mjs (SHOTS=<folder> for screenshots, LANG2=de for German, DEVICE=ipad|phone for touch)
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { fakeMap } from './stand-in-map.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const lang = process.env.LANG2 || 'en';
const device = process.env.DEVICE || 'desk';
const touch = device !== 'desk';
const look = device === 'ipad' ? devices['iPad Pro 11 landscape'] : device === 'phone' ? devices['iPhone 13'] : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 };
const ctx = await browser.newContext({ ...look, locale: lang === 'de' ? 'de-DE' : 'en-GB' });
const day = new Date().toISOString().slice(0, 10);
const seed = {
  '3da-coached': '1',
  '3da-discord': JSON.stringify({ card: true }),
  '3da-reno': JSON.stringify({ stage: 'done' }),
  '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
  '3da-pointsnote': '1',
  '3da-rentnotes': '9',
  '3da-mode': 'jobs',
  '3da-events': JSON.stringify({ v: 1, open: [], last: day, first: 'before', renovated: {}, disputed: {}, settled: 1, lower: {}, moved: {}, glad: [] }),
  '3da-bell': JSON.stringify({ ring: null, friends: day }),
  '3da-story': JSON.stringify({ v: 1, open: 9, opened: '', last: day, first: day, kinds: ['supply', 'rush', 'clean'], said: ['regulars'], inbox: [], pending: [], turn: 0, sofar: [], offered: { 'find-car': day }, played: {}, done: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, { day, silent: true }])) }),
};
await ctx.addInitScript((kv) => {
  for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v);
}, seed);
const page = await ctx.newPage();
const base = server.resolvedUrls.local[0];
const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.log('ERR', e.message);
});
await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'offline' } }));
await fakeMap(page);
const tag = `${device}-${lang}`;
const shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/errand-${tag}-${n}.png` });
const tapAt = async (box) => {
  if (touch) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};
const press = async (sel) => {
  const box = await page.locator(sel).first().boundingBox();
  assert.ok(box, `${sel} is on the screen`);
  await tapAt(box);
};
const settled = () => page.waitForFunction(() => { const [x, y] = game.pos(); return Math.hypot(game.cam.x - x, game.cam.y - y) < 2; }, null, { timeout: 120000 }).catch(() => console.log('(the camera did not settle)'));

await page.goto(`${base}?try=swim`);
await page.waitForTimeout(1000);
await press('#start .places button');
await page.locator('#btn-anyway').waitFor({ timeout: 30000 });
await press('#btn-anyway');
await page.waitForFunction(() => window.game?.world && window.errands && document.body.dataset.screen === 'play', null, { timeout: 90000 });
await page.waitForFunction(() => game.descent <= 0 && !game.rising, null, { timeout: 120000 }).catch(() => undefined);
if (await page.locator('#coach-skip').isVisible()) await press('#coach-skip');

// a home of the player's, in the car, open jobs; a river 450 m off along a street, a lake 250 m off, and no pool
const setup = await page.evaluate(() => {
  const g = game;
  const [px, py] = g.pos();
  const lots = [...g.world.lots].sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
  const lot = lots[0];
  const ll = g.world.proj.toLngLat(lot.x, lot.y);
  homes.homes.homes.push({ id: lot.id, lat: ll.lat, lon: ll.lon, kind: 'flat', paid: 900, rent: 42, street: lot.street || 'Lindenstraße', place: 'Test', at: Date.now() - 30 * 86400000 });
  homes.enter(g.world);
  const c = g.cars.filter((c) => c.driver === 'none').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
  g.seat(c);
  g.openPlay();
  // spots on streets at about these distances
  const along = (m) => {
    const all = g.world.roads.lines.map((l, i) => ({ l, i })).filter(({ l }) => l.len > 40);
    for (const { i, l } of all)
      for (let s = 0; s < l.len; s += 10) {
        const [x, y] = g.world.roads.point(i, s);
        const d = Math.hypot(x - px, y - py);
        if (Math.abs(d - m) < 15) return [x + 12, y + 12];
      }
    return null;
  };
  const river = along(450);
  const lake = along(250);
  g.world.errandSpots = [{ kind: 'river', x: river[0], y: river[1] }, { kind: 'lake', x: lake[0], y: lake[1] }];
  return { river, lake };
});
console.log('river and lake put in at', JSON.stringify(setup));

// 1. the swim, tried: the friend's text, naming the river
await page.waitForFunction(() => document.querySelector('#toasts .msg[data-who="friends"] .errand-go'), null, { timeout: 60000, polling: 300 });
const asked = await page.evaluate(() => document.querySelector('#toasts .msg[data-who="friends"]').innerText.replace(/\n+/g, ' / '));
console.log('asked:', asked);
assert.match(asked, lang === 'de' ? /Fluss/ : /river/);
await shot('1-ask');
await press('#toasts .msg[data-who="friends"] .errand-go');
await page.waitForFunction(() => errands.on && game.hud().target?.kind === 'guide', null, { timeout: 20000, polling: 300 });
await page.waitForTimeout(1500);
const going = await page.evaluate(() => ({ kind: errands.on.kind, target: game.hud().target, line: document.querySelector('#job').innerText, jobKind: document.querySelector('#job').dataset.kind, marks: game.world.marks.length }));
console.log('going:', JSON.stringify({ ...going, target: { kind: going.target.kind, colour: going.target.colour, metres: Math.round(going.target.metres) } }));
assert.equal(going.kind, 'river');
assert.equal(going.target.colour, '#1e9bd7', 'the arrow in the swim’s blue');
assert.match(going.line, lang === 'de' ? /Schwimmen im Fluss/ : /Swim at the river/);
assert.equal(going.jobKind, 'errand');
assert.ok(going.marks >= 1, 'its symbol on the maps');
await shot('2-going');

// there: stopped at the ring
const cash0 = await page.evaluate(() => game.cash);
await page.evaluate(() => {
  const g = game.guide;
  Object.assign(game.car, { x: g.x + 3, y: g.y, vx: 0, vy: 0 });
});
await page.waitForFunction(() => !errands.on && document.querySelector('#toasts .msg[data-who="friends"]'), null, { timeout: 60000, polling: 300 });
const done = await page.evaluate(() => ({ cash: game.cash, paper: document.querySelector('#toasts .msg[data-who="friends"]').innerText.replace(/\n+/g, ' / '), guide: game.guide, marks: game.world.marks.length }));
console.log('done:', JSON.stringify(done), 'paid', done.cash - cash0);
assert.ok(done.cash > cash0, 'paid');
assert.match(done.paper, lang === 'de' ? /Kalt/ : /Cold/);
assert.equal(done.guide, null, 'the arrow let go');
await shot('3-done');

// 2. nothing of the chain near: the indoor pool, made up on a big building
const made = await page.evaluate(() => {
  game.world.errandSpots = [];
  const p = errands.where('swim');
  return p && { kind: p.kind, from: Math.round(Math.hypot(p.x - game.pos()[0], p.y - game.pos()[1])) };
});
console.log('made up:', JSON.stringify(made));
assert.ok(made && made.kind === null, 'a made-up pool');
await page.evaluate(() => errands.ask('swim', new Date().toISOString().slice(0, 10)));
await page.waitForFunction(() => document.querySelector('#toasts .msg[data-who="friends"] .errand-go'), null, { timeout: 20000, polling: 300 });
const askedMade = await page.evaluate(() => document.querySelector('#toasts .msg[data-who="friends"] .errand-go').closest('.msg').innerText.replace(/\n+/g, ' / '));
console.log('asked:', askedMade);
assert.match(askedMade, lang === 'de' ? /Hallenbad/ : /indoor pool/);
await press('#toasts .msg[data-who="friends"] .errand-go');
await page.waitForFunction(() => errands.on, null, { timeout: 20000, polling: 300 });
// the big map, with its symbol
await page.evaluate(() => {
  const g = game.guide;
  // half way there, so the symbol and the player are both on the screen
  const [px, py] = game.pos();
  Object.assign(game.car, { x: (px + g.x) / 2, y: (py + g.y) / 2, vx: 0, vy: 0 });
});
await settled();
await page.waitForTimeout(1500);
await shot('4-indoor-pool');
await press('#minimap');
await page.waitForTimeout(2500);
await shot('5-big-map');
await page.keyboard.press('Escape');
await page.waitForTimeout(1000);
if (await page.evaluate(() => !document.querySelector('#bigmap')?.hidden)) await page.evaluate(() => document.querySelector('#bigmap .close, #btn-map-close')?.click());

// 3. a run begun puts it down; "Not now" puts the next off
await page.evaluate(() => game.newRun());
await page.waitForFunction(() => !errands.on, null, { timeout: 20000, polling: 300 });
const putDown = await page.evaluate(() => ({ guide: game.guide, marks: game.world.marks.length }));
console.log('a run begun:', JSON.stringify(putDown));
assert.equal(putDown.guide, null);
await page.evaluate(() => game.openPlay());
await page.evaluate(() => errands.ask('bread', new Date().toISOString().slice(0, 10)));
await page.waitForFunction(() => document.querySelector('#toasts .msg[data-who="neighbour"] .errand-no'), null, { timeout: 20000, polling: 300 });
await shot('6-bread-ask');
await press('#toasts .msg[data-who="neighbour"] .errand-no');
await page.waitForTimeout(1000);
assert.ok(await page.evaluate(() => !errands.on && !errands.holds() && !document.querySelector('#toasts .msg[data-who="neighbour"] .errand-no')), '"Not now": put off');

// 4. by itself: once enough has been played and the story has been quiet a while
await page.evaluate(() => {
  errands.playedS = 1000;
  errands.lastS = 0;
  story.shownAt = performance.now() - 120000;
  story.visitSaid = true;
});
const came = await page
  .waitForFunction(() => document.querySelector('#toasts .errand-go'), null, { timeout: 60000, polling: 300 })
  .then(() => true, () => false);
const why = await page.evaluate(() => ({ idle: story.idle(60), free: errands.free(), home: homes.mine().homes.length, run: game.run.over, guide: !!game.guide, special: !!game.special }));
console.log('by itself:', came, JSON.stringify(why));
assert.ok(came, 'an errand came by itself');

console.log('errors:', errors.length ? errors : 'none');
assert.equal(errors.length, 0);
console.log('errands: all passed');
await browser.close();
await server.close();
