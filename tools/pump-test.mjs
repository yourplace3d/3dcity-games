// The repair at a pump (a trial behind `?try=pump`, src/pumpUi.ts), in a browser on the stand-in map
// (tools/stand-in-map.mjs), on the dev server: a dented car stopped at a pump gets one card with the price;
// "Repair" takes $40 and fills the condition bar (#carhp); "Not now" does not come back until the pump is
// left; with too little cash one line and nothing taken; with a job on board nothing, unless the address also
// says `pumpjob`; and without `?try=pump` nothing at all. The car is stood by hand: the test browser runs too
// slowly to drive. Should the station's own job card come up first, it is answered "Not now" and reported.
// Needs Playwright (see tools/ui-test.mjs). PHONE_SHOT=<file.png> keeps a picture of the card on a phone.
// NODE_PATH=$(npm root -g) node tools/pump-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const day = new Date().toISOString().slice(0, 10);
// a player past the tour and the first cards, doing open jobs, with money
const seed = {
  'drive-it-3d': JSON.stringify({ cash: 500, delivered: 40 }),
  '3da-mode': 'jobs',
  '3da-coached': '1',
  '3da-discord': JSON.stringify({ card: true }),
  '3da-reno': JSON.stringify({ stage: 'done' }),
  '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
  '3da-pointsnote': '1',
  '3da-rentnotes': '9',
  '3da-events': JSON.stringify({ v: 1, open: [], last: day, first: 'before', renovated: {}, disputed: {}, settled: 1, lower: {}, moved: {}, glad: [] }),
  '3da-story': JSON.stringify({ v: 1, open: 9, opened: '', last: day, first: day, kinds: ['supply', 'rush', 'clean'], said: ['regulars'], inbox: [], pending: [], turn: 0, sofar: [], offered: { 'find-car': day }, played: {}, done: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, { day, silent: true }])) }),
};
const PUMP_CARD = 'A repair at the pump';

/** A visit with these words after `try=` ('' for none): the game on the stand-in map, the player in a car. */
async function visit(tries, viewport = { width: 1180, height: 820 }) {
  const ctx = await browser.newContext({ viewport, locale: 'en-GB', ...(viewport.width < 500 ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
  await ctx.addInitScript((kv) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v);
  }, seed);
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('ERR', e.message);
  });
  // nothing is counted or saved
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'offline' } }));
  await fakeMap(page);
  await page.goto(`${base}?try=${['nochristmas', ...tries].join(',')}`);
  await page.waitForTimeout(1000);
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 30000 });
  await page.waitForFunction(() => window.game?.world && window.garage && document.body.dataset.screen === 'play', null, { timeout: 120000 });
  await page.waitForFunction(() => game.descent <= 0 && !game.rising, null, { timeout: 120000 }).catch(() => undefined);
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  await page.evaluate(() => {
    window.steps = 0;
    game.ticks.push(() => window.steps++);
    const [px, py] = game.pos();
    // the pump nearest the player that a road leads to, and the spot on the road beside it
    const pumps = game.world.services.filter((s) => s.kind === 'fuel').map((s) => ({ s, n: game.world.roads.nearest(s.x, s.y, 150, 'traffic') })).filter((p) => p.n);
    pumps.sort((a, b) => Math.hypot(a.s.x - px, a.s.y - py) - Math.hypot(b.s.x - px, b.s.y - py));
    const { s, n } = pumps[0];
    const [x, y] = game.world.roads.point(n.line, n.s);
    window.pumpAt = { x, y, line: n.line, s: n.s, invented: !!s.invented, pumps: pumps.length };
    if (!game.car) {
      const car = game.cars.filter((c) => c.driver === 'none' && !c.gone && c.hp > 0 && ['sedan', 'sport', 'van'].includes(c.kind)).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
      game.seat(car);
    }
  });
  /** the game has made `n` more steps, or waits behind a card (it makes none then) */
  const steps = async (n) => {
    const from = await page.evaluate(() => window.steps);
    await page.waitForFunction(([f, n]) => window.steps >= f + n || !document.querySelector('#mission').hidden, [from, n], { timeout: 120000 });
  };
  /** stand the car at the pump (`off` metres along the road from it), stopped */
  const stand = (off = 0) =>
    page.evaluate((off) => {
      const p = window.pumpAt;
      const len = game.world.roads.lines[p.line].len;
      const s = !off ? p.s : p.s > off + 5 ? p.s - off : Math.min(len, p.s + off);
      const [x, y] = game.world.roads.point(p.line, s);
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
      return Math.round(Math.hypot(x - p.x, y - p.y));
    }, off);
  const dent = (hp) => page.evaluate((hp) => void (game.car.hp = hp), hp);
  const state = () =>
    page.evaluate(() => ({
      hp: game.car?.hp ?? null,
      bar: document.querySelector('#carhp').style.width,
      cash: game.cash,
      card: document.querySelector('#mission').hidden ? null : document.querySelector('#mission-title').textContent,
      job: game.job ? game.job.kind : null,
      mended: !!game.job?.mended,
      at: game.pumpHere(),
      toasts: [...document.querySelectorAll('#toasts > *')].map((e) => e.textContent),
    }));
  /**
   * Wait for the pump's card. Another card that comes first (the station's own job) is answered with
   * `others` (false: "Not now") and noted. Null if no pump's card comes within `wait` steps of the game.
   */
  const pumpCard = async (others = false, wait = 12) => {
    const seen = [];
    for (let k = 0; k < 4; k++) {
      const from = await page.evaluate(() => window.steps);
      const up = await page.waitForFunction(([f, w]) => !document.querySelector('#mission').hidden || window.steps >= f + w, [from, wait], { timeout: 180000 }).then(() => page.evaluate(() => (document.querySelector('#mission').hidden ? null : document.querySelector('#mission-title').textContent)));
      if (up === null) return { card: null, seen };
      if (up === PUMP_CARD) return { card: await page.evaluate(() => ({ kicker: document.querySelector('#mission-kicker').textContent, title: document.querySelector('#mission-title').textContent, text: document.querySelector('#mission-text').textContent, yes: document.querySelector('#btn-mission-yes').textContent, no: document.querySelector('#btn-mission-no').textContent, later: !document.querySelector('#btn-mission-later').hidden })), seen };
      seen.push(up);
      await page.locator(others ? '#btn-mission-yes' : '#btn-mission-no').click();
      await steps(2);
    }
    throw new Error(`cards kept coming: ${seen.join(' | ')}`);
  };
  return { ctx, page, steps, stand, dent, state, pumpCard };
}

