// The doorbell (6 December 2026), in a browser on the stand-in map (tools/stand-in-map.mjs), played as the owner
// played it on an iPad: a player well into the story, a run of three on, a second home being renovated (its
// stations' rings green). The tenants of a building ring during the run with a package on board: nothing may show
// until the run is over. The run's last package is delivered and its result closed: then the ding-dong, the bell,
// and their note on their own paper with "Go there now" on it, and no note on the open jobs. Tapped (a real touch
// on a touch screen): the arrow is theirs. On foot at the door their words, then their card; "Not now". Then the
// friends ring for a party: the bell itself tapped, the car stopped by the door, their words and the party's card.
// node tools/doorbell-test.mjs (SHOTS=<folder> for screenshots, LANG2=de for German, DEVICE=ipad|phone for touch)
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { fakeMap } from './stand-in-map.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const lang = process.env.LANG2 || 'en';
const device = process.env.DEVICE || (process.env.PHONE ? 'phone' : 'desk');
const touch = device !== 'desk';
const look = device === 'ipad' ? devices['iPad Pro 11 landscape'] : device === 'phone' ? devices['iPhone 13'] : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 };
const ctx = await browser.newContext({ ...look, locale: lang === 'de' ? 'de-DE' : 'en-GB' });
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
  '3da-mode': 'run',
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
const tag = `${device}-${lang}`;
const shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${tag}-${n}.png` });
/** a press as a player makes it: a touch where the element is on a touch screen (the game tells a touch screen by its taps), else a click */
const tapAt = async (box) => {
  if (touch) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};
const press = async (sel) => {
  const box = await page.locator(sel).first().boundingBox();
  assert.ok(box, `${sel} is on the screen`);
  await tapAt(box);
};
/**
 * The ring answered as a player answers it: on the callers' note while it is up, else on the bell. The note stays
 * 13 s and this browser draws about a frame a second, so it can go just as it is pressed: then the bell, once more.
 */
const answer = async (who) => {
  const note = `#toasts .msg[data-who="${who}"] .bell-go`;
  for (let k = 0; k < 2; k++) {
    const noteBox = k === 0 && (await page.locator(note).count()) ? await page.locator(note).first().boundingBox({ timeout: 3000 }).catch(() => null) : null;
    const box = noteBox ?? (await page.locator('#btn-bell').boundingBox({ timeout: 10000 }));
    assert.ok(box, 'their note or the bell is on the screen');
    await tapAt(box);
    const ok = await page
      .waitForFunction(() => document.querySelector('#job').dataset.kind === 'bell' && document.querySelector('#btn-bell').classList.contains('on'), null, { timeout: 20000 })
      .then(() => true, () => false);
    if (ok) return noteBox ? 'their note' : 'the bell';
  }
  throw new Error('neither their note nor the bell answered the ring');
};
const lines = () => page.evaluate(() => [...document.querySelectorAll('#toasts > *')].map((t) => `${t.dataset.who ?? 'line'}: ${t.innerText.replace(/\n+/g, ' / ')}`));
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
let door = [0, 0];
/** the car on the street by the door, `back` metres along it from the spot nearest the door */
const byDoor = (back) =>
  page.evaluate(([dx, dy, b]) => {
    const n = game.world.roads.nearest(dx, dy, 200, 'traffic');
    const len = game.world.roads.lines[n.line].len;
    const s = !b ? n.s : n.s > b + 5 ? n.s - b : Math.min(len, n.s + b);
    const [x, y] = game.world.roads.point(n.line, s);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
  }, [...door, back]);
/** on foot, `m` metres from the door, on the way from it to the street */
const nearDoor = (m) =>
  page.evaluate(([dx, dy, m]) => {
    const n = game.world.roads.nearest(dx, dy, 200, 'traffic');
    const [rx, ry] = game.world.roads.point(n.line, n.s);
    const d = Math.hypot(rx - dx, ry - dy) || 1;
    const k = Math.min(1, m / d);
    Object.assign(game.me, { x: dx + (rx - dx) * k, y: dy + (ry - dy) * k, vx: 0, vy: 0 });
  }, [...door, m]);

await page.goto(base);
await page.waitForTimeout(1000);
await press('#start .places button');
await page.locator('#btn-anyway').waitFor({ timeout: 30000 });
await press('#btn-anyway');
await page.waitForFunction(() => window.game?.world && window.doorbell && document.body.dataset.screen === 'play', null, { timeout: 90000 });
await page.waitForFunction(() => game.descent <= 0 && !game.rising, null, { timeout: 120000 }).catch(() => undefined);
if (await page.locator('#coach-skip').isVisible()) await press('#coach-skip');
// every sound the game makes, kept: the ding-dong is heard if it is asked for
await page.evaluate(() => {
  window.sfx = [];
  const play = game.onSound;
  game.onSound = (what, s) => {
    window.sfx.push(what);
    play(what, s);
  };
});

