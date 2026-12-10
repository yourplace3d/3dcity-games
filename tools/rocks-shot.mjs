// Pictures of the rocks (`src/game/rocks.ts`) on real map tiles, with them and without (`?try=norocks`): the game's
// own view where the player starts, a look from straight above and a leaned-back one where the rocks stand
// thickest near the start. Prints how many rocks a square has, their triangles, and the time to place and build
// them. On a phone-sized screen by default (PHONE=0 for a desk's); SNOW=1 for Christmas snow.
// node tools/rocks-shot.mjs <out folder> [name=lat,lon ...]
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [OUT, ...given] = process.argv.slice(2);
const PLACES = (given.length ? given : ['furka=46.5725,8.4153', 'algarve=37.0803,-8.6694', 'rio=-22.9492,-43.1545', 'hamburg=53.5511,9.9937']).map((p) => {
  const [name, at] = p.split('=');
  return [name, ...at.split(',').map(Number)];
});
const SNOW = process.env.SNOW === '1';
const PHONE = process.env.PHONE !== '0';
const ONLY = process.env.ONLY; // "rocks" or "norocks": one of the two
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const base = server.resolvedUrls.local[0];
try {
  for (const [name, lat, lon] of PLACES) {
    // where the camera looks is found with the rocks in, and kept for the picture without them
    let spot = null;
    let street = null;
    for (const label of ['rocks', 'norocks'].filter((l) => !ONLY || l === ONLY)) {
      const ctx = await browser.newContext(PHONE ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      page.setDefaultTimeout(240000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline' } }));
      await page.goto(base);
      await page.evaluate(() => { localStorage.clear(); for (const [k, v] of Object.entries({ '3da-mode': 'jobs', '3da-coached': '1', '3da-pointsnote': '1', '3da-rentnotes': '9' })) localStorage.setItem(k, v); });
      const tries = [SNOW ? 'snow' : 'nosnow', 'nochristmas', ...(label === 'norocks' ? ['norocks'] : [])];
      await page.goto(`${base}?try=${tries.join(',')}&n=${Math.random()}#${lat},${lon}`);
      // a place with few houses asks first whether to play there anyway
      const started = await Promise.race([
        page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 }).then(() => 'play'),
        page.locator('#btn-anyway').click({ timeout: 240000 }).then(() => 'anyway').catch(() => 'none'),
      ]);
      if (started !== 'play') await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 });
      for (let i = 0; i < 40 && !(await page.evaluate(() => game.landed)); i++) await page.waitForTimeout(2000);
      await page.waitForTimeout(2500);
      const info = await page.evaluate(() => ({ place: document.querySelector('#arrive-place')?.textContent, rocks: game.world.model.rocks ?? null, trees: game.world.model.treeCount ?? null, me: game.pos().map(Math.round) }));
      console.log(name, label, JSON.stringify(info), 'errors', JSON.stringify(errors.slice(0, 3)));
      await page.screenshot({ path: `${OUT}/${name}-play-${label}.png` });
      if (label === 'rocks') {
        // the 60 m circle with the most rocks in it within 650 m of the player
        spot = await page.evaluate(() => {
          const group = game.world.signs.children.find((o) => o.name === 'rocks');
          if (!group) return null;
          const pts = [];
          for (const mesh of group.children) {
            if (mesh.geometry.getAttribute('color') === undefined) continue; // the shade
            for (let k = 0; k < mesh.count; k++) pts.push([mesh.instanceMatrix.array[k * 16 + 12], -mesh.instanceMatrix.array[k * 16 + 14], mesh.instanceMatrix.array[k * 16]]);
          }
          const [mx, my] = game.pos();
          let best = null;
          for (const [x, y] of pts) {
            if (Math.hypot(x - mx, y - my) > 650) continue;
            let n = 0;
            for (const [ox, oy, w] of pts) if (Math.hypot(ox - x, oy - y) < 60) n += 1 + w / 4;
            if (!best || n > best.n) best = { x, y, n };
          }
          // and the spot on a street with the most rocks beside it, for the game's own view
          let road = null;
          for (const l of game.world.roads.lines) {
            if (!l.drive || l.tunnel || l.bridge) continue;
            for (const [x, y] of l.pts) {
              // not so far out that the game would load the next square around the player
              if (Math.hypot(x, y) > 400) continue;
              let n = 0;
              // within the game's own view of someone on foot there
              for (const [ox, oy, w] of pts) if (Math.abs(ox - x) < 22 && Math.abs(oy - y) < 40) n += 1 + w / 4;
              if (n > 1 && (!road || n > road.n)) road = { x, y, n };
            }
          }
          return { best, road };
        }).then((r) => { street = r?.road ?? null; return r?.best ?? null; });
      }
      const at = spot ?? { x: info.me[0], y: info.me[1] };
      for (const [tag, h, tilt, dy] of [['above', 150, 0, 0], ['low', 60, 0.95, -55]]) {
        await page.evaluate(([x, y, h, tilt]) => (game.director = () => ({ x, y, h, tilt, yaw: Math.PI / 2 })), [at.x, at.y + dy, h, tilt]);
        await page.waitForTimeout(4000);
        await page.screenshot({ path: `${OUT}/${name}-${tag}-${label}.png` });
      }
      await page.evaluate(() => (game.director = null));
      if (street) {
        // the player stood there: the game's own camera, as on any street
        await page.evaluate(([x, y]) => Object.assign(game.me, { x, y }), [street.x, street.y]);
        await page.waitForTimeout(5000);
        await page.screenshot({ path: `${OUT}/${name}-street-${label}.png` });
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
