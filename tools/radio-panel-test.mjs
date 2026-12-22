// The radio on a phone, on the stand-in map (tools/stand-in-map.mjs): with FM on, the lit FM button is all
// that stays on the screen. The tuner shows on the tap that switches FM on, shuts by itself, shows again on a
// tap on FM, gets out of the way at a touch on the street, and a tap on FM while it shows switches the radio
// off. Upright at 390×844 and 360×740, in German (the longest words).
// node tools/radio-panel-test.mjs (SHOTS=<folder> keeps a picture of each step)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.SHOTS || '';
/** as `OPEN_MS` in src/radio/drawer.ts */
const OPEN_MS = 4500;
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 740 }]) {
    const ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true, locale: 'de-DE', deviceScaleFactor: SHOTS ? 2 : 1 });
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // every request off the page's own server is answered by the stand-in map: nothing is counted or saved
    await fakeMap(page);
    await page.goto(base + '?try=christmas');
    await page.waitForTimeout(1000);
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true })));
    await page.locator('#start .places button').first().tap();
    await page.locator('#btn-anyway').tap({ timeout: 30000 });
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
    for (let i = 0; i < 10 && !(await page.evaluate(() => !!game.car)); i++) {
      if (await page.locator('#btn-action').isVisible()) await page.locator('#btn-action').tap().catch(() => {});
      await page.waitForTimeout(1000);
    }
    assert.equal(await page.evaluate(() => !!game.car), true, 'in the car');
    const shot = (n) => SHOTS && page.screenshot({ path: `${SHOTS}/radio-${viewport.width}-${n}.png` });
    /** what of the HUD can be seen, and how much of the screen it covers */
    const hud = () => page.evaluate(() => {
      const seen = [...document.querySelectorAll('#hud .panel, #hud button, #minimap, #coach, #touch button')].filter((e) => {
        const r = e.getBoundingClientRect();
        return !e.hidden && e.offsetParent && r.width > 0 && r.height > 0 && !e.closest('#radio-bar');
      }).map((e) => e.id || e.className);
      const bar = document.getElementById('radio-bar');
      const r = bar.getBoundingClientRect();
      return { seen, bar: !bar.hidden && r.height > 0, area: Math.round(r.width * r.height), on: document.body.classList.contains('radio-on'), lit: document.getElementById('btn-radio').classList.contains('on') };
    });
    const fm = page.locator('#btn-radio');
    const before = await hud();
    assert.equal(before.bar, false, 'no tuner before FM');
    await shot('0-off');

    await fm.tap();
    await page.waitForFunction(() => document.body.classList.contains('radio-on'));
    const opened = await hud();
    assert.deepEqual([opened.bar, opened.on, opened.lit], [true, true, true], 'the tap that switches FM on shows the tuner');
    await shot('1-switched-on');
    await page.waitForTimeout(OPEN_MS + 600);
    const playing = await hud();
    assert.deepEqual([playing.bar, playing.on, playing.lit], [false, true, true], 'the tuner shuts by itself and the radio plays on');
    // (the carol's line of a Christmas run goes while the radio plays, so there can be one thing fewer)
    assert.deepEqual(playing.seen.filter((id) => !before.seen.includes(id)), [], 'with FM on, nothing more is on the screen than before');
    await shot('2-playing');

    await fm.tap();
    assert.deepEqual([(await hud()).bar, (await hud()).on], [true, true], 'a tap on FM shows the tuner again, the radio plays on');
    const station = await page.locator('#radio-bar b').textContent();
    await page.locator('#radio-bar .next').tap();
    await page.waitForFunction((was) => document.querySelector('#radio-bar b').textContent !== was, station);
    assert.equal((await hud()).bar, true, 'the tuner stays while its buttons are used');
    await shot('3-tuner');
    // a touch on the street, where a thumb steers
    await page.touchscreen.tap(90, viewport.height - 260);
    await page.waitForTimeout(100);
    assert.deepEqual([(await hud()).bar, (await hud()).on], [false, true], 'a touch elsewhere shuts the tuner, the radio plays on');

    await fm.tap();
    assert.equal((await hud()).bar, true);
    await fm.tap();
    const off = await hud();
    assert.deepEqual([off.bar, off.on, off.lit], [false, false, false], 'a tap on FM while the tuner shows switches the radio off');
    assert.deepEqual(errors, []);
    console.log(`${viewport.width}×${viewport.height}: FM on leaves ${playing.seen.length} things on the screen (${before.seen.length} before it); the open tuner covered ${opened.area} px² of ${viewport.width * viewport.height}`);
    await ctx.close();
  }
  console.log('The tuner shows on a tap and shuts by itself on both phone sizes.');
} finally {
  await browser.close();
  await server.close();
}
