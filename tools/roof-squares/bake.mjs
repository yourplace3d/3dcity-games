/**
 * Makes the roof squares' files (docs/roof-squares.md, step 1): for each one-degree square given, what ESA's
 * satellite picture of 2021 tells about the roofs in each square of about 200 m in it.
 *
 *   npm i --no-save geotiff@2.1.3 undici@6
 *   node tools/roof-squares/bake.mjs public/roofs 54,12 51,13 …  [--cache .cache/roof-squares] [--concurrency 8]
 *
 * Writes <out>/<lat>_<lon>.bin (see format.mjs) for each, and adds it to <out>/index.json, with the start of
 * the file's SHA-256: the game asks for the file by it, so a device that keeps files gets one made again. The
 * one-degree squares are named as in the play counts, by their south-west corner ("54,12" holds Rostock).
 *
 * How a roof is read: the picture's pixel under the middle of each building of the game's map tiles
 * (sources.mjs), with the garden in it taken out (`roofOf`: a 10 m pixel of a village house is often half
 * lawn and trees). Left out: buildings under 60 m² (the pixel would be mostly garden or street), pixels
 * without picture, and pixels too green to tell (NDVI 0.6 or more). Red-brown: red well above green and blue
 * (`isRed`). Houses (60 to 600 m², up to 15 m, as the game's `house`) and large buildings (the rest) are
 * counted apart. A square of about 200 m with 6 readings or more of its own has their share of red-brown
 * and their middle red-brown and middle other colour; with fewer, those of the 3 × 3 squares around it, or
 * of the 5 × 5 where those have too few; with fewer still, nothing (the game keeps its rules there). Only
 * squares with a building of 25 m² or more are written.
 *
 * What was read from each map tile is kept in the cache folder (a few KB a tile), so a second run downloads
 * nothing from the map server; the picture is read again each time, only where there are buildings.
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { encode, decode, cellX, cellY, squareOfCell, squareName, fileName, parseSquare, ZOOM, VERSION } from './format.mjs';
import { buildingsOfSquare, sampleSquare, tileTemplate, roofOf, isRed, srgb, PICTURE_YEAR, pictureName } from './sources.mjs';

/** a house: up to this footprint (m²) and height (m), as the game's HOUSE_LARGE and HOUSE_HIGH */
const HOUSE_LARGE = 600;
const HOUSE_HIGH = 15;
/** a building is read from this footprint (m²) */
const READ_FROM = 60;
/** readings a square of about 200 m needs, of its own or of the 3 × 3 (then 5 × 5) around it */
const ENOUGH = 6;
/** how far around a square to look: 1 for the 3 × 3, 2 for the 5 × 5 */
const REACH = 2;

