/**
 * Roof shapes as OpenStreetMap records them (`roof:shape`), for `roofShapes.ts`: the game's map tiles carry none,
 * so the roof squares' bake reads them for the places it makes (`tools/roof-squares/shapes.mjs`; the format:
 * `tools/roof-squares/shapes-format.mjs`) into a file per one-degree square beside the colours',
 * `roofs/shapes/<lat>_<lon>.bin`, listed in `roofs/shapes.json`. Where there is none, nothing is known, and the
 * satellite and the region's habits decide.
 *
 * As the colours' files (`roofSquares.ts`): a file is asked for once a visit, by its checksum, and kept on the
 * device as the map's tiles are; the list is kept for 12 hours and waited for a few seconds at most. Not in a
 * build with the map shipped beside the page, nor with `?try=noroofs` or `?try=noroofsquares`.
 */

import { cacheGet, cacheSet } from './cache';
import { BAKED, mapFetch } from './mapCache';
import type { LngLat } from './projection';
import { cellX, cellY, LIST_WAIT_MS, ROOF_ZOOM, roofSquaresWanted, squaresNear } from './roofSquares';
import type { MapRoofs, MappedShape } from '../game/roofShapes';

const FORMAT = 1;
const SHAPES: MappedShape[] = ['flat', 'gabled', 'hipped', 'pyramidal', 'other'];
const N = 2 ** ROOF_ZOOM;
const lonOfX = (x: number): number => (x / N) * 360 - 180;
const latOfY = (y: number): number => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / N))) * 180) / Math.PI;

/** One square of about 200 m: its houses with a recorded shape, and the buildings with one whose point is in it. */
interface ShapesCell {
  n: number;
  pitched: number;
  hipped: number;
  points: Array<{ lon: number; lat: number; shape: MappedShape }>;
}

/** One one-degree square's file, read. */
export interface ShapesFile {
  square: string;
  at(cx: number, cy: number): ShapesCell | null;
}

/** Reads a file (shapes-format.mjs, version 1); throws on anything else. */
export function readShapesFile(bytes: Uint8Array): ShapesFile {
  const b = bytes;
  if (b.length < 24 || b[0] !== 82 || b[1] !== 83 || b[2] !== 83) throw new Error('not a roof shapes file');
  if (b[3] !== FORMAT) throw new Error(`roof shapes file of version ${b[3]}`);
  if (b[4] !== ROOF_ZOOM) throw new Error(`roof shapes at zoom ${b[4]}`);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const lat0 = dv.getInt8(5);
  const lon0 = dv.getInt16(6, true);
  const x0 = dv.getUint32(8, true);
  const y0 = dv.getUint32(12, true);
  const cols = dv.getUint16(16, true);
  const count = dv.getUint32(20, true);
  let p = 24;
  const read = (): number => {
    let v = 0;
    let mul = 1;
    for (;;) {
      if (p >= b.length) throw new Error('roof shapes file cut short');
      const byte = b[p++];
      v += (byte & 127) * mul;
      if (byte < 128) return v;
      mul *= 128;
    }
  };
  const cells = new Map<number, ShapesCell>();
  let num = 0;
  for (let k = 0; k < count; k++) {
    num += read();
    const cx = x0 + (num % cols);
    const cy = y0 + Math.floor(num / cols);
    const cell: ShapesCell = { n: read(), pitched: read(), hipped: read(), points: [] };
    const m = read();
    if (p + m * 5 > b.length) throw new Error('roof shapes file cut short');
    for (let j = 0; j < m; j++) {
      const fx = (b[p] | (b[p + 1] << 8)) / 65535;
      const fy = (b[p + 2] | (b[p + 3] << 8)) / 65535;
      cell.points.push({ lon: lonOfX(cx + fx), lat: latOfY(cy + fy), shape: SHAPES[b[p + 4]] ?? 'other' });
      p += 5;
    }
    cells.set(cy * N + cx, cell);
  }
  if (p !== b.length) throw new Error('roof shapes file of the wrong length');
  return { square: `${lat0},${lon0}`, at: (cx, cy) => cells.get(cy * N + cx) ?? null };
}

/**
 * Answers from the files given, each square of about 200 m from the file that holds it. A square with fewer than
 * `POOL_BELOW` houses recorded takes in the eight around it at half weight, so a few recorded nearby still tell.
 */
