// Pictures of the people in the street on the stand-in map: play view, close, straight above and from the side. node tools/people-shot.mjs <out folder> [width height scale]
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { fakeMap } from './stand-in-map.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [OUT, W = '1180', H = '820', S = '1', CITY = 'Hamburg'] = process.argv.slice(2);
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: +S });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline' } }));
  const base = server.resolvedUrls.local[0];
  await fakeMap(page);
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('3da-mode', 'jobs'); localStorage.setItem('3da-coached', '1'); });
  await page.goto(`${base}?try=classic&n=${Math.random()}#${CITY}`);
  await page.locator('#btn-anyway').click({ timeout: 60000 });
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 90000 });
  console.log('screen', await page.evaluate(() => [document.body.dataset.screen, document.querySelector('#status')?.textContent]));
  await page.screenshot({ path: `${OUT}/start.png` });
  for (let i = 0; i < 30; i++) {
    const s = await page.evaluate(() => [game.landed, game.people.length]);
    console.log(s);
    if (s[0] && s[1] >= 20) break;
    await page.waitForTimeout(2000);
  }
  // bring people near the player so the shot has some in it
  await page.evaluate(() => {
    const g = game;
    g.people.forEach((p, i) => { if (i < 10) { const a = i * 0.63; p.x = g.me.x + Math.cos(a) * (6 + i * 1.5); p.y = g.me.y + Math.sin(a) * (6 + i * 1.5); p.path = null; } });
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/play.png` });
  // close: the camera low over the player
  await page.evaluate(() => { game.director = (dt, f) => ({ ...f, h: 22, tilt: 0.5 }); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/close.png` });
  console.log(await page.evaluate(() => game.people.slice(0, 10).map((p) => [p.state, p.th.toFixed(2), (p.pose?.swing ?? 0).toFixed(2), Math.hypot(p.x - game.me.x, p.y - game.me.y).toFixed(1)])));
  // straight above one person
  await page.evaluate(() => { const p = game.people[3]; game.director = (dt, f) => ({ x: p.x, y: p.y, h: 9, yaw: f.yaw, tilt: 0 }); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/above.png` });
  await page.evaluate(() => { const p = game.people[3]; game.director = (dt, f) => ({ x: p.x, y: p.y, h: 9, yaw: f.yaw, tilt: 1.1 }); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/side.png` });
  console.log('errors', errors);
} finally {
  await browser.close();
  await server.close();
}