// a building of the player's near the start, and a house nearby being renovated (its stations' rings green); in
// the car, a run of three on, a package on board
const home = await page.evaluate(() => {
  const g = game;
  const [px, py] = g.pos();
  const lots = [...g.world.lots].sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py)).filter((l) => Math.hypot(l.x - px, l.y - py) > 150);
  const at = (lot, kind) => {
    const ll = g.world.proj.toLngLat(lot.x, lot.y);
    return { id: lot.id, lat: ll.lat, lon: ll.lon, kind, paid: 9000, rent: 420, street: lot.street || 'Lindenstraße', place: 'Test', at: Date.now() - 30 * 86400000 };
  };
  const h = at(lots[0], 'building');
  const worn = at(lots[3], 'house');
  homes.homes.homes.push(h, worn);
  homes.reno = { stage: 'done' };
  homes.events.open.push({ home: `${worn.id}@${worn.lat.toFixed(5)},${worn.lon.toFixed(5)}`, kind: 'renovate', began: new Date().toISOString().slice(0, 10), waiting: 0 });
  homes.enter(g.world);
  const c = g.cars.filter((c) => c.driver === 'none').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
  g.seat(c);
  window.carLeft = c;
  g.newRun();
  return { street: h.street, from: Math.round(Math.hypot(lots[0].x - px, lots[0].y - py)) };
});
console.log('home:', home.street, home.from, 'm from the start; a second home being renovated');
await page.waitForFunction(() => game.pickups.length >= 1, null, { timeout: 30000 });
await page.evaluate(() => game.take(game.pickups[0]));
assert.ok(await page.evaluate(() => !!game.job && !game.run.over), 'a run on, a package on board');

// the tenants ring during the run: nothing shows until it is over
await page.evaluate(() => homes.beginDispute(homes.homes.homes.at(-2), false));
await page.waitForTimeout(6000);
const inRun = await page.evaluate(() => ({ ring: doorbell.waiting?.who, bell: !document.querySelector('#btn-bell').hidden, people: !!game.waiting, sfx: window.sfx.includes('bell'), papers: document.querySelectorAll('#toasts .msg[data-who="tenants"]').length, run: !game.run.over, job: !!game.job }));
console.log('during the run:', JSON.stringify(inRun));
assert.equal(inRun.ring, 'tenants');
assert.ok(!inRun.bell && !inRun.people && !inRun.sfx && !inRun.papers && inRun.run && inRun.job, 'during the run: no bell, no chime, no note, nobody at the door, the run and its package on');
await shot('1-run-no-bell');

// the run's last package delivered: its result, then closed
await page.evaluate(() => {
  game.run.done = game.run.of - 1;
  const [x, y] = game.world.proj.toLocal(game.job.to.at.lon, game.job.to.at.lat);
  Object.assign(game.car, { x, y, vx: 0, vy: 0 });
});
await page.waitForFunction(() => !document.querySelector('#result').hidden, null, { timeout: 60000 });
await page.waitForTimeout(800);
const atResult = await page.evaluate(() => ({ bell: !document.querySelector('#btn-bell').hidden, sfx: window.sfx.includes('bell') }));
console.log('the result:', JSON.stringify(atResult));
assert.ok(!atResult.sfx, 'no chime over the run’s result');
await shot('2-result');
await press('#btn-close');
await page.waitForFunction(() => !document.querySelector('#btn-bell').hidden && document.querySelector('#toasts .msg[data-who="tenants"] .bell-go'), null, { timeout: 60000 });
await page.waitForTimeout(1500);
const rang = await page.evaluate(() => {
  const r = (sel) => document.querySelector(sel)?.getBoundingClientRect();
  const bell = r('#btn-bell');
  const brake = r('#btn-brake');
  return {
    sfx: window.sfx.filter((s) => s === 'bell').length,
    openJobs: !document.querySelector('#openjobs').hidden,
    run: !game.run.over,
    arrow: game.hud().target?.kind,
    paper: document.querySelector('#toasts .msg[data-who="tenants"]').innerText.replace(/\n+/g, ' / '),
    label: document.querySelector('#btn-bell').innerText,
    bell: bell && [Math.round(bell.left), Math.round(bell.top), Math.round(bell.width), Math.round(bell.height)],
    brake: brake && brake.width ? [Math.round(brake.left), Math.round(brake.top), Math.round(brake.width), Math.round(brake.height)] : null,
  };
});
console.log('rang after the run:', JSON.stringify(rang));
assert.equal(rang.sfx, 1, 'the ding-dong, once');
assert.ok(!rang.openJobs, 'no note on the open jobs while the bell rings');
assert.match(rang.paper, lang === 'de' ? /Jetzt hinfahren/ : /Go there now/);
// under the bell, who rang: not how far, a second way to follow beside the arrow's (the owner: "only one gps a time")
assert.match(rang.label, lang === 'de' ? /Mieter/ : /Tenants/);
assert.doesNotMatch(rang.label, /\d/);
if (touch && rang.brake) {
  // the bell clear of the brake pedal: a thumb on the brake never rings it
  const [bx, by, bw, bh] = rang.bell;
  const [kx, ky, kw, kh] = rang.brake;
  const apart = Math.max(kx - (bx + bw), bx - (kx + kw), ky - (by + bh), by - (ky + kh));
  console.log('bell and brake apart by', apart, 'px');
  assert.ok(apart >= 16, 'the bell is clear of the brake pedal');
}
await shot('3-bell-rings-after-run');

