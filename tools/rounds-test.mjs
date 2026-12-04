// The missions that come round again (the owner, 4 December 2026), in a browser on the stand-in map
// (tools/stand-in-map.mjs): a player who has played the whole story gets round 2 at once; the Story tab shows
// the round, the mission drawn and the others to pick; a mission picked opens with its card; done, it pays and
// the next one opens; a mission's step makes the game a little harder.
// node tools/rounds-test.mjs (SHOTS=<folder> for screenshots)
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
  for (const phone of [false, true]) {
    const page = await browser.newPage(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, isMobile: true } : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: SHOTS ? 2 : 1 });
    const tag = phone ? 'phone' : 'desk';
    const base = server.resolvedUrls.local[0];
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline for this test' } }));
    await fakeMap(page);
    const shot = (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${tag}-${n}.png` });
    await page.goto(base);
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('3da-coached', '1');
      localStorage.setItem('3da-reno', JSON.stringify({ stage: 'done' }));
      localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 900, delivered: 120 }));
      const done = {};
      for (let n = 1; n <= 10; n++) done[n] = { day: '2026-12-01' };
      localStorage.setItem('3da-story', JSON.stringify({ v: 2, open: 11, opened: '', last: '2026-12-01', done, first: '2026-11-20', tally: { paidIn: 1, parties: 1, finds: 1 }, kinds: ['supply', 'rush', 'clean'], said: ['regulars', 'find-car', 'neighbour-welcome'], inbox: [], pending: [], turn: 0, sofar: [], offered: {}, played: { 'find-car': '2026-12-01' } }));
    });
    await page.goto(base);
    await page.locator('#start .places button').first().click();
    await page.locator('#btn-anyway').click({ timeout: 30000 });
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();

    console.log(`${tag}: round 2 begins at once for a player through the story`);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('3da-story')).round?.n === 2, null, { timeout: 20000 });
    let st = await page.evaluate(() => JSON.parse(localStorage.getItem('3da-story')));
    assert.equal(st.round.deck.length, 6);
    assert.equal(st.open, st.round.deck[0]);
    assert.ok(st.cities.length >= 1, 'the city played in is kept');

    console.log(`${tag}: the Story tab shows the round, the mission drawn and the others`);
    await page.evaluate(() => { game.run.over = true; story.host.openStory(); });
    await page.waitForTimeout(500);
    const pane = await page.locator('#pane-story').innerText();
    assert.match(pane, /Round 2 · 0 of 6 played/i);
    assert.match(pane, /To play/);
    assert.match(pane, /all 10 chapters played/);
    await shot('1-story-tab');

    console.log(`${tag}: another mission picked: its card, then it opens`);
    const other = st.round.deck.includes(2) && st.open !== 2 ? 2 : st.round.deck.find((m) => m !== st.open);
    await page.locator('#pane-story ol.chapters li').filter({ hasText: other === 2 ? 'Making rent' : '' }).nth(other === 2 ? 0 : 1).click();
    await page.waitForFunction(() => !document.querySelector('#mission').hidden, null, { timeout: 10000 });
    await shot('2-pick-card');
    const kicker = await page.locator('#mission').innerText();
    assert.match(kicker, /Round 2 ·/i);
    await page.locator('#btn-mission-yes').click();
    await page.waitForTimeout(500);
    st = await page.evaluate(() => JSON.parse(localStorage.getItem('3da-story')));
    assert.equal(st.open, other);
    assert.equal(st.round.deck[0], other);

    console.log(`${tag}: mission 2 done by a run that scores the sum: it pays, and the next one opens`);
    await page.evaluate(() => story.startPick(2));
    const cash0 = await page.evaluate(() => game.cash + (homes?.mine().saved ?? 0));
    await page.evaluate(() => { story.runEnded(1300); story.look(); });
    await page.waitForTimeout(300);
    st = await page.evaluate(() => JSON.parse(localStorage.getItem('3da-story')));
    assert.deepEqual(st.round.done, [2]);
    assert.notEqual(st.open, 2);
    const cash1 = await page.evaluate(() => game.cash + (homes?.mine().saved ?? 0));
    assert.equal(cash1 - cash0, 170, 'round 2 pays $170 a mission');
    await page.waitForTimeout(1500);
    await shot('3-mission-done');

    console.log(`${tag}: a step harder: the car to find is further off, the party's clock shorter`);
    await page.evaluate(() => story.startPick(9));
    await page.waitForTimeout(800);
    assert.equal(await page.evaluate(() => game.hard.find), 1.08);
    await page.evaluate(() => story.startPick(6));
    await page.waitForTimeout(800);
    assert.equal(await page.evaluate(() => game.hard.party), 0.95);
    assert.equal(await page.evaluate(() => game.hard.find), 1);

    console.log(`${tag}: mission 1: a run in a city new to you, with the way to one`);
    await page.evaluate(() => story.startPick(1));
    await page.waitForTimeout(500);
    await page.evaluate(() => story.host.openStory());
    await page.waitForTimeout(500);
    const now = await page.locator('#pane-story .story-now').innerText();
    assert.match(now, /city you haven’t played yet/);
    assert.match(now, /Go to /);
    assert.equal(await page.evaluate(() => game.hard.run), 1.1);
    await shot('4-arrival');
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('ok');
} finally {
  await browser.close();
  await server.close();
}
