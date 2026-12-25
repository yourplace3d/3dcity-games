// CHROME=/usr/bin/chromium node tools/save-story-test.mjs
// A throwaway player buys the first flat. Fulfil every server call locally, including save retries.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const preview = !!process.env.VITE_PREVIEW;
try {
  const page = await browser.newPage({
    viewport: { width: 613, height: 519 }, hasTouch: true, isMobile: true, locale: 'en-US', serviceWorkers: 'block',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(75000);
  if (!process.env.REAL_MAP) await fakeMap(page);
  let attempts = 0;
  await page.route('**/*.supabase.co/**', route => {
    if (route.request().url().endsWith('/save_put') && route.request().method() === 'POST' && ++attempts > 1)
      return route.fulfill({ json: new Date().toISOString() });
    return route.fulfill({ status: 503, json: { message: 'Test offline' } });
  });
  const shot = async name => {
    if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/' + name + '.png'});
  };
  const inView = async selector => {
    const b = await page.locator(selector).boundingBox();
    const { width, height } = page.viewportSize();
    assert.ok(b && b.y >= 0 && b.y + b.height <= height && b.x >= 0 && b.x + b.width <= width,
      selector + ' out of view ' + JSON.stringify(b));
  };
  const base = server.resolvedUrls.local[0];
  await page.goto(`${base}?try=classic`);
  assert.ok(await page.locator('#btn-resume').isHidden());
  await page.evaluate(() => {
    localStorage.setItem('3da-coached','1');
    localStorage.setItem('3da-mode','jobs');
    localStorage.setItem('3da-route','1');
    localStorage.setItem('drive-it-3d', JSON.stringify({cash:810, delivered:3}));
  });
  await page.goto(base + '?try=classic,nochristmas#49.45379,11.07449');
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play' ||
    document.querySelector('#btn-anyway')?.offsetParent);
  if (await page.locator('#btn-anyway').isVisible()) await page.tap('#btn-anyway');
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play');
  await page.evaluate(() => { game.render = false; });
  await page.waitForFunction(() => game.landed);
  await page.touchscreen.tap(309,210);
  await page.tap('#home-lead');
  await page.tap('#btn-mission-yes');
  await page.waitForFunction(() => homes.area?.lots.length);
  const home = await page.evaluate(() => {
    // Bypass only the building ownership request. Use the actual first-home purchase and welcome.
    const lot = homes.area.lots[0];
    if (!homes.complete(lot, 'flat')) throw new Error('first flat purchase');
    return [lot.id,game.cash,game.clock];
  });
  await inView('#btn-firsthome-go');
  await inView('#btn-firsthome-save');
  await shot('welcome');
  await page.tap('#btn-firsthome-save');
  await shot('form');
  assert.equal(await page.locator('body').getAttribute('data-screen'), 'play', 'Save must not take the player to city selection');
  const go = '#btn-firsthome-go';
  assert.equal(await page.textContent(go),'Continue the story');
  assert.equal(await page.locator('#cloud-form').count(),1);
  await inView('#firsthome #cloud-form input');
  await inView(go);
  for (const [width, height] of [[390,844],[740,360],[613,519]]) {
    await page.setViewportSize({width,height});
    await inView(go);
    await inView('#firsthome #cloud-form input');
    await inView('#firsthome #cloud-form button');
  }
  assert.equal(attempts,0);
  if (preview) {
    assert.match(await page.innerText('#firsthome'), /preview/i);
    assert.ok(await page.locator('#cloud-form button').isDisabled());
    assert.equal(await page.evaluate(() => localStorage.getItem('3da-save-code')),null);
  } else {
    await page.fill('#cloud-form input','Driver');
    await page.tap('#cloud-form button');
    await page.waitForFunction(() => document.getElementById('cloud-note')?.textContent.includes('didn’t go through'));
    await inView(go);
    await shot('retry');
    await page.tap('#cloud-form button');
    await page.waitForFunction(() => document.getElementById('firsthome').innerText.includes('saved online as Driver'));
    assert.equal(attempts,2);
    await shot('saved');
  }
  await inView(go);
  assert.deepEqual(await page.evaluate(() => [homes.mine().homes[0].id,game.cash,game.clock]),home);
  await page.tap(go);
  await page.waitForFunction(t => !game.held && game.clock > t, home[2]);
  assert.ok(await page.locator('#start').isHidden());
  await page.tap('#btn-menu');
  await page.tap('#tab-story');
  assert.ok(await page.locator('#pane-story').isVisible());
  await page.tap('#tab-game');
  await page.tap('#btn-city');
  await inView('#btn-resume');
  await shot('menu');
  assert.equal(await page.locator('#start #account').count(),1);
  await page.tap('#btn-resume');
  assert.equal(await page.locator('body').getAttribute('data-screen'),'play');
  assert.deepEqual(await page.evaluate(() => [homes.mine().homes[0].id,game.cash]), home.slice(0,2));
  if (!preview) {
    // A player can close the page after the first failure instead of retrying at once.
    const returning = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
    returning.on('pageerror', e => errors.push(e.message));
    await returning.route('**/*.supabase.co/**', route =>
      route.fulfill({ status: 503, json: { message: 'Test offline' } }));
    await returning.goto(`${base}?try=classic`);
    await returning.evaluate(() => {
      localStorage.setItem('3da-save-code', 'a'.repeat(40));
      localStorage.setItem('3da-save-name', 'Driver');
      localStorage.setItem('3da-save-dirty', '1');
    });
    await returning.reload();
    await returning.locator('#cloud-form input').waitFor({ state: 'attached' });
    assert.equal(await returning.inputValue('#cloud-form input'), 'Driver');
    assert.match(await returning.textContent('#cloud-note'), /pending/);
    assert.equal(await returning.locator('#cloud-link').count(), 0);
    await returning.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Same flat, balance and story, city menu returns to play. Save attempts intercepted:', attempts);
} finally {
  await browser.close();
  await server.close();
}
