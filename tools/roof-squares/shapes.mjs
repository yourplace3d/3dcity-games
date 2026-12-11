/**
 * Makes the roof shapes' files (`shapes-format.mjs`; read by the game in `src/geo/roofShapesFile.ts`): for each
 * one-degree square given, what OpenStreetMap records of its buildings' roof shapes (`roof:shape`), from an
 * Overpass server. The game's map tiles carry no roof shapes, so they are read here, once, never from a browser.
 *
 *   node tools/roof-squares/shapes.mjs public/roofs 52,13 47,13 …   [--cache .cache/roof-shapes] [--step 0.25]
 *   node tools/roof-squares/shapes.mjs public/roofs --listed        (every square the colours' index.json lists)
 *
 * Writes <out>/shapes/<lat>_<lon>.bin and adds it to <out>/shapes.json, with the start of the file's SHA-256
 * (the game asks for the file by it). A one-degree square is asked for in pieces of `--step` degrees; a piece
 * the server cannot answer is asked for again in four. What each piece answered is kept in the cache folder, so
 * a run broken off goes on where it stopped. Between two questions it waits a second: the servers are shared.
 *
 * Read: every building (`building=*`, a way or a multipolygon) with a `roof:shape`, as one of the game's shapes
 * (`shapeOf`). For each square of about 200 m: its houses with a shape (25 to 600 m², up to 15 m where a height
 * or floor count says so: the game's `HOUSE_SMALL`, `HOUSE_LARGE`, `HOUSE_HIGH`), how many are pitched and
 * hipped; and a point inside each building whose shape changes what the game builds: every pitched one up to
 * 30 m (the game's `TAGGED_HIGH`) whatever its size, and the flat and other ones only of houses (a building
 * that is no house is flat in the game anyway).
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { encode, decode, shapeOf, cellOf, VERSION, ZOOM } from './shapes-format.mjs';

const SERVERS = (process.env.OVERPASS ?? 'https://overpass-api.de/api/interpreter,https://overpass.kumi.systems/api/interpreter,https://overpass.private.coffee/api/interpreter').split(',');
const HOUSE_SMALL = 25;
const HOUSE_LARGE = 600;
const HOUSE_HIGH = 15;
const TAGGED_HIGH = 30;
/** a floor's height, for a building whose floors are recorded and its height not (m) */
const FLOOR_M = 3;

const args = process.argv.slice(2);
const flag = (name, dflt) => {
  const i = args.indexOf(name);
  if (i < 0) return dflt;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const cacheDir = flag('--cache', '.cache/roof-shapes');
const STEP = Number(flag('--step', '0.25'));
const listed = args.includes('--listed');
const [out, ...given] = args.filter((a) => a !== '--listed');
if (!out) {
  console.error('usage: node tools/roof-squares/shapes.mjs <out folder> <lat,lon> … | --listed');
  process.exit(2);
}
const squares = listed ? Object.keys(JSON.parse(readFileSync(join(out, 'index.json'), 'utf8')).squares) : given;
mkdirSync(join(out, 'shapes'), { recursive: true });
mkdirSync(cacheDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** a server's answer when it has no slot free for us (busy), not when the question is too big */
const isBusy = (status, text) => status === 429 || status === 503 || /Dispatcher_Client|too busy|rate_limited|Too Many Requests/i.test(text);
/** the answer when the question was too much for it: asked again in four */
const isBig = (text) => /Query timed out in|out of memory|Query run out of memory/i.test(text);

/** How long a server says to wait for a free slot (its status page), or a minute. */
async function slotWait(url) {
  try {
    const res = await fetch(url.replace(/interpreter$/, 'status'), { signal: AbortSignal.timeout(30_000) });
    const text = await res.text();
    if (/slots? available now/i.test(text)) return 2000;
    const secs = [...text.matchAll(/in (\d+) seconds/g)].map((m) => Number(m[1]));
    if (secs.length) return Math.min(...secs) * 1000 + 2000;
  } catch {
    // no status: wait the minute
  }
  return 60_000;
}

/** Asks the servers, each in turn, for some rounds; throws `big` when the answer says the piece is too much. */
async function overpass(query) {
  let last = '';
  for (let round = 0; round < 12; round++) {
    for (const url of SERVERS) {
      let wait = 5000;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': '3da-roof-shapes/1 (a game; one bake now and then)' },
          body: `data=${encodeURIComponent(query)}`,
          signal: AbortSignal.timeout(400_000),
        });
        const text = await res.text();
        if (res.ok && text.startsWith('{')) {
          const j = JSON.parse(text);
          if (j.remark && isBig(j.remark)) throw Object.assign(new Error(j.remark), { big: true });
          if (j.remark && /runtime error/i.test(j.remark)) throw new Error(j.remark);
          return j;
        }
        last = `${url}: ${res.status} ${text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 240)}`;
        if (isBig(text)) throw Object.assign(new Error(last), { big: true });
        if (isBusy(res.status, text)) wait = await slotWait(url);
      } catch (e) {
        if (e.big) throw e;
        last = `${url}: ${e.message}`;
      }
      console.log(`  waiting ${Math.round(wait / 1000)} s: ${last.slice(0, 160)}`);
      await sleep(wait);
    }
  }
  throw new Error(`no server answered: ${last}`);
}

