/**
 * Roof colours read from a satellite picture (docs/roof-squares.md): for each square of about 200 m (the
 * map's tiles at zoom 17: 306 m at the equator, 196 m in Germany), the share of red-brown roofs on its houses,
 * and their middle red-brown and middle other colour, as ESA's 10 m picture of 2021 shows them. Made by
 * `tools/roof-squares/bake.mjs` for the places people play, one file a one-degree square, beside the game in
 * `roofs/` (the format: `tools/roof-squares/format.mjs`). Elsewhere there is none, and the game's own rules
 * apply.
 *
 * Within a visit a one-degree square's file is used for every square of the game or for none: it is asked
 * for once, and what came of it (the file, or nothing) is kept, so a roof never changes colour when the next
 * square loads. The files are kept on the device as the map's tiles are (`mapFetch`), asked for by their
 * checksum, so one made again is fetched again; the list of them is kept for 12 hours, as the map's style is,
 * and waited for a few seconds at most (`readIndex`). Not in a build with the map shipped beside the page
 * (`BAKED`).
 *
 * `?try=noroofsquares` leaves them out, to compare.
 */

import { cacheGet, cacheSet } from './cache';
import { BAKED, mapFetch } from './mapCache';
import type { LngLat } from './projection';
import { assetBase } from '../base';

/** sRGB, 0 to 255 */
export type Rgb = [number, number, number];

/** What the satellite tells about one kind of building in a square of about 200 m. */
export interface RoofEstimate {
  /** buildings read (255 for 255 or more) */
  n: number;
  /** of them with a red-brown roof, 0 to 1 */
  share: number;
  /** the middle red-brown and the middle other roof as the satellite saw them: paler than the roofs */
  red: Rgb;
  other: Rgb;
  /** made from the squares around it (too few readings of its own) */
  borrowed: boolean;
}

/** The estimates at a spot (`houses`: 25 to 600 m² and up to 15 m high, as `LocalColours.house`; `large`: the rest), null where there are none. */
export interface RoofSquares {
  houses(lon: number, lat: number): RoofEstimate | null;
  large(lon: number, lat: number): RoofEstimate | null;
}

export function roofSquaresWanted(): boolean {
  try {
    return !(new URLSearchParams(location.search).get('try') ?? '').split(',').includes('noroofsquares');
  } catch {
    return true;
  }
}

/** the files' format (`VERSION` in format.mjs) and the zoom of their squares */
const FORMAT = 1;
export const ROOF_ZOOM = 17;
const N = 2 ** ROOF_ZOOM;

/** The column and row of the square of about 200 m a spot is in. */
export const cellX = (lon: number): number => Math.floor(((lon + 180) / 360) * N);
export function cellY(lat: number): number {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * N);
}
const lonOfX = (x: number): number => (x / N) * 360 - 180;
const latOfY = (y: number): number => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / N))) * 180) / Math.PI;

/** The one-degree square whose file holds a square of about 200 m: the one its middle lies in ("lat,lon" of its south-west corner). */
export function squareOfCell(cx: number, cy: number): string {
  return `${Math.floor(latOfY(cy + 0.5))},${Math.floor(lonOfX(cx + 0.5))}`;
}

/** One one-degree square's file, read. */
export interface RoofFile {
  /** "lat,lon" of its south-west corner */
  square: string;
  /** the estimates of a square of about 200 m, by its column and row; null where the file has none */
  at(cx: number, cy: number): { houses: RoofEstimate | null; large: RoofEstimate | null } | null;
}

