// Exercise a real preview build with deterministic map tiles and no external writes.
// Run with node tools/company-test.mjs. Pass CHROME=/usr/bin/chromium if needed.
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
const shot = async (n) => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + n + '.png' });
};
try {
  const base = server.resolvedUrls.local[0];
  await page.goto(base + '?first5&try=classic,company,nochristmas,radio#Nuremberg');
  await page.waitForFunction(
    () => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#btn-anyway')?.offsetParent,
  );
  if (await page.locator('#btn-anyway').isVisible()) await page.click('#btn-anyway');
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
  await page.evaluate(() => {
    game.render = false;
  });
  await page.waitForFunction(() => window.game?.landed && document.body.dataset.screen === 'play');
  console.log('ready', await page.evaluate(() => [game.cash, game.run.over, garage.kept().length, homes.mine().homes.length]));
  const menu = async () => {
    await page.click('#btn-menu');
    await page.waitForSelector('#business');
  };
  const fleet = async () => {
    await menu();
    await page.click('.biz-open');
  };
  await page.evaluate(() => {
    game.world.needsRecentre = () => null;
  });
  assert.ok(await page.locator('#openjobs').isHidden());
  await menu();
  await shot('offers');
  assert.equal(await page.locator('.fare-start').isEnabled(), true);
  await page.click('.fare-start');
  await page.waitForFunction(() => game.order?.fare);
  await menu();
  await page.click('.cancel-shift');
  assert.equal(await page.evaluate(() => garage.routes().length), 0);
  await menu();
  await page.click('.fare-start');
  await page.waitForFunction(() => game.order?.fare);
  // Keep the synthetic square fixed while jumping between test stops.
  await page.evaluate(() => {
    game.world.needsRecentre = () => null;
  });
  const place = async (target) =>
    page.evaluate((key) => {
      const point = game.order[key];
      const [x, y] = game.world.proj.toLocal(point.lon, point.lat);
      if (!game.car) game.seat(game.place('sedan', x, y, 0));
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    }, target);
  await place('pick');
  await page.waitForFunction(() => game.job?.order === 'ride');
  await shot('passenger');
  await place('drop');
  await page.waitForFunction(() => garage.routes().some((r) => r.fare));
  console.log('fare', await page.evaluate(() => [game.cash, garage.routes()[0].fare, game.delivered, company.book.fares]));
  await fleet();
  await page.click('.biz-assign');
  await shot('hire');
  await page.click('.biz-route');
  await page.click('#btn-menu-close');
  await page.waitForFunction(() => crew.onRoad().length === 1);
  await menu();
  await page.click('.fare-start');
  await place('pick');
  await page.waitForFunction(() => game.job?.order === 'ride');
  const before = await page.evaluate(() => [game.cash, game.delivered, game.run.score, game.job.order, game.order.drop]);
  await page.evaluate(() => {
    const r = [...crew.road.values()][0];
    const [x, y] = r.out.at(-1);
    Object.assign(r.car, { x, y, vx: 0, vy: 0 });
  });
  await page.waitForFunction(() => company.book.trips === 1);
  const after = await page.evaluate(() => [game.cash, game.delivered, game.run.score, game.job.order, game.order.drop]);
  console.log('automated ride', before, after);
  assert.ok(after[0] > before[0]);
  assert.deepEqual(after.slice(1), before.slice(1));
  await menu();
  await page.click('.cancel-shift');
  assert.equal(await page.evaluate(() => company.book.fares), 1);
  await fleet();
  await shot('fleet');
  await page.click('.biz-car .biz-back');
  await page.locator('.biz-nav button').nth(1).click();
  await page.click('button.depot');
  await page.waitForFunction(() => depot.depot().orders.length && !crew.onRoad().length);
  await fleet();
  await page.locator('.biz-nav button').nth(1).click();
  await shot('depot');
  assert.equal(await page.locator('button.stock').nth(1).isDisabled(), true);
  const stockRun = async (flow) => {
    await page
      .locator('button.stock')
      .nth(flow === 'in' ? 0 : 1)
      .click();
    await place('pick');
    await page.waitForFunction(() => game.job?.order?.startsWith('stock'));
    await place('drop');
    await page.waitForFunction(() => !game.order);
    await fleet();
    await page.locator('.biz-nav button').nth(1).click();
  };
  await stockRun('in');
  assert.deepEqual(await page.evaluate(() => [depot.depot().depot.crates, game.cash]), [1, after[0]]);
  await stockRun('out');
  assert.equal(await page.evaluate(() => depot.depot().depot.crates), 0);
  assert.ok((await page.evaluate(() => game.cash)) > after[0]);
  await page.locator('.biz-nav button').last().click();
  await page.locator('#business > button:not(:disabled)').last().click();
  assert.equal(await page.evaluate(() => company.book.team), 1);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.locator('.biz-nav button').first().click();
  await shot('phone');
  assert.ok(await page.evaluate(() => document.querySelector('#pause').scrollWidth <= innerWidth + 1));
  await page.setViewportSize({ width: 740, height: 360 });
  assert.ok(await page.evaluate(() => document.querySelector('#pause').scrollWidth <= innerWidth + 1));
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.locator('.biz-nav button').nth(1).click();
  await stockRun('in');
  await page.click('#business button.depot:not(.stock):not(.order)');
  assert.equal(await page.evaluate(() => depot.depot().depot.level), 2);
  console.log('warehouse upgrade passed');
  const arrival = async (lat) => {
    await page.waitForFunction(
      (lat) =>
        (game.world && Math.abs(game.world.centre.lat - lat) < 0.1 && document.body.dataset.screen === 'play') ||
        document.querySelector('#btn-anyway')?.offsetParent,
      lat,
    );
    if (await page.locator('#btn-anyway').isVisible()) await page.click('#btn-anyway');
    await page.waitForFunction(
      (lat) => Math.abs(game.world.centre.lat - lat) < 0.1 && game.landed && document.body.dataset.screen === 'play',
      lat,
    );
    await page.evaluate(() => {
      game.world.needsRecentre = () => null;
    });
    await fleet();
    await page.locator('.biz-nav button').nth(1).click();
  };
  const origin = await page.evaluate(() => depot.depot().depot.lat);
  await page.evaluate(() => company.host.travel({ lat: 52.52, lon: 13.41 }, 'Berlin'));
  await arrival(52.52);
  await page.click('.biz-branch');
  await page.click('.biz-travel');
  await arrival(origin);
  await page.click('.biz-freight');
  assert.equal(await page.evaluate(() => depot.depot().depot.crates), 0);
  await page.click('.biz-travel');
  await arrival(52.52);
  const cash = await page.evaluate(() => game.cash);
  await page.click('.biz-last');
  await place('pick');
  await page.waitForFunction(() => game.job?.order === 'freight');
  await place('drop');
  await page.waitForFunction(() => !company.book.freight);
  assert.ok((await page.evaluate(() => game.cash)) > cash);
  const stages = await page.evaluate(() => Object.keys(company.book.milestones));
  for (const stage of ['pickup', 'fare', 'taxiHire', 'taxiShift', 'recall', 'depot', 'branch', 'freight'])
    assert.ok(stages.includes(stage), stage);
  console.log('Second branch and last-mile delivery passed', stages);
  await page.reload();
  await page.waitForFunction(() => !!window.company);
  assert.equal(await page.evaluate(() => company.book.trips), 0);
  assert.deepEqual(errors, []);
  console.log('Taxi, wage, recall, depot, warehouse and trial isolation passed');
} catch (e) {
  console.error(
    await page.evaluate(() => ({
      body: document.body.innerText.slice(-580),
      job: window.game?.job?.order,
      order: window.game?.order?.id,
      screen: document.body.dataset.screen,
      loaded: !!window.game?.world,
    })),
  );
  await shot('error');
  throw e;
} finally {
  await browser.close();
  await server.close();
}
