/**
 * Draws the roof squares' files over the buildings of an area, to look at what they say
 * (docs/roof-squares.md). Above: each square of about 200 m in the share of red-brown roofs on its houses
 * (dark blue-grey none, bright red all), with the share in %. Below: the colours that gives the buildings:
 * in each square that share of its houses red-brown (the red made stronger, to see it), the rest in its
 * other colour; large buildings from their own estimate; grey where a square has none.
 *
 *   node tools/roof-squares/draw.mjs <roofs dir> <out.png> <west,south,east,north> [--scale 0.383] [--cache dir]
 *
 * Needs the same as bake.mjs. The map tiles of the area are kept in the cache folder.
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { decode, cellX, cellY, lonOfX, latOfY, fileName } from './format.mjs';
import { get, pool, tileTemplate, tileX, tileY, TILE_ZOOM } from './sources.mjs';

const req = createRequire(new URL('../../package.json', import.meta.url));
const { VectorTile, classifyRings } = await import(req.resolve('@mapbox/vector-tile'));
const Pbf = (await import(req.resolve('pbf'))).default;

const args = process.argv.slice(2);
const opt = (name, d) => {
  const i = args.indexOf(name);
  if (i < 0) return d;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const scale = Number(opt('--scale', '0.383'));
const cache = opt('--cache', '.cache/roof-squares');
const [dir, outPng, box] = args;
const [W, S, E, N] = (box ?? '').split(',').map(Number);
if (!dir || !outPng || ![W, S, E, N].every(Number.isFinite) || W >= E || S >= N) {
  console.error('usage: node tools/roof-squares/draw.mjs <roofs dir> <out.png> <west,south,east,north> [--scale px a metre] [--cache dir]');
  process.exit(1);
}

// the files of the one-degree squares the area touches
const files = new Map();
for (let la = Math.floor(S); la <= Math.floor(N); la++)
  for (let lo = Math.floor(W); lo <= Math.floor(E); lo++) {
    const p = join(dir, fileName(la, lo));
    if (existsSync(p)) files.set(`${la},${lo}`, decode(readFileSync(p)));
    else console.warn(`no file ${p}: grey there`);
  }
const estimate = (cx, cy) => {
  const la = Math.floor(latOfY(cy + 0.5));
  const lo = Math.floor(lonOfX(cx + 0.5));
  return files.get(`${la},${lo}`)?.at(cx, cy) ?? null;
};

// the area in metres from its north-west corner, then pixels
const lat0 = (S + N) / 2;
const mx = 111320 * Math.cos((lat0 * Math.PI) / 180);
const my = 111320;
const PW = Math.round((E - W) * mx * scale);
const PH = Math.round((N - S) * my * scale);
const GAP = 40;
const toPx = (lon, lat, panel) => [(lon - W) * mx * scale, (N - lat) * my * scale + panel * (PH + GAP)];

// the buildings, with their outlines
const template = await tileTemplate();
const tdir = join(cache, `pbf-z${TILE_ZOOM}`);
mkdirSync(tdir, { recursive: true });
const tiles = [];
for (let y = tileY(N); y <= tileY(S); y++) for (let x = tileX(W); x <= tileX(E); x++) tiles.push([x, y]);
const buildings = [];
const TN = 2 ** TILE_ZOOM;
await pool(tiles, 8, async ([x, y]) => {
  const path = join(tdir, `${x}-${y}.pbf`);
  let bytes;
  if (existsSync(path)) bytes = readFileSync(path);
  else {
    const res = await get(template.url.replace('{z}', TILE_ZOOM).replace('{x}', x).replace('{y}', y));
    bytes = res ? Buffer.from(await res.arrayBuffer()) : Buffer.alloc(0);
    writeFileSync(path, bytes);
  }
  const L = new VectorTile(new Pbf(bytes)).layers.building;
  if (!L) return;
  const Ext = L.extent;
  const lonOf = (u) => ((x + u / Ext) / TN) * 360 - 180;
  const latOf = (v) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + v / Ext)) / TN))) * 180) / Math.PI;
  for (let i = 0; i < L.length; i++) {
    const f = L.feature(i);
    if (f.type !== 3 || f.properties.hide_3d) continue;
    const h = Math.max(Number(f.properties.render_height ?? 5) || 5, 1);
    if (Math.min(Number(f.properties.render_min_height ?? 0) || 0, h - 0.5) > 0.5) continue;
    for (const rings of classifyRings(f.loadGeometry())) {
      const r = rings[0];
      if (!r || r.length < 4) continue;
      let a = 0, cx = 0, cy = 0;
      for (let k = 0; k < r.length - 1; k++) {
        const c = r[k].x * r[k + 1].y - r[k + 1].x * r[k].y;
        a += c;
        cx += (r[k].x + r[k + 1].x) * c;
        cy += (r[k].y + r[k + 1].y) * c;
      }
      if (Math.abs(a) < 1e-9) continue;
      cx /= 3 * a;
      cy /= 3 * a;
      if (!(cx >= 0 && cx < Ext && cy >= 0 && cy < Ext)) continue;
      const lon = lonOf(cx), lat = latOf(cy);
      if (lon < W || lon > E || lat < S || lat > N) continue;
      const mpu = (40075016.686 * Math.cos((lat * Math.PI) / 180)) / (TN * Ext);
      buildings.push({
        lon, lat, height: h, area: (Math.abs(a) / 2) * mpu * mpu,
        rings: rings.map((ring) => ring.map((p) => [lonOf(p.x), latOf(p.y)])),
      });
    }
  }
});
buildings.sort((p, q) => p.lat - q.lat || p.lon - q.lon);

// ---------------------------------------------------------------- drawing
const IW = PW, IH = 2 * PH + GAP;
const img = Buffer.alloc(IW * IH * 3);
const BG = [24, 26, 30];
for (let i = 0; i < IW * IH; i++) img.set(BG, i * 3);
const put = (x, y, c) => {
  if (x < 0 || y < 0 || x >= IW || y >= IH) return;
  img.set(c, (y * IW + x) * 3);
};
/** fills rings (pixel points) even-odd, by pixel middles */
function fill(rings, c) {
  let y0 = Infinity, y1 = -Infinity;
  for (const r of rings) for (const [, y] of r) [y0, y1] = [Math.min(y0, y), Math.max(y1, y)];
  for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(IH - 1, Math.ceil(y1)); j++) {
    const yc = j + 0.5;
    const xs = [];
    for (const r of rings)
      for (let k = 0; k < r.length; k++) {
        const [ax, ay] = r[k];
        const [bx, by] = r[(k + 1) % r.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) * (bx - ax)) / (by - ay));
      }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= Math.min(IW - 1, Math.floor(xs[k + 1] - 0.5)); x++) put(x, j, c);
  }
}
function line([x0, y0], [x1, y1], c) {
  [x0, y0, x1, y1] = [x0, y0, x1, y1].map(Math.round);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let n = 0; n < 100000; n++) {
    put(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) [err, x0] = [err + dy, x0 + sx];
    if (e2 <= dx) [err, y0] = [err + dx, y0 + sy];
  }
}
// digits 3 × 5, drawn 3 times as large
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
function text(s, x, y, c, k = 3) {
  for (const ch of s) {
    const g = DIGITS[ch.charCodeAt(0) - 48];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % 3) * k + a, y + Math.floor(i / 3) * k + b, c);
    x += 4 * k;
  }
}
// saturation times k, as Python's colorsys does it
function boost([r, g, b], k) {
  [r, g, b] = [r / 255, g / 255, b / 255];
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [r, g, b].map((v) => Math.round(v * 255));
  let s = l <= 0.5 ? (max - min) / (max + min) : (max - min) / (2 - max - min);
  const rc = (max - r) / (max - min), gc = (max - g) / (max - min), bc = (max - b) / (max - min);
  let h = r === max ? bc - gc : g === max ? 2 + rc - bc : 4 + gc - rc;
  h = (((h / 6) % 1) + 1) % 1;
  s = Math.min(1, s * k);
  const m2 = l <= 0.5 ? l * (1 + s) : l + s - l * s;
  const m1 = 2 * l - m2;
  const v = (hue) => {
    hue = ((hue % 1) + 1) % 1;
    if (hue < 1 / 6) return m1 + (m2 - m1) * hue * 6;
    if (hue < 0.5) return m2;
    if (hue < 2 / 3) return m1 + (m2 - m1) * (2 / 3 - hue) * 6;
    return m1;
  };
  return [v(h + 1 / 3), v(h), v(h - 1 / 3)].map((x) => Math.round(x * 255));
}
function hash(a, b) {
  let h = (Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

// above: the squares of about 200 m
let squares = 0;
for (let cy = cellY(N); cy <= cellY(S); cy++)
  for (let cx = cellX(W); cx <= cellX(E); cx++) {
    const e = estimate(cx, cy)?.houses;
    if (!e) continue;
    squares++;
    const s = e.share / 255;
    const [x0, y0] = toPx(lonOfX(cx), latOfY(cy), 0);
    const [x1, y1] = toPx(lonOfX(cx + 1), latOfY(cy + 1), 0);
    const c = [Math.round(40 + 190 * s), Math.round(70 - 30 * s), Math.round(80 - 40 * s)];
    const cl = (v) => Math.max(0, Math.min(PH, v));
    fill([[[x0, cl(y0)], [x1, cl(y0)], [x1, cl(y1)], [x0, cl(y1)]]], c);
    if (x1 - x0 > 34 && y0 >= 0 && y0 + 20 < PH) text(String(Math.round(100 * s)), Math.round(x0) + 4, Math.round(y0) + 4, [240, 240, 240]);
  }
for (const b of buildings)
  for (const r of b.rings) {
    const pts = r.map(([lo, la]) => toPx(lo, la, 0));
    for (let k = 0; k + 1 < pts.length; k++) line(pts[k], pts[k + 1], [15, 15, 15]);
  }

// below: the buildings in the colours it gives them
const counts = { red: 0, other: 0, none: 0 };
for (const b of buildings) {
  const house = b.area >= 25 && b.area <= 600 && b.height <= 15;
  const e = b.area < 25 ? null : (estimate(cellX(b.lon), cellY(b.lat)) ?? {})[house ? 'houses' : 'large'];
  let c = [120, 120, 120];
  if (e) {
    const red = hash(Math.round(b.lon * 1e6), Math.round(b.lat * 1e6)) < e.share / 255;
    c = red ? boost(e.red, 3) : boost(e.other, 0.4).map((v) => Math.round(0.9 * v));
    counts[red ? 'red' : 'other']++;
  } else counts.none++;
  fill(b.rings.map((r) => r.map(([lo, la]) => toPx(lo, la, 1))), c);
}

// ---------------------------------------------------------------- PNG
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buf) => {
  let c = 0xffffffff;
  for (const v of buf) c = crcTable[(c ^ v) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};
const raw = Buffer.alloc((IW * 3 + 1) * IH);
for (let y = 0; y < IH; y++) img.copy(raw, y * (IW * 3 + 1) + 1, y * IW * 3, (y + 1) * IW * 3);
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(IW, 0);
ihdr.writeUInt32BE(IH, 4);
ihdr.set([8, 2, 0, 0, 0], 8);
writeFileSync(outPng, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log(`${outPng}: ${IW} × ${IH}; ${buildings.length} buildings (red-brown ${counts.red}, other colour ${counts.other}, no estimate ${counts.none}); ${squares} squares with an estimate for houses`);
