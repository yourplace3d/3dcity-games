/**
 * What the roof squares are read from: the buildings on the game's own map tiles (OpenFreeMap, zoom 14),
 * and ESA WorldCover's Sentinel-2 picture of 2021 (10 m a pixel, CC BY 4.0: "ESA WorldCover project 2021 /
 * Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium").
 *
 * Needs `npm i --no-save geotiff@2.1.3 undici@6` in the repository (undici only where downloads go through
 * a proxy, as in a cloud session; in GitHub Actions there is none).
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const req = createRequire(new URL('../../package.json', import.meta.url));

// node's own fetch ignores HTTPS_PROXY: where there is one, it is set here
if (process.env.HTTPS_PROXY) {
  try {
    const { ProxyAgent, setGlobalDispatcher } = await import(req.resolve('undici'));
    setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
  } catch {
    console.warn('HTTPS_PROXY is set but undici is not installed: npm i --no-save undici@6');
  }
}
const { VectorTile, classifyRings } = await import(req.resolve('@mapbox/vector-tile'));
const Pbf = (await import(req.resolve('pbf'))).default;

export const TILEJSON = 'https://tiles.openfreemap.org/planet';
export const TILE_ZOOM = 14;
const TN = 2 ** TILE_ZOOM;
const EARTH = 40075016.686;

/** A building smaller than this is no house (m²): neither read nor counted. As the game's HOUSE_SMALL. */
export const SMALLEST = 25;

export const tileX = (lon) => Math.floor(((lon + 180) / 360) * TN);
export function tileY(lat) {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * TN);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** fetch with a few tries; null for a tile that is not there (404, 204) */
export async function get(url, init = {}, tries = 6) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, init);
      if (res.status === 404 || res.status === 204) return null;
      if (res.ok) return res;
      if (res.status < 500 && res.status !== 429) throw new Error(`${res.status} for ${url}`);
      if (i + 1 >= tries) throw new Error(`${res.status} for ${url}, ${tries} times`);
    } catch (e) {
      if (i + 1 >= tries || /^4\d\d for/.test(e.message)) throw e;
    }
    await sleep(1000 * 2 ** i);
  }
}

/** Runs `fn` over `items`, `n` at a time. */
export async function pool(items, n, fn) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const k = next++;
        await fn(items[k], k);
      }
    }),
  );
}

/** The address of the map's tiles as the game reads it, `{z}/{x}/{y}` in it, and the map's version. */
export async function tileTemplate() {
  const res = await get(TILEJSON);
  const url = (await res.json()).tiles[0];
  const version = /planet\/([^/]+)\//.exec(url)?.[1] ?? url;
  return { url, version };
}

const num = (v, d) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
};

/**
 * The buildings of one tile, as the game reads them (`parseTiles`): not an outline drawn by its parts
 * (`hide_3d`), not an upper part of one (it stands on another), each outline of the tile's merged shapes
 * on its own, counted in the tile its middle lies in (a building in the tile's buffer is the next tile's).
 * Of each: its middle (lon, lat), its footprint (m², the outer ring) and height (m, the tiles' 5 where none
 * is recorded). Smaller than `SMALLEST`: left out.
 */
export function buildingsOfTile(bytes, x, y) {
  const lon = [], lat = [], area = [], height = [];
  const L = new VectorTile(new Pbf(bytes)).layers.building;
  if (L) {
    const E = L.extent;
    for (let i = 0; i < L.length; i++) {
      const f = L.feature(i);
      if (f.type !== 3 || f.properties.hide_3d) continue;
      const h = Math.max(num(f.properties.render_height, 5), 1);
      const minH = Math.max(0, Math.min(num(f.properties.render_min_height, 0), h - 0.5));
      if (minH > 0.5) continue;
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
        if (!(cx >= 0 && cx < E && cy >= 0 && cy < E)) continue;
        const la = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + cy / E)) / TN))) * 180) / Math.PI;
        const mpu = (EARTH * Math.cos((la * Math.PI) / 180)) / (TN * E);
        const m2 = (Math.abs(a) / 2) * mpu * mpu;
        if (m2 < SMALLEST) continue;
        lon.push(((x + cx / E) / TN) * 360 - 180);
        lat.push(la);
        area.push(m2);
        height.push(h);
      }
    }
  }
  return { lon: Float64Array.from(lon), lat: Float64Array.from(lat), area: Float32Array.from(area), height: Float32Array.from(height) };
}