/** Reads a file (format.mjs, version 1); throws on anything else. */
export function readRoofFile(bytes: Uint8Array): RoofFile {
  const b = bytes;
  if (b.length < 28 || b[0] !== 82 || b[1] !== 83 || b[2] !== 81) throw new Error('not a roof squares file');
  if (b[3] !== FORMAT) throw new Error(`roof squares file of version ${b[3]}`);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b[4] !== ROOF_ZOOM) throw new Error(`roof squares at zoom ${b[4]}`);
  const lat0 = dv.getInt8(5);
  const lon0 = dv.getInt16(6, true);
  const x0 = dv.getUint32(8, true);
  const y0 = dv.getUint32(12, true);
  const cols = dv.getUint16(16, true);
  const rows = dv.getUint16(18, true);
  const colours = dv.getUint16(22, true);
  const count = dv.getUint32(24, true);
  let p = 28;
  const pal = b.subarray(p, p + colours * 3);
  p += colours * 3;
  const index = new Uint32Array(count);
  const flags = new Uint8Array(count);
  // 8 bytes a square: the houses' readings, share, red and other; the large buildings' the same
  const est = new Uint8Array(count * 8);
  let at = 0;
  for (let k = 0; k < count; k++) {
    let v = 0;
    let mul = 1;
    for (;;) {
      if (p >= b.length) throw new Error('roof squares file cut short');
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
  if (p !== b.length) throw new Error('roof squares file of the wrong length');
  const colour = (i: number): Rgb => (i < colours ? [pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2]] : [128, 128, 128]);
  const one = (k: number, off: number, held: number, borrowed: boolean): RoofEstimate | null =>
    held ? { n: est[k * 8 + off], share: est[k * 8 + off + 1] / 255, red: colour(est[k * 8 + off + 2]), other: colour(est[k * 8 + off + 3]), borrowed } : null;
  return {
    square: `${lat0},${lon0}`,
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

/** Answers from the files given, each square of about 200 m from the file that holds it (`squareOfCell`). */
export function roofSquaresOf(files: readonly RoofFile[]): RoofSquares {
  const bySquare = new Map(files.map((f) => [f.square, f]));
  const look = (lon: number, lat: number) => {
    // a square of the game across the date line has spots east of 180° (`squaresNear` wraps the same way)
    const cx = cellX(((((lon + 180) % 360) + 360) % 360) - 180);
    const cy = cellY(lat);
    return bySquare.get(squareOfCell(cx, cy))?.at(cx, cy) ?? null;
  };
  return {
    houses: (lon, lat) => look(lon, lat)?.houses ?? null,
    large: (lon, lat) => look(lon, lat)?.large ?? null,
  };
}

/**
 * The one-degree squares a square of the game touches, `half` metres around its middle ("lat,lon" of their
 * south-west corners).
 */
export function squaresNear(centre: LngLat, half: number): string[] {
  const dLat = half / 111320;
  const dLon = half / (111320 * Math.max(0.05, Math.cos((centre.lat * Math.PI) / 180)));
  const wrap = (lon: number) => ((((Math.floor(lon) + 180) % 360) + 360) % 360) - 180;
  const out = new Set<string>();
  for (let lat = Math.floor(centre.lat - dLat); lat <= Math.floor(centre.lat + dLat); lat++)
    for (let lon = Math.floor(centre.lon - dLon); lon <= Math.floor(centre.lon + dLon); lon++) out.add(`${lat},${wrap(lon)}`);
  return [...out];
}

/** a building drawn in a square can stand this far outside it (m), and the square of about 200 m it is read in further still */
const MARGIN = 500;

interface RoofIndex {
  format: number;
  squares: Record<string, { file: string; sha?: string }>;
}

const folder = (): string => `${assetBase()}roofs/`;
let index: Promise<RoofIndex | null> | null = null;
const files = new Map<string, Promise<RoofFile | null>>();

/** the list is kept on the device and asked for again after this long, as the map's style (`tileTemplate`) */
const LIST_KEPT_MS = 12 * 3600 * 1000;
/** how long the first square waits for the list from the network, where the device has none from the last 12 hours */
export const LIST_WAIT_MS = 4000;
const LIST_KEY = 'roofs:index';

function parseIndex(text: string | null | undefined): RoofIndex | null {
  if (!text) return null;
  try {
    const got = JSON.parse(text) as RoofIndex;
    return got?.format === FORMAT && got.squares && typeof got.squares === 'object' ? got : null;
  } catch {
    return null;
  }
}

/** The list as the network has it, or null: no answer within `LIST_WAIT_MS`, an error, or a page in its place. */
async function listFromNetwork(): Promise<string | null> {
  const stop = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = stop ? setTimeout(() => stop.abort(), LIST_WAIT_MS) : null;
  try {
    const res = await fetch(`${folder()}index.json`, { cache: 'no-cache', signal: stop?.signal });
    // a dev server answers a missing file with the page itself, a hotel's network with its login page (one
    // not called a page fails to parse). Not every server calls the list JSON: the trailer kit's sends bytes.
    if (!res.ok || (res.headers.get('content-type') ?? '').includes('html')) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/**
 * The list of the roof squares: the device's copy from the last 12 hours, else the network's (then kept), else
 * the device's copy however old. A network that holds requests (weak signal, a hotel's login) delays the first
 * square by `LIST_WAIT_MS` at most.
 */
async function readIndex(): Promise<RoofIndex | null> {
  const kept = parseIndex(await cacheGet<string>(LIST_KEY, LIST_KEPT_MS));
  if (kept) return kept;
  const text = await listFromNetwork();
  const got = parseIndex(text);
  if (got) {
    void cacheSet(LIST_KEY, text);
    return got;
  }
  return parseIndex(await cacheGet<string>(LIST_KEY, Infinity));
}

function fileOf(square: string, entry: { file: string; sha?: string }): Promise<RoofFile | null> {
  let f = files.get(square);
  if (!f) {
    f = (async () => {
      try {
        const res = await mapFetch(`${folder()}${entry.file}${entry.sha ? `?v=${entry.sha}` : ''}`);
        if (!res.ok) return null;
        const file = readRoofFile(new Uint8Array(await res.arrayBuffer()));
        return file.square === square ? file : null;
      } catch {
        return null;
      }
    })();
    files.set(square, f);
  }
  return f;
}

/**
 * The roof squares for a square of the game (`sizeM` wide around `centre`); null where there are none, or
 * they are turned off.
 */
export async function loadRoofSquares(centre: LngLat, sizeM: number): Promise<RoofSquares | null> {
  if (BAKED || !roofSquaresWanted()) return null;
  const idx = await (index ??= readIndex());
  if (!idx) return null;
  const wanted = squaresNear(centre, sizeM / 2 + MARGIN).filter((s) => Object.prototype.hasOwnProperty.call(idx.squares, s));
  const got = (await Promise.all(wanted.map((s) => fileOf(s, idx.squares[s])))).filter((f): f is RoofFile => f !== null);
  return got.length ? roofSquaresOf(got) : null;
}
