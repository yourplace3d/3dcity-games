// The cars on a real street, through the game's own camera: after (shapes) and before (`?try=boxcars`). From the repository:
//   node tools/car-street.mjs <out folder> Berlin=52.4986,13.4030 ...
// In each place a row of every kind stands on the streets near the start (the same row before and after: the
// places are drawn with a fixed seed), and the game's camera looks at it: <name>-<after|before>-play.png from
// 45 m straight down, -lean.png leaned back from 30 m. Prints the draw calls of a frame, and the cars' share of them.
// MIX=1: instead, 18 cars of the place's own traffic (`carRegions.ts`): its saloons and vans, 45 to 18 as the game
// draws them (its buses, police and sports cars are the same everywhere), where the game's moving traffic was taken
// away (parked cars stay: they are the place's too), and the camera higher: <name>-mix-play.png, -mix-lean.png (and <name>-before-mix-*.png for the boxes).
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
const ROW = [
  ['sedan', { colour: '#c8362e' }],
  ['sport', { colour: '#2f6fb5' }],
  ['van', { colour: '#e8e6df' }],
  ['police', {}],
  ['sedan', { colour: '#efe6c8', look: 'convertible' }],
  ['sedan', { colour: '#1b1d21', look: 'limo', len: 6.2 }],
  ['sport', { colour: '#1f4d3a', look: 'coupe' }],
  ['sedan', { colour: '#9cc3d5', look: 'round', len: 3.7 }],
  ['van', { colour: '#d9782d', look: 'truck', len: 6.9 }],
  ['sport', { colour: '#e8c21a', look: 'roadster' }],
  ['bus', {}],
  ['sedan', { colour: '#3f8f5a' }],
];
try {
  for (const p of places) {
    const [name, at] = p.split('=');
    for (const tag of (process.env.ONLY ?? 'after,before').split(',')) {
      const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
      page.setDefaultTimeout(240000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline' } }));
      await page.goto(`${base}?check=1&try=classic,nosnow${tag === 'before' ? ',boxcars' : ''}#${at}`);
      await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 });
      await page.waitForTimeout(1500);
      await page.addStyleTag({ content: '.card, #sale, .sale, .tour, #tour, .toast { display: none !important; }' });
      const mixed = !!process.env.MIX;
      const where = await page.evaluate(async ([fixed, mixed]) => {
        const g = window.game;
        const w = g.world;
        // a seeded draw, so the row stands in the same places before and after
        // mulberry32: the plain multiply-by-16807 draw leans hard on its first numbers from a small seed
        let s = 12345;
        const rnd = () => {
          s = (s + 0x6d2b79f5) | 0;
          let t = Math.imul(s ^ (s >>> 15), 1 | s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
        const [px, py] = g.pos();
        const placed = [];
        let row = fixed;
        if (mixed) {
          // only the drawn cars and the parked ones: the game's moving traffic goes
          for (const c of [...g.cars]) if (c.driver === 'ai' || c.driver === 'cop') g.remove(c);
          // the place's own traffic, drawn as the game draws it (`Game.spawnTraffic`, `Game.regional`)
          const { carMixAt, trafficLook } = await import('/src/game/carRegions.ts');
          const at = w.proj.toLngLat(0, 0);
          const m = carMixAt(at.lat, at.lon);
          row = [];
          for (let i = 0; i < 18; i++) {
            const kind = rnd() < 45 / 63 ? 'sedan' : 'van';
            const pick = trafficLook(kind, m, rnd);
            row.push([kind, { look: pick.look, ...(pick.colour ? { colour: pick.colour } : {}) }]);
          }
        }
        for (const [kind, make] of row) {
          for (let t = 0; t < 40; t++) {
            const p = w.roads.randomPlace('traffic', px, py, 4, mixed ? 24 + t : 40, rnd);
            if (!p) continue;
            const [x, y] = w.roads.lanePoint(p, 2.2);
            if (placed.some(([qx, qy]) => Math.hypot(qx - x, qy - y) < (kind === 'bus' ? 13 : mixed ? 6.5 : 7.5))) continue;
            const [hx, hy] = w.roads.heading(p);
            const c = g.place(kind, x, y, Math.atan2(hy, hx), make);
            placed.push([x, y]);
            (window.drawn ??= []).push(c);
            break;
          }
        }
        return [px, py];
      }, [ROW, mixed]);
      const shots = mixed ? [['mix-play', 50, 0], ['mix-lean', 38, 0.95]] : [['play', 45, 0], ['lean', 30, 0.9]];
      for (const [view, h, tilt] of shots) {
        await page.evaluate(([x, y, h, tilt, mixed]) => {
          const g = window.game;
          g.director = (dt, f) => ({ ...f, x, y, h, tilt, yaw: Math.PI / 2 });
          // traffic that drove in since goes again
          if (mixed) for (const c of [...g.cars]) if (c.driver === 'ai' || c.driver === 'cop') g.remove(c);
        }, [...where, h, tilt, mixed]);
        await page.waitForTimeout(1800);
        await page.screenshot({ path: `${OUT}/${name}-${mixed && tag === 'after' ? '' : `${tag}-`}${view}.png` });
      }
      const calls = await page.evaluate(() => {
        const g = window.game;
        let meshes = 0;
        for (const c of g.cars) c.mesh.traverse((o) => { if (o.isMesh) meshes++; });
        return { frame: g.renderer.info.render.calls, triangles: g.renderer.info.render.triangles, cars: g.cars.length, carMeshes: meshes };
      });
      console.log(`${name} ${tag}: draw calls in a frame ${calls.frame}, triangles ${calls.triangles}; ${calls.cars} cars made of ${calls.carMeshes} meshes`);
      if (errors.length) console.log('  errors', errors.slice(0, 3));
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
