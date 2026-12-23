// Pictures of the cars (`src/game/carBody.ts`), before and after, from the showroom page (`tools/car-show/`). From the repository:
//   node tools/car-shots.mjs <out folder> [views…]
// Views: tiles (every car, one to a tile, from in front and above), top (the cars from straight above at the game's
// height), near (the same from 22 m), long (bus, tram and train from above); newtiles and newtop, traffic's new
// bodies (`carRegions.ts`) in tiles and from 26 m above; low and newlow, the tiles from about a person's eyes; mix, 20 cars drawn from the table in each of four cities. Each is taken after (shapes) and
// before (`?try=boxcars`): <view>-after.png, <view>-before.png.
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const [OUT, ...asked] = process.argv.slice(2);
const views = asked.length ? asked : ['tiles', 'top', 'near', 'long'];
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const asked of views) {
    // a view of its own: name:query, as `pick:view=tiles&set=new&from=low&pick=0,1,3,4`
    const [v, own] = asked.includes(':') ? asked.split(/:(.*)/) : [asked, null];
    for (const tag of (process.env.ONLY ?? 'after,before').split(',')) {
      const [w, h] = own || ['tiles', 'newtiles', 'mix', 'low', 'newlow'].includes(v) ? [1600, 1000] : [1400, 900];
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const view = { near: 'top&height=22', newtiles: 'tiles&set=new', newtop: 'top&set=new&height=26', low: 'tiles&from=low', newlow: 'tiles&set=new&from=low' }[v] ?? v;
      await page.goto(`${base}tools/car-show/index.html?${own ?? `view=${view}`}&w=${w}&h=${h}${tag === 'before' ? '&try=boxcars' : ''}`);
      await page.waitForFunction(() => window.shown, null, { timeout: 120000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}/${v}-${tag}.png` });
      if (errors.length) console.log(v, tag, 'errors', errors);
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
