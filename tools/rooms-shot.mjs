// Pictures of the rooms behind the windows on the stand-in map, before (`?try=norooms`) and after, on a phone and an
// iPad: the play view and a lower one. node tools/rooms-shot.mjs <out folder> [Hamburg]
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [OUT, CITY = 'Hamburg'] = process.argv.slice(2);
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const base = server.resolvedUrls.local[0];
try {
  for (const [name, device] of [['phone', devices['iPhone 13']], ['ipad', devices['iPad Pro 11 landscape']]]) {
    for (const [label, tri] of [['before', 'norooms'], ['after', 'rooms']]) {
      const ctx = await browser.newContext({ ...device });
      const page = await ctx.newPage();
      page.setDefaultTimeout(180000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline' } }));
      await fakeMap(page);
      await page.goto(`${base}?try=classic`);
      await page.evaluate(() => { localStorage.clear(); localStorage.setItem('3da-mode', 'jobs'); localStorage.setItem('3da-coached', '1'); });
      await page.goto(`${base}?try=classic,${tri},nosnow&n=${Math.random()}#${CITY}`);
      await page.locator('#btn-anyway').click({ timeout: 60000 });
      await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 120000 });
      for (let i = 0; i < 20 && !(await page.evaluate(() => game.landed)); i++) await page.waitForTimeout(2000);
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `${OUT}/${name}-play-${label}.png` });
      // leaned back, looking up the street at the fronts across it (north of the player), then at a slant
      const shots = [['low', 70, 0.95, 0], ['slant', 55, 1.05, 0.6]];
      for (const [tag, h, tilt, turn] of shots) {
        await page.evaluate(([h, tilt, turn]) => {
          const x = game.me.x, y = game.me.y + 55;
          game.director = (dt, f) => ({ x, y, h, tilt, yaw: Math.PI / 2 + turn });
        }, [h, tilt, turn]);
        await page.waitForTimeout(3500);
        await page.screenshot({ path: `${OUT}/${name}-${tag}-${label}.png` });
      }
      console.log(name, label, 'errors', errors.slice(0, 3));
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
