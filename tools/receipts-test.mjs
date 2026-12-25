// npm run build && CHROME=/usr/bin/chromium node tools/receipts-test.mjs [dist]
// Use only the compiled files, a stand-in map and a throwaway player's inventory.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fakeMap } from './stand-in-map.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(process.argv[2] ?? 'dist');
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({
    locale: 'en-US', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await fakeMap(page);
  await page.route('**/*.supabase.co/**', r => r.fulfill({ status: 503, json: { message: 'Test offline' } }));
  await page.route('http://127.0.0.1/**', r => {
    const { pathname } = new URL(r.request().url());
    const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    return path.startsWith(root + sep) && existsSync(path) ? r.fulfill({ path }) : r.fulfill({ status: 404, body: '' });
  });
  await page.goto('http://127.0.0.1/?try=classic,nochristmas');
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 40000 });
  await page.waitForFunction(() => window.game?.world && window.garage && window.homes?.world === game.world &&
    document.body.dataset.screen === 'play', null, { timeout: 85000 });
  const result = await page.evaluate(() => {
    game.held = true;
    game.render = false;
    const h = { id: 'lost', street: 'Test', lat: 49, lon: 11, paid: 2700, kind: 'house', at: 10 };
    homes.homes.homes = [{ ...h, id: 'kept' }, h];
    game.cash = 999999;
    homes.saved = 0;
    homes.lose([h]);
    const refund = [game.cash, JSON.parse(localStorage.getItem('3da-bank')).saved, homes.homes.homes.length];

    garage.keep({ ...garage.garage, cars: [{ id: 581, kind: 'sedan', colour: '#336699', at: 1, lat: 49, lon: 11 }] });
    function sell() {
      const buttons = [];
      for (let i = 0; i < 2; i++) {
        garage.draw(garage.spots[0], garage.garage.cars, 0);
        const button = document.querySelector('#forsale .kept button.sell');
        buttons.push(button.textContent);
        button.click();
      }
      return { buttons, cash: game.cash, kept: JSON.parse(localStorage.getItem('3da-garage')).cars.length };
    }
    const blocked = sell();
    game.cash = 999900;
    const sold = sell();

    let receipt;
    game.arrived = (_x, _y, text) => { receipt = text; };
    game.cash = 999999;
    game.job = { to: { mesh: game.scene, at: { lat: 49, lon: 11 } }, kind: 'plain', pay: 180, left: 30, hp0: 100 };
    game.local = () => game.pos();
    game.order = null;
    game.jobs(0);
    return { refund, blocked, sold, delivery: [game.cash, receipt] };
  });
  console.log(result);
  assert.deepEqual(errors, []);
  assert.deepEqual(result.refund, [1000000, 2699, 1]);
  for (const sale of [result.blocked, result.sold]) {
    assert.equal(sale.buttons[0], 'Sell $100');
    assert.match(sale.buttons[1], /^Really sell/);
  }
  assert.equal(result.blocked.cash, 1000000);
  assert.equal(result.blocked.kept, 1);
  assert.equal(result.sold.cash, 1000000);
  assert.equal(result.sold.kept, 0);
  assert.deepEqual(result.delivery, [1000000, '+$1']);
} finally {
  await browser.close();
}
