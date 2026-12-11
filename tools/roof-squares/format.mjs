/**
 * The roof squares' file: what the satellite tells about the roofs in each square of about 200 m (a map tile
 * at zoom 17: 306 m at the equator, 196 m in Germany, 180 m in Rostock) of one one-degree square. Written by
 * `bake.mjs`, read by `draw.mjs` and, from step 2 of docs/roof-squares.md, by the game.
 *
 * A square of about 200 m is kept in the file of the one-degree square its middle lies in (`squareOfCell`),
 * so every spot on earth has exactly one place to look. The one-degree squares are named as in the play
 * counts, by their south-west corner: "53,9" for Hamburg, in the file `53_9.bin`.
 *
 * Version 1, little-endian:
 *    0  'RSQ' and the version, 1
 *    4  uint8   zoom of the squares (17)
 *    5  int8    south edge of the one-degree square (whole degrees)
 *    6  int16   west edge
 *    8  uint32  x of the first column of squares (the map tile's x at that zoom)
 *   12  uint32  y of the first row (the northern one)
 *   16  uint16  columns
 *   18  uint16  rows
 *   20  uint16  year of the satellite picture (2021)
 *   22  uint16  colours in the palette (1 to 256)
 *   24  uint32  squares in the file
 *   28  the palette: 3 bytes each, sRGB
 *   then each square, in the order of its number (row × columns + column):
 *       varint  its number less the previous square's (the first: its number)
 *       uint8   what it holds: 1 houses, 2 large buildings; 4 the houses' estimate is made from the squares
 *               around it (too few readings of its own: the 3 × 3, or the 5 × 5), 8 the large buildings'
 *       for houses, then for large buildings, where held, 4 bytes:
 *               uint8 readings (255 for 255 or more), uint8 share of red-brown roofs (0 to 255),
 *               uint8 palette number of the red-brown, uint8 palette number of the other colour.
 *               With a share of 0 the red-brown means nothing, with 255 the other colour.
 */

export const VERSION = 1;
export const ZOOM = 17;
const N = 2 ** ZOOM;

/** The column and row of the square of about 200 m a spot is in. */
export const cellX = (lon) => Math.floor(((lon + 180) / 360) * N);
export function cellY(lat) {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * N);
}
/** The west edge of a column and the north edge of a row (half-numbers give the middle). */
export const lonOfX = (x) => (x / N) * 360 - 180;
export const latOfY = (y) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / N))) * 180) / Math.PI;

/** The one-degree square whose file holds a square of about 200 m: the one its middle lies in. */
export function squareOfCell(cx, cy) {
  return [Math.floor(latOfY(cy + 0.5)), Math.floor(lonOfX(cx + 0.5))];
}

export const squareName = (lat0, lon0) => `${lat0},${lon0}`;
export const fileName = (lat0, lon0) => `${lat0}_${lon0}.bin`;

/** "53,9" → [53, 9] */
export function parseSquare(s) {
  const m = /^(-?\d+),(-?\d+)$/.exec(String(s).trim());
  if (!m) return null;
  const lat0 = Number(m[1]);
  const lon0 = Number(m[2]);
  return lat0 >= -90 && lat0 < 90 && lon0 >= -180 && lon0 < 180 ? [lat0, lon0] : null;
}

/**
 * The palette: where the file's colours are 256 or fewer, those; else the 256 most common at 5 bits a
 * channel, each the mean of the colours in it. Each colour goes to the nearest. The same colours give the
 * same palette in any order.
 */
function palette(colours) {
  const keyOf = (c) => (c[0] << 16) | (c[1] << 8) | c[2];
  const exact = new Map();
  for (const c of colours) exact.set(keyOf(c), (exact.get(keyOf(c)) ?? 0) + 1);
  let entries;
  if (exact.size <= 256) {
    entries = [...exact.keys()].sort((a, b) => a - b).map((k) => [k >> 16, (k >> 8) & 255, k & 255]);
  } else {
    const bins = new Map();
    for (const [k, n] of exact) {
      const [r, g, b] = [k >> 16, (k >> 8) & 255, k & 255];
      const bin = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      const s = bins.get(bin) ?? { n: 0, r: 0, g: 0, b: 0 };
      s.n += n;
      s.r += r * n;
      s.g += g * n;
      s.b += b * n;
      bins.set(bin, s);
    }
    entries = [...bins]
      .sort((p, q) => q[1].n - p[1].n || p[0] - q[0])
      .slice(0, 256)
      .sort((p, q) => p[0] - q[0])
      .map(([, s]) => [Math.round(s.r / s.n), Math.round(s.g / s.n), Math.round(s.b / s.n)]);
  }
  if (!entries.length) entries = [[128, 128, 128]];
  const index = new Map();
  const find = (c) => {
    const k = keyOf(c);
    let i = index.get(k);
    if (i === undefined) {
      let best = Infinity;
      entries.forEach((e, j) => {
        const d = (e[0] - c[0]) ** 2 + (e[1] - c[1]) ** 2 + (e[2] - c[2]) ** 2;
        if (d < best) [best, i] = [d, j];
      });
      index.set(k, i);
    }
    return i;
  };
  return { entries, find };
}

/**
 * The file's bytes. `cells`: [{ cx, cy, houses?, large? }], each estimate { n, share (0 to 1), red: [r, g, b]
 * or null, other: [r, g, b] or null, borrowed }. Squares without either estimate are left out.
 */
