// The depot in a browser, on the stand-in map at Nuremberg (real tiles with STAND_IN=0): beside a home of the
// player's, "Make this your depot"; the businesses around it post the day's orders; one is driven (the goods
// picked up at the orange ring, brought to the yellow one) and pays its own pay; it becomes a line, which at the
// garage can be given to a driver with the van and not with the car. The stand-in map has no shops, so the
// businesses are put into the part of town by hand, and the player is moved by hand.
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps screenshots.
// node tools/depot-test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Never write test saves to the live service.
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  // the stand-in map: the map servers can't be reached from the cloud sessions (STAND_IN=0 for real tiles)
  if (process.env.STAND_IN !== '0') await fakeMap(page);
  // every line shown, kept: a toast can come and go before it is looked for
  await page.addInitScript(() => {
    window.saidAll = [];
    new MutationObserver(() => {
      for (const e of document.querySelectorAll('.toast')) if (!window.saidAll.includes(e.textContent)) window.saidAll.push(e.textContent);
    }).observe(document, { childList: true, subtree: true, characterData: true });
  });
  const base = server.resolvedUrls.local[0];
  const shot = async (name, what = page) => {
    if (!SHOTS) return;
    await what.screenshot({ path: `${SHOTS}/${name}.png` });
    console.log(`  ${name}`);
  };
  const playing = async () => {
    // a thin place on the stand-in map: "Play here anyway"
    await page.waitForFunction(() => (window.game?.world && document.body.dataset.screen === 'play') || !document.querySelector('#btn-anyway')?.closest('[hidden]') && document.querySelector('#btn-anyway')?.offsetParent, null, { timeout: 120000 });
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => (window.game?.world && window.garage && document.body.dataset.screen === 'play') || document.querySelector('#status').classList.contains('error'), null, { timeout: 120000 });
    assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', await page.locator('#status').textContent());
    await page.waitForFunction(() => garage.spots.length > 0, null, { timeout: 120000 });
  };
  const said = async (part) => {
    try {
      await page.waitForFunction((t) => [...document.querySelectorAll('#toasts > *, .message, #lines > *')].some((e) => e.textContent.includes(t)) || window.saidAll.some((x) => x.includes(t)), part, { timeout: 150000 });
    } catch (e) {
      console.log('not said:', part, await page.evaluate(() => ({ toasts: [...document.querySelectorAll('#toasts > *')].map((e) => e.textContent), cash: game.cash, staff: localStorage.getItem('3da-staff'), homes: localStorage.getItem('3da-homes') })));
      throw e;
    }
  };
  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = ymd(new Date());
  const NUE = { lat: 49.4521, lon: 11.0767 };
  const seed = {
    'drive-it-3d': JSON.stringify({ cash: 1000, delivered: 120 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-homes': packHomes({ v: 1, homes: [{ id: '901', lat: NUE.lat, lon: NUE.lon, kind: 'flat', paid: 900, rent: 90, street: '', place: 'Nuremberg', at: Date.now() - 12 * 86400000 }], paidDay: today }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 4 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: today, first: 'before', renovated: {}, disputed: {}, settled: 1, lower: {}, moved: {}, glad: [] }),
    '3da-garage': JSON.stringify({ v: 2, next: 3, owned: [{ ...NUE, at: 1, paid: today }], cars: [{ id: 1, kind: 'sedan', colour: '#c8362e', ...NUE, at: 1 }, { id: 2, kind: 'van', colour: '#e8e6df', ...NUE, at: 1 }], done: 0, shown: [] }),
    '3da-staff': JSON.stringify({ v: 1, routes: [], hires: [], paid: today, hired: 1 }),
    // the whole story played
    '3da-story': JSON.stringify({ v: 2, open: 12, opened: '', last: today, first: '2026-11-01', kinds: ['supply', 'rush', 'clean'], said: ['regulars', 'find-car'], inbox: [], pending: [], turn: 0, sofar: [], offered: {}, played: {}, tally: { paidIn: 1, parties: 1, finds: 1 }, done: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => [n, { day: '2026-11-01' }])) }),
  };
  await page.goto(base);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, seed);
  await page.goto(`${base}?n=${Math.random()}#Nuremberg`);
  await playing();
  const depotNow = () => page.evaluate(() => JSON.parse(localStorage.getItem('3da-depot') ?? '{}'));
  const panel = () => page.evaluate(() => ({ title: document.querySelector('#forsale > b')?.textContent, buttons: [...document.querySelectorAll('#forsale button')].map((b) => b.textContent), notes: [...document.querySelectorAll('#forsale > p')].map((p) => p.textContent) }));

  console.log('A second home, and businesses around it');
  // a building some 250 m from the garage becomes a home of the player's; six businesses on the streets near it
  const home = await page.evaluate(() => {
    const w = game.world;
    const lot = w.lots.filter((l) => Math.hypot(l.x - 250, l.y - 0) < 400).sort((a, b) => Math.hypot(a.x - 250, a.y) - Math.hypot(b.x - 250, b.y))[0];
    const at = w.proj.toLngLat(lot.x, lot.y);
    homes.homes.homes.push({ id: lot.id, lat: at.lat, lon: at.lon, kind: 'house', paid: 2000, rent: 200, street: '', place: 'Nuremberg', at: Date.now() - 10 * 86400000 });
    homes.enter(w);
    const kinds = ['bakery', 'cafe', 'butcher', 'supermarket', 'florist', 'pharmacy'];
    const spots = [[-300, -260], [300, -260], [-300, 260], [300, 260], [0, -520], [0, 520]];
    w.places.splice(0, w.places.length, ...kinds.map((kind, i) => ({ kind, x: spots[i][0], y: spots[i][1] })));
    return { x: lot.x, y: lot.y };
  });
  console.log(`  home at ${Math.round(home.x)}, ${Math.round(home.y)}`);
  // beside it: the home's panel offers the depot
  const beside = () =>
    page.evaluate(({ x, y }) => {
      if (game.car) game.action();
      // the first step out from its middle that is beside it, not inside it
      for (let dx = 4; dx < 80; dx += 2) {
        Object.assign(game.me, { x: x + dx, y, vx: 0, vy: 0 });
        const b = homes.homeBeside();
        if (b !== null && b > 0.5) return;
      }
    }, home);
  await beside();
  await page.waitForFunction(() => [...document.querySelectorAll('#forsale button')].some((b) => b.textContent === 'Make this your depot'), null, { timeout: 60000 });
  let p = await panel();
  console.log(`  ${JSON.stringify(p)}`);
  assert.ok(p.notes.some((n) => n.startsWith('Make a home your depot')), 'what a depot is');
  await shot('01-make-depot', page.locator('#forsale'));
  await page.locator('#forsale button', { hasText: 'Make this your depot' }).click();
  await said('This home is your depot now');

  console.log("The day's orders");
  await page.waitForFunction(() => document.querySelectorAll('#forsale button.depot.order').length > 0, null, { timeout: 60000 });
  p = await panel();
  console.log(`  ${JSON.stringify(p)}`);
  let d = await depotNow();
  assert.equal(d.day, today);
  assert.ok(d.orders.length >= 2 && d.orders.length <= 4, 'two to four orders');
  const orders = p.buttons.filter((b) => / → /.test(b));
  assert.equal(orders.length, d.orders.length);
  for (const o of orders) assert.match(o, /^.+: .+ → .+ · .+ · \$\d+$/);
  assert.equal(p.title, 'Your house');
  assert.ok(p.notes.some((n) => n.startsWith('Drive an order once')));
  await shot('02-orders', page.locator('#forsale'));

  console.log('An order driven');
  const o = d.orders[0];
  await page.locator('#forsale button.depot.order').first().click();
  await said('Order on: pick the goods up at the');
  assert.equal(await page.evaluate(() => game.order?.id), o.id);
  // its panel says so, with a way to call it off
  await page.waitForFunction(() => [...document.querySelectorAll('#forsale button')].some((b) => b.textContent === 'Call the order off'));
  await shot('03-order-on', page.locator('#forsale'));
  // at the orange ring: the goods come on board
  await page.evaluate(() => {
    const [x, y] = game.world.proj.toLocal(game.order.pick.lon, game.order.pick.lat);
    Object.assign(game.me, { x, y, vx: 0, vy: 0 });
  });
  await page.waitForFunction(() => game.job?.order, null, { timeout: 30000 });
  const job = await page.evaluate(() => ({ pay: game.job.pay, kind: game.job.kind, left: game.job.left }));
  console.log(`  on board: ${JSON.stringify(job)}`);
  assert.equal(job.pay, o.pay);
  assert.equal(job.kind, 'supply');
  await said('on board: get it to the yellow ring');
  // at the yellow ring: delivered
  const cash0 = await page.evaluate(() => game.cash);
  await page.evaluate(() => {
    const [x, y] = game.world.proj.toLocal(game.job.to.at.lon, game.job.to.at.lat);
    Object.assign(game.me, { x, y, vx: 0, vy: 0 });
  });
  await said('Order delivered. It is a line now');
  const got = (await page.evaluate(() => game.cash)) - cash0;
  console.log(`  paid $${got} for an order of $${o.pay}`);
  assert.ok(got >= o.pay, 'at least its own pay');
  assert.equal(await page.evaluate(() => game.order), null);
  d = await depotNow();
  assert.deepEqual(d.done, [o.id]);
  assert.equal(d.driven, 1);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('3da-staff')));
  const line = st.routes.find((r) => r.line);
  assert.deepEqual(line.line, [o.from.kind, o.to.kind]);
  assert.equal(line.pay, o.pay);
  // back at the depot: driven, off the board
  await beside();
  await page.waitForFunction(() => [...document.querySelectorAll('#forsale p.depot-done')].length === 1, null, { timeout: 30000 });

  console.log('At the garage: the line goes to the van, not the car');
  await page.evaluate(() => {
    const s = garage.spots.find((s) => Math.abs(s.lat - 49.4521) < 1e-6 && Math.abs(s.lon - 11.0767) < 1e-6);
    Object.assign(game.me, { x: s.rx, y: s.ry, vx: 0, vy: 0 });
  });
  await page.waitForFunction(() => document.querySelector('#forsale > b')?.textContent === 'Garage' && document.querySelectorAll('#forsale > button.staff').length > 0, null, { timeout: 60000 });
  const gives = await page.evaluate(() => [...document.querySelectorAll('#forsale > button.staff')].map((b) => b.textContent));
  console.log(`  ${gives.join(' / ')}`);
  // the sedan has no route it can work: only the van's button
  assert.equal(gives.length, 1);
  await page.locator('#forsale > button.staff').first().click();
  await page.waitForFunction(() => document.querySelectorAll('#forsale > button.staff.route').length === 1);
  const pick = await page.locator('#forsale > button.staff.route').first().textContent({ timeout: 10000 }).catch(async (e) => {
    console.log(JSON.stringify(await page.evaluate(() => ({ title: document.querySelector('#forsale > b')?.textContent, buttons: [...document.querySelectorAll('#forsale button')].map((b) => b.className + ':' + b.textContent), picking: garage.picking }))));
    throw e;
  });
  console.log(`  ${pick}`);
  assert.match(pick, /^Line: .+ → .+ · .+ · \$\d+ a day$/);
  await shot('04-line', page.locator('#forsale'));
  await page.locator('#forsale > button.staff.route').click();
  await said('is on the way');
  const hires = (await page.evaluate(() => JSON.parse(localStorage.getItem('3da-staff')))).hires;
  assert.equal(hires.length, 1);
  assert.equal(hires[0].car, 2);
  assert.deepEqual(hires[0].route.line, [o.from.kind, o.to.kind]);
  console.log('The big map: the depot, the homes and the garage can be tapped for the way there');
  // the part of town may still be loading anew round where the order went: wait until it stays
  await page.evaluate(async () => {
    let last = '';
    let same = 0;
    while (same < 8) {
      const now = JSON.stringify(game.world.centre);
      same = now === last ? same + 1 : 0;
      last = now;
      await new Promise((r) => setTimeout(r, 500));
    }
  });
  // further off, so the arrow has a way to show
  // some 200 m from the garage, on a street
  await page.evaluate(() => {
    if (game.car) game.action();
    const g = garage.ownSpots()[0];
    const n = game.world.roads.nearest(g.x, g.y + 200, 200, 'traffic');
    const [x, y] = game.world.roads.point(n.line, n.s);
    Object.assign(game.me, { x, y, vx: 0, vy: 0 });
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => showMap(true));
  await page.waitForFunction(() => !document.querySelector('#bigmap').hidden);
  const labels = await page.evaluate(() => bigmap.labels.map((l) => l.text));
  console.log(`  ${labels.join(' / ')}`);
  // (the first home has no building of its own on the stand-in map: only the depot's home is in it)
  assert.ok(labels.includes('Depot') && labels.includes('Garage'), 'the depot and the garage');
  assert.ok(await page.evaluate(() => !!bigmap.depot), 'the depot has its ring');
  await page.waitForTimeout(800);
  await shot('05-bigmap', page.locator('#bigmap-canvas'));
  const tapOn = (text) =>
    page.evaluate((text) => {
      const t = bigmap.labels.find((l) => l.text === text);
      const p = bigmap.screenOf(t.x, t.y);
      const r = document.querySelector('#bigmap-canvas').getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y };
    }, text);
  // the garage: the arrow leads to the spot on the road beside it
  let tap = await tapOn('Garage');
  await page.mouse.click(tap.x, tap.y);
  await said('The arrow shows the way to the garage.');
  assert.equal(await page.locator('#bigmap').isHidden(), true);
  await page.waitForFunction(() => !!game.guide, null, { timeout: 8000 }).catch(() => undefined);
  const g = await page.evaluate(() => ({ guide: game.guide, way: garage.wayTo, me: game.pos(), c: game.world.centre }));
  console.log(`  ${JSON.stringify(g)}`);
  assert.ok(g.way && g.guide && g.guide.x === g.way.x, 'the arrow leads to the garage');
  // the depot: the way to its home, and the garage's way gives the arrow up
  await page.evaluate(() => showMap(true));
  await page.waitForFunction(() => !document.querySelector('#bigmap').hidden && bigmap.labels.some((l) => l.text === 'Depot'));
  tap = await tapOn('Depot');
  await page.mouse.click(tap.x, tap.y);
  await said('The arrow shows the way to your depot.');
  assert.equal(await page.evaluate(() => garage.wayTo), null);
  assert.ok(await page.evaluate(() => !!homes.wayTo), 'the way to the depot');

  // a pump: the stations and banks can be tapped too (their symbols carry no name)
  await page.evaluate(() => showMap(true));
  await page.waitForFunction(() => !document.querySelector('#bigmap').hidden);
  tap = await page.evaluate(() => {
    const [px, py] = game.pos();
    const st = game.world.services.filter((x) => x.kind === 'fuel').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    const p = bigmap.screenOf(st.x, st.y);
    const r = document.querySelector('#bigmap-canvas').getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y };
  });
  await page.mouse.click(tap.x, tap.y);
  await said('The arrow shows the way to the pump.');
  assert.equal(await page.evaluate(() => homes.wayTo), null, 'the way to the depot gave the arrow up');
  await page.waitForFunction(() => !!game.guide, null, { timeout: 8000 });
  assert.deepEqual(errors, []);
  console.log('All good');
} finally {
  await browser?.close();
  await server.close();
}
