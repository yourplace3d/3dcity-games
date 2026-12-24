// On foot in a wood (Rio's Corcovado unless told), in snow, on an iPad: the game's own view and one straight down from
// 40 m, as the owner saw the trees in snow on 10 December 2026 and took them for rocks.
// node tools/crowns-shot.mjs <repo folder> <out folder> <label> [try words] [lat,lon]
import { createRequire } from 'node:module';
const [REPO, OUT, LABEL, TRIES = 'snow,nochristmas', AT = '-22.9519,-43.2105'] = process.argv.slice(2);
const require = createRequire(`${REPO}/package.json`);
const { createServer } = await import(`${REPO}/node_modules/vite/dist/node/index.js`);
const { chromium, devices } = require('playwright');
const server = await createServer({ root: REPO, server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], locale: 'de-DE' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline' } }));
  await page.goto(`${base}?try=classic`);
  await page.evaluate(() => { localStorage.clear(); for (const [k, v] of Object.entries({ '3da-mode': 'jobs', '3da-coached': '1', '3da-pointsnote': '1', '3da-rentnotes': '9' })) localStorage.setItem(k, v); });
  await page.goto(`${base}?try=classic,${TRIES}&n=${Math.random()}#${AT}`);
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 });
  for (let i = 0; i < 40 && !(await page.evaluate(() => game.landed)); i++) await page.waitForTimeout(2000);
  // the spot within 300 m of the player with the most trees within 14 m (found the same way in every run)
  const spot = await page.evaluate(() => {
    const g = window.game;
    const trees = g.world.signs.children.find((o) => o.name === 'trees');
    const pts = [];
    for (const mesh of trees?.children ?? []) {
      if (mesh.geometry.type !== 'CylinderGeometry') continue;
      const m = mesh.instanceMatrix.array;
      for (let k = 0; k < mesh.count; k++) pts.push([m[k * 16 + 12], -m[k * 16 + 14]]);
    }
    let best = null;
    for (const [x, y] of pts) {
      if (Math.hypot(x - g.me.x, y - g.me.y) > 300) continue;
      let n = 0;
      for (const [ox, oy] of pts) if (Math.hypot(ox - x, oy - y) < 14) n++;
      if (!best || n > best.n) best = { x, y, n };
    }
    return { best, trees: pts.length };
  });
  console.log(LABEL, JSON.stringify(spot));
  if (spot.best) {
    // a step beside the trunk, where the player is pushed to anyway
    await page.evaluate(([x, y]) => Object.assign(game.me, { x: x + 1.5, y }), [spot.best.x, spot.best.y]);
  }
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/${LABEL}.png` });
  // and straight down from 40 m over the spot, as the owner's picture looks
  if (spot.best) {
    await page.evaluate(([x, y]) => (game.director = () => ({ x, y, h: 40, tilt: 0, yaw: Math.PI / 2 })), [spot.best.x, spot.best.y]);
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `${OUT}/${LABEL}-down.png` });
  }
  console.log(LABEL, 'errors', JSON.stringify(errors.slice(0, 3)));
} finally { await browser.close(); await server.close(); }
