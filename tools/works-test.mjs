// The workshop trial (?try=works, src/worksUi.ts) in two browsers on the stand-in map: the player who owns a
// home, and a friend who has never played.
// 1. The player sets up a bakery in a home. In a town with no shop in reach a load is fetched at a stop in the
//    street: a driver brings it for a fee.
// 2. The player drives a load: one ring to fetch, one to bring, no pay from the game. The second load makes bread.
// 3. "Ask a friend" makes a link. The friend opens it: a card, "Accept and let them know" hands a link back,
//    the drive, a card at the end with the pay and "Let them know", which hands a second link back.
// 4. The player opens the two links: the name, then the load. Opened again, the load is not counted twice.
// 5. The friend opens the mission again: no second pay.
// 6. Without the switch, none of it is there.
// Needs Playwright (see tools/ui-test.mjs):  CHROME=/usr/bin/chromium node tools/works-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const base = server.resolvedUrls.local[0];
  const errors = [];
  /** a browser of its own: nothing kept is shared with the other */
  const visitor = async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror', (e) => errors.push(e.message));
    await fakeMap(page);
    // never the live service
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    // every line the game shows, kept as it appears, and every link handed on
    await page.addInitScript(() => {
      window.__lines = [];
      window.__links = [];
      new MutationObserver((changes) => {
        for (const c of changes) for (const n of c.addedNodes) if (n.nodeType === 1 && n.parentElement?.id === 'toasts') window.__lines.push(n.textContent);
      }).observe(document, { childList: true, subtree: true });
      // the clipboard of a test browser is not to be relied on: what is written to it is kept here
      const write = navigator.clipboard?.writeText?.bind(navigator.clipboard);
      if (navigator.clipboard) navigator.clipboard.writeText = (t) => (window.__links.push(t), write ? write(t).catch(() => undefined) : Promise.resolve());
    });
    return page;
  };
  const playing = async (page) => {
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#btn-anyway')?.offsetParent, null, { timeout: 120000 });
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
    if (!process.env.SHOTS) await page.evaluate(() => { game.render = false; });
    await page.evaluate(() => { game.world.needsRecentre = () => null; });
  };
  const said = (page, re) => page.waitForFunction((src) => window.__lines.some((l) => new RegExp(src).test(l)), re.source, { timeout: 60000 }).catch(async () => {
    throw new Error(`never said ${re}: ${JSON.stringify(await page.evaluate(() => window.__lines))}`);
  });
  const kept = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('3da-works') ?? 'null'));
  const lastLink = (page) => page.evaluate(() => (window.__links.at(-1) ?? '').match(/https?:\S+/)?.[0] ?? '');
  /** into the parked car nearest the player */
  const getIn = (page) =>
    page.evaluate(() => {
      if (game.car) return true;
      const [px, py] = game.pos();
      const c = game.cars.filter((o) => o.driver === 'none' && !o.gone && o.hp > 0).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
      game.seat(c);
      return !!game.car;
    });
  /** the car stood by hand on a ring, the load's or the drop-off's, until it is taken there */
  const driveTo = async (page, which) => {
    for (let k = 0; k < 60; k++) {
      const done = await page.evaluate((w) => {
        if (game.job) game.job.left = 900;
        const m = w === 'drop' ? game.job?.to : game.pickups[0];
        if (w === 'drop' ? !game.job && !game.order : !!game.job) return true;
        if (!m) return false;
        const [x, y] = game.local(m);
        Object.assign(game.car ?? game.me, { x, y, vx: 0, vy: 0 });
        return false;
      }, which);
      if (done) return;
      await page.waitForTimeout(500);
    }
    throw new Error(`never got to the ${which}`);
  };
  const ymd = (() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  })();
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const seed = (homes) => ({
    'drive-it-3d': JSON.stringify({ cash: 5000, delivered: 500 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-name': 'Adam',
    '3da-homes': packHomes({ v: 1, homes, paidDay: ymd }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-points': JSON.stringify({ points: 20 }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: ymd, first: 'before', renovated: {}, disputed: {}, settled: 0, lower: {}, moved: {}, glad: [] }),
  });
  const start = async (page, s, tries) => {
    await page.goto(base);
    await page.evaluate((s) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, s);
    await page.goto(`${base}?try=${tries}&n=${Math.random()}`);
    await page.locator('#start .places button').first().click();
    await playing(page);
    await page.waitForFunction(() => window.homes?.world === window.game.world, null, { timeout: 60000 });
    await page.waitForTimeout(2000);
  };
  /** stop beside the player's home: the panel's text and its workshop buttons */
  const panel = async (page, at) => {
    await page.evaluate((at) => {
      if (!game.car) game.seat(game.cars.find((c) => c.driver === 'none' && !c.gone && c.hp > 0));
      // the building by its number and its place: the part of town loaded may be another than before
      const [hx, hy] = game.world.proj.toLocal(at.lon, at.lat);
      const lot = game.world.lots.filter((l) => l.id === at.id).sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0];
      const [x, y] = lot.poly.outer[0];
      Object.assign(game.car, { x: x - 2, y: y - 2, vx: 0, vy: 0 });
      homes.shown = '';
      document.getElementById('forsale').hidden = true;
    }, at);
    await page.waitForFunction(() => !document.getElementById('forsale').hidden, null, { timeout: 30000 });
    await page.waitForTimeout(600);
    return page.evaluate(() => ({ text: document.getElementById('forsale').innerText, buttons: [...document.querySelectorAll('#forsale button.works')].map((b) => b.textContent), link: document.querySelector('#forsale input.works-link')?.value ?? '' }));
  };
  const press = (page, text) =>
    page.evaluate((text) => {
      const b = [...document.querySelectorAll('#forsale button.works')].find((x) => x.textContent.includes(text));
      if (!b) throw new Error(`no button "${text}" among: ${[...document.querySelectorAll('#forsale button')].map((x) => x.textContent).join(' | ')}`);
      b.click();
    }, text);

  // ------------------------------------------------------------------ the player
  const me = await visitor();
  await start(me, seed([]), 'works,nochristmas');
  const lot = await me.evaluate(() => {
    const w = game.world;
    const l = w.lots.map((l, i) => ({ l, i })).filter(({ l }) => l.kind === 'flats' && l.id).sort((a, b) => Math.hypot(a.l.x, a.l.y) - Math.hypot(b.l.x, b.l.y))[0];
    return { i: l.i, id: l.l.id, ...w.proj.toLngLat(l.l.x, l.l.y) };
  });
  const home = { id: lot.id, lat: lot.lat, lon: lot.lon, kind: 'flat', paid: 900, rent: 90, street: '', place: 'Here', at: Date.now() - 20 * 86400000 };

  console.log('6. Without the switch: no workshop in the panel of a home');
  await start(me, seed([home]), 'nochristmas');
  const plain = await panel(me, home);
  assert.equal(plain.buttons.length, 0, plain.text);
  assert.doesNotMatch(plain.text, /workshop/i);
  console.log('   ok');

  console.log('1. A bakery in a home; with no shop in reach a driver brings the load from a stop in the street');
  await start(me, seed([home]), 'works,nochristmas');
  const first = await panel(me, home);
  assert.match(first.text, /set up a workshop in this home/i, first.text);
  assert.deepEqual(first.buttons, ['Set up a bakery here', 'Set up a roastery here']);
  await press(me, 'Set up a bakery');
  await said(me, /This home is your workshop now: Bakery/);
  const made = await panel(me, home);
  assert.match(made.text, /Your workshop: Bakery/);
  assert.match(made.text, /Workshop · trial/, 'the word trial in the panel');
  assert.match(made.text, /Flour: 0 of 2 · Bread made here: 0/);
  assert.deepEqual(made.buttons, ['Drive it myself', 'Ask a friend', 'Give it to a driver ($40)', 'Close the workshop']);
  const cash0 = await me.evaluate(() => game.cash);
  await press(me, 'Give it to a driver');
  await said(me, /(drove it|A driver brought it)\. Flour is in: 1 of 2\./);
  assert.equal(await me.evaluate(() => game.cash), cash0 - 40, 'the driver took the fee');
  let k = await kept(me);
  assert.equal(k.loads, 1);
  assert.equal(k.mission, null);
  assert.equal(k.over.length, 1);
  console.log('   ok:', (await me.evaluate(() => window.__lines.at(-1))));

  console.log('2. Drive it myself: from a shop, no pay from the game, and the second load makes bread');
  // shops along the streets: the stand-in map has none
  await me.evaluate(() => {
    for (let x = -600; x <= 600; x += 40) for (let y = -600; y <= 600; y += 40) game.world.places.push({ kind: 'supermarket', x, y });
  });
  await panel(me, home);
  const cash1 = await me.evaluate(() => game.cash);
  const delivered1 = await me.evaluate(() => game.delivered);
  await press(me, 'Drive it myself');
  await me.waitForFunction(() => game.order?.works && game.order.id.startsWith('works/'));
  k = await kept(me);
  assert.equal(k.mission.how, 'self');
  assert.equal(k.mission.from.kind, 'supermarket', 'fetched at a shop');
  await said(me, /Flour waits at: Shop/);
  await driveTo(me, 'pickup');
  assert.equal(await me.evaluate(() => game.job.kind), 'plain', 'not a station\'s job');
  assert.match(await me.evaluate(() => document.getElementById('job').textContent), /Workshop load/);
  await driveTo(me, 'drop');
  await said(me, /Bread made in your workshop\. Made here: 1\./);
  assert.equal(await me.evaluate(() => game.cash), cash1, 'a load for the workshop pays nothing');
  assert.equal(await me.evaluate(() => game.delivered), delivered1 + 1);
  k = await kept(me);
  assert.deepEqual([k.loads, k.made, k.mission], [0, 1, null]);
  assert.equal(await me.evaluate(() => JSON.parse(localStorage.getItem('3da-staff') ?? '{}').routes?.length ?? 0), 0, 'no route for a driver from it');
  console.log('   ok');

  console.log('3. Ask a friend: a link');
  const before = await panel(me, home);
  assert.match(before.text, /Flour: 0 of 2 · Bread made here: 1/);
  await press(me, 'Ask a friend');
  await me.waitForFunction(() => document.querySelector('#forsale input.works-link')?.value);
  const asked = await panel(me, home);
  assert.match(asked.text, /Waiting for a friend/);
  assert.match(asked.text, /Link copied|Copy this link/);
  assert.ok(asked.buttons.includes('Send the link again'));
  const askLink = asked.link;
  assert.match(askLink, /\?try=works,nochristmas&w=[A-Za-z0-9_-]+$/, askLink);
  k = await kept(me);
  assert.equal(k.mission.how, 'friend');
  const code = k.mission.id;
  console.log('   ok:', askLink.length, 'characters');

  // ------------------------------------------------------------------ the friend, who has never played
  const friend = await visitor();
  let prompted = '';
  friend.on('dialog', (d) => {
    prompted = d.defaultValue();
    void d.accept();
  });
  await friend.goto(base);
  await friend.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-name', 'Anna');
  });
  await friend.goto(askLink);
  await playing(friend);
  // shops for this browser's copy of the town do not matter: the two ends are in the link
  await friend.waitForFunction(() => !document.getElementById('mission').hidden, null, { timeout: 60000 });
  const card = await friend.evaluate(() => ({ kicker: document.getElementById('mission-kicker').textContent, title: document.getElementById('mission-title').textContent, text: document.getElementById('mission-text').textContent, yes: document.getElementById('btn-mission-yes').textContent, no: document.getElementById('btn-mission-no').textContent }));
  assert.deepEqual(card, { kicker: 'Workshop · trial', title: 'Adam asks for a hand', text: card.text, yes: 'Accept and let Adam know', no: 'Not now' });
  assert.match(card.text, /^Bring flour to their workshop( in .+)?\. Fetch it at: Shop\. It pays \$120 in your game\.$/, card.text);
  assert.equal(await friend.evaluate(() => game.run.over), true, 'no Christmas run, no run of three');
  if (process.env.SHOTS) await friend.screenshot({ path: `${process.env.SHOTS}/works-asked.png` });
  await friend.locator('#btn-mission-yes').click();
  await friend.waitForFunction(() => game.order?.works);
  await friend.waitForFunction(() => window.__links.length > 0 || window.__prompted, null, { timeout: 5000 }).catch(() => undefined);
  const acceptedLink = (await lastLink(friend)) || prompted;
  assert.match(acceptedLink, /\?try=works,nochristmas&wk=[A-Za-z0-9_-]+$/, `the word back: ${acceptedLink}`);
  assert.equal(await friend.evaluate(() => game.order.id), `works/${code}`);
  const friendCash = await friend.evaluate(() => game.cash);
  assert.ok(await getIn(friend));
  await driveTo(friend, 'pickup');
  await driveTo(friend, 'drop');
  await friend.waitForFunction(() => !document.getElementById('mission').hidden && document.getElementById('mission-title').textContent === 'Brought', null, { timeout: 60000 });
  const done = await friend.evaluate(() => ({ text: document.getElementById('mission-text').textContent, yes: document.getElementById('btn-mission-yes').textContent }));
  assert.equal(done.yes, 'Let Adam know');
  assert.match(done.text, /^\+\$120\. Let Adam know/);
  assert.equal(await friend.evaluate(() => game.cash), friendCash + 120, 'the friend is paid in their own game, and only that');
  if (process.env.SHOTS) await friend.screenshot({ path: `${process.env.SHOTS}/works-brought.png` });
  prompted = '';
  await friend.evaluate(() => { window.__links.length = 0; });
  await friend.locator('#btn-mission-yes').click();
  await friend.waitForFunction(() => window.__links.length > 0, null, { timeout: 5000 }).catch(() => undefined);
  const doneLink = (await lastLink(friend)) || prompted;
  assert.match(doneLink, /\?try=works,nochristmas&wk=[A-Za-z0-9_-]+$/, `the second word back: ${doneLink}`);
  assert.notEqual(doneLink, acceptedLink);
  assert.doesNotMatch(await friend.evaluate(() => location.search), /[?&]w=/, 'the mission has left the address');
  assert.equal(await friend.evaluate(() => JSON.parse(localStorage.getItem('3da-scores') ?? '[]').length ?? 0), 0, 'no score written');
  console.log('   ok: accepted, driven, +$120, two links back');

  // ------------------------------------------------------------------ the player again
  console.log('4. The player opens the links: the name, then the load, once');
  await me.goto(acceptedLink);
  await playing(me);
  await said(me, /Anna has accepted your mission\./);
  assert.doesNotMatch(await me.evaluate(() => location.search), /wk=/, 'the word has left the address');
  k = await kept(me);
  assert.equal(k.mission.by, 'Anna');
  assert.equal(k.loads, 0);
  const near = await me.evaluate(([lat, lon]) => Math.hypot(...game.world.proj.toLocal(lon, lat)), [home.lat, home.lon]);
  assert.ok(near < 400, `the page goes to the workshop (${Math.round(near)} m off)`);
  await me.waitForFunction(() => window.homes?.world === window.game.world, null, { timeout: 60000 });
  const waiting = await panel(me, home);
  assert.match(waiting.text, /Anna has accepted\./, waiting.text);

  await me.goto(doneLink);
  await playing(me);
  await said(me, /Anna brought your load\. Flour is in: 1 of 2\./);
  k = await kept(me);
  assert.deepEqual([k.loads, k.made, k.mission], [1, 1, null]);

  await me.goto(doneLink);
  await playing(me);
  await said(me, /Anna sent word, but this mission was over already\./);
  k = await kept(me);
  assert.deepEqual([k.loads, k.made], [1, 1], 'not counted twice');
  await me.goto(acceptedLink);
  await playing(me);
  await said(me, /this mission was over already/);
  console.log('   ok');

  console.log('5. The friend opens the mission again: no second pay');
  const paidCash = await friend.evaluate(() => game.cash);
  await friend.goto(askLink);
  await playing(friend);
  await friend.waitForFunction(() => !document.getElementById('mission').hidden, null, { timeout: 60000 });
  assert.match(await friend.evaluate(() => document.getElementById('mission-text').textContent), /You brought this load before/);
  await friend.locator('#btn-mission-no').click();
  assert.equal(await friend.evaluate(() => game.cash), paidCash);
  assert.equal(await friend.evaluate(() => !!game.order), false);
  console.log('   ok');

  console.log('   The player opening their own link: told it is theirs');
  await me.evaluate(() => { window.__lines.length = 0; });
  // a new mission, asked of a friend, then its link opened here
  await me.waitForFunction(() => window.homes?.world === window.game.world, null, { timeout: 60000 });
  await me.evaluate(() => {
    for (let x = -600; x <= 600; x += 40) for (let y = -600; y <= 600; y += 40) game.world.places.push({ kind: 'supermarket', x, y });
  });
  await panel(me, home);
  await press(me, 'Ask a friend');
  await me.waitForFunction(() => document.querySelector('#forsale input.works-link')?.value);
  const own = (await panel(me, home)).link;
  await me.goto(own);
  await playing(me);
  await said(me, /This is your own mission/);
  assert.equal(await me.evaluate(() => document.getElementById('mission').hidden), true);
  console.log('   ok');

  console.log('   The workshop closed, and the link opened again: still the player\'s own, no card and no pay');
  // back to the part of town the home is in: the link opened the page at the place the load is fetched
  await me.goto(`${base}?try=works,nochristmas&n=${Math.random()}`);
  await me.locator('#start .places button').first().click();
  await playing(me);
  await me.waitForFunction(() => window.homes?.world === window.game.world, null, { timeout: 60000 });
  await me.waitForTimeout(2000);
  await panel(me, home);
  await press(me, 'Close the workshop');
  await me.waitForTimeout(2500);
  k = await kept(me);
  assert.equal(k.shop, null);
  assert.ok(k.over.length >= 3, `the codes stay known: ${JSON.stringify(k.over)}`);
  const ownCash = await me.evaluate(() => game.cash);
  await me.goto(own);
  await playing(me);
  await said(me, /This was your own mission\. Its load is in\./);
  assert.equal(await me.evaluate(() => document.getElementById('mission').hidden), true);
  assert.equal(await me.evaluate(() => game.cash), ownCash);
  console.log('   ok');

  console.log('   A mission from a player with no name: the card and the buttons read without one');
  const { packAsk } = await server.ssrLoadModule('/src/game/works.ts');
  const nameless = packAsk({ id: 'nn0001', name: '', place: '', make: 'roastery', from: { lat: home.lat, lon: home.lon + 0.004, kind: 'cafe' }, to: { lat: home.lat, lon: home.lon } });
  await friend.goto(`${base}?try=works,nochristmas&w=${nameless}`);
  await playing(friend);
  await friend.waitForFunction(() => !document.getElementById('mission').hidden, null, { timeout: 60000 });
  const bare = await friend.evaluate(() => [document.getElementById('mission-title').textContent, document.getElementById('mission-text').textContent, document.getElementById('btn-mission-yes').textContent]);
  assert.deepEqual(bare, ['A friend asks for a hand', 'Bring green coffee to their workshop. Fetch it at: Café. It pays $120 in your game.', 'Accept and let them know']);
  await friend.locator('#btn-mission-no').click();
  console.log('   ok');

  assert.deepEqual(errors, [], 'no errors on either page');
  console.log('All passed.');
} finally {
  await browser?.close();
  await server.close();
}