try {
  console.log('With ?try=pump: a dented car stopped at a pump');
  let v = await visit(['pump']);
  let there = await v.page.evaluate(() => ({ ...window.pumpAt, ui: !!window.pump }));
  console.log(`  ${there.pumps} pump(s) with a road beside in this part of town; the nearest is ${there.invented ? 'made up' : 'on the map'}`);
  assert.equal(there.ui, true, 'the pump’s screen is made');
  await v.dent(55);
  await v.stand();
  let before = await v.state();
  assert.equal(before.at, true, 'at the pump');
  let c = await v.pumpCard();
  if (c.seen.length) console.log(`  first came, and was answered "Not now": ${c.seen.join(' | ')}`);
  assert.ok(c.card, 'the pump’s card is up');
  console.log(`  the card: ${c.card.kicker} / ${c.card.title} / ${c.card.text} / [${c.card.yes}] [${c.card.no}]`);
  assert.deepEqual(c.card, { kicker: 'The pump', title: PUMP_CARD, text: 'The pump makes this car whole again for $40.', yes: 'Repair · $40', no: 'Not now', later: false });
  before = await v.state();
  console.log(`  before: condition ${before.hp}, bar ${before.bar}, cash $${before.cash}`);
  assert.equal(before.hp, 55);
  assert.equal(before.bar, '55%');
  assert.equal(before.cash, 500, 'nothing is taken by stopping');
  await v.page.locator('#btn-mission-yes').click();
  await v.page.waitForFunction(() => document.querySelector('#carhp').style.width === '100%', null, { timeout: 120000 });
  let after = await v.state();
  console.log(`  after "Repair · $40": condition ${after.hp}, bar ${after.bar}, cash $${after.cash}`);
  assert.equal(after.hp, 100);
  assert.equal(after.cash, 460);
  assert.ok(after.toasts.some((t) => t.startsWith('Repaired: the pump has made this car whole.')), `the line: ${after.toasts.join(' | ')}`);
  await v.steps(8);
  assert.equal((await v.state()).card, null, 'a whole car is not asked about');

  console.log('"Not now" does not come back until the pump is left');
  await v.dent(70);
  let far = await v.stand(60);
  await v.steps(3);
  assert.equal((await v.state()).at, false, `${far} m along the road is away from the pump`);
  await v.stand();
  c = await v.pumpCard();
  assert.ok(c.card, 'asked again at a new stop');
  await v.page.locator('#btn-mission-no').click();
  await v.steps(12);
  let s = await v.state();
  console.log(`  12 steps later: card ${s.card === null ? 'none' : s.card}, condition ${s.hp}, cash $${s.cash}`);
  assert.equal(s.card, null);
  assert.equal(s.hp, 70);
  assert.equal(s.cash, 460);
  await v.stand(60);
  await v.steps(3);
  await v.stand();
  c = await v.pumpCard();
  assert.ok(c.card, 'left and come back: asked again');
  console.log('  left and come back: the card again');
  await v.page.locator('#btn-mission-no').click();

  console.log('Too little cash: one line, nothing taken');
  await v.stand(60);
  await v.steps(3);
  await v.page.evaluate(() => {
    game.cash = 25;
    document.querySelector('#toasts').replaceChildren();
  });
  await v.stand();
  c = await v.pumpCard();
  assert.equal(c.card, null, 'no card');
  s = await v.state();
  const shortLines = s.toasts.filter((t) => t.startsWith('A repair costs'));
  console.log(`  ${shortLines.join(' | ')} (condition ${s.hp}, cash $${s.cash})`);
  assert.deepEqual(shortLines, ['A repair costs $40 at the pump. You have $25: not enough.']);
  assert.equal(s.hp, 70);
  assert.equal(s.cash, 25);

  console.log('A job on board, without `pumpjob`: nothing');
  await v.stand(60);
  await v.steps(3);
  await v.page.evaluate(() => {
    game.cash = 500;
    document.querySelector('#toasts').replaceChildren();
  });
  /** a supply run put on board by hand, away from the pump (no card is offered there), then the car stood at the pump */
  const onBoard = async (w) => {
    await w.stand(60);
    await w.steps(3);
    if ((await w.state()).card) {
      await w.page.locator('#btn-mission-no').click();
      await w.steps(2);
    }
    await w.page.evaluate(() => {
      const [x, y] = game.world.roads.point(window.pumpAt.line, Math.max(0, window.pumpAt.s - 300));
      const to = game.markerAt('#ffd400', game.world.proj.toLngLat(x, y));
      game.job = { to, metres: 300, left: 240, clock0: 240, pay: 200, kind: 'supply', hp0: game.car.hp, car0: game.car };
    });
    await w.stand();
    await w.steps(2);
    assert.ok((await w.state()).job, 'a job is on board');
    return 'by hand';
  };
  let how = await onBoard(v);
  await v.steps(12);
  s = await v.state();
  console.log(`  a ${s.job} job on board (${how}), stopped at the pump for 12 steps: card ${s.card === null ? 'none' : s.card}, condition ${s.hp}, cash $${s.cash}`);
  assert.equal(s.at, true);
  assert.equal(s.card, null);
  assert.equal(s.hp, 70);
  assert.equal(s.cash, 500);
  assert.equal(s.toasts.filter((t) => t.includes('repair') || t.includes('Repaired')).length, 0);
  await v.ctx.close();

  console.log('With ?try=pump,pumpjob: a job on board is repaired, and counts as dented');
  v = await visit(['pump', 'pumpjob']);
  await v.dent(70);
  how = await onBoard(v);
  c = await v.pumpCard();
  assert.ok(c.card, 'the pump’s card, with a job on board');
  before = await v.state();
  await v.page.locator('#btn-mission-yes').click();
  await v.page.waitForFunction(() => document.querySelector('#carhp').style.width === '100%', null, { timeout: 120000 });
  after = await v.state();
  console.log(`  a ${after.job} job on board (${how}): condition ${before.hp} to ${after.hp}, bar ${before.bar} to ${after.bar}, cash $${before.cash} to $${after.cash}, the job marked as repaired on the way: ${after.mended}`);
  assert.equal(after.hp, 100);
  assert.equal(after.cash, before.cash - 40);
  assert.ok(after.job, 'the job is still on');
  assert.equal(after.mended, true);
  await v.ctx.close();

  console.log('Without ?try=pump: nothing at all');
  v = await visit([]);
  there = await v.page.evaluate(() => ({ ui: !!window.pump }));
  assert.equal(there.ui, false, 'no pump’s screen is made');
  await v.dent(55);
  await v.stand();
  c = await v.pumpCard(false, 15);
  s = await v.state();
  console.log(`  stopped at the pump at condition 55${c.seen.length ? `, "${c.seen.join(' | ')}" answered "Not now"` : ''}: card ${s.card === null ? 'none' : s.card}, condition ${s.hp}, bar ${s.bar}, cash $${s.cash}`);
  assert.equal(s.at, true);
  assert.equal(c.card, null);
  assert.equal(s.hp, 55);
  assert.equal(s.cash, 500);
  assert.equal(s.toasts.filter((t) => t.includes('repair') || t.includes('Repaired')).length, 0);
  // too little cash: no line either
  await v.stand(60);
  await v.steps(3);
  await v.page.evaluate(() => void (game.cash = 25));
  await v.stand();
  c = await v.pumpCard(false, 15);
  s = await v.state();
  assert.equal(c.card, null);
  assert.equal(s.toasts.filter((t) => t.includes('repair')).length, 0);
  assert.equal(s.cash, 25);
  console.log('  and with $25: no line');
  await v.ctx.close();

  if (process.env.PHONE_SHOT) {
    console.log('The card on a phone (390 px wide)');
    v = await visit(['pump'], { width: 390, height: 844 });
    await v.dent(55);
    await v.stand();
    c = await v.pumpCard();
    assert.ok(c.card);
    await v.steps(2);
    await v.page.screenshot({ path: process.env.PHONE_SHOT });
    console.log(`  ${process.env.PHONE_SHOT}`);
    await v.ctx.close();
  }
  assert.deepEqual(errors, [], 'no error on the page');
  console.log('OK');
} finally {
  await browser.close();
  await server.close();
}