/** The buildings with a roof shape in a box, from the cache or the server; a box too big is asked in four. */
async function piece(s, w, n, e, depth = 0) {
  const key = join(cacheDir, `${s.toFixed(4)}_${w.toFixed(4)}_${n.toFixed(4)}_${e.toFixed(4)}.json`);
  if (existsSync(key)) return JSON.parse(readFileSync(key, 'utf8'));
  const q = `[out:json][timeout:300][maxsize:1073741824];(way["building"]["roof:shape"](${s},${w},${n},${e});relation["building"]["roof:shape"](${s},${w},${n},${e}););out tags geom qt;`;
  let got;
  try {
    got = await overpass(q);
  } catch (err) {
    if (!err.big || depth >= 3) throw err;
    const ms = (s + n) / 2;
    const mw = (w + e) / 2;
    const parts = [];
    for (const [a, b, c, d] of [[s, w, ms, mw], [s, mw, ms, e], [ms, w, n, mw], [ms, mw, n, e]]) parts.push(...(await piece(a, b, c, d, depth + 1)));
    writeFileSync(key, JSON.stringify(parts));
    return parts;
  }
  const kept = [];
  for (const el of got.elements ?? []) {
    const rings = ringsOf(el);
    if (!rings.length) continue;
    kept.push({ id: `${el.type[0]}${el.id}`, tags: { 'roof:shape': el.tags['roof:shape'], height: el.tags.height, 'building:levels': el.tags['building:levels'] }, rings });
  }
  writeFileSync(key, JSON.stringify(kept));
  await sleep(1000);
  return kept;
}

/** A building's closed rings, [lon, lat] each, rounded to 7 places; a relation's outer and inner members that close. */
function ringsOf(el) {
  const round = (p) => [Math.round(p.lon * 1e7) / 1e7, Math.round(p.lat * 1e7) / 1e7];
  const closed = (g) => g && g.length >= 4 && g[0].lat === g[g.length - 1].lat && g[0].lon === g[g.length - 1].lon;
  if (el.type === 'way') return closed(el.geometry) ? [{ outer: true, pts: el.geometry.map(round) }] : [];
  return (el.members ?? []).filter((m) => m.type === 'way' && closed(m.geometry) && (m.role === 'outer' || m.role === 'inner')).map((m) => ({ outer: m.role === 'outer', pts: m.geometry.map(round) }));
}

/** Metres east and north of a spot, near it. */
function metres(lat0) {
  const k = Math.cos((lat0 * Math.PI) / 180);
  return ([lon, lat]) => [lon * 111320 * k, lat * 110574];
}

function ringArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return a / 2;
}

/**
 * A point inside a building: across its outline at the height of its middle (between its southmost and
 * northmost point), the middle of the widest stretch inside, holes counted. Inside also for an L or a U.
 */
function inside(rings) {
  const all = rings.flatMap((r) => r.pts);
  let s = Infinity;
  let n = -Infinity;
  for (const [, lat] of all) {
    s = Math.min(s, lat);
    n = Math.max(n, lat);
  }
  for (const f of [0.5, 0.37, 0.63, 0.25, 0.75]) {
    const y = s + (n - s) * f + 1e-9;
    const xs = [];
    for (const r of rings)
      for (let i = 0, j = r.pts.length - 1; i < r.pts.length; j = i++) {
        const [xi, yi] = r.pts[i];
        const [xj, yj] = r.pts[j];
        if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi));
      }
    xs.sort((a, b) => a - b);
    let best = null;
    for (let k = 0; k + 1 < xs.length; k += 2) if (!best || xs[k + 1] - xs[k] > best[1] - best[0]) best = [xs[k], xs[k + 1]];
    if (best && best[1] > best[0]) return [(best[0] + best[1]) / 2, y];
  }
  return null;
}

