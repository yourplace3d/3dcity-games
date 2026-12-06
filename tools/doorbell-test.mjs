// The doorbell (6 December 2026), in a browser on the stand-in map (tools/stand-in-map.mjs): a building of the
// player's near the start, its tenants ring during a run of three with a package on board; the bell pops up and
// nothing is put down; tapped, the run and the package go and the arrow is the door's; at the door their words
// on their paper, then their card; put off, the bell is quiet. Then the friends ring for a party: three people in
// a pink ring at the door, met there without tapping, and the party's card.
// node tools/doorbell-test.mjs (SHOTS=<folder> for screenshots, LANG2=de for German, PHONE=1 for a phone)
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { fakeMap } from './stand-in-map.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const lang = process.env.LANG2 || 'en';
const phone = !!process.env.PHONE;
const ctx = await browser.newContext({ ...(phone ? devices['iPhone 13'] : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 }), locale: lang === 'de' ? 'de-DE' : 'en-GB' });
// a player well into the story (chapters 1 to 8 done, the pump's car asked for today), who has seen the tour, the
// Discord's card and the bank's lesson, and with nothing new at the homes today: no other card comes over the bell
const day = new Date().toISOString().slice(0, 10);
const seed = {
  '3da-coached': '1',
  '3da-discord': JSON.stringify({ card: true }),
  '3da-reno': JSON.stringify({ stage: 'done' }),
  '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
  '3da-pointsnote': '1',
  '3da-rentnotes': '9',
  '3da-events': JSON.stringify({ v: 1, open: [], last: day, first: 'before', renovated: {}, disputed: {}, settled: 1, lower: {}, moved: {}, glad: [] }),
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
const tag = `${phone ? 'phone' : 'desk'}-${lang}`;
const shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${tag}-${n}.png` });
/** a press: a tap on a phone (the game tells a touch screen by its taps), a click otherwise */
const press = (sel) => (phone ? page.locator(sel).tap() : page.locator(sel).click());
const lines = () => page.evaluate(() => [...document.querySelectorAll('#toasts > *')].map((t) => t.textContent));
/** the camera has come to the player: this browser draws about a frame a second, and a car moved by hand is far ahead of it */
const settled = () => page.waitForFunction(() => { const [x, y] = game.pos(); return Math.hypot(game.cam.x - x, game.cam.y - y) < 2; }, null, { timeout: 120000 }).catch(() => console.log('(the camera did not settle)'));
/** where the people at the door stand on the screen (-1 … 1 each way), and how far from the player */
const onScreen = () =>
  page.evaluate(() => {
    const w = game.waiting;
    if (!w) return null;
    const v = w.group.position.clone().project(game.camera);
    const [px, py] = game.pos();
    return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), metres: Math.round(Math.hypot(w.group.position.x - px, -w.group.position.z - py)), people: w.people.length, visible: w.group.visible };
  });
/** the car on the street by the door, `back` metres along it from the spot nearest the door */
const byDoor = (back) =>
  page.evaluate(([dx, dy, b]) => {
    const n = game.world.roads.nearest(dx, dy, 200, 'traffic');
    const len = game.world.roads.lines[n.line].len;
    const s = !b ? n.s : n.s > b + 5 ? n.s - b : Math.min(len, n.s + b);
    const [x, y] = game.world.roads.point(n.line, s);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
  }, [...door, back]);
let door = [0, 0];
await page.goto(base);
await page.waitForTimeout(1000);
await (phone ? page.locator('#start .places button').first().tap() : page.locator('#start .places button').first().click());
await (phone ? page.locator('#btn-anyway').tap({ timeout: 30000 }) : page.locator('#btn-anyway').click({ timeout: 30000 }));
await page.waitForFunction(() => window.game?.world && window.doorbell && document.body.dataset.screen === 'play', null, { timeout: 90000 });
await page.waitForFunction(() => game.descent <= 0 && !game.rising, null, { timeout: 120000 }).catch(() => undefined);
if (await page.locator('#coach-skip').isVisible()) await press('#coach-skip');

// a building of the player's near the start, rented out a month ago; in the car, a run of three on, a package on board
const home = await page.evaluate(() => {
  const g = game;
  const [px, py] = g.pos();
  const lot = [...g.world.lots].sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py)).find((l) => Math.hypot(l.x - px, l.y - py) > 150);
  const ll = g.world.proj.toLngLat(lot.x, lot.y);
  const h = { id: lot.id, lat: ll.lat, lon: ll.lon, kind: 'building', paid: 9000, rent: 420, street: lot.street || 'Lindenstraße', place: 'Test', at: Date.now() - 30 * 86400000 };
  homes.homes.homes.push(h);
  homes.reno = { stage: 'done' };
  homes.enter(g.world);
  const c = g.cars.filter((c) => c.driver === 'none').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
  g.seat(c);
  g.newRun();
  return { h, at: [lot.x, lot.y], from: Math.round(Math.hypot(lot.x - px, lot.y - py)) };
});
console.log('home:', home.h.street, home.from, 'm from the start');
await page.waitForFunction(() => game.pickups.length >= 1, null, { timeout: 30000 });
await page.evaluate(() => game.take(game.pickups[0]));
assert.ok(await page.evaluate(() => !!game.job), 'a package on board');

// the tenants ring: the bell pops up with its line; the run and the package stay
await page.evaluate(() => homes.beginDispute(homes.homes.homes.at(-1), false));
await page.waitForFunction(() => !document.querySelector('#btn-bell').hidden, null, { timeout: 30000 });
await page.waitForTimeout(700);
const rang = await page.evaluate(() => ({ run: !game.run.over, job: !!game.job, bell: game.bell, ring: doorbell.waiting, label: document.querySelector('#btn-bell').innerText, job2: document.querySelector('#job').innerText }));
console.log('rang:', JSON.stringify(rang), '\n lines:', await lines());
assert.ok(rang.run && rang.job && !rang.bell, 'ringing puts nothing down');
const said = (await lines()).join(' ');
assert.match(said, phone ? (lang === 'de' ? /Tipp auf die Klingel/ : /Tap the bell/) : lang === 'de' ? /Klick auf die Klingel oder drück T/ : /Click the bell, or press T/);
assert.equal(rang.ring.who, 'tenants');
await shot('1-bell-rings');

// tapped: everything put down, the arrow tied to the door at once
await press('#btn-bell');
// this browser draws about a frame a second: wait for the screen, not for a time
await page.waitForFunction(() => document.querySelector('#job').dataset.kind === 'bell' && document.querySelector('#btn-bell').classList.contains('on'), null, { timeout: 30000 }).catch(() => undefined);
await page.waitForTimeout(600);
const tapped = await page.evaluate(() => ({ run: !game.run.over, job: !!game.job, bell: game.bell, target: game.hud().target?.kind, line: document.querySelector('#job').innerText, on: document.querySelector('#btn-bell').classList.contains('on'), pickups: game.pickups.length }));
console.log('tapped:', JSON.stringify(tapped), '\n lines:', await lines());
assert.ok(!tapped.run && !tapped.job && tapped.bell, 'the run and the package are put down');
assert.equal(tapped.target, 'bell');
assert.equal(tapped.pickups, 0);
assert.match(tapped.line, lang === 'de' ? /Deine Mieter an der Tür · \d/ : /Your tenants at the door · \d/);
await shot('2-tapped');

// out of the car, on foot near the door: the tenant waits there in the green ring
door = await page.evaluate(() => {
  const d = doorbell.waiting.door;
  return game.world.proj.toLocal(d.lon, d.lat);
});
const walkIn = await page.evaluate(([dx, dy]) => {
  window.carLeft = game.car;
  game.action();
  const n = game.world.roads.nearest(dx, dy, 200, 'traffic');
  const [rx, ry] = game.world.roads.point(n.line, n.s);
  return { out: !game.car, street: Math.round(Math.hypot(rx - dx, ry - dy)) };
}, door);
console.log('out of the car:', JSON.stringify(walkIn));
assert.ok(walkIn.out, 'out of the car');
/** on foot, `m` metres from the door, on the way from it to the street */
const nearDoor = (m) =>
  page.evaluate(([dx, dy, m]) => {
    const n = game.world.roads.nearest(dx, dy, 200, 'traffic');
    const [rx, ry] = game.world.roads.point(n.line, n.s);
    const d = Math.hypot(rx - dx, ry - dy) || 1;
    const k = Math.min(1, m / d);
    Object.assign(game.me, { x: dx + (rx - dx) * k, y: dy + (ry - dy) * k, vx: 0, vy: 0 });
  }, [...door, m]);
await nearDoor(12);
await page.waitForFunction(() => game.waiting?.people.length === 1, null, { timeout: 30000 }).catch(() => undefined);
await settled();
await page.waitForTimeout(1500);
await shot('3-on-the-way');
const waiting = await onScreen();
console.log('waiting at the door:', JSON.stringify(waiting));
assert.equal(waiting.people, 1);
assert.ok(waiting.visible && Math.abs(waiting.x) < 1 && Math.abs(waiting.y) < 1, 'the tenant at the door is in the picture');

// at the door, on foot: their words, then their card
await nearDoor(2.5);
await page.waitForFunction(() => document.querySelector('.msg[data-who="tenants"]'), null, { timeout: 20000 });
// the note fades in over most of a second
await page.waitForTimeout(1300);
assert.equal(await page.evaluate(() => game.hud().target?.kind), 'bell', 'tapped: the arrow stays on them while they speak');
console.log('at the door:', await lines());
await shot('4-at-the-door');
await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 20000 });
await page.waitForTimeout(400);
const card = await page.evaluate(() => ({ title: document.querySelector('#mission-title').textContent, text: document.querySelector('#mission-text').textContent, buttons: [...document.querySelectorAll('#mission button')].filter((b) => !b.hidden).map((b) => b.textContent) }));
console.log('card:', JSON.stringify(card));
await shot('5-their-card');
// "Not now": the bell is quiet, they still stand at the door
await press('#btn-mission-later');
await page.waitForTimeout(3000);
const later = await page.evaluate(() => ({ hidden: document.querySelector('#btn-bell').hidden, met: doorbell.waiting?.met, people: game.waiting?.people.length }));
console.log('put off:', JSON.stringify(later));
assert.ok(later.hidden && later.met, 'put off: the bell is quiet until tomorrow');

// the friends, for a party: their dispute settled first (as if the choice was made), then they ring; back in
// the car, some way off
await page.evaluate(() => game.seat(window.carLeft));
await byDoor(120);
await settled();
await page.evaluate(() => {
  const h = homes.homes.homes.at(-1);
  homes.events.open = [];
  homes.syncSpecial();
  doorbell.bell = { ring: null, friends: '' };
  doorbell.ring('friends', h);
});
await page.waitForFunction(() => !document.querySelector('#btn-bell').hidden && doorbell.waiting?.who === 'friends', null, { timeout: 30000 });
await page.waitForTimeout(700);
console.log('friends rang:', await lines());
// out of the car again, on foot near the door: the friends wait there in a pink ring
await page.evaluate(() => game.action());
await nearDoor(12);
await page.waitForFunction(() => game.waiting?.people.length === 3, null, { timeout: 30000 }).catch(() => undefined);
await settled();
await page.waitForTimeout(1500);
const friends = { ...(await onScreen()), bell: await page.evaluate(() => !document.querySelector('#btn-bell').hidden) };
console.log('friends at the door:', JSON.stringify(friends));
assert.equal(friends.people, 3);
assert.ok(friends.visible && Math.abs(friends.x) < 1 && Math.abs(friends.y) < 1, 'the friends at the door are in the picture');
await shot('6-friends-at-the-door');
// met there without tapping: back in the car, stopped on the street by the door
await page.evaluate(() => game.seat(window.carLeft));
await byDoor(0);
await page.waitForFunction(() => document.querySelector('.msg[data-who="friends"]'), null, { timeout: 20000 });
await page.waitForTimeout(1300);
await shot('7-friends-say');
await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 20000 });
await page.waitForTimeout(400);
const party = await page.evaluate(() => ({ title: document.querySelector('#mission-title').textContent, kicker: document.querySelector('#mission-kicker').textContent }));
console.log('party card:', JSON.stringify(party));
await shot('8-party-card');
await press('#btn-mission-yes');
await page.waitForFunction(() => !!game.party && !game.waiting, null, { timeout: 30000 }).catch(() => undefined);
const began = await page.evaluate(() => ({ party: !!game.party, ring: doorbell.waiting, people: !!game.waiting }));
console.log('party began:', JSON.stringify(began));
assert.ok(began.party && !began.ring && !began.people, 'the party is on and the friends have gone in');
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
await server.close();
