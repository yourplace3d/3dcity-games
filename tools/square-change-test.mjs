// Do the houses stay the same when the next square loads? Builds two overlapping squares of the same
// place with the game's own `World.load`, on real tiles, and compares every building drawn in both: its
// colour, its height (the roof as drawn) and, with the windows trial on, its windows. A building is found
// again by the tiles' number for it and where it stands (see `compare`), and counts as changed only
// where nothing at its spot in the other square looks as it did: the counts are rather too low than too high.
//   npm run build && node tools/square-change-test.mjs [Dresden=51.0504,13.7373] [NewYork=40.7484,-73.9857] ...
// Each place is compared with the square east of it and the square north of it, and, as a check on the
// test, with itself loaded again, where nothing may differ (else it fails). Writes the counts as one line
// of JSON per pair, and `square-change.json` with a few examples of each kind (with DUMP=1 every
// building too) in the folder given by OUT, else the current one. TRY=noroofsquares (or other `?try=` words)
// to compare without them.
//   whole: buildings drawn whole in both squares;  cut: cut at the edge of one of the two, so their
//   outline differs by the cut, and their colour and height are compared with what they overlap.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
// Dresden's Altstadt; New York from the Empire State Building, the way the owner drove it
const places = (args.length ? args : ['Dresden=51.0504,13.7373', 'NewYork=40.7484,-73.9857']).map((s) => {
  const [name, at] = s.split('=');
  const [lat, lon] = at.split(',').map(Number);
  return { name, lat, lon };
});