export function encode({ lat0, lon0, year, cells }) {
  const held = cells.filter((c) => c.houses || c.large);
  if (!held.length) throw new Error(`${squareName(lat0, lon0)}: no square has an estimate`);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of held) {
    x0 = Math.min(x0, c.cx);
    y0 = Math.min(y0, c.cy);
    x1 = Math.max(x1, c.cx);
    y1 = Math.max(y1, c.cy);
  }
  const cols = x1 - x0 + 1;
  const rows = y1 - y0 + 1;
  if (cols > 65535 || rows > 65535) throw new Error('too many columns or rows for the file');
  const shareByte = (s) => Math.max(0, Math.min(255, Math.round(s * 255)));
  const used = [];
  for (const c of held)
    for (const e of [c.houses, c.large]) {
      if (!e) continue;
      const s = shareByte(e.share);
      if (s > 0 && e.red) used.push(e.red);
      if (s < 255 && e.other) used.push(e.other);
    }
  const pal = palette(used);
  const indexOf = (c) => (c.cy - y0) * cols + (c.cx - x0);
  const sorted = held.slice().sort((a, b) => indexOf(a) - indexOf(b));
  const out = [];
  const u8 = (v) => out.push(v & 255);
  const u16 = (v) => out.push(v & 255, (v >>> 8) & 255);
  const u32 = (v) => out.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255);
  const varint = (v) => {
    while (v > 127) {
      out.push((v & 127) | 128);
      v = Math.floor(v / 128);
    }
    out.push(v);
  };
  out.push(82, 83, 81, VERSION); // 'RSQ'
  u8(ZOOM);
  u8(lat0 & 255);
  u16(lon0 & 0xffff);
  u32(x0);
  u32(y0);
  u16(cols);
  u16(rows);
  u16(year);
  u16(pal.entries.length);
  u32(sorted.length);
  for (const e of pal.entries) out.push(e[0], e[1], e[2]);
  let prev = 0;
  for (const c of sorted) {
    const i = indexOf(c);
    varint(i - prev);
    prev = i;
    u8((c.houses ? 1 : 0) | (c.large ? 2 : 0) | (c.houses?.borrowed ? 4 : 0) | (c.large?.borrowed ? 8 : 0));
    for (const e of [c.houses, c.large]) {
      if (!e) continue;
      const s = shareByte(e.share);
      u8(Math.min(255, e.n));
      u8(s);
      u8(s > 0 && e.red ? pal.find(e.red) : 0);
      u8(s < 255 && e.other ? pal.find(e.other) : 0);
    }
  }
  return Uint8Array.from(out);
}

/**
 * Reads a file. `at(cx, cy)`: the estimates for a square of about 200 m, { houses, large }, each
 * { n, share (0 to 255), red: [r, g, b], other: [r, g, b], borrowed } or null; null where the file has
 * nothing for it (no building there, too few readings around, or another file's square).
 */
export function decode(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b[0] !== 82 || b[1] !== 83 || b[2] !== 81) throw new Error('not a roof squares file');
  if (b[3] !== VERSION) throw new Error(`roof squares file of version ${b[3]}, not ${VERSION}`);
  const zoom = b[4];
  const lat0 = dv.getInt8(5);
  const lon0 = dv.getInt16(6, true);
  const x0 = dv.getUint32(8, true);
  const y0 = dv.getUint32(12, true);
  const cols = dv.getUint16(16, true);
  const rows = dv.getUint16(18, true);
  const year = dv.getUint16(20, true);
  const colours = dv.getUint16(22, true);
  const count = dv.getUint32(24, true);
  let p = 28;
  const pal = b.subarray(p, p + colours * 3);
  p += colours * 3;
  const index = new Uint32Array(count);
  const flags = new Uint8Array(count);
  // 8 bytes a square: houses' readings, share, red, other; large buildings' the same
  const est = new Uint8Array(count * 8);
  let at = 0;
  for (let k = 0; k < count; k++) {
    let v = 0;
    let mul = 1;
    for (;;) {
      const byte = b[p++];
      v += (byte & 127) * mul;
      if (byte < 128) break;
      mul *= 128;
    }
    at += v;
    index[k] = at;
    const f = b[p++];
    flags[k] = f;
    if (f & 1) for (let j = 0; j < 4; j++) est[k * 8 + j] = b[p++];
    if (f & 2) for (let j = 0; j < 4; j++) est[k * 8 + 4 + j] = b[p++];
  }
  if (p !== b.length) throw new Error(`roof squares file: ${b.length - p} bytes left over`);
  const colour = (i) => [pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2]];
  const one = (k, off, held, borrowed) =>
    held ? { n: est[k * 8 + off], share: est[k * 8 + off + 1], red: colour(est[k * 8 + off + 2]), other: colour(est[k * 8 + off + 3]), borrowed } : null;
  return {
    zoom, lat0, lon0, x0, y0, cols, rows, year, count, palette: pal, index, flags, est,
    at(cx, cy) {
      const col = cx - x0;
      const row = cy - y0;
      if (col < 0 || row < 0 || col >= cols || row >= rows) return null;
      const want = row * cols + col;
      let lo = 0;
      let hi = count - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (index[mid] < want) lo = mid + 1;
        else if (index[mid] > want) hi = mid - 1;
        else {
          const f = flags[mid];
          return { houses: one(mid, 0, f & 1, !!(f & 4)), large: one(mid, 4, f & 2, !!(f & 8)) };
        }
      }
      return null;
    },
  };
}
