// The garage's panel, on phones and on a wide screen: nothing in it reaches past its right edge, in three languages.
// Run with node tools/garage-panel-test.mjs. SHOTS=directory keeps pictures; CHROME=path another browser.
// A stand-in map, no connection to the server. The garage holds a car out with a driver, a bus that needs paint, a
// sports car (also with "Really sell?" asked), and a special car is for sale: every kind of row there is.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const { CHROME, SHOTS } = process.env;
const LANGS = Object.fromEntries(Object.entries({ en: 'en-US', de: 'de-DE', pt: 'pt-BR' }).filter(([l]) => !process.env.ONLY || process.env.ONLY.split(',').includes(l)));
const SIZES = [[320, 568], [360, 640], [390, 844], [430, 932], [568, 320], [844, 390], [932, 430], [1280, 800]];
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'error' });
let browser;
const cut = [];
try {
  await server.listen();
  if (SHOTS) await mkdir(SHOTS, { recursive: true });
  const base = server.resolvedUrls.local[0];
  browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const save = JSON.parse(await readFile(new URL('../tests/fixtures/returning/rich.json', import.meta.url)));
  const g = save['3da-garage'];
  g.cars[1] = { ...g.cars[1], kind: 'bus', colour: '#e8b923' };
  g.shown = ['convertible'];
  await Promise.all(Object.entries(LANGS).map(async ([lang, locale]) => {
    const context = await browser.newContext({
      viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, locale, serviceWorkers: 'block',
      storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage: Object.entries({ ...save, '3da-mode': 'jobs' }).map(([name, v]) => ({ name, value: typeof v === 'string' ? v : JSON.stringify(v) })) }] },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(40000);
    page.on('pageerror', (e) => console.error(lang, e.message));
    // out of the Christmas season: its run would keep the garage's own business away
    await page.clock.setSystemTime(new Date(2027, 0, 20, 15));
    await fakeMap(page);
    await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, body: '' }));
    // the game as it was: with the opening on, a game from before is first asked its question
    await page.goto(`${base}?try=classic#49.45379,11.07449`);
    await page.waitForFunction(() => document.body.dataset.screen === 'play' || !document.querySelector('#thin').hidden);
    if (await page.locator('#btn-anyway').isVisible()) await page.locator('#btn-anyway').click();
    await page.waitForFunction(() => window.game?.world && window.garage && homes.staffPeople().length > 0 && game.descent <= 0 && !game.rising);
    await page.evaluate(() => {
      document.body.classList.add('touch');
      const who = garage.free()[0], car = garage.kept()[0];
      garage.keepStaff({ ...garage.drivers(), hires: [{ car: car.id, home: who.home, name: who.name, tenancy: who.tenancy, route: garage.routes()[0], since: '2027-01-19' }] });
      const spot = garage.ownSpots()[0];
      game.seat(game.cars.find((c) => c.driver === 'none' && !c.gone));
      const n = game.world.roads.nearest(spot.x, spot.y, 60, 'traffic');
      const [x, y] = game.world.roads.point(n.line, n.s);
      Object.assign(game.car, { x, y, vx: 0, vy: 0 });
    });
    const rows = page.locator('#forsale .kept');
    await rows.first().waitFor();
    const sells = {};
    for (const sure of [false, true]) {
      if (sure) {
        await page.evaluate(() => [...document.querySelectorAll('#forsale .kept:not(.driven):not(.sale) .sell')].at(-1).click());
        await page.waitForTimeout(1200);
      }
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        const seen = await page.evaluate(() => {
          const p = document.querySelector('#forsale');
          const box = p.getBoundingClientRect(), style = getComputedStyle(p);
          const right = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
          return {
            rows: ['driven', 'sale'].map((c) => p.querySelectorAll(`.kept.${c}`).length).concat(p.querySelectorAll('.kept').length),
            past: [...p.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > right + 0.6 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => `${e.textContent.slice(0, 28)} +${Math.round(e.getBoundingClientRect().right - right)}`),
            low: [...p.querySelectorAll('.kept button')].filter((b) => b.offsetHeight < 44).length,
          };
        });
        assert.deepEqual(seen.rows, [1, 1, 4], `${lang}: every kind of row is there`);
        // a driver's name tag lies over none of it: it is away while the panel is up
        const under = await page.evaluate(() => {
          const p = document.querySelector('#forsale'), a = p.getBoundingClientRect(), t = document.querySelector('#team-hud'), b = t.getBoundingClientRect();
          const seen = !t.hidden && getComputedStyle(t).visibility !== 'hidden';
          return seen && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        });
        if (under) cut.push(`${lang} ${width}: the driver's name tag lies over the panel`);
        assert.equal(seen.low, 0, 'buttons a thumb can hit');
        // a second tap where Sell was has to meet its question, and no other button
        const now = await page.evaluate(() => {
          const row = [...document.querySelectorAll('#forsale .kept:not(.driven):not(.sale)')].at(-1), b = row.querySelector('.sell').getBoundingClientRect(), r = row.getBoundingClientRect();
          return { left: b.left - r.left, right: b.right - r.left, top: b.top - r.top, bottom: b.bottom - r.top };
        });
        if (!sure) sells[width] = now;
        else {
          const x = (sells[width].left + sells[width].right) / 2, y = (sells[width].top + sells[width].bottom) / 2;
          if (x < now.left || x > now.right || y < now.top || y > now.bottom) cut.push(`${lang} ${width}: Sell moves away from the finger as it asks`);
        }
        if (seen.past.length) cut.push(`${lang} ${width}${sure ? ', asked' : ''}: ${seen.past.join(' | ')}`);
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/garage-${lang}-${width}${sure ? '-sure' : ''}.png` });
      }
    }
    // and it is back as soon as the car has left the garage
    await page.evaluate(() => {
      const [x, y] = game.pos();
      const n = game.world.roads.nearest(x + 150, y, 120, 'traffic');
      const [tx, ty] = game.world.roads.point(n.line, n.s);
      Object.assign(game.car, { x: tx, y: ty, vx: 0, vy: 0 });
    });
    await page.locator('#forsale').waitFor({ state: 'hidden' });
    await page.locator('#team-hud .team-chip').waitFor();
    await context.close();
  }));
  assert.deepEqual(cut, [], 'nothing past the panel’s edge, Sell stays in its place, no name tag over it');
  console.log(`garage: ${Object.keys(LANGS).length} languages at ${SIZES.length} sizes, nothing cut off, Sell stays in its place, and no name tag over it`);
} finally {
  await browser?.close();
  await server.close();
}