// the game's grid of squares (`areaCentre` in src/game/world.ts): 750 m apart, 1,500 m wide, so a square
// and the next overlap by half
const STEP = 750;
const HALF = 750;
const LAT_STEP = STEP / 111320;
const lonStep = (lat) => STEP / (111320 * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
const fix7 = (x) => Math.round(x * 1e7) / 1e7;
function areaCentre(lat, lon) {
  const rlat = Math.round(lat / LAT_STEP) * LAT_STEP;
  return { lat: fix7(rlat), lon: fix7(Math.round(lon / lonStep(rlat)) * lonStep(rlat)) };
}

const server = await preview({ build: { outDir: 'dist' }, preview: { host: '127.0.0.1', port: 4179 }, logLevel: 'error' });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

/** Every building of a square as drawn: its number, where it lies on the earth, colour, roof, outline, windows. */
async function grab(page, centre) {
  return page.evaluate(async (c) => {
    const World = window.game.world.constructor;
    const w = await World.load(c, 2048);
    const m = w.model;
    const b = m.buildings.build;
    const specs = m.specs;
    const geo = b.geometry;
    const col = geo.getAttribute('color');
    const hag = geo.getAttribute('aHag');
    const winA = geo.getAttribute('aWinA');
    const winB = geo.getAttribute('aWinB');
    const hex = (v) => '#' + [col.getX(v), col.getY(v), col.getZ(v)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
    const nrm = geo.getAttribute('normal');
    const ridge = geo.getAttribute('aRidge');
    const roofOf = (v0, v1) => {
      let roof = v0;
      while (roof < v1 && nrm.getY(roof) <= 0.5) roof++;
      return roof;
    };
    // walls and roof: a house where roofs are tiled has two colours
    const colours = (v0, v1) => {
      const roof = roofOf(v0, v1);
      return roof < v1 && hex(roof) !== hex(v0) ? `${hex(v0)}/${hex(roof)}` : hex(v0);
    };
    // and a pitched roof its ridge: the way across it (scene x, z), or none
    const ridgeOf = (v0, v1) => {
      const roof = roofOf(v0, v1);
      return ridge && roof < v1 && Math.hypot(ridge.getX(roof), ridge.getY(roof)) > 0.5 ? [ridge.getX(roof), ridge.getY(roof)] : null;
    };
    const out = [];
    for (let i = 0; i < b.count; i++) {
      const s = specs[i];
      const v0 = b.starts[i];
      const v1 = b.starts[i + 1];
      let top = 0;
      for (let v = v0; v < v1; v++) top = Math.max(top, hag.getX(v));
      const ring = s.poly.outer;
      let area = 0;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      let edge = false;
      for (let k = 0, j = ring.length - 1; k < ring.length; j = k++) {
        area += ring[j][0] * ring[k][1] - ring[k][0] * ring[j][1];
        const [x, y] = ring[k];
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
        if (Math.abs(x) > 749.9 || Math.abs(y) > 749.9) edge = true;
      }
      const ll = w.proj.toLngLat((x0 + x1) / 2, (y0 + y1) / 2);
      out.push({
        id: s.id || '',
        lat: ll.lat,
        lon: ll.lon,
        w: +(x1 - x0).toFixed(2),
        h: +(y1 - y0).toFixed(2),
        area: +Math.abs(area / 2).toFixed(1),
        under: s.minHeight > 0.5,
        edge,
        colour: colours(v0, v1),
        ridge: ridgeOf(v0, v1),
        top: +top.toFixed(2),
        // the height before overlapping roofs are stepped apart (`roofTops`): with the roofs the elevation data measured
        height: +s.height.toFixed(2),
        win: winA ? [winA.getX(v0), winA.getY(v0), winA.getZ(v0), winA.getW(v0), winB.getX(v0), winB.getY(v0), winB.getZ(v0), winB.getW(v0)].map((x) => +x.toFixed(3)).join(',') : '',
      });
    }
    const counts = { roofs: m.roofCounts, heights: m.heightCounts };
    m.dispose?.();
    return { centre: c, buildings: out, counts };
  }, centre);
}

// The tiles' number for a building is not one building's: the tiles join buildings that have the same
// height and nothing else recorded into one feature with one number (122 houses under one number in
// Dresden's Altstadt). So a building is found again by its number and where it stands.

/** Where a piece lies, in metres east and north of one point for both squares. */
function placer(origin) {
  const k = 111320 * Math.cos((origin.lat * Math.PI) / 180);
  return (p) => [(p.lon - origin.lon) * k, (p.lat - origin.lat) * 111320];
}

/** The pieces of a square by number, each with its box in common metres. */
function index(sq, at) {
  const map = new Map();
  for (const b of sq.buildings) {
    const [x, y] = at(b);
    const piece = { ...b, x, y, box: [x - b.w / 2, y - b.h / 2, x + b.w / 2, y + b.h / 2] };
    const list = map.get(b.id);
    if (list) list.push(piece);
    else map.set(b.id, [piece]);
  }
  return map;
}

/** The same ridge: both none, or the same way within 5° (each square's metres turn it by a hair). */
const sameRidge = (a, b) => (!a && !b) || (!!a && !!b && a[0] * b[0] + a[1] * b[1] > Math.cos((5 * Math.PI) / 180));
const overlaps = (p, q) => Math.min(p.box[2], q.box[2]) - Math.max(p.box[0], q.box[0]) > 0.2 && Math.min(p.box[3], q.box[3]) - Math.max(p.box[1], q.box[1]) > 0.2;
const brief = (p) => ({ colour: p.colour, top: p.top, area: p.area, w: p.w, h: p.h, edge: p.edge, under: p.under, lat: +p.lat.toFixed(6), lon: +p.lon.toFixed(6) });

function compare(a, b) {
  const at = placer(a.centre);
  const A = index(a, at);
  const B = index(b, at);
  const [bx, by] = at(b.centre);
  const res = {
    // pieces of a building drawn whole in both squares, found again at the same spot with the same box
    whole: { n: 0, colour: 0, height: 0, either: 0, windows: 0, ridge: 0 },
    // pieces cut at the edge of one of the two squares: the outline differs by the cut; colour and height
    // are compared with the piece of the other square they overlap
    cut: { n: 0, colour: 0, height: 0, either: 0, ridge: 0 },
    // whole in both, by where they stand, but not found with the same box: the outline changed
    outline: 0,
  };
  const examples = { colour: [], height: [], cutColour: [], cutHeight: [], outline: [] };
  for (const [id, pa] of A) {
    const pb = B.get(id) ?? [];
    for (const p of pa) {
      // only what lies in both squares: well inside the other's edge as well
      if (Math.abs(p.x - bx) > HALF - 1 || Math.abs(p.y - by) > HALF - 1) continue;
      if (Math.abs(p.x) > HALF - 1 || Math.abs(p.y) > HALF - 1) continue;
      if (!p.edge) {
        // parts of a building stacked on one footprint share the spot and the box: a piece counts as
        // changed only where none of those at its spot looks as it did
        const same = pb.filter((o) => !o.edge && o.under === p.under && Math.hypot(o.x - p.x, o.y - p.y) < 0.5 && Math.abs(o.w - p.w) < 0.5 && Math.abs(o.h - p.h) < 0.5);
        if (same.length) {
          res.whole.n++;
          const colour = !same.some((o) => o.colour === p.colour);
          const height = !same.some((o) => Math.abs(o.top - p.top) <= 0.05);
          const q = same[0];
          if (colour) res.whole.colour++;
          if (height) res.whole.height++;
          if (colour || height) res.whole.either++;
          if (!same.some((o) => o.win === p.win)) res.whole.windows++;
          if (!same.some((o) => sameRidge(o.ridge, p.ridge))) res.whole.ridge++;
          if (colour && examples.colour.length < 6) examples.colour.push({ id, a: brief(p), b: brief(q) });
          if (height && examples.height.length < 6) examples.height.push({ id, a: brief(p), b: same.map(brief) });
          continue;
        }
      }
      const over = pb.filter((o) => o.under === p.under && overlaps(o, p));
      if (!over.length) continue;
      if (p.edge || over.some((o) => o.edge)) {
        res.cut.n++;
        // the same: against every piece of the other square it overlaps, changed only where none matches
        const colour = !over.some((o) => o.colour === p.colour);
        const height = !over.some((o) => Math.abs(o.top - p.top) <= 0.05);
        if (colour) res.cut.colour++;
        if (height) res.cut.height++;
        if (colour || height) res.cut.either++;
        if (!over.some((o) => sameRidge(o.ridge, p.ridge))) res.cut.ridge++;
        if (colour && examples.cutColour.length < 6) examples.cutColour.push({ id, a: brief(p), b: over.map(brief) });
        if (height && examples.cutHeight.length < 6) examples.cutHeight.push({ id, a: brief(p), b: over.map(brief) });
        continue;
      }
      res.outline++;
      if (examples.outline.length < 6) examples.outline.push({ id, a: brief(p), b: over.map(brief) });
    }
  }
  return { res, examples };
}

const outDir = process.env.OUT || '.';
mkdirSync(outDir, { recursive: true });
const report = [];
let broken = false;
for (const place of places) {
  const c = areaCentre(place.lat, place.lon);
  const east = areaCentre(c.lat, c.lon + lonStep(c.lat));
  const north = areaCentre(c.lat + LAT_STEP, c.lon);
  const ctx = await browser.newContext({ viewport: { width: 900, height: 700 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // never write to the live online save or the play counts
  await page.route('**/*.supabase.co/**', (r) => r.fulfill({ status: 503, json: { message: 'Offline for this check' } }));
  // the windows trial on, so that the windows are compared as well
  await page.goto(`${base}?check=1&try=classic,windows${process.env.TRY ? `,${process.env.TRY}` : ''}#${c.lat},${c.lon}`);
  await page.waitForFunction(() => window.game?.world && document.body.dataset.screen === 'play', null, { timeout: 180000 });
  await page.evaluate(() => {
    window.game.render = false;
  });
  const t0 = Date.now();
  const sqC = await grab(page, c);
  const sqE = await grab(page, east);
  const sqN = await grab(page, north);
  // the same square once more: a check on the test itself, where nothing may differ
  const sqC2 = await grab(page, c);
  const seconds = Math.round((Date.now() - t0) / 1000);
  for (const [dir, other] of [['again', sqC2], ['east', sqE], ['north', sqN]]) {
    const { res, examples } = compare(sqC, other);
    const line = { place: place.name, pair: dir, buildings: [sqC.buildings.length, other.buildings.length], ...res, counts: [sqC.counts, other.counts], centres: [c, other.centre], seconds };
    console.log(JSON.stringify(line));
    report.push({ ...line, examples });
    if (process.env.DUMP) writeFileSync(`${outDir}/raw-${place.name}-${dir}.json`, JSON.stringify([sqC, other]));
    if (dir === 'again' && (res.whole.either || res.cut.either || res.whole.windows || res.whole.ridge || res.cut.ridge)) broken = true;
  }
  if (errors.length) console.log(JSON.stringify({ place: place.name, pageErrors: errors.slice(0, 3) }));
  await ctx.close();
}
writeFileSync(`${outDir}/square-change.json`, JSON.stringify(report, null, 1));
await browser.close();
await server.close();
if (broken) {
  console.log('The same square loaded twice came out different: the test itself is wrong.');
  process.exit(1);
}