// tapped, on their note while it is up (it stays 13 s, and this browser is slow), else on the bell
console.log('tapped on', await answer('tenants'));
await page.waitForTimeout(600);
const tapped = await page.evaluate(() => ({ bell: !!game.bell, target: game.hud().target?.kind, line: document.querySelector('#job').innerText, openJobs: !document.querySelector('#openjobs').hidden, pickups: game.pickups.length, paperGone: !document.querySelector('#toasts .msg[data-who="tenants"]') }));
console.log('tapped:', JSON.stringify(tapped), '\n lines:', await lines());
assert.ok(tapped.bell && tapped.target === 'bell' && !tapped.openJobs && tapped.pickups === 0 && tapped.paperGone, 'tapped: the arrow is theirs, nothing else is shown');
assert.match(tapped.line, lang === 'de' ? /Deine Mieter an der Tür · \d/ : /Your tenants at the door · \d/);
await shot('4-tapped');

// out of the car, on foot near the door: the tenant waits there in the green ring
door = await page.evaluate(() => {
  const d = doorbell.waiting.door;
  return game.world.proj.toLocal(d.lon, d.lat);
});
const walkIn = await page.evaluate(() => {
  game.action();
  return !game.car;
});
assert.ok(walkIn, 'out of the car');
await nearDoor(12);
await settled();
await page.waitForTimeout(1500);
const waiting = await onScreen();
console.log('the tenant at the door:', JSON.stringify(waiting));
assert.ok(waiting && waiting.people === 1 && waiting.visible && Math.abs(waiting.x) < 1 && Math.abs(waiting.y) < 1, 'the tenant at the door is in the picture');
await shot('5-at-the-door');
// at the door, on foot: their words, then their card
await nearDoor(2.5);
await page.waitForFunction(() => document.querySelector('#toasts .msg[data-who="tenants"]'), null, { timeout: 20000 });
await page.waitForTimeout(1300);
const meeting = await page.evaluate(() => ({ target: game.hud().target?.kind, paper: document.querySelector('#toasts .msg[data-who="tenants"]').innerText.replace(/\n+/g, ' / '), panel: !document.querySelector('#forsale').hidden }));
console.log('they say:', JSON.stringify(meeting));
assert.equal(meeting.target, 'bell', 'the arrow stays on them while they speak');
assert.ok(!meeting.panel, 'the building’s own panel waits while they speak');
await shot('6-they-say');
await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 20000 });
await page.waitForTimeout(400);
const card = await page.evaluate(() => ({ title: document.querySelector('#mission-title').textContent, buttons: [...document.querySelectorAll('#mission button')].filter((b) => !b.hidden).map((b) => b.textContent) }));
console.log('their card:', JSON.stringify(card));
await shot('7-their-card');
await press('#btn-mission-later');
await page.waitForFunction(() => document.querySelector('#btn-bell').hidden && !game.bell, null, { timeout: 30000 }).catch(() => {});
const later = await page.evaluate(() => ({ hidden: document.querySelector('#btn-bell').hidden, met: doorbell.waiting?.met, bell: !!game.bell }));
console.log('put off:', JSON.stringify(later));
assert.ok(later.hidden && later.met && !later.bell, 'put off: the bell is quiet until tomorrow, the arrow let go');

