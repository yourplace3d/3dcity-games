// Pictures of places on real tiles: the play view, and straight down from 160 m and 380 m, with the roof and height
// counts. For the village roofs (`LocalColours.house`). From the repository:
//   node tools/village-shot.mjs <out folder> AltenmarktAlz=48.0006,12.5378 AltenmarktPongau=47.3828,13.4199 ...
// TRY=noroofsquares (or any of the game's `?try=` words, comma-separated) to take pictures with them.
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const [OUT, ...places] = process.argv.slice(2);
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
try {
  for (const p of places) {
    const [name, at] = p.split('=');
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(180000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline' } }));
    await page.goto(`${base}?check=1&try=classic${process.env.TRY ? `,${process.env.TRY}` : ''}#${at}`);
    await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 180000 });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/${name}-play.png` });
    for (const [h, tag] of [[160, 'above'], [380, 'high']]) {
      await page.evaluate((h) => { const g = window.game; const [x, y] = g.pos(); g.director = (dt, f) => ({ ...f, x, y, h, tilt: 0 }); }, h);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${name}-${tag}.png` });
    }
    const info = await page.evaluate(() => ({ counts: window.game.world.model.roofCounts, heights: window.game.world.model.heightCounts }));
    console.log(name, JSON.stringify(info), 'errors', errors.slice(0, 2));
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
