// Touch test of the persistent trial. Move cars between stops to keep the test short.
// Run with CHROME=/usr/bin/chromium node tools/fleet-test.mjs. REAL_MAP=1 uses Nuremberg tiles.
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
  viewport: { width: 613, height: 551 }, hasTouch: true, locale: process.env.LOCALE || 'en-US',
});
const errors = [];
page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
page.setDefaultTimeout(110000);
const real = !!process.env.REAL_MAP;
if (!real) await fakeMap(page);
await page.route('**/*', r => /supabase|analytics/.test(r.request().url()) || !['GET','HEAD','OPTIONS'].includes(r.request().method())
  ? r.fulfill({ status: 503 }) : r.fallback());
const shot = async name => {
  if (!process.env.SHOTS) return;
  await page.evaluate(() => { game.render = true; game.watch(1/60); game.render = false; });
  await page.screenshot({path: process.env.SHOTS + '/' + name + '.png'});
};
try {
  const url = server.resolvedUrls.local[0] + '?try=classic,crew,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449';
  const visit = async () => {
    await page.goto(url);
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play' ||
      document.querySelector('#btn-anyway')?.offsetParent);
    if (await page.locator('#btn-anyway').isVisible()) await page.tap('#btn-anyway');
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
    await page.evaluate(() => { game.render = false; game.world.needsRecentre = () => null; });
    await page.waitForFunction(() => game.landed);
    assert.ok(await page.evaluate(() => localStorage.crewTrial));
    console.log('visit', await page.evaluate(() => [game.cash, garage.drivers().hired, company.book.trips]));
  };
  const enterCar = async () => {
    await page.touchscreen.tap(309, 210);
    await page.tap('#btn-action');
    await page.waitForFunction(() => game.car);
  };
  const answer = async (kind, yes = true) => {
    await page.waitForSelector('#street[data-call="' + kind + '"]', {timeout: 65000});
    assert.ok(await page.locator('#mission').isHidden());
    await page.tap('#call-take');
    await page.waitForSelector('#mission[data-contact="' + kind + '"]');
    const words = await page.locator('#mission').innerText();
    console.log(kind, words);
    await shot(kind);
    await page.tap(yes ? '#btn-mission-yes' : '#btn-mission-no');
    await page.waitForSelector('#mission', {state:'hidden'});
    return words;
  };
  const finish = async () => {
    for (const key of ['pick', 'drop']) {
      await page.evaluate(key => {
        const at = game.order[key];
        const [x, y] = game.world.proj.toLocal(at.lon, at.lat);
        Object.assign(game.car, { x, y, vx: 0, vy: 0 });
      }, key);
      await page.waitForFunction(k => k === 'pick' ? !!game.job?.order : !game.order, key, { timeout: 10000 });
    }
  };
  const leg = async end => {
    await page.waitForFunction(() => crew.onRoad().length > 0);
    const start = await page.evaluate(end => {
      const r = [...crew.road.values()][0];
      if (r.leg !== end) throw new Error('Unexpected leg ' + r.leg);
      const [x, y] = r[end].at(-1);
      Object.assign(r.car, { x, y, vx: 0, vy: 0 });
      return company.book.trips;
    }, end);
    await page.waitForFunction(e => crew.onRoad()[0]?.leg !== e, end, {timeout: 15000});
    assert.equal(await page.evaluate(() => company.book.trips), start + Number(end === 'out'));
  };
  await visit();
  await enterCar();
  await answer('tenant');
  const fare = await page.evaluate(() => game.order.fare);
  await finish();
  await answer('driver');
  assert.equal(await page.evaluate(() => garage.drivers().hires[0]?.name), fare.passenger);
  assert.ok(await page.evaluate(() => !company.team && document.querySelector('#team-hud').hidden &&
    !document.querySelector('.team-tag, .team-locate')), 'a normal crew cannot use the team trial');
  await leg('out');
  await answer('employee', false);
  await leg('back');
  await leg('out');
  const before = await page.evaluate(() => [game.cash, company.book.trips]);
  assert.equal(before[1], 2);
  assert.ok(await page.locator('#street[data-call="manager"]').isHidden());
  await page.goto('about:blank');
  await visit();
  assert.deepEqual(await page.evaluate(() => [game.cash, company.book.trips]), before);
  await enterCar();
  await leg('out');
  const proposal = await answer('manager');
  assert.ok(proposal.includes(fare.passenger) && proposal.includes(fare.destination));
  assert.equal(await page.evaluate(() => company.contacts.manager()?.name), fare.passenger);
  await answer('scout');
  await finish();
  await answer('dispatch');
  assert.equal(await page.evaluate(() => garage.drivers().hires.length), 2);
  await page.goto('about:blank');
  await visit();
  assert.deepEqual(await page.evaluate(() => {
    const lead = company.contacts.manager();
    const p = company.contacts.history.find(lead);
    return [lead.name, p.lift, p.taxi, p.referrals, garage.drivers().hires.length];
  }), [fare.passenger, fare.destination, 3, 1, 2]);
  await page.tap('#btn-menu');
  await page.tap('.biz-open');
  await page.waitForSelector('.crew-profile.is-lead');
  await page.locator('.crew-profile.is-lead').scrollIntoViewIfNeeded();
  await shot('fleet');
  assert.ok(await page.evaluate(() => document.querySelector('#pause').scrollWidth <= innerWidth + 1));
  assert.ok(await page.locator('.crew-profile.is-lead').innerText().then(s => s.includes(fare.destination)));
  assert.deepEqual(errors, []);
  console.log('Saved passenger, manager, second line, two employees and no reload pay passed');
} catch (e) {
  console.error(await page.evaluate(() => [document.body.innerText.slice(0,600), company?.contacts?.history?.people]));
  throw e;
} finally {
  await browser.close();
  await server.close();
}