// what was read from a tile, kept: 'RSB1', uint32 count, then lon, lat (float64), area, height (float32)
function saveTile(path, t) {
  const n = t.lon.length;
  const buf = Buffer.alloc(8 + n * 24);
  buf.write('RSB1', 0, 'latin1');
  buf.writeUInt32LE(n, 4);
  Buffer.from(t.lon.buffer).copy(buf, 8);
  Buffer.from(t.lat.buffer).copy(buf, 8 + n * 8);
  Buffer.from(t.area.buffer).copy(buf, 8 + n * 16);
  Buffer.from(t.height.buffer).copy(buf, 8 + n * 20);
  writeFileSync(path + '.part', buf);
  renameSync(path + '.part', path);
}
function loadTile(path) {
  const buf = readFileSync(path);
  if (buf.toString('latin1', 0, 4) !== 'RSB1') return null;
  const n = buf.readUInt32LE(4);
  const copy = (off, len) => buf.buffer.slice(buf.byteOffset + off, buf.byteOffset + off + len);
  return {
    lon: new Float64Array(copy(8, n * 8)),
    lat: new Float64Array(copy(8 + n * 8, n * 8)),
    area: new Float32Array(copy(8 + n * 16, n * 4)),
    height: new Float32Array(copy(8 + n * 20, n * 4)),
  };
}

/**
 * Every building of the tiles over a one-degree square, kept in `cache` (what was read from each tile, a
 * few KB, not the tile): a second run reads nothing from the map server. `concurrency` downloads at a time.
 */
export async function buildingsOfSquare(lat0, lon0, { cache, concurrency = 8, template, log = () => {} }) {
  const dir = join(cache, `buildings-z${TILE_ZOOM}`);
  mkdirSync(dir, { recursive: true });
  const x0 = tileX(lon0), x1 = tileX(lon0 + 1 - 1e-9);
  const y0 = tileY(lat0 + 1 - 1e-9), y1 = tileY(lat0);
  const tiles = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) tiles.push([x, y]);
  const got = new Array(tiles.length);
  let fromCache = 0, downloaded = 0, bytes = 0, done = 0;
  await pool(tiles, concurrency, async ([x, y], k) => {
    const path = join(dir, `${x}-${y}.bin`);
    let t = existsSync(path) ? loadTile(path) : null;
    if (t) fromCache++;
    else {
      const res = await get(template.url.replace('{z}', TILE_ZOOM).replace('{x}', x).replace('{y}', y));
      const body = res ? new Uint8Array(await res.arrayBuffer()) : new Uint8Array(0);
      bytes += body.length;
      downloaded++;
      t = body.length ? buildingsOfTile(body, x, y) : buildingsOfTile(new Uint8Array(0), x, y);
      saveTile(path, t);
    }
    got[k] = t;
    if (++done % 250 === 0) log(`  tiles ${done} of ${tiles.length}`);
  });
  let n = 0;
  for (const t of got) n += t.lon.length;
  const all = { lon: new Float64Array(n), lat: new Float64Array(n), area: new Float32Array(n), height: new Float32Array(n) };
  let at = 0;
  for (const t of got) {
    all.lon.set(t.lon, at);
    all.lat.set(t.lat, at);
    all.area.set(t.area, at);
    all.height.set(t.height, at);
    at += t.lon.length;
  }
  return { ...all, count: n, tiles: tiles.length, fromCache, downloaded, bytes };
}

export const PICTURE_YEAR = 2021;
/** ESA's files are named by their south-west corner, as our squares: N54E012 for "54,12". */
function corner(lat0, lon0) {
  const ns = lat0 >= 0 ? `N${String(lat0).padStart(2, '0')}` : `S${String(-lat0).padStart(2, '0')}`;
  const ew = lon0 >= 0 ? `E${String(lon0).padStart(3, '0')}` : `W${String(-lon0).padStart(3, '0')}`;
  return [ns, ew];
}
export function pictureName(lat0, lon0) {
  return `ESA_WorldCover_10m_2021_v200_${corner(lat0, lon0).join('')}_S2RGBNIR.tif`;
}
export function pictureUrl(lat0, lon0) {
  return `https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/${corner(lat0, lon0)[0]}/${pictureName(lat0, lon0)}`;
}

/**
 * The four bands under each building's middle: red, green, blue, infrared (reflectance × 10,000; 0 where
 * the picture has nothing, or the building is outside it). The picture is read block by block (1,024
 * pixels, its own tiles), only where there are buildings, and not kept.
 */
/** Where a one-degree square has too few clearly green pixels near its houses: the garden of Rostock's and Dresden's. */
export const GARDEN = [404, 565, 345, 3118];
/** a pixel near a house this green (NDVI) counts as garden */
const GARDEN_NDVI = 0.75;

/**
 * The picture's pixel under the middle of each building, 4 values each (red, green, blue, infrared, as
 * reflectance × 10,000; 0 where there is no picture), and the square's garden: the middle red, green, blue and
 * infrared of the clearly green pixels 20 m around its buildings (every third building's), or `GARDEN` where
 * there are fewer than 200 of them.
 */
