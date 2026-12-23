// Pictures of the game's buttons on the stand-in map, as a touch screen shows them: the start card, the
// game, the menu and the big map. node tools/buttons-shot.mjs <out folder> [ipad|phone] [query]
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [OUT, KIND = 'ipad', QUERY = ''] = process.argv.slice(2);
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const device = KIND === 'phone' ? devices['iPhone 13'] : { ...devices['iPad (gen 7) landscape'], viewport: { width: 1180, height: 820 } };
  const page = await browser.newPage({ ...device, locale: 'en-GB' });
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline' } }));
  await fakeMap(page);
  const base = server.resolvedUrls.local[0];
  // the game takes a touch screen from the pointer events, and a script's clicks come as a mouse's
  const touch = () => page.evaluate(() => document.body.classList.add('touch'));
  const q = QUERY ? `?${QUERY}` : '';
  await page.goto(`${base}${q}`);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('3da-coached', '1'); localStorage.setItem('3da-mode', 'jobs'); });
  await page.goto(`${base}${q}`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/${KIND}-1-start.png` });
  await page.locator('#start .places button').first().click();
  await page.locator('#btn-anyway').click({ timeout: 60000 });
  await page.screenshot({ path: `${OUT}/${KIND}-2-thin.png` });
  await page.locator('#btn-anyway').click({ timeout: 60000 }).catch(() => {});
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(4000);
  // in a car, so the brake and the action button both show
  await page.evaluate(() => {
    const g = window.game;
    const c = g.cars.filter((c) => c.driver === 'none').sort((a, b) => Math.hypot(a.x - g.me.x, a.y - g.me.y) - Math.hypot(b.x - g.me.x, b.y - g.me.y))[0];
    if (c) g.seat(c);
  });
  await page.waitForTimeout(1500);
  await touch();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${KIND}-3-play.png` });
  await page.locator('#btn-menu').click();
  await page.waitForTimeout(700);
  await touch();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${KIND}-4-menu.png` });
  await page.locator('#btn-continue').click();
  await page.waitForTimeout(500);
  await page.locator('#minimap').click();
  await page.waitForTimeout(900);
  await touch();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${KIND}-5-map.png` });
  console.log('errors', errors);
} finally {
  await browser.close();
  await server.close();
}
