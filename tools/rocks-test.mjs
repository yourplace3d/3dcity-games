// The rocks (`src/game/rocks.ts`) in a browser on real map tiles:
//  - alps: at the Furka pass rocks stand, many; none on a road, in water, in or near a building; each is solid
//    (a person standing in one is pushed out); no tree stands in one
//  - norocks: `?try=norocks` leaves them out
//  - flat: in the middle of Hamburg there is none
//  - next: the squares east and north of the Furka's hold the same rocks where they overlap (the game's own
//    `World.load`, twice): how many are in both, near the squares' edges and where a player is when the game
//    changes squares, and how far apart the two stand
//  - snow: at Christmas the rocks' material is the one with snow on what faces the sky
// node tools/rocks-test.mjs [names…]   (all when none given)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const want = process.argv.slice(2);
const on = (n) => !want.length || want.includes(n);
const FURKA = '46.5725,8.4153';
const HAMBURG = '53.5511,9.9937';

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
let browser;
try {
  const base = server.resolvedUrls.local[0];
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  /** the game at a place, landed: a place with few houses asks first whether to play there anyway */
  const open = async (at, tries = 'nosnow,nochristmas') => {
    const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
    page.setDefaultTimeout(240000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*.supabase.co/**', (route) => route.fulfill({ status: 503, json: { message: 'Offline' } }));
    await page.goto(base);
    await page.evaluate(() => { localStorage.clear(); for (const [k, v] of Object.entries({ '3da-mode': 'jobs', '3da-coached': '1', '3da-pointsnote': '1', '3da-rentnotes': '9' })) localStorage.setItem(k, v); });
    await page.goto(`${base}?try=${tries}&n=${Math.random()}#${at}`);
    const playing = () => page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 240000 });
    const first = await Promise.race([playing().then(() => 'play'), page.locator('#btn-anyway').click({ timeout: 240000 }).then(() => 'anyway').catch(() => 'none')]);
    if (first !== 'play') await playing();
    for (let i = 0; i < 60 && !(await page.evaluate(() => game.landed)); i++) await page.waitForTimeout(2000);
    return page;
  };
  /** every rock of a world as drawn: where it stands (m, and on the earth), how wide, its kind's triangles */
  const READ = `(w) => {
    const group = w.signs.children.find((o) => o.name === 'rocks');
    const out = [];
    for (const mesh of group?.children ?? []) {
      if (!mesh.geometry.getAttribute('color')) continue; // the shade
      const m = mesh.instanceMatrix.array;
      const tall = mesh.geometry.boundingBox.max.y > 1.5;
      for (let k = 0; k < mesh.count; k++) {
        const x = m[k * 16 + 12], y = -m[k * 16 + 14];
        const ll = w.proj.toLngLat(x, y);
        out.push({ x, y, lon: ll.lon, lat: ll.lat, w: Math.hypot(m[k * 16], m[k * 16 + 1], m[k * 16 + 2]), triangles: mesh.geometry.getAttribute('position').count / 3, tall });
      }
    }
    return out;
  }`;

  if (on('alps')) {
    console.log('The Furka pass: rocks, clear of roads, water and houses, and solid');
    const page = await open(FURKA);
    const r = await page.evaluate(`(() => {
      const w = game.world;
      const rocks = (${READ})(w);
      const reach = (o) => (o.triangles === 320 && !o.tall ? 0.5 : 0.45) * o.w;
      const bad = { road: 0, water: 0, house: 0, town: 0, edge: 0, soft: 0, tree: 0 };
      for (const o of rocks) {
        if (w.roads.onRoad(o.x, o.y)) bad.road++;
        if (w.water.at(o.x, o.y)) bad.water++;
        if (w.solids.inside(o.x, o.y)) bad.house++;
        if (w.solids.tallestNear(o.x, o.y, 100) > 0) bad.town++;
        if (Math.abs(o.x) > 750 - 8 || Math.abs(o.y) > 750 - 8) bad.edge++;
        // solid: someone standing in its middle is pushed, and after a few steps is out of it (where two rocks
        // overlap, one step out of the first can be a step into the second)
        const c = { x: o.x + 0.05, y: o.y };
        let pushed = !!w.solids.push(c, 0.4);
        for (let k = 0; k < 8; k++) w.solids.push(c, 0.4);
        if (!pushed || Math.hypot(c.x - o.x, c.y - o.y) < o.w * 0.24) bad.soft++;
      }
      const trees = w.signs.children.find((o) => o.name === 'trees');
      for (const mesh of trees?.children ?? []) {
        if (mesh.geometry.type !== 'CylinderGeometry') continue; // the trunks
        const m = mesh.instanceMatrix.array;
        for (let k = 0; k < mesh.count; k++) for (const o of rocks) if (Math.hypot(m[k * 16 + 12] - o.x, -m[k * 16 + 14] - o.y) < reach(o) * 0.85) bad.tree++;
      }
      return { count: rocks.length, told: w.model.rocks, kinds: { boulders: rocks.filter((o) => o.triangles === 180).length, blocks: rocks.filter((o) => o.triangles === 320 && !o.tall).length, spires: rocks.filter((o) => o.tall).length }, widest: Math.max(...rocks.map((o) => o.w)), bad };
    })()`);
    console.log(`  ${JSON.stringify(r)}`);
    assert.ok(r.count > 500, 'rocks at the pass');
    assert.equal(r.count, r.told.count);
    assert.ok(r.told.triangles === r.kinds.boulders * 180 + (r.kinds.blocks + r.kinds.spires) * 320, 'the triangles told');
    assert.ok(r.widest <= 15 + 1e-6, 'none wider than 15 m');
    assert.deepEqual(r.bad, { road: 0, water: 0, house: 0, town: 0, edge: 0, soft: 0, tree: 0 });
    await page.close();
  }

  if (on('norocks')) {
    console.log('?try=norocks: none');
    const page = await open(FURKA, 'nosnow,nochristmas,norocks');
    const r = await page.evaluate(() => ({ group: !!game.world.signs.children.find((o) => o.name === 'rocks'), told: game.world.model.rocks ?? null }));
    console.log(`  ${JSON.stringify(r)}`);
    assert.deepEqual(r, { group: false, told: null });
    await page.close();
  }

  if (on('flat')) {
    console.log('The middle of Hamburg: none');
    const page = await open(HAMBURG);
    const r = await page.evaluate(() => ({ group: !!game.world.signs.children.find((o) => o.name === 'rocks'), told: game.world.model.rocks }));
    console.log(`  ${JSON.stringify(r)}`);
    assert.equal(r.group, false);
    assert.equal(r.told.count, 0);
    await page.close();
  }

  if (on('next')) {
    console.log('The next square: the same rocks where two squares overlap');
    const page = await open(FURKA);
    const pairs = await page.evaluate(`(async () => {
      const World = game.world.constructor;
      const here = game.world;
      const mine = (${READ})(here);
      const out = [];
      for (const [name, e, n] of [['east', 750, 0], ['north', 0, 750]]) {
        const c = here.proj.toLngLat(e, n);
        // the grid point the game would load there
        const there = await World.load(game.world.needsRecentre(e * 0.8, n * 0.8) ?? c, 2048);
        const theirs = (${READ})(there);
        // What both hold, so far in from the edge of either: 40 m in, and 160 m in. A square knows the houses
        // inside it alone, so within reach of a house just outside one of the two (120 m, `ground.ts`) the two can
        // disagree about what is a town's ground. Where the game changes squares the player is 300 m or more from
        // either's edge, so it is the second count that is seen.
        const count = (inset) => {
          const both = (o, w) => { const [x, y] = w.proj.toLocal(o.lon, o.lat); return Math.abs(x) < 750 - inset && Math.abs(y) < 750 - inset; };
          const a = mine.filter((o) => both(o, there) && both(o, here));
          const b = theirs.filter((o) => both(o, here) && both(o, there));
          let same = 0, far = 0;
          for (const o of a) {
            let best = Infinity;
            for (const p of b) if (p.triangles === o.triangles) best = Math.min(best, Math.hypot((p.lon - o.lon) * 111320 * Math.cos(o.lat * Math.PI / 180), (p.lat - o.lat) * 111320));
            if (best < 0.5) { same++; far = Math.max(far, best); }
          }
          return { mine: a.length, theirs: b.length, same, far: +far.toFixed(3) };
        };
        out.push({ name, all: [mine.length, theirs.length], edge: count(40), seen: count(160) });
        there.dispose();
      }
      return out;
    })()`);
    for (const p of pairs) {
      console.log(`  ${JSON.stringify(p)}`);
      assert.ok(p.seen.mine > 60, 'rocks in the overlap');
      // the two squares lay the ground's heights out a little differently: a rock here and there is in one alone
      assert.ok(p.seen.same / Math.max(p.seen.mine, p.seen.theirs) > 0.97, `${p.name}: ${p.seen.same} of ${p.seen.mine} and ${p.seen.theirs} the same`);
    }
    await page.close();
  }

  if (on('snow')) {
    console.log('At Christmas: snow on the rocks');
    const page = await open(FURKA, 'snow,nochristmas');
    const r = await page.evaluate(() => {
      const group = game.world.signs.children.find((o) => o.name === 'rocks');
      const mat = group.children.find((m) => m.geometry.getAttribute('color')).material;
      return { key: mat.customProgramCacheKey(), ground: game.world.model.overlay.snow, flakes: !!game.snowfall?.points.visible };
    });
    console.log(`  ${JSON.stringify(r)}`);
    assert.ok(r.key.includes('snow-many-0.40-0.80'), 'the snow in the material');
    assert.equal(r.ground, true);
    assert.equal(r.flakes, true);
    await page.close();
  }

  assert.deepEqual(errors, [], 'no page errors');
  console.log('All good.');
} finally {
  await browser?.close();
  await server.close();
}