export async function sampleSquare(lat0, lon0, b, { log = () => {} } = {}) {
  const { fromUrl } = await import(req.resolve('geotiff'));
  const url = pictureUrl(lat0, lon0);
  const tif = await fromUrl(url);
  const img = await tif.getImage();
  const meta = img.getFileDirectory().GDAL_METADATA ?? '';
  if (!/Band 1: B04 \(Red\), Band 2: B03 \(Green\), Band 3: B02 \(Blue\), Band 4: B08 \(Infrared\)/.test(meta)) {
    throw new Error(`${url}: its bands are not red, green, blue, infrared as expected`);
  }
  const [bx0, by0, bx1, by1] = img.getBoundingBox();
  const W = img.getWidth(), H = img.getHeight();
  const BLOCK = 1024;
  const out = new Uint16Array(b.count * 4);
  const blocks = new Map();
  const px = new Int32Array(b.count), py = new Int32Array(b.count);
  for (let i = 0; i < b.count; i++) {
    const x = Math.floor(((b.lon[i] - bx0) / (bx1 - bx0)) * W);
    const y = Math.floor(((by1 - b.lat[i]) / (by1 - by0)) * H);
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    px[i] = x;
    py[i] = y;
    const key = Math.floor(y / BLOCK) * 1024 + Math.floor(x / BLOCK);
    const list = blocks.get(key);
    if (list) list.push(i);
    else blocks.set(key, [i]);
  }
  const keys = [...blocks.keys()].sort((p, q) => p - q);
  const green = [[], [], [], []];
  let done = 0;
  for (const key of keys) {
    const wx = (key % 1024) * BLOCK, wy = Math.floor(key / 1024) * BLOCK;
    const win = [wx, wy, Math.min(W, wx + BLOCK), Math.min(H, wy + BLOCK)];
    const ras = await img.readRasters({ window: win, samples: [0, 1, 2, 3] });
    const ww = win[2] - win[0], wh = win[3] - win[1];
    for (const i of blocks.get(key)) {
      const j = (py[i] - wy) * ww + (px[i] - wx);
      for (let s = 0; s < 4; s++) out[i * 4 + s] = ras[s][j];
      if (i % 3) continue;
      // the ring of pixels 20 m around
      for (let d = -2; d <= 2; d++)
        for (const [dx, dy] of Math.abs(d) === 2 ? [[d, -2], [d, -1], [d, 0], [d, 1], [d, 2]] : [[d, -2], [d, 2]]) {
          const x = px[i] - wx + dx, y = py[i] - wy + dy;
          if (x < 0 || y < 0 || x >= ww || y >= wh) continue;
          const k = y * ww + x;
          const r = ras[0][k], n = ras[3][k];
          if (r > 0 && (n - r) / (n + r) >= GARDEN_NDVI) for (let s = 0; s < 4; s++) green[s].push(ras[s][k]);
        }
    }
    if (++done % 20 === 0) log(`  picture blocks ${done} of ${keys.length}`);
  }
  const middle = (a) => Float64Array.from(a).sort()[Math.floor(a.length / 2)];
  let garden = green[0].length >= 200 ? green.map(middle) : GARDEN;
  if (garden[3] - ROOF_IR * garden[0] < 1000) garden = GARDEN;
  return { bands: out, url, blocks: keys.length, garden, gardenPixels: green[0].length };
}

/** a roof's infrared over its red: roofs reflect a little more infrared than red, gardens many times more */
export const ROOF_IR = 1.4;
/** greener pixels (NDVI) are not read: the roof would be too small a part of them */
export const GREENEST = 0.6;

/**
 * What a pixel tells about the roof under it, with the garden around taken out: the pixel is read as roof and
 * some of the square's garden, as much garden as its infrared is above what a roof reflects. The roof's red,
 * green and blue (reflectance × 10,000), or null where the pixel tells nothing: no picture, too green, or
 * less of a colour than the garden in it would give.
 */
export function roofOf(r, g, b, n, garden) {
  if (!r || (n - r) / (n + r) >= GREENEST) return null;
  const f = Math.min(0.95, Math.max(0, (n - ROOF_IR * r) / (garden[3] - ROOF_IR * garden[0])));
  const R = r - f * garden[0], G = g - f * garden[1], B = b - f * garden[2];
  if (R <= 0 || G <= 0 || B <= 0) return null;
  return [R / (1 - f), G / (1 - f), B / (1 - f)];
}
/** red-brown: red well above green and blue */
export const isRed = (r, g, b) => r > 1.12 * g && r > 1.3 * b;
/** reflectance × 10,000 as an sRGB byte, roughly: what the satellite saw, brightened */
export const srgb = (v) => Math.round(255 * Math.min(1, Math.max(0, (v / 10000) * 3.2)) ** (1 / 2.2));
