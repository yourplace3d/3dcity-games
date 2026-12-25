// The three things taken from Svrljig Auto Theft (2 December 2026), in a browser on the stand-in map
// (tools/stand-in-map.mjs): the first flat's clock under the cash, the pay over each package's ring, and a
// package for a place of a kind ("Flour for the bakery"). The stand-in map has no shops, so a row of
// bakeries is put into the loaded square by hand before the packages are laid.
// node tools/takeaways-test.mjs (SHOTS=<folder> for screenshots, LANG2=de for German, PHONE=1 for a phone)
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { fakeMap } from './stand-in-map.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const lang = process.env.LANG2 || 'en';
const phone = !!process.env.PHONE;
const page = await browser.newPage({ ...(phone ? devices['iPhone 13'] : { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 }), locale: lang === 'de' ? 'de-DE' : 'en-GB' });
const base = server.resolvedUrls.local[0];
page.on('pageerror', (e) => console.log('ERR', e.message));
await fakeMap(page);
const tag = `${phone ? 'phone' : 'desk'}-${lang}`;
const shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${tag}-${n}.png` });
// a plain run whatever the day: until 26 December a visit begins with the Christmas run, which lays no rings
await page.goto(`${base}?try=classic,nochristmas`);
await page.waitForTimeout(1000);
await page.locator('#start .places button').first().click();
await page.locator('#btn-anyway').click({ timeout: 30000 });
await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
await page.waitForTimeout(5000);
if (await page.locator('#coach-skip').isVisible()) await page.locator('#coach-skip').click();
// bakeries along every street near the start, then fresh packages
await page.evaluate(() => {
  const g = window.game;
  const places = g.world.places;
  for (let x = -700; x <= 700; x += 30) for (let y = -700; y <= 700; y += 30) places.push({ kind: 'bakery', x, y });
  const c = g.cars.filter((c) => c.driver === 'none').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
  g.seat(c);
  for (const m of g.pickups.splice(0)) g.scene.remove(m.mesh);
});
// one ring: this player has never delivered, and their first package waits alone, a short way on (`firstDelivery.ts`)
await page.waitForFunction(() => window.game.pickups.length >= 1, null, { timeout: 30000 });
// drive a little way, so the clock has run and the rings are in the picture
await page.waitForTimeout(4000);
const line = await page.textContent('#movein');
console.log('move-in line:', line, '| hidden', await page.locator('#movein').isHidden());
assert.ok(!(await page.locator('#movein').isHidden()), 'the first flat’s clock shows under the cash');
assert.match(line, lang === 'de' ? /Eigene Wohnung in \d:\d\d/ : /Own flat in \d:\d\d/);
const tags = await page.evaluate(() => [...document.querySelectorAll('#tags div')].filter((d) => !d.hidden).map((d) => d.textContent));
const plans = await page.evaluate(() => window.game.pickups.map((m) => m.plan?.pay ?? null));
console.log('tags over rings:', tags, 'planned pays:', plans);
assert.ok(plans.every((p) => p !== null), 'every package of the run has its drop-off and pay');
// look down on the rings: put the car a little way off the nearest one
await page.evaluate(() => {
  const g = window.game;
  const m = g.pickups[0];
  const [x, y] = g.world.proj.toLocal(m.at.lon, m.at.lat);
  Object.assign(g.car, { x: x - 15, y, th: 0, vx: 0, vy: 0 });
});
await page.waitForTimeout(2500);
const near = await page.evaluate(() => [...document.querySelectorAll('#tags div')].filter((d) => !d.hidden).map((d) => d.textContent));
console.log('tags in sight:', near);
assert.ok(near.length >= 1, 'a ring in the picture has its pay over it');
await shot('1-pay-over-ring');
// take it: through the ring
const pay = await page.evaluate(() => {
  const g = window.game;
  const m = g.pickups[0];
  const [x, y] = g.world.proj.toLocal(m.at.lon, m.at.lat);
  Object.assign(g.car, { x, y, vx: 0, vy: 0 });
  return m.plan.pay;
});
await page.waitForTimeout(800);
const toast = await page.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '));
const job = await page.textContent('#job');
console.log('toast:', toast, '| job line:', job, '| tag said', pay);
assert.match(job, lang === 'de' ? /Mehl|Hefe|Butter/ : /Flour|Yeast|Butter/);
assert.match(toast, lang === 'de' ? /für die Bäckerei an Bord/ : /for the bakery on board/);
assert.ok(job.includes(String(pay)), 'the job pays what its ring said');
await shot('2-cargo-on-board');
// the clock stays when the page is opened again
await page.waitForFunction(() => JSON.parse(localStorage.getItem('3da-movein') ?? '{}').s > 1, null, { timeout: 60000 });
console.log('kept:', await page.evaluate(() => localStorage.getItem('3da-movein')));
await browser.close();
await server.close();
console.log('ok');
