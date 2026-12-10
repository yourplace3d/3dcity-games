// Pictures of the tunnels' mouths and the subways' stairs in their looks (`src/game/portals.ts`), and as they were
// (`?try=plain`): from above and leaned back, at the first few of each near the square's middle. Prints which look
// each mouth has. On a phone-sized screen by default (PHONE=0 for a desk's); SNOW=1 for Christmas snow.
// node tools/looks-shot.mjs <out folder> [name=lat,lon ...]     (from a second checkout, as tools/rocks-shot.mjs)
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [OUT, ...given] = process.argv.slice(2);
const PLACES = (given.length ? given : ['schoellenen=46.6474,8.5903', 'monaco=43.7384,7.4246', 'hamburg=53.5511,9.9937']).map((p) => {
  const [name, at] = p.split('=');
  return [name, ...at.split(',').map(Number)];
});
const SNOW = process.env.SNOW === '1';
const PHONE = process.env.PHONE !== '0';
const ONLY = process.env.ONLY; // "looks" or "plain": one of the two
const MOST = Number(process.env.MOST ?? 4);
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const base = server.resolvedUrls.local[0];
try {
  for (const [name, lat, lon] of PLACES) {
    // where the camera looks is found with the looks on, and kept for the picture without them
    let spots = null;
    for (const label of ['looks', 'plain'].filter((l) => !ONLY || l === ONLY)) {
      const ctx = await browser.newContext(PHONE ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      page.setDefaultTimeout(240000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline' } }));
      await page.goto(base);
      await page.evaluate(() => { localStorage.clear(); for (const [k, v] of Object.entries({ '3da-mode': 'jobs', '3da-coached': '1', '3da-pointsnote': '1', '3da-rentnotes': '9' })) localStorage.setItem(k, v); });
      const tries = [SNOW ? 'snow' : 'nosnow', 'nochristmas', ...(label === 'plain' ? ['plain'] : [])];
      await page.goto(`${base}?try=${tries.join(',')}&n=${Math.random()}#${lat},${lon}`);
      const started = await Promise.race([
        page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 }).then(() => 'play'),
        page.locator('#btn-anyway').click({ timeout: 240000 }).then(() => 'anyway').catch(() => 'none'),
      ]);
      if (started !== 'play') await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 });
      for (let i = 0; i < 40 && !(await page.evaluate(() => game.landed)); i++) await page.waitForTimeout(2000);
      await page.waitForTimeout(2500);
      // the picture alone: nothing of the game's screen over it
      await page.addStyleTag({ content: 'body > *:not(#stage) { display: none !important; }' });
      if (!spots) {
        spots = await page.evaluate((most) => {
          // the nearest of each look, so that every look there is shows
          const near = (list, key) => {
            const seen = new Set();
            return list.filter((p) => Math.hypot(p.x, p.y) < 650).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)).filter((p) => !seen.has(key(p)) && seen.add(key(p))).slice(0, most);
          };
          let entrances = [];
          game.world.signs.traverse((o) => o.userData.entrances && (entrances = o.userData.entrances));
          const mouths = near(game.world.ribbons.userData.mouths ?? [], (m) => JSON.stringify(m.look)).map((m) => ({ tag: 'mouth', x: m.x, y: m.y, yaw: Math.atan2(m.hy, m.hx), look: Object.keys(m.look).filter((k) => m.look[k]).join('+') || 'plain' }));
          const stairs = near(entrances.filter((s) => !game.world.solids.inside(s.x, s.y)), (s) => s.style).map((s) => ({ tag: 'stairs', x: s.x, y: s.y, yaw: s.heading + Math.PI / 2, look: s.style }));
          return [...mouths, ...stairs];
        }, MOST);
      }
      const all = await page.evaluate(() => ({ mouths: (game.world.ribbons.userData.mouths ?? []).length, stairs: game.world.stops.filter((s) => s.kind === 'subway').length, rocks: game.world.model.rocks?.count ?? null }));
      console.log(name, label, JSON.stringify(all), 'shown', JSON.stringify(spots.map((s) => [s.tag, s.look, Math.round(s.x), Math.round(s.y)])), 'errors', JSON.stringify(errors.slice(0, 3)));
      for (const [i, s] of spots.entries()) {
        // from above, and leaned back looking into the tunnel (at the stairs: from their side)
        for (const [tag, h, tilt] of [['above', 38, 0], ['low', s.tag === 'mouth' ? 34 : 20, 0.85]]) {
          await page.evaluate(([x, y, h, tilt, yaw]) => (game.director = () => ({ x, y, h, tilt, yaw })), [s.x, s.y, h, tilt, s.yaw]);
          await page.waitForTimeout(3500);
          await page.screenshot({ path: `${OUT}/${name}-${s.tag}${i}-${tag}-${label}.png` });
        }
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