// the friends, for a party: their dispute settled first (as if the choice was made), then they ring; back in
// the car, some way off; this time the bell on the big map tapped (the owner, 6 December 2026: "move the bell
// ... as clickable in the enlarged minimap")
await page.evaluate(() => game.seat(window.carLeft));
await byDoor(120);
await settled();
await page.evaluate(() => {
  const h = homes.homes.homes.at(-2);
  homes.events.open = homes.events.open.filter((e) => e.kind !== 'dispute');
  homes.syncSpecial();
  doorbell.bell = { ring: null, friends: '' };
  doorbell.ring('friends', h);
});
await page.waitForFunction(() => !document.querySelector('#btn-bell').hidden && doorbell.waiting?.who === 'friends' && document.querySelector('#toasts .msg[data-who="friends"]'), null, { timeout: 30000 });
await page.waitForTimeout(1500);
console.log('the friends rang:', await lines());
await shot('8-friends-ring');
await page.evaluate(() => showMap(true));
await page.waitForFunction(() => !document.querySelector('#bigmap').hidden && !!bigmap.bell, null, { timeout: 15000 });
const onMap = await page.evaluate(() => bigmap.labels.map((l) => l.text));
console.log('on the big map:', onMap.join(' / '));
assert.ok(onMap.includes(lang === 'de' ? 'Türklingel' : 'Doorbell'), 'the bell is on the big map, named');
await page.waitForTimeout(800);
await shot('8b-bell-on-big-map');
// beside the map, the places as keys with only their symbol; the doorbell's first, and named while pressed or hovered
const keys = await page.evaluate(() => [...document.querySelectorAll('#bigmap-go button')].map((b) => ({ kind: b.className, text: [...b.childNodes].filter((n) => !n.classList?.contains('tip')).map((n) => n.textContent).join('').trim() })));
console.log('the keys:', JSON.stringify(keys.map((k) => k.kind)));
assert.match(keys[0].kind, /bell/, 'the doorbell is the first key');
assert.ok(keys.every((k) => !k.text), 'keys with only their symbol');
assert.equal(await page.locator('#bigmap-go button .tip').first().evaluate((e) => getComputedStyle(e).opacity), '0', 'no name until a key is hovered or held');
const shownKey = await page.evaluate(() => [...document.querySelectorAll('#bigmap-dots > [data-ring]')].filter((e) => !e.hidden).map((e) => e.dataset.ring));
console.log('the key shows:', shownKey.join(' / ') || 'nothing');
assert.ok(!shownKey.includes('find'), 'no wanted car circle while no car is looked for');
if (!touch) {
  await page.locator('#bigmap-go button').first().hover();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#bigmap-go button .tip').first().evaluate((e) => getComputedStyle(e).opacity), '1', 'its name shows while hovered');
  await shot('8c-key-hovered');
}
const bellAt = await page.evaluate(() => {
  const p = bigmap.screenOf(bigmap.bell.x, bigmap.bell.y);
  const r = document.querySelector('#bigmap-canvas').getBoundingClientRect();
  return { x: r.left + p.x, y: r.top + p.y };
});
await tapAt({ x: bellAt.x - 1, y: bellAt.y - 1, width: 2, height: 2 });
await page.waitForFunction(() => document.querySelector('#bigmap').hidden, null, { timeout: 10000 });
// the line at the top shown again, for them (it keeps the tenants' words while hidden: wait for it to be painted)
await page.waitForFunction(() => !document.querySelector('#job').hidden && document.querySelector('#job').dataset.kind === 'bell' && document.querySelector('#btn-bell').classList.contains('on'), null, { timeout: 30000 });
const friendsTapped = await page.evaluate(() => ({ target: game.hud().target?.kind, line: document.querySelector('#job').innerText }));
console.log('the bell tapped:', JSON.stringify(friendsTapped));
assert.equal(friendsTapped.target, 'bell');
assert.match(friendsTapped.line, lang === 'de' ? /Deine Freunde an der Tür/ : /Your friends at the door/);
// stopped in the car on the street by the door: their words, then the party's card
await byDoor(0);
await page.waitForFunction(() => document.querySelector('#toasts .msg[data-who="friends"]')?.innerText.match(/There you are|Da bist du ja/), null, { timeout: 20000 });
await page.waitForTimeout(1300);
await shot('9-friends-say');
await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 20000 });
await page.waitForTimeout(400);
const party = await page.evaluate(() => ({ title: document.querySelector('#mission-title').textContent, kicker: document.querySelector('#mission-kicker').textContent }));
console.log('the party’s card:', JSON.stringify(party));
await shot('10-party-card');
await press('#btn-mission-yes');
await page.waitForFunction(() => !!game.party && !game.waiting, null, { timeout: 30000 }).catch(() => undefined);
const began = await page.evaluate(() => ({ party: !!game.party, ring: doorbell.waiting, people: !!game.waiting }));
console.log('the party began:', JSON.stringify(began));
assert.ok(began.party && !began.ring && !began.people, 'the party is on and the friends have gone in');
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
await server.close();
