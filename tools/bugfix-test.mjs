// Bug fixes of the debugging campaign (4 December 2026), in a browser on the stand-in map (tools/stand-in-map.mjs):
// a birthday wish's card waits for the camera to come down; the story's party is a housewarming; a run's
// result says how much of its score came as cash; a guest who plays on after a wish gets the tour.
// node tools/bugfix-test.mjs (SHOTS=<folder> for screenshots)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const base = server.resolvedUrls.local[0];
const AT = '#52.52000,13.40500';
try {
  const open = async (query, setup) => {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: SHOTS ? 2 : 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    await fakeMap(page);
    await page.goto(base);
    await page.evaluate(setup ?? (() => localStorage.clear()));
    await page.goto(`${base}${query}`);
    return { page, errors };
  };
  const shot = (page, n) => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.png` });

  console.log('A birthday wish: its card comes once the camera is down, the tour after "Play on"');
  {
    const { page, errors } = await open(`?bday=Mia&from=Sam${AT}`);
    await page.locator('#btn-anyway').click({ timeout: 60000 });
    // the test browser runs the descent slowly: no card while the camera is up, then it is brought down
    await page.waitForTimeout(1500);
    assert.deepEqual(await page.evaluate(() => [game.landed, document.querySelector('#mission').hidden]), [false, true], 'no card while the camera is up');
    await page.evaluate(() => (game.descent = 0));
    await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 5000 });
    assert.match(await page.locator('#mission-title').textContent(), /Mia/);
    await shot(page, 'wish-card');
    await page.locator('#btn-mission-yes').click();
    // the party done at once, its end card closed with "Play on: a run of three"
    await page.evaluate(() => party.ended('done', 42));
    await page.waitForFunction(() => !document.querySelector('#party').hidden, null, { timeout: 10000 });
    await page.locator('#btn-party-no').click();
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => game.run.over), false, 'a run of three');
    assert.equal(await page.locator('#coach').isVisible(), true, 'the tour, for a guest who never played');
    await shot(page, 'wish-play-on-tour');
    assert.deepEqual(errors, []);
    await page.close();
  }

  console.log('Chapter 6: a party at a home is the housewarming');
  {
    const { page, errors } = await open('', () => {
      localStorage.clear();
      localStorage.setItem('3da-coached', '1');
      localStorage.setItem('3da-reno', JSON.stringify({ stage: 'done' }));
      localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 9000, delivered: 40 }));
    });
    await page.locator('#start .places button').first().click();
    await page.locator('#btn-anyway').click({ timeout: 60000 });
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    const home = await page.evaluate(() => {
      homes.points = 999;
      const [px, py] = game.pos();
      const lots = game.world.lots.filter((l) => Math.hypot(l.x - px, l.y - py) < 500).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
      return lots.some((l) => homes.buy(l, 'flat') || homes.buy(l, 'house'));
    });
    assert.ok(home);
    await page.waitForTimeout(2000);
    for (let i = 0; i < 4 && (await page.locator('#mission').isVisible()); i++) {
      await page.locator('#btn-mission-yes').click();
      await page.waitForTimeout(400);
    }
    const title = await page.evaluate(() => {
      story.story.open = 6;
      story.story.opened = '2026-12-04';
      delete story.story.done[6];
      party.offer(homes.homes.homes[0]);
      return document.querySelector('#mission-title').textContent;
    });
    assert.match(title, /^Housewarming party at your/);
    const text = await page.locator('#mission-text').textContent();
    assert.ok(!/for fun/.test(text), 'the story’s party is not "for fun"');
    await shot(page, 'housewarming-card');
    await page.locator('#btn-mission-no').click();
    // not chapter 6: any of the four evenings
    const other = await page.evaluate(() => {
      story.story.done[6] = { day: '2026-12-04' };
      party.offer(homes.homes.homes[0]);
      return document.querySelector('#mission-title').textContent;
    });
    assert.ok(!/Housewarming/.test(other), other);
    await page.locator('#btn-mission-no').click();
    assert.deepEqual(errors, []);
    await page.close();
  }

  console.log('A run of three: its result says how much came as cash');
  {
    const { page, errors } = await open('', () => {
      localStorage.clear();
      localStorage.setItem('3da-coached', '1');
    });
    await page.locator('#start .places button').first().click();
    await page.locator('#btn-anyway').click({ timeout: 60000 });
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    // the run's numbers as three deliveries left them: a score above the cash (the pay capped at level 1)
    await page.evaluate(() => {
      game.run.done = 2;
      game.run.score = 1540;
      game.run.cash = 920;
      game.run.done = game.run.of;
      game.run.over = true;
      game.onRunEnd(1540, 240);
    });
    await page.waitForFunction(() => !document.querySelector('#result').hidden, null, { timeout: 10000 });
    const line = await page.locator('#result-line').textContent();
    assert.match(line, /\$920 of it as cash/, line);
    await shot(page, 'run-result-cash');
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('All good');
} finally {
  await browser.close();
  await server.close();
}
