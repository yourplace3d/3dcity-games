// Exercise a real preview build with deterministic map tiles and no external writes.
// Run with node tools/contacts-test.mjs. Pass CHROME=/usr/bin/chromium if needed.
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
page.setDefaultTimeout(110000);
await fakeMap(page);
await page.route("**/*.supabase.co/**", r => r.fulfill({ status: 503 }));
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
  await page.evaluate(() => { game.world.needsRecentre = () => null; });
  await page.touchscreen.tap(309, 210);
  await page.tap('#btn-action');
  await page.waitForFunction(() => !!game.car);
  // The quiet window uses simulation time. A software GPU can take longer than 15 seconds.
  const wait = selector => page.waitForSelector(selector, { timeout: 65000 });
  const call = async kind => {
    await wait('#street[data-call="' + kind + '"]');
    assert.ok(await page.locator('#mission').isHidden());
    const b = await page.locator('#street').boundingBox();
    assert.ok(b.x + b.width < 307 && b.y > 275);
    await shot(kind);
    await page.tap('#call-take');
    await wait('#mission');
    await shot(kind + '-read');
    console.log(kind, await page.locator('#mission').innerText());
  };
  const yes = () => page.tap('#btn-mission-yes');
  const stop = async key => {
    await page.evaluate(key => {
      const p = game.order[key];
      const [x, y] = game.world.proj.toLocal(p.lon, p.lat);
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    }, key);
    await page.waitForFunction(key => key === 'pick' ? !!game.job?.order : !game.order, key, { timeout: 20000 });
  };
  const tenant = await page.evaluate(() => homes.staffPeople()[0]);
  await call('tenant');
  assert.ok((await page.locator('#mission').innerText()).includes(tenant.name));
  await yes();
  assert.equal(await page.evaluate(() => game.order.fare.passenger), tenant.name);
  await stop('pick');
  await stop('drop');
  await page.waitForTimeout(1000);
  assert.ok(await page.locator('#street').isHidden());
  await call('driver');
  assert.ok((await page.locator('#mission').innerText()).includes(tenant.name));
  assert.equal(await page.locator('#work-terms strong').count(), 3);
  assert.equal(await page.evaluate(() => garage.drivers().hired), 0);
  await page.tap('#btn-mission-no');
  assert.equal(await page.evaluate(() => garage.drivers().hired), 0);
  await wait('#work-peek');
  await page.tap('#work-peek');
  await wait('#mission');
  await yes();
  await page.waitForFunction(() => crew.onRoad().length === 1);
  const h = await page.evaluate(() => garage.drivers().hires[0]);
  // The recurring stolen-car card used to freeze the first shift before the receipt.
  assert.equal(await page.evaluate(() => story.offerFind()), false);
  assert.equal(h.name, tenant.name);
  assert.equal(h.home, tenant.home);
  assert.deepEqual(h.route, await page.evaluate(() => garage.routes()[0]));
  const before = await page.evaluate(() => {
    company.drive();
    const r = [...crew.road.values()][0];
    const [x, y] = r.out.at(-1);
    Object.assign(r.car, { x, y, vx: 0, vy: 0 });
    return game.order.drop;
  });
  await page.waitForFunction(() => company.book.trips === 1);
  await page.waitForTimeout(1200);
  assert.deepEqual(await page.evaluate(() => game.order.drop), before);
  assert.ok(await page.locator('#street-call').isHidden());
  await page.evaluate(() => game.endOrder());
  await call('employee');
  const earned = await page.evaluate(() => company.book.last.net);
  const msg = await page.locator('#mission').innerText();
  assert.ok(msg.includes(tenant.name) && msg.includes(String(earned)));
  assert.equal(await page.evaluate(() => depot.depot().depot), null);
  await yes();
  await call('partner');
  const order = await page.evaluate(() => depot.depot().orders[0]);
  const client = await page.evaluate(() => company.contacts.history.customer(depot.depot().orders[0].to));
  assert.equal(client.orders, 0);
  assert.ok((await page.locator('#mission').innerText()).includes(client.name));
  assert.ok((await page.locator('#mission').innerText()).includes(String(order.pay)));
  assert.equal(await page.evaluate(() => game.order), null);
  await yes();
  assert.equal(await page.evaluate(() => game.order.id), order.id);
  await stop('pick');
  await stop('drop');
  await call('driver');
  assert.deepEqual(await page.evaluate(() => company.contacts.history.customers[0]), { ...client, orders: 1 });
  await yes();
  const second = await page.evaluate(() => garage.drivers().hires[1]);
  assert.ok(second.route.line);
  assert.notEqual(second.home, h.home);
  assert.notEqual(second.car, h.car);
  assert.equal(await page.evaluate(() => garage.kept().find(c => c.id === garage.drivers().hires[1].car).kind), 'van');
  await page.waitForTimeout(1400);
  assert.ok(await page.locator('#street-call').isHidden(), 'another shop should not immediately interrupt the handover');
  assert.deepEqual(errors, []);
  console.log('Same tenant, financial terms, later, shift receipt, depot, actual order and second hire passed');
} finally {
  await browser.close();
  await server.close();
}
