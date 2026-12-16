/**
 * The roof shapes' file: what OpenStreetMap records of roof shapes (`roof:shape`) in each square of about 200 m
 * (a map tile at zoom 17, as the roof squares' colours: `format.mjs`) of one one-degree square. Written by
 * `shapes.mjs`, read by the game (`src/geo/roofShapesFile.ts`) and by `roofShapes.ts` there.
 *
 * Kept apart from the colours' file: those were checked against aerial photos as they are, and stay so.
 *
 * For each square: of its houses (25 to 600 m², up to 15 m where a height or floor count says so) with a shape
 * recorded, how many, of them pitched (gabled, hipped, pyramidal and the like), and of those hipped (or a
 * pyramid). And every building with a shape recorded, house or not: a point inside it (the game matches it to
 * the building whose outline holds the point, the same from every square, whatever number the tiles give it)
 * and its shape, in the square the point lies in.
 *
 * Version 1, little-endian:
 *    0  'RSS' and the version, 1
 *    4  uint8   zoom of the squares (17)
 *    5  int8    south edge of the one-degree square (whole degrees)
 *    6  int16   west edge
 *    8  uint32  x of the first column of squares (the map tile's x at that zoom)
 *   12  uint32  y of the first row (the northern one)
 *   16  uint16  columns
 *   18  uint16  rows
 *   20  uint32  squares in the file
 *   24  each square, in the order of its number (row × columns + column):
 *       varint  its number less the previous square's (the first: its number)
 *       varint  houses with a shape recorded, varint of them pitched, varint of those hipped
 *       varint  buildings with a shape recorded whose point is in it, then for each:
 *               uint16 east, uint16 south within the square (0 to 65535 across it), uint8 shape (`SHAPES`)
 */

import { cellX, cellY } from './format.mjs';

export const VERSION = 1;
export const ZOOM = 17;

/** the shapes, by their number in the file */
export const SHAPES = ['flat', 'gabled', 'hipped', 'pyramidal', 'other'];

/**
 * OpenStreetMap's `roof:shape` as one of `SHAPES`: what the game builds it as. Gambrel, saltbox, half-hipped and
 * the like are a gable from above; mansard and side-hipped roofs slope on all sides; a mono-pitch (skillion),
 * domes, onions and the rest the game builds flat, so they are "other": neither pitched nor flat in the counts.
 */
export function shapeOf(tag) {
  const t = String(tag ?? '').trim().toLowerCase();
  if (!t) return null;
  if (t === 'flat') return 'flat';
  if (['gabled', 'half-hipped', 'gambrel', 'saltbox', 'crosspitched', 'round_gabled', 'double_gabled'].includes(t)) return 'gabled';
  if (['hipped', 'side_hipped', 'hipped-and-gabled', 'mansard', 'many'].includes(t)) return 'hipped';
  if (t === 'pyramidal') return 'pyramidal';
  return 'other';
}

const N = 2 ** ZOOM;

function varint(out, v) {
  let x = Math.floor(v);
  while (x >= 128) {
    out.push((x % 128) | 128);
    x = Math.floor(x / 128);
  }
  out.push(x);
}

/** The columns and rows of squares of a one-degree square. */
export function frameOfSquare(lat0, lon0) {
  const x0 = cellX(lon0);
  const x1 = cellX(lon0 + 1 - 1e-9);
  const y0 = cellY(lat0 + 1 - 1e-9);
  const y1 = cellY(lat0);
  return { x0, y0, cols: x1 - x0 + 1, rows: y1 - y0 + 1 };
}

/**
 * `cells`: Map from "cx,cy" (zoom-17 column and row) to { n, pitched, hipped, points: [{ fx, fy, shape }] } with
 * fx, fy in [0, 1) across the square (east, south). Returns the file's bytes.
 */
export function encode({ lat0, lon0, cells }) {
  const { x0, y0, cols, rows } = frameOfSquare(lat0, lon0);
  const list = [];
  for (const [k, c] of cells) {
    const [cx, cy] = k.split(',').map(Number);
    const col = cx - x0;
    const row = cy - y0;
    if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
    if (!c.n && !c.points?.length) continue;
    list.push({ num: row * cols + col, c });
  }
  list.sort((a, b) => a.num - b.num);
  const body = [];
  let prev = 0;
  for (const { num, c } of list) {
    varint(body, num - prev);
    prev = num;
    varint(body, c.n);
    varint(body, c.pitched);
    varint(body, c.hipped);
    const pts = c.points ?? [];
    varint(body, pts.length);
    for (const p of pts) {
      const fx = Math.max(0, Math.min(65535, Math.round(p.fx * 65535)));
      const fy = Math.max(0, Math.min(65535, Math.round(p.fy * 65535)));
      body.push(fx & 255, fx >> 8, fy & 255, fy >> 8, SHAPES.indexOf(p.shape) >= 0 ? SHAPES.indexOf(p.shape) : 4);
    }
  }
  const out = new Uint8Array(24 + body.length);
  const dv = new DataView(out.buffer);
  out.set([82, 83, 83, VERSION, ZOOM]);
  dv.setInt8(5, lat0);
  dv.setInt16(6, lon0, true);
  dv.setUint32(8, x0, true);
  dv.setUint32(12, y0, true);
  dv.setUint16(16, cols, true);
  dv.setUint16(18, rows, true);
  dv.setUint32(20, list.length, true);
  out.set(body, 24);
  return out;
}

/** Reads a file back (for the tools and tests): { lat0, lon0, cells } as `encode` takes it. */
export function decode(bytes) {
  const b = bytes;
  if (b[0] !== 82 || b[1] !== 83 || b[2] !== 83 || b[3] !== VERSION) throw new Error('not a roof shapes file');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const lat0 = dv.getInt8(5);
  const lon0 = dv.getInt16(6, true);
  const x0 = dv.getUint32(8, true);
  const y0 = dv.getUint32(12, true);
  const cols = dv.getUint16(16, true);
  const count = dv.getUint32(20, true);
  let p = 24;
  const read = () => {
    let v = 0;
    let mul = 1;
    for (;;) {
      const byte = b[p++];
      v += (byte & 127) * mul;
      if (byte < 128) return v;
      mul *= 128;
    }
  };
  const cells = new Map();
  let num = 0;
  for (let k = 0; k < count; k++) {
    num += read();
    const cx = x0 + (num % cols);
    const cy = y0 + Math.floor(num / cols);
    const c = { n: read(), pitched: read(), hipped: read(), points: [] };
    const m = read();
    for (let j = 0; j < m; j++) {
      c.points.push({ fx: (b[p] | (b[p + 1] << 8)) / 65535, fy: (b[p + 2] | (b[p + 3] << 8)) / 65535, shape: SHAPES[b[p + 4]] ?? 'other' });
      p += 5;
    }
    cells.set(`${cx},${cy}`, c);
  }
  return { lat0, lon0, cells };
}

/** A spot's square and where in it (east, south, 0 to 1). */
export function cellOf(lon, lat) {
  const x = ((lon + 180) / 360) * N;
  const r = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * N;
  return { cx: Math.floor(x), cy: Math.floor(y), fx: x - Math.floor(x), fy: y - Math.floor(y) };
}
