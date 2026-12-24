// The tenants' dispute on a run of three, in a browser on the stand-in map (tools/stand-in-map.mjs): the way
// to their door and the talk between the run's deliveries; then, on the run, the fire station's ring flashes
// green for the part, its card says it ends the run, and the part goes to the home. The owner, 1 December
// 2026: "in a round of three it says it will blink where you need to go but I never reached it".
// The game is stepped by hand. node tools/tenants-run-test.mjs (SHOTS=<folder> for screenshots)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const base = server.resolvedUrls.local[0];
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
  await fakeMap(page);
  const shot = (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.png` });
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('3da-coached', '1');
    localStorage.setItem('3da-reno', JSON.stringify({ stage: 'done' }));
    localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 9000, delivered: 40 }));
  });
  await page.goto(`${base}?try=classic`);
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 30000 });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(4000);
  if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
  assert.equal(await page.evaluate(() => game.run.over), false, 'a visit begins with a run of three');
  const step = (n) => page.evaluate((n) => { for (let i = 0; i < n; i++) game.update(0.02, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false }); }, n);
  const card = async () => {
    await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 30000 });
    return { title: await page.locator('#mission-title').textContent(), text: await page.locator('#mission-text').textContent() };
  };
  const toasts = () => page.evaluate(() => [...document.querySelectorAll('#toasts > *')].map((e) => e.textContent));

  console.log('A home of the player’s, its tenants stop paying during the run');
  const bought = await page.evaluate(() => {
    homes.points = 999;
    const [px, py] = game.pos();
    const lots = game.world.lots.filter((l) => Math.hypot(l.x - px, l.y - py) > 150 && Math.hypot(l.x - px, l.y - py) < 400).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
    return lots.some((l) => homes.buy(l, 'building') || homes.buy(l, 'house') || homes.buy(l, 'flat'));
  });
  assert.ok(bought);
  await page.waitForTimeout(3000);
  for (let i = 0; i < 4 && (await page.locator('#mission').isVisible()); i++) {
    await page.locator('#btn-mission-yes').click();
    await page.waitForTimeout(500);
  }
  await page.evaluate(() => homes.beginDispute(homes.homes.homes.at(-1), false));
  assert.equal((await card()).title, 'A note from your tenants');
  await page.locator('#btn-mission-yes').click();
  await page.waitForTimeout(1500);
  const way = await page.evaluate(() => ({ over: game.run.over, guide: !!game.guide, visit: !!game.visit, target: game.hud().target?.kind }));
  assert.deepEqual(way, { over: false, guide: true, visit: true, target: 'guide' }, 'between the run’s deliveries the arrow leads to their door');

  console.log('At their door on foot: their voices, then the talk');
  // the test browser is slow: the game is stepped by hand, and the page's own frames run on too
  let wentIn = false;
  for (let i = 0; i < 40 && !(await page.locator('#mission').isVisible()); i++) {
    await page.evaluate(() => { if (!game.inside) { game.me.x = game.visit.x + 0.5; game.me.y = game.visit.y + 0.5; } });
    await step(50);
    wentIn ||= await page.evaluate(() => game.inside);
    await page.waitForTimeout(500);
  }
  assert.equal(wentIn, true, 'in through their door');
  assert.equal((await card()).title, 'Your tenants want to talk');
  await page.evaluate(() => (homes.events.open.find((e) => e.kind === 'dispute').mood = 'broken'));
  await page.locator('#btn-mission-yes').click();
  await page.waitForTimeout(3500);
  assert.ok((await toasts()).some((t) => t.includes('a job from one ends your run of three')), 'the line says what a station’s job does to the run');

  console.log('Still on the run: the fire station’s ring flashes green');
  let flash = false;
  for (let i = 0; i < 60 && !flash; i++) {
    await step(2);
    flash = await page.evaluate(() => game.flash && game.pickups.some((m) => m.kind === 'rush'));
  }
  assert.equal(flash, true);
  assert.equal(await page.evaluate(() => game.run.over), false);
  assert.deepEqual(await page.evaluate(() => game.pickups.filter((m) => m.kind).map((m) => m.kind)), ['rush'], 'only the station the part comes from');
  // the arrow leads there, not to the run's nearer packages (the owner, 2 December 2026)
  assert.equal(await page.evaluate(() => { const m = game.pickups.find((p) => p.kind === 'rush'); const [x, y] = game.local(m); const [px, py] = game.pos(); return Math.round(game.hud().target.metres) === Math.round(Math.hypot(x - px, y - py)); }), true, 'the arrow points at the fire station');
  await shot('arrow-on-run');
  await page.evaluate(() => { const m = game.pickups.find((p) => p.kind === 'rush'); const [x, y] = game.local(m); game.me.x = x + 1; game.me.y = y; game.moved = true; });
  await step(5);
  const offer = await card();
  assert.match(offer.text, /Taking it ends your run of three\.$/);
  await shot('offer-on-run');
  await page.locator('#btn-mission-yes').click();
  await page.waitForTimeout(1000);
  assert.deepEqual(await page.evaluate(() => ({ over: game.run.over, kind: game.job?.kind, special: !!game.job?.special })), { over: true, kind: 'rush', special: true });
  assert.ok((await toasts()).includes('Your run of three is off: your home comes first.'));

  console.log('Delivered: settled');
  await page.evaluate(() => { const [x, y] = game.local(game.job.to); game.me.x = x; game.me.y = y; });
  await step(5);
  await page.waitForTimeout(3500);
  assert.equal(await page.evaluate(() => homes.dispute()), null);
  assert.ok((await toasts()).some((t) => t.includes('settled')));
  assert.deepEqual(errors, []);
  console.log('ok');
} finally {
  await browser.close();
  await server.close();
}