/** A recorded height, or floors × 3 m; NaN where neither is. */
function heightOf(tags) {
  const h = parseFloat(String(tags.height ?? '').replace(',', '.'));
  if (Number.isFinite(h) && h > 0) return h;
  const f = parseFloat(String(tags['building:levels'] ?? '').replace(',', '.'));
  return Number.isFinite(f) && f > 0 ? f * FLOOR_M : NaN;
}

const indexPath = join(out, 'shapes.json');
const index = existsSync(indexPath)
  ? JSON.parse(readFileSync(indexPath, 'utf8'))
  : { format: VERSION, zoom: ZOOM, credit: 'Roof shapes © OpenStreetMap contributors, ODbL', squares: {} };

for (const sq of squares) {
  const [lat0, lon0] = sq.split(/[,_]/).map(Number);
  const t0 = Date.now();
  const seen = new Map();
  for (let s = lat0; s < lat0 + 1 - 1e-9; s += STEP)
    for (let w = lon0; w < lon0 + 1 - 1e-9; w += STEP) {
      const n = Math.min(lat0 + 1, s + STEP);
      const e = Math.min(lon0 + 1, w + STEP);
      for (const b of await piece(+s.toFixed(4), +w.toFixed(4), +n.toFixed(4), +e.toFixed(4))) seen.set(b.id, b);
    }
  const cells = new Map();
  const cellAt = (k) => {
    let c = cells.get(k);
    if (!c) cells.set(k, (c = { n: 0, pitched: 0, hipped: 0, points: [] }));
    return c;
  };
  const tally = { buildings: 0, houses: 0, points: 0, shapes: {} };
  for (const b of seen.values()) {
    const shape = shapeOf(b.tags['roof:shape']);
    if (!shape) continue;
    const pt = inside(b.rings);
    if (!pt) continue;
    // a building counts in the one-degree square its point lies in
    if (pt[1] < lat0 || pt[1] >= lat0 + 1 || pt[0] < lon0 || pt[0] >= lon0 + 1) continue;
    tally.buildings++;
    tally.shapes[shape] = (tally.shapes[shape] ?? 0) + 1;
    const toM = metres(pt[1]);
    const area = b.rings.reduce((a, r) => a + (r.outer ? 1 : -1) * Math.abs(ringArea(r.pts.map(toM))), 0);
    const height = heightOf(b.tags);
    const house = area >= HOUSE_SMALL && area <= HOUSE_LARGE && !(height > HOUSE_HIGH);
    const pitched = shape === 'gabled' || shape === 'hipped' || shape === 'pyramidal';
    const { cx, cy, fx, fy } = cellOf(pt[0], pt[1]);
    const c = cellAt(`${cx},${cy}`);
    if (house) {
      tally.houses++;
      c.n++;
      if (pitched) c.pitched++;
      if (shape === 'hipped' || shape === 'pyramidal') c.hipped++;
    }
    if ((pitched && !(height > TAGGED_HIGH)) || (!pitched && house)) {
      c.points.push({ fx, fy, shape });
      tally.points++;
    }
  }
  const bytes = encode({ lat0, lon0, cells });
  // read back what was written
  const back = decode(bytes);
  for (const [k, c] of cells) {
    const b = back.cells.get(k);
    if (!(c.n || c.points.length)) continue;
    if (!b || b.n !== c.n || b.pitched !== c.pitched || b.hipped !== c.hipped || b.points.length !== c.points.length) throw new Error(`read back: square ${k} differs`);
  }
  const file = `shapes/${lat0}_${lon0}.bin`;
  writeFileSync(join(out, file), bytes);
  index.squares[`${lat0},${lon0}`] = {
    file,
    made: new Date().toISOString().slice(0, 10),
    buildings: tally.buildings,
    houses: tally.houses,
    points: tally.points,
    shapes: tally.shapes,
    bytes: bytes.length,
    sha: createHash('sha256').update(bytes).digest('hex').slice(0, 12),
  };
  index.squares = Object.fromEntries(Object.entries(index.squares).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  console.log(`${lat0},${lon0}: ${tally.buildings} buildings with a roof shape (${JSON.stringify(tally.shapes)}), ${tally.houses} of them houses, ${tally.points} points, ${bytes.length} bytes, ${Math.round((Date.now() - t0) / 1000)} s`);
}