const args = process.argv.slice(2);
const opt = (name, d) => {
  const i = args.indexOf(name);
  if (i < 0) return d;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const cache = opt('--cache', '.cache/roof-squares');
const concurrency = Number(opt('--concurrency', '8'));
const [out, ...squareArgs] = args;
const squares = squareArgs.map((s) => [s, parseSquare(s)]);
if (!out || !squares.length || squares.some(([, p]) => !p)) {
  console.error('usage: node tools/roof-squares/bake.mjs <out dir> <lat,lon> [<lat,lon> …] [--cache dir] [--concurrency n]');
  console.error('  each square by its south-west corner in whole degrees, as in the play counts: 54,12 for Rostock');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const log = (s) => console.log(s);
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)} %` : '-');
const N17 = 2 ** ZOOM;

const template = await tileTemplate();
log(`map tiles: ${template.version}`);

for (const [name, [lat0, lon0]] of squares) {
  const t0 = Date.now();
  log(`${name}: buildings from the map tiles`);
  const b = await buildingsOfSquare(lat0, lon0, { cache, concurrency, template, log });
  const t1 = Date.now();
  log(`${name}: ${fmt(b.count)} buildings of 25 m² or more from ${fmt(b.tiles)} tiles (${fmt(b.downloaded)} downloaded, ${fmt(b.bytes / 1e6)} MB; ${fmt(b.fromCache)} from the cache), ${fmt((t1 - t0) / 1000)} s`);
  log(`${name}: the satellite picture`);
  const pic = await sampleSquare(lat0, lon0, b, { log });
  const t2 = Date.now();
  log(`${name}: ${pic.blocks} blocks of the picture read, ${fmt((t2 - t1) / 1000)} s`);
  const garden = pic.garden;
  log(`${name}: garden ${garden.map(fmt).join(' ')} (red, green, blue, infrared; the middle of ${fmt(pic.gardenPixels)} green pixels near the buildings${pic.gardenPixels < 200 ? ': too few, a usual garden instead' : ''})`);

  // the readings, by square of about 200 m and kind of building
  const R = [], G = [], B = [], RED = [];
  const groups = new Map();
  const withBuildings = new Set();
  const left = { outside: 0, small: 0, noPicture: 0, green: 0 };
  const read = { h: 0, l: 0 };
  const reds = { h: 0, l: 0 };
  for (let i = 0; i < b.count; i++) {
    const key = cellY(b.lat[i]) * N17 + cellX(b.lon[i]);
    withBuildings.add(key);
    if (Math.floor(b.lat[i]) !== lat0 || Math.floor(b.lon[i]) !== lon0) {
      left.outside++;
      continue;
    }
    if (b.area[i] < READ_FROM) {
      left.small++;
      continue;
    }
    const [r, g, bl, n] = [pic.bands[i * 4], pic.bands[i * 4 + 1], pic.bands[i * 4 + 2], pic.bands[i * 4 + 3]];
    if (r === 0) {
      left.noPicture++;
      continue;
    }
    const roof = roofOf(r, g, bl, n, garden);
    if (!roof) {
      left.green++;
      continue;
    }
    const kind = b.area[i] <= HOUSE_LARGE && b.height[i] <= HOUSE_HIGH ? 'h' : 'l';
    const red = isRed(roof[0], roof[1], roof[2]) ? 1 : 0;
    const k = R.length;
    R.push(roof[0]);
    G.push(roof[1]);
    B.push(roof[2]);
    RED.push(red);
    read[kind]++;
    reds[kind] += red;
    let gr = groups.get(key);
    if (!gr) groups.set(key, (gr = { h: [], l: [] }));
    gr[kind].push(k);
  }

  const own = (cx, cy, kind) => groups.get(cy * N17 + cx)?.[kind] ?? [];
  const median = (list, A) => {
    const v = list.map((i) => A[i]).sort((p, q) => p - q);
    return v[Math.floor(v.length / 2)];
  };
  const colour = (list) => (list.length ? [srgb(median(list, R)), srgb(median(list, G)), srgb(median(list, B))] : null);
  const estimate = (cx, cy, kind) => {
    let ids = own(cx, cy, kind);
    let borrowed = false;
    for (let d = 1; d <= REACH && ids.length < ENOUGH; d++) {
      ids = [];
      for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) ids.push(...own(cx + dx, cy + dy, kind));
      borrowed = true;
    }
    if (ids.length < ENOUGH) return null;
    const r = ids.filter((i) => RED[i]);
    const o = ids.filter((i) => !RED[i]);
    return { n: ids.length, share: r.length / ids.length, red: colour(r), other: colour(o), borrowed };
  };

  const cells = [];
  const held = { squares: 0, h: 0, hBorrowed: 0, l: 0, lBorrowed: 0 };
  for (const key of [...withBuildings].sort((p, q) => p - q)) {
    const cx = key % N17;
    const cy = Math.floor(key / N17);
    const [la, lo] = squareOfCell(cx, cy);
    if (la !== lat0 || lo !== lon0) continue;
    held.squares++;
    const houses = estimate(cx, cy, 'h');
    const large = estimate(cx, cy, 'l');
    if (houses) {
      held.h++;
      if (houses.borrowed) held.hBorrowed++;
    }
    if (large) {
      held.l++;
      if (large.borrowed) held.lBorrowed++;
    }
    if (houses || large) cells.push({ cx, cy, houses, large });
  }

  const bytes = encode({ lat0, lon0, year: PICTURE_YEAR, cells });
  // read back what was written: the same squares, shares and colours (to the palette)
  const back = decode(bytes);
  if (back.count !== cells.length) throw new Error('read back: a different number of squares');
  for (const c of cells.filter((_, i) => i % 97 === 0)) {
    const e = back.at(c.cx, c.cy);
    if (!!e?.houses !== !!c.houses || !!e?.large !== !!c.large) throw new Error(`read back: square ${c.cx},${c.cy} differs`);
    if (c.houses && Math.abs(e.houses.share - Math.round(c.houses.share * 255)) > 0) throw new Error(`read back: share of ${c.cx},${c.cy} differs`);
  }
  const file = fileName(lat0, lon0);
  writeFileSync(join(out, file), bytes);

  const indexPath = join(out, 'index.json');
  const index = existsSync(indexPath)
    ? JSON.parse(readFileSync(indexPath, 'utf8'))
    : {
        format: VERSION,
        zoom: ZOOM,
        credit: 'Roof colours from ESA WorldCover 2021 (contains modified Copernicus Sentinel data processed by ESA WorldCover consortium), CC BY 4.0; buildings © OpenStreetMap contributors, ODbL',
        squares: {},
      };
  index.squares[squareName(lat0, lon0)] = {
    file,
    made: new Date().toISOString().slice(0, 10),
    map: template.version,
    picture: pictureName(lat0, lon0),
    cells: cells.length,
    bytes: bytes.length,
    // the game asks for the file with this, so a device that keeps it gets a file made again
    sha: createHash('sha256').update(bytes).digest('hex').slice(0, 12),
  };
  index.squares = Object.fromEntries(Object.entries(index.squares).sort(([p], [q]) => {
    const [a, c] = p.split(',').map(Number);
    const [d, e] = q.split(',').map(Number);
    return a - d || c - e;
  }));
  writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');

  const t3 = Date.now();
  log(`${name}: done in ${fmt((t3 - t0) / 1000)} s`);
  log(`  read: ${fmt(read.h)} houses, ${fmt(read.l)} large buildings; left out: ${fmt(left.small)} under ${READ_FROM} m², ${fmt(left.green)} too green to tell, ${fmt(left.noPicture)} without picture, ${fmt(left.outside)} outside the square`);
  log(`  red-brown: ${pct(reds.h, read.h)} of the houses read, ${pct(reds.l, read.l)} of the large buildings`);
  log(`  squares of about 200 m with buildings: ${fmt(held.squares)}; an estimate for houses in ${fmt(held.h)} (${fmt(held.hBorrowed)} from the squares around), for large buildings in ${fmt(held.l)} (${fmt(held.lBorrowed)})`);
  log(`  ${join(out, file)}: ${fmt(bytes.length)} bytes, ${back.palette.length / 3} colours, ${fmt(cells.length)} squares`);
  log(`  memory at most ${fmt(process.resourceUsage().maxRSS / 1024)} MB`);
}
