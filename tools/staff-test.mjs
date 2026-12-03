// Staff in a browser, on the stand-in map at Nuremberg (real tiles with STAND_IN=0): chapter 11 open, a tenant's message asking to drive; at
// the player's garage a kept car is given to a tenant on a route the player has driven; the car is out with
// them, cannot be taken, and costs no fee; the chapter is done. Then a new day: the rent line says what the
// drivers brought, and the cash has it. Then the driver is brought back. The player is moved by hand.
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps screenshots.
// node tools/staff-test.mjs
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
  const staff = () => page.evaluate(() => JSON.parse(localStorage.getItem('3da-staff') ?? '{}'));
  /** stand on the player's garage: the one at the home's place */
  const atGarage = () =>
    page.evaluate(() => {
      const i = garage.spots.findIndex((s) => Math.abs(s.lat - 49.4521) < 1e-6 && Math.abs(s.lon - 11.0767) < 1e-6);
      window.at = i;
      const s = garage.spots[i];
      Object.assign(game.me, { x: s.rx, y: s.ry, vx: 0, vy: 0 });
      if (game.car) game.leave?.();
    });
  const panel = () =>
    page.evaluate(() => ({
      rows: [...document.querySelectorAll('#forsale .kept')].map((r) => `${r.querySelector('span').textContent}: ${[...r.querySelectorAll('button')].map((b) => b.textContent).join(' | ')}`),
      staff: [...document.querySelectorAll('#forsale > button.staff')].map((b) => b.textContent),
      notes: [...document.querySelectorAll('#forsale > p')].map((p) => p.textContent),
    }));

  const { packHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = ymd(new Date());
  const yesterday = ymd(new Date(Date.now() - 86400000));
  const NUE = { lat: 49.4521, lon: 11.0767 };
  const routes = [
    { from: NUE, to: { lat: 49.4575, lon: 11.0817 }, kind: 'supply', pay: 230, at: 1 },
    { from: { lat: 49.4488, lon: 11.0801 }, to: { lat: 49.4542, lon: 11.0699 }, kind: 'rush', pay: 220, at: 2 },
  ];
  const seed = {
    'drive-it-3d': JSON.stringify({ cash: 1000, delivered: 120 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    // two homes in Nuremberg: two people who can drive
    '3da-homes': packHomes({
      v: 1,
      homes: [
        { id: '901', lat: NUE.lat, lon: NUE.lon, kind: 'flat', paid: 900, rent: 90, street: '', place: 'Nuremberg', at: Date.now() - 12 * 86400000 },
        { id: '902', lat: 49.4555, lon: 11.0855, kind: 'house', paid: 2000, rent: 200, street: '', place: 'Nuremberg', at: Date.now() - 10 * 86400000 },
      ],
      paidDay: today,
    }),
    '3da-reno': JSON.stringify({ stage: 'done' }),
    '3da-bank': JSON.stringify({ v: 1, saved: 4 }),
    '3da-banklesson': JSON.stringify({ v: 1, stage: 'done', rent: true }),
    '3da-pointsnote': '1',
    '3da-rentnotes': '9',
    '3da-events': JSON.stringify({ v: 1, open: [], last: today, first: 'before', renovated: {}, disputed: {}, settled: 1, lower: {}, moved: {}, glad: [] }),
    '3da-garage': JSON.stringify({ v: 2, next: 4, owned: [{ ...NUE, at: 1, paid: today }], cars: [{ id: 1, kind: 'sedan', colour: '#c8362e', ...NUE, at: 1 }, { id: 2, kind: 'van', colour: '#e8e6df', ...NUE, at: 1 }, { id: 3, kind: 'police', colour: '#ffffff', ...NUE, at: 1 }], done: 0, shown: [] }),
    '3da-staff': JSON.stringify({ v: 1, routes, hires: [], paid: today, hired: 0 }),
    // chapter 10 played: chapter 11 comes next
    '3da-story': JSON.stringify({ v: 2, open: 11, opened: '', last: today, first: '2026-11-01', kinds: ['supply', 'rush', 'clean'], said: ['regulars', 'find-car'], inbox: [], pending: [], turn: 0, sofar: [], offered: {}, played: {}, tally: { paidIn: 1, parties: 1, finds: 1 }, done: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, { day: '2026-11-01' }])) }),
  };
  await page.goto(base);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, seed);
  await page.goto(`${base}?n=${Math.random()}#Nuremberg`);
  await playing();

  console.log('Chapter 11 opens: a tenant asks to drive');
  await page.waitForFunction(() => story.story.open === 11 && !!story.story.opened, null, { timeout: 60000 });
  const asked = await page.evaluate(() => [...story.story.pending, ...story.story.inbox].map((m) => `${m.from}: ${m.text}`));
  console.log(`  ${asked.join(' / ')}`);
  assert.ok(asked.some((m) => m.includes('Could I take a route for you?')), 'the tenant writes');
  const goal = await page.evaluate(() => story.goalOf(11).text);
  console.log(`  goal: ${goal}`);
  assert.match(goal, /one of your tenants, would like to drive for you/);

  console.log('At the garage: a car given to a driver');
  await atGarage();
  await page.waitForFunction(() => !document.querySelector('#forsale').hidden && document.querySelector('#forsale > b')?.textContent === 'Garage' && document.querySelectorAll('#forsale .kept').length === 3, null, { timeout: 60000 });
  let p = await panel();
  console.log(`  ${JSON.stringify(p)}`);
  // the sedan and the van can be given; the police car not
  assert.equal(p.staff.length, 2);
  assert.match(p.staff[0], /^Give it to .+ to drive$/);
  assert.ok(p.notes.some((n) => n.startsWith('A driver from one of your homes')), 'what a driver does');
  await shot('01-garage', page.locator('#forsale'));
  // the van: the second button
  await page.locator('#forsale > button.staff').nth(1).click();
  await page.waitForFunction(() => document.querySelectorAll('#forsale > button.staff.route').length === 2);
  const picks = await page.evaluate(() => [...document.querySelectorAll('#forsale > button.staff.route')].map((b) => b.textContent));
  console.log(`  routes: ${picks.join(' / ')}`);
  // newest first: the rush job ($220 less 40 % = $130, twice in a van)
  assert.match(picks[0], /^Rush job · .+ · \$260 a day$/);
  assert.match(picks[1], /· \$280 a day$/);
  await shot('02-routes', page.locator('#forsale'));
  await page.locator('#forsale > button.staff.route').nth(1).click();
  await said('is on the way: each trip pays as it is done, and about $280 comes with the rent');
  let s = await staff();
  assert.equal(s.hires.length, 1);
  assert.equal(s.hires[0].car, 2);
  assert.equal(s.hires[0].since, today);
  assert.equal(s.hired, 1);
  await page.waitForFunction(() => [...document.querySelectorAll('#forsale .kept span')].some((e) => e.textContent.includes('out with')));
  p = await panel();
  console.log(`  ${JSON.stringify(p.rows)}`);
  const vanRow = p.rows.find((r) => r.includes('out with'));
  assert.match(vanRow, /^Van · out with .+: Bring back$/, 'only brought back: not taken, not sold');
  await shot('03-out-with', page.locator('#forsale'));

  console.log('On the road: the van drives its route, and a trip pays at once');
  await page.waitForFunction(() => crew.onRoad().length === 1, null, { timeout: 30000 }).catch(async (e) => {
    console.log(await page.evaluate(() => {
      const h = garage.drivers().hires[0];
      const w = game.world;
      const f = w.proj.toLocal(h.route.from.lon, h.route.from.lat);
      const t = w.proj.toLocal(h.route.to.lon, h.route.to.lat);
      return { half: w.half, from: f, to: t, noWay: [...crew.noWay], kept: garage.kept().map((c) => c.id), field: !!w.roads.field(t[0], t[1]) };
    }));
    throw e;
  });
  // the player steps off its way
  await page.evaluate(() => {
    if (game.car) game.action();
    const r = [...crew.road.values()][0];
    Object.assign(game.me, { x: r.car.x + 60, y: r.car.y + 60, vx: 0, vy: 0 });
  });
  const road0 = await page.evaluate(() => ({ ...crew.onRoad()[0], clock: game.clock }));
  assert.equal(road0.leg, 'out');
  await page.waitForTimeout(20000);
  const moved = await page.evaluate((r) => {
    const n = crew.onRoad()[0];
    return Math.hypot(n.x - r.x, n.y - r.y);
  }, road0);
  console.log(`  ${road0.name}'s van drove ${Math.round(moved)} m (the test browser runs slow)`);
  assert.ok(moved > 3, 'the van moves along its route');
  assert.equal(await page.evaluate(() => game.mapView().staff.length), 1, 'a dot on the little map');
  // the player stands by the van, to see it
  await page.evaluate(() => {
    const r = [...crew.road.values()][0];
    Object.assign(game.me, { x: r.car.x - 12, y: r.car.y - 12, vx: 0, vy: 0 });
  });
  await page.waitForTimeout(1500);
  await shot('04-van-on-route');
  // at the drop-off, by hand: the trip pays ($230 less 40 %)
  const cash0 = await page.evaluate(() => game.cash);
  await page.evaluate(() => {
    const r = [...crew.road.values()][0];
    const e = r.out[r.out.length - 1];
    Object.assign(r.car, { x: e[0], y: e[1], vx: 0, vy: 0 });
  });
  await said('delivered: +$140');
  assert.equal(await page.evaluate(() => game.cash), cash0 + 140);
  assert.equal(await page.evaluate(() => crew.onRoad()[0].leg), 'back');
  assert.deepEqual((await staff()).earned, { day: today, amount: 140 });
  // a car at work can't be taken
  await page.evaluate(() => {
    const r = [...crew.road.values()][0];
    if (game.car) game.action();
    Object.assign(game.me, { x: r.car.x + r.car.r + 1, y: r.car.y, vx: 0, vy: 0 });
    game.action();
  });
  assert.equal(await page.evaluate(() => game.car?.driver === 'player' && [...crew.road.values()][0].car === game.car), false, 'not taken');

  console.log('Chapter 11 is done');
  await page.waitForFunction(() => !!story.story.done[11], null, { timeout: 30000 });
  await said('Your first driver works for you now');

  console.log('A new day: the drivers bring their pay with the rent; the van costs no fee');
  await page.goto(base);
  await page.evaluate(
    ([y, t]) => {
      const st = JSON.parse(localStorage.getItem('3da-staff'));
      st.paid = y;
      st.hires[0].since = y;
      localStorage.setItem('3da-staff', JSON.stringify(st));
      // rent and the garage's fee are due again
      const g = JSON.parse(localStorage.getItem('3da-garage'));
      g.owned[0].paid = y;
      localStorage.setItem('3da-garage', JSON.stringify(g));
      localStorage.setItem('drive-it-3d', JSON.stringify({ ...JSON.parse(localStorage.getItem('drive-it-3d')), cash: 1000 }));
      window.yesterdayHomes = localStorage.getItem('3da-homes');
    },
    [yesterday, today],
  );
  // the homes' day paid yesterday: rent is due
  const homes = await page.evaluate(() => localStorage.getItem('3da-homes'));
  const { readHomes } = await server.ssrLoadModule('/src/game/homes.ts');
  const h = readHomes ? readHomes(homes) : null;
  if (h) {
    h.paidDay = yesterday;
    await page.evaluate((v) => localStorage.setItem('3da-homes', v), packHomes(h));
  }
  await page.goto(`${base}?n=${Math.random()}#Nuremberg`);
  await playing();
  await said('brought $280.');
  const line = await page.evaluate(() => window.saidAll.find((t) => t.includes('brought $280')));
  console.log(`  ${line}`);
  assert.match(line, /Your driver brought \$280\./);
  s = await staff();
  assert.equal(s.paid, today);
  // the garage's fee is taken on the way through town: the sedan and the police car, not the van on its route
  const rent = Number(line.match(/paid you \$(\d+) rent/)[1]);
  await page.waitForFunction((c) => game.cash === c, 1000 + rent + 280 - 200, { timeout: 60000 });
  console.log(`  cash: 1000 + ${rent} rent + 280 from the driver - 200 fee for 2 cars`);
  await atGarage();

  console.log('The driver is brought back');
  await page.waitForFunction(() => [...document.querySelectorAll('#forsale .kept button')].some((b) => b.textContent === 'Bring back'));
  await page.locator('#forsale .kept button', { hasText: 'Bring back' }).click();
  await said('has brought the car back.');
  s = await staff();
  assert.equal(s.hires.length, 0);
  assert.deepEqual(errors, []);
  console.log('All good');
} finally {
  await browser?.close();
  await server.close();
}