export function mapRoofsOf(files: readonly ShapesFile[]): MapRoofs {
  // The baker files each house by its own point, so a square of about 200 m on a degree line has houses in two
  // (or four) files: its entries in every file are taken together, each house once.
  const merged = new Map<string, ShapesCell | null>();
  const cell = (cx: number, cy: number): ShapesCell | null => {
    const id = `${cx},${cy}`;
    let c = merged.get(id);
    if (c !== undefined) return c;
    c = null;
    for (const f of files) {
      const part = f.at(cx, cy);
      if (!part) continue;
      c = c ? { n: c.n + part.n, pitched: c.pitched + part.pitched, hipped: c.hipped + part.hipped,
        points: [...c.points, ...part.points] } : part;
    }
    merged.set(id, c);
    return c;
  };
  const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;
  return {
    within(w, s, e, n) {
      const out: Array<{ lon: number; lat: number; shape: MappedShape }> = [];
      for (let cy = cellY(n); cy <= cellY(s); cy++)
        for (let cx = cellX(wrap(w)); cx <= cellX(wrap(e)); cx++)
          for (const pt of cell(cx, cy)?.points ?? []) if (pt.lon >= w && pt.lon <= e && pt.lat >= s && pt.lat <= n) out.push(pt);
      return out;
    },
    square(lon, lat) {
      const cx = cellX(wrap(lon));
      const cy = cellY(lat);
      const own = cell(cx, cy);
      let n = own?.n ?? 0;
      let pitched = own?.pitched ?? 0;
      let hipped = own?.hipped ?? 0;
      if (n < POOL_BELOW)
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const c = cell(cx + dx, cy + dy);
            if (!c) continue;
            n += c.n / 2;
            pitched += c.pitched / 2;
            hipped += c.hipped / 2;
          }
      return n > 0 ? { n, pitched, hipped } : null;
    },
  };
}

/** a square with fewer houses recorded than this takes in the ones around it */
export const POOL_BELOW = 6;

const folder = (): string => `${import.meta.env.BASE_URL}roofs/`;
interface ShapesIndex {
  format: number;
  squares: Record<string, { file: string; sha?: string }>;
}
let index: Promise<ShapesIndex | null> | null = null;
const files = new Map<string, Promise<ShapesFile | null>>();
const LIST_KEY = 'roofs:shapes';
const LIST_KEPT_MS = 12 * 3600 * 1000;

function parseIndex(text: string | null | undefined): ShapesIndex | null {
  if (!text) return null;
  try {
    const got = JSON.parse(text) as ShapesIndex;
    return got?.format === FORMAT && got.squares && typeof got.squares === 'object' ? got : null;
  } catch {
    return null;
  }
}

async function readIndex(): Promise<ShapesIndex | null> {
  const kept = parseIndex(await cacheGet<string>(LIST_KEY, LIST_KEPT_MS));
  if (kept) return kept;
  const stop = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = stop ? setTimeout(() => stop.abort(), LIST_WAIT_MS) : null;
  let text: string | null = null;
  try {
    const res = await fetch(`${folder()}shapes.json`, { cache: 'no-cache', signal: stop?.signal });
    // a dev server answers a missing file with the page itself, a hotel's network with its login page
    if (res.ok && !(res.headers.get('content-type') ?? '').includes('html')) text = await res.text();
  } catch {
    text = null;
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
  const got = parseIndex(text);
  if (got) {
    void cacheSet(LIST_KEY, text);
    return got;
  }
  return parseIndex(await cacheGet<string>(LIST_KEY, Infinity));
}

function fileOf(square: string, entry: { file: string; sha?: string }): Promise<ShapesFile | null> {
  let f = files.get(square);
  if (!f) {
    f = (async () => {
      try {
        const res = await mapFetch(`${folder()}${entry.file}${entry.sha ? `?v=${entry.sha}` : ''}`);
        if (!res.ok) return null;
        const file = readShapesFile(new Uint8Array(await res.arrayBuffer()));
        return file.square === square ? file : null;
      } catch {
        return null;
      }
    })();
    files.set(square, f);
  }
  return f;
}

/** The recorded roof shapes for a square of the game (`sizeM` wide around `centre`); null where there are none. */
export async function loadMapRoofs(centre: LngLat, sizeM: number): Promise<MapRoofs | null> {
  if (BAKED || !roofSquaresWanted()) return null;
  try {
    if ((new URLSearchParams(location.search).get('try') ?? '').split(',').includes('noroofs')) return null;
  } catch {
    // no address to read: as asked
  }
  const idx = await (index ??= readIndex());
  if (!idx) return null;
  const wanted = squaresNear(centre, sizeM / 2 + 500).filter((s) => Object.prototype.hasOwnProperty.call(idx.squares, s));
  const got = (await Promise.all(wanted.map((s) => fileOf(s, idx.squares[s])))).filter((f): f is ShapesFile => f !== null);
  return got.length ? mapRoofsOf(got) : null;
}
