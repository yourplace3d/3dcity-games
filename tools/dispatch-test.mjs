// The regular Open jobs start, with no sample save or company shortcut.
// CHROME=/usr/bin/chromium node tools/dispatch-test.mjs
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
await page.route('**/*.supabase.co/**', r => r.fulfill({ status: 503 }));
try {
  const base = server.resolvedUrls.local[0];
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => {
    localStorage.setItem('3da-coached', '1');
    localStorage.setItem('3da-mode', 'jobs');
  });
  await page.goto(base + '?try=classic,nochristmas#Nuremberg');
  await page.waitForFunction(
    () => (window.game?.world && document.body.dataset.screen === 'play') || document.querySelector('#btn-anyway')?.offsetParent,
  );
  if (await page.locator('#btn-anyway').isVisible()) await page.tap('#btn-anyway');
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
  await page.evaluate(() => {
    game.render = false;
    game.world.needsRecentre = () => null;
  });
  await page.waitForFunction(() => game.landed);
  await page.touchscreen.tap(309, 210);
  await page.tap('#btn-action');
  await page.waitForFunction(() => game.car);
  assert.deepEqual(await page.evaluate(() => [game.run.over, game.delivered, game.car.kind]), [true, 0, 'sedan']);
  const hidden = async selector => assert.ok(await page.locator(selector).isHidden(), selector);
  const wait = selector => page.waitForSelector(selector, { timeout: 12500 });
  const station = async kind => {
    // Use real job terms, destination, cash and delivery event. Skip driving to the station and drop.
    const count = await page.evaluate(kind => {
      const [x0, y0] = game.pos();
      if (!game.take({ kind, at: game.world.proj.toLngLat(x0, y0) })) throw Error('No station route');
      const [x, y] = game.local(game.job.to);
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
      // Keep street prompts in driving mode after the delivery, without running off the map.
      game.speed = () => 6;
      return game.delivered;
    }, kind);
    await page.waitForFunction(count => game.delivered === count + 1, count, { timeout: 6000 });
    console.log('paid', kind);
  };
  const nudge = async which => {
    await wait('#street[data-call="' + which + '"]');
    await hidden('#mission');
    assert.equal(await page.evaluate(() => !!(game.job || game.order)), false);
    const b = await page.locator('#street').boundingBox();
    assert.ok(b.x + b.width < 613 / 2 && b.y > 551 / 2 && b.y + b.height <= 551, JSON.stringify(b));
    if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/' + which + '.png'});
  };
  await station('clean');
  await nudge('taxi');
  await page.tap('#call-dismiss');
  await hidden('#street');
  await station('rush');
  await nudge('home');
  await page.tap('#call-dismiss');
  await station('supply');
  await nudge('taxi');
  const label = await page.locator('#call-take').innerText();
  // Drive away before accepting. A fresh quote here would pick a different street.
  const pick = await page.evaluate(async () => {
    const { fareAt } = await import('/src/game/taxi.ts');
    const fare = fareAt(game.world, game.pos(), game.delivered);
    const [x, y] = game.world.proj.toLocal(fare.drop.lon, fare.drop.lat);
    Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    return fare.pick;
  });
  await page.tap('#call-take');
  await page.waitForFunction(() => game.order?.fare);
  assert.deepEqual(await page.evaluate(() => game.order.pick), pick);
  const { fare, pay } = await page.evaluate(() => game.order);
  assert.ok([fare.passenger, fare.destination, String(pay)].every(s => label.includes(s)), label);
  await page.evaluate(() => { delete game.speed; });
  await page.waitForTimeout(800);
  await hidden('#street');
  await hidden('#mission');
  await page.tap('#btn-menu');
  await page.tap('#btn-menu-close');
  await hidden('#mission');
  for (const key of ['pick', 'drop']) {
    await page.evaluate(key => {
      const at = game.order[key];
      const [x, y] = game.world.proj.toLocal(at.lon, at.lat);
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    }, key);
    await page.waitForFunction(key => key === 'pick' ? game.job?.order === 'ride' : company.book.fares === 1, key);
  }
  await page.waitForTimeout(1200);
  await hidden('#street');
  await nudge('home');
  const agent = await page.evaluate(() => story.contacts.agent);
  assert.ok((await page.locator('#call-take').innerText()).includes(agent));
  await page.tap('#call-take');
  await wait('#mission');
  assert.ok((await page.locator('#contact-note').innerText()).includes(agent));
  await page.tap('#btn-mission-no');
  await wait('#street-taxi');
  await hidden('#home-lead');
  await page.tap('#street-taxi');
  await page.waitForFunction(() => game.order?.fare);
  await hidden('#mission');
  assert.deepEqual(errors, []);
  console.log('Station rotation, ride details, agent by tap and stopped Taxi passed');
} finally {
  await browser.close();
  await server.close();
}
