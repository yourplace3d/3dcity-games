// Exercise a real preview build with deterministic map tiles and no external writes.
// Run with node tools/street-test.mjs. Pass CHROME=/usr/bin/chromium if needed.
// ROOFS=1 also checks the combined graphics and direct FM trial.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.VITE_PREVIEW = 'pr-local';
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 613, height: 551 },
  hasTouch: true,
  locale: process.env.LOCALE || 'en-US',
});
const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.setDefaultTimeout(65000);
await fakeMap(page);
const roofs = process.env.ROOFS === '1';
let searches = 0;
if (roofs) {
  // No external traffic. Simulate an empty station directory to exercise safe shutoff.
  await page.route('https://*.api.radio-browser.info/**', route => {
    searches++;
    return route.fulfill({ json: [] });
  });
}
const shot = async (n) => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + n + '.png' });
};
try {
  const base = server.resolvedUrls.local[0];
  await page.goto(base + '?first5&try=afterrun,nochristmas,radio' + (roofs ? ',rooftrial,nosnow' : '') + '#Nuremberg');
  await page.waitForFunction(
    () => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#btn-anyway')?.offsetParent,
  );
  if (await page.locator('#btn-anyway').isVisible()) await page.tap('#btn-anyway');
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
  await page.evaluate(() => {
    game.render = false;
  });
  await page.waitForFunction(() => window.game?.landed && document.body.dataset.screen === 'play');
  const visible = async (id) => page.waitForSelector('#' + id, { timeout: 16000 });
  const hidden = async (id) => assert.ok(await page.locator('#' + id).isHidden(), id + ' should be hidden');
  const checkEdge = async (id) => {
    const b = await page.locator('#' + id).boundingBox();
    const { width, height } = page.viewportSize();
    assert.ok(b && b.x + b.width < width / 2 && b.y >= 0 && b.y + b.height <= height, JSON.stringify(b));
  };
  console.log(
    'landed',
    await page.evaluate(() => [game.cash, game.delivered, game.run.over, game.startCar?.kind, game.world.lots.length]),
  );
  assert.deepEqual(await page.evaluate(() => [game.cash, game.delivered, game.run.over, game.startCar.kind]), [
    810,
    3,
    true,
    'van',
  ]);
  await page.evaluate(() => {
    game.world.needsRecentre = () => null;
  });
  await page.touchscreen.tap(309, 210);
  await visible('home-lead');
  await hidden('street-taxi');
  await hidden('mission');
  await hidden('forsale');
  await shot('invite');
  await page.tap('#btn-action', { timeout: 5000 });
  console.log('entered', await page.evaluate(() => [game.car?.kind, game.hud().hint, document.body.className]));
  await page.waitForFunction(() => game.car?.kind === 'van', null, { timeout: 5000 });
  if (roofs) {
    // The test pauses drawing during touch interactions. Draw one close view
    // through the normal camera, including the adaptive building batch.
    const count = await page.evaluate(() => {
      game.render = true;
      game.watch(1/60);
      game.render = false;
      return game.world.detail?.flatCount;
    });
    assert.ok(count > 0, 'flat roof details in the van view');
    await visible('btn-radio');
    assert.equal(searches, 0);
    await page.tap('#btn-radio');
    await page.waitForFunction(() => document.getElementById('btn-radio').getAttribute('aria-pressed') === 'false');
    assert.ok(searches > 0, 'a tap starts a direct FM search');
    assert.equal(await page.locator('#radio-bar').isVisible(), false);
    console.log('roof details and FM fallback passed', count);
  }
  const fare = async () => {
    await page.tap('#btn-menu');
    await page.tap('.fare-start');
    await page.waitForFunction(() => game.order?.fare);
    return page.evaluate(() => game.order);
  };
  const stop = async (key) =>
    page.evaluate((key) => {
      const point = game.order[key];
      const [x, y] = game.world.proj.toLocal(point.lon, point.lat);
      if (!game.car) game.seat(game.place('van', x, y, 0));
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    }, key);
  await visible('street-taxi');
  await shot('taxi-ready');
  await page.tap('#street-taxi');
  await page.waitForFunction(() => game.order?.fare);
  const ride = await page.evaluate(() => game.order);
  await page.waitForSelector('#street-taxi', { state: 'hidden' });
  await page.tap('#btn-menu');
  await hidden('trial-timeout');
  await page.tap('#btn-menu-close');
  await stop('pick');
  await page.waitForFunction(() => game.job?.order === 'ride');
  await hidden('home-lead');
  await hidden('openjobs');
  await shot('van');
  // Force the car's water contact on the next physics step, including at the drop ring.
  await page.evaluate(() => {
    const w = game.world,
      target = game.order.drop;
    const [x, y] = w.proj.toLocal(target.lon, target.lat);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    const old = w.inWater.bind(w);
    w.inWater = (x, y) => (game.car && x === game.car.x && y === game.car.y) || old(x, y);
  });
  await page.waitForFunction(() => game.sinking && game.retryFare);
  await hidden('fare-retry');
  await hidden('mission');
  await visible('fare-retry');
  await hidden('street-taxi');
  await shot('retry');
  for (const [width, height] of [
    [360, 740],
    [740, 360],
    [1180, 820],
    [613, 551],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(100);
    assert.ok(
      await page.evaluate(() => {
        const retry = document.querySelector('#fare-retry');
        const b = retry.getBoundingClientRect();
        return b.left > 0 && b.bottom <= innerHeight && b.top >= 0 && retry.scrollWidth <= retry.clientWidth + 1;
      }),
      'Recovery buttons must fit at ' + width,
    );
    await shot('retry-' + width);
  }
  await checkEdge('fare-retry');
  await hidden('home-lead');
  await hidden('mission');
  assert.deepEqual(
    await page.evaluate(() => [
      !!game.car,
      game.job,
      game.order,
      game.cash,
      game.delivered,
      company.book.fares,
      game.hud().target,
    ]),
    [false, null, null, 810, 3, 0, null],
  );
  await page.evaluate(() => {
    game.world.inWater = () => false;
  });
  await page.tap('#btn-menu');
  assert.ok(await page.locator('.fare-restart').isEnabled());
  await page.tap('#btn-menu-close');
  await page.tap('#retry-yes');
  assert.deepEqual(await page.evaluate(() => game.order), ride);
  // A bike cannot load this passenger. A fresh van at exactly the same stop can.
  await page.evaluate(() => {
    const p = game.order.pick;
    const [x, y] = game.world.proj.toLocal(p.lon, p.lat);
    game.seat(game.place('sedan', x, y, 0, { look: 'scooter' }));
  });
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => game.job), null);
  await page.evaluate(() => {
    const bike = game.car;
    game.seat(game.place('van', bike.x, bike.y, 0));
    bike.x -= 20;
  });
  await stop('pick');
  await page.waitForFunction(() => game.job?.order === 'ride');
  await stop('drop');
  await page.waitForFunction(() => company.book.fares === 1);
  assert.equal(await page.evaluate(() => game.delivered), 4);
  console.log('same fare restarted and paid once');
  await fare();
  await stop('pick');
  await page.waitForFunction(() => game.job?.order === 'ride');
  await page.tap('#btn-menu');
  await page.tap('#trial-timeout');
  await visible('retry-no');
  await page.tap('#retry-no');
  // The five-second grace uses game time. SwiftShader can run far below
  // real time, especially with other browser checks running alongside it.
  await page.waitForFunction(() => game.offersAfter - game.clock < 3.8);
  assert.ok(await page.evaluate(() => game.offersAfter > game.clock));
  await hidden('home-lead');
  await hidden('mission');
  await hidden('fare-retry');
  await page.waitForFunction(() => game.clock >= game.offersAfter);
  await visible('home-lead');
  await page.tap('#home-lead');
  await visible('mission');
  await shot('story');
  await checkEdge('mission .card');
  assert.ok(await page.locator('#contact-note .contact-agent').isVisible());
  await page.tap('#btn-mission-yes');
  // Park on a real road in this fixture and put a narrowly adjacent property beside it.
  await page.evaluate(() => {
    const [x, y] = game.pos();
    const lot = game.world.lots[0];
    const outer = [
      [x + 3, y - 3],
      [x + 10, y - 3],
      [x + 10, y + 3],
      [x + 3, y + 3],
    ];
    game.world.lots.unshift({
      ...lot,
      x: x + 6,
      y,
      poly: { outer, holes: [] },
      kind: 'flats',
      units: 3,
      price: 2000,
      whole: 6000,
      floors: 3,
      street: 'Pegnitz',
    });
  });
  await visible('nearby');
  await hidden('forsale');
  await shot('nearby');
  await page.keyboard.press('b');
  await visible('forsale');
  await checkEdge('forsale');
  await hidden('street-taxi');
  await shot('property');
  assert.ok(
    await page.evaluate(() => {
      const head = document.querySelector('#forsale b');
      const box = head.getBoundingClientRect();
      return document.elementFromPoint(box.x + 6, box.y + 6) === head;
    }),
    'Nothing should cover the property heading',
  );
  await page.tap('#nearby');
  await hidden('forsale');
  await page.tap('#nearby');
  await visible('forsale');
  await page.tap('#btn-action');
  await page.waitForFunction(() => !game.car);
  await hidden('forsale');
  await visible('nearby');
  await page.tap('#nearby');
  await visible('forsale');
  await page.tap('#btn-action');
  await page.waitForFunction(() => !!game.car);
  await hidden('forsale');
  assert.deepEqual(errors, []);
  console.log('dismiss, grace, invitation, listing and exit passed');
} catch (e) {
  console.error(
    await page.evaluate(() => [
      game.order,
      !!game.job,
      game.retryFare,
      game.offersPaused,
      game.landed,
      game.speed(),
      game.atArrival,
      game.car?.kind,
      homes.homeInvite,
      document.querySelector('#street').innerText,
      document.querySelector('#forsale').outerHTML.slice(0, 120),
      document.querySelector('#mission').innerText.slice(0, 100),
    ]),
  );
  await shot('fail');
  throw e;
} finally {
  await browser.close();
  await server.close();
}
