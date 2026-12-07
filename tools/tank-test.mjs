// Chapter 1, the empty tank after the first run of three, in a browser on the stand-in map at Nuremberg: the run ends, the
// line says to find a pump on the big map; the car crawls; a tap on the nearest pump shows the way; stopped at
// the pump, the tank is filled and chapter 1 is done. The run is ended by hand, and the player is moved by hand.
// Needs Playwright (see tools/ui-test.mjs). SHOTS=<folder> keeps screenshots.
// node tools/tank-test.mjs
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
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = ymd(new Date());
  const seed = {
    'drive-it-3d': JSON.stringify({ cash: 400, delivered: 3 }),
    '3da-mode': 'jobs',
    '3da-coached': '1',
    '3da-story': JSON.stringify({ v: 2, open: 1, opened: today, last: today, first: today, kinds: [], said: [], inbox: [], pending: [], turn: 0, sofar: [], offered: {}, played: {}, tally: {}, done: {} }),
  };
  await page.goto(base);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, seed);
  await page.goto(`${base}?n=${Math.random()}#Nuremberg`);
  await playing();
  await page.waitForFunction(() => !!window.tank);

  console.log('The first run of three ends: the tank is empty');
  await page.evaluate(() => game.openPlay());
  await page.waitForFunction(() => tank.isEmpty(), null, { timeout: 20000 });
  await said('Three runs emptied your tank');
  // the first home's offer waits until the tank is filled
  assert.equal(await page.evaluate(() => document.querySelector('#mission').hidden), true, 'no first-home card meanwhile');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('3da-tank'))), { empty: true, fills: 0 });
  assert.match(await page.evaluate(() => story.goalOf(1).text), /^Your tank is empty/);
  // in a car, it crawls
  const crawl = await page.evaluate(async () => {
    const c = game.cars.find((x) => x.driver === 'none' && !x.gone && ['sedan', 'van', 'sport'].includes(x.kind));
    if (game.car) game.action();
    Object.assign(game.me, { x: c.x + c.r + 1, y: c.y, vx: 0, vy: 0 });
    game.action();
    return { in: game.car === c, dry: c.dry };
  });
  console.log(`  ${JSON.stringify(crawl)}`);
  assert.equal(crawl.in, true, 'in the car');
  await page.waitForFunction(() => game.car?.dry === true, null, { timeout: 5000 });

  console.log('The big map: the nearest pump tapped');
  await page.evaluate(() => showMap(true));
  await page.waitForFunction(() => !document.querySelector('#bigmap').hidden);
  await page.waitForTimeout(600);
  await shot('01-bigmap', page.locator('#bigmap-canvas'));
  const pump = await page.evaluate(() => {
    const [px, py] = game.pos();
    const st = game.world.services.filter((x) => x.kind === 'fuel').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    const p = bigmap.screenOf(st.x, st.y);
    const r = document.querySelector('#bigmap-canvas').getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y, sx: st.x, sy: st.y };
  });
  await page.mouse.click(pump.x, pump.y);
  await said('The arrow shows the way to the pump.');
  await page.waitForFunction(() => !!game.guide, null, { timeout: 8000 });

  console.log('At the pump: filled up');
  const cash0 = await page.evaluate(() => game.cash);
  await page.evaluate(({ sx, sy }) => {
    const n = game.world.roads.nearest(sx, sy, 150, 'traffic');
    const [x, y] = game.world.roads.point(n.line, n.s);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
  }, pump);
  await said('Tank full, for $20');
  assert.equal(await page.evaluate(() => game.cash), cash0 - 20);
  assert.equal(await page.evaluate(() => tank.isEmpty()), false);
  assert.equal(await page.evaluate(() => game.car.dry), false);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('3da-tank'))), { empty: false, fills: 1 });
  console.log('Chapter 1 is done, and the tank stays full; then the first home is offered');
  // the first home's card comes now, and the game waits behind it: "Later"
  await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 30000 });
  console.log(`  ${await page.evaluate(() => document.querySelector('#mission-title').textContent)}`);
  await page.locator('#btn-mission-no').click();
  await page.waitForFunction(() => !!story.story.done[1] && story.story.open === 2, null, { timeout: 30000 });
  await page.waitForTimeout(2000);
  assert.equal(await page.evaluate(() => tank.isEmpty()), false);
  assert.deepEqual(errors, []);
  console.log('All good');
} finally {
  await browser?.close();
  await server.close();
}
