/**
 * Map data from OpenFreeMap vector tiles (OpenMapTiles schema, built from
 * OpenStreetMap and served from a CDN). One fast, cacheable request per tile
 * replaces the Overpass queries, which are slow and rate-limited under load.
 *
 * Tiles hold buildings (with render heights), roads, water (including the sea),
 * land cover and place names. Geometry is projected into the local metre frame
 * and clipped to each tile's own bounds, so features repeated in neighbouring
 * tiles' buffers are not drawn twice.
 */

import { VectorTile, classifyRings, type VectorTileFeature, type VectorTileLayer } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { cacheGet, cacheSet } from './cache';
import { BAKED, mapFetch } from './mapCache';
import type { AreaFeature, AreaKind, FeatureSet, LineFeature, LineKind, Settlement, SettlementKind } from './osm';
import { clipBuildingToRect, joinPieces } from './clip';
import { centroid, clipPolygonToRect, ringBounds, signedArea, withOrientation, type Polygon, type Pt, type Ring } from './polygon';
import { lngLatToTile, makeProjector, type LngLat, type Projector } from './projection';

export const TILEJSON_URL = 'https://tiles.openfreemap.org/planet';
export const DATA_ZOOM = 14;

export interface TileRef {
  z: number;
  x: number;
  y: number;
}

export interface LoadedTile extends TileRef {
  tile: VectorTile;
}

/** A building ready to extrude: OpenMapTiles has already applied height → levels → default. */
export interface TileBuilding {
  poly: Polygon;
  height: number;
  minHeight: number;
  /** false where OpenStreetMap has no height or floor count: the tiles then say 5 m */
  heightKnown: boolean;
  /** the map's own number for the building (OpenStreetMap's, as the tiles give it): the same in every tile and on every visit */
  id?: string;
  /**
   * The tile it stands in (`tileKey`): what is guessed for it (colour, height) is guessed from that
   * tile's recorded buildings alone, which every square that draws it whole has read. A building in
   * one tile is read from that tile; one across an edge between two, by where its middle is.
   */
  tile: string;
  /**
   * The building's outline as the tile has it, before it was cut to the square (the same object as
   * `poly` where it was not cut): a guess for it is made for the whole building, so a piece cut off at
   * a square's edge comes out as the whole building does in the next square.
   */
  whole: Polygon;
}

/** A building whose colour (or material) a mapper recorded: where it stands, the colour, its height. */
export interface MappedColour {
  x: number;
  y: number;
  colour: string;
  height: number;
  /** the map's own number for the building, so it finds its colour again whatever square it is drawn in */
  id?: string;
  /** the tile it was read from (`tileKey`), whose middle it is in */
  tile?: string;
}

/** A building whose height a mapper recorded: its middle, height and footprint, and the tile it is in. */
export interface MappedHeight {
  x: number;
  y: number;
  height: number;
  /** of the footprint (m²), measured in its tile's own metres (`tileMetres`): the same from every square */
  area: number;
  /** the tile it was read from (`tileKey`), whose middle it is in */
  tile: string;
}

export interface TileData {
  buildings: TileBuilding[];
  /** the colours mappers recorded, for the game's local colours: of every building of the tiles read, not only the square's */
  colours: MappedColour[];
  /** the heights mappers recorded, for buildings with none: of every building of the tiles read, as the colours */
  heights: MappedHeight[];
  /**
   * Of each tile read (`tileKey`), the share of its buildings' footprint that stands 12 m or more:
   * all of the tile, so the same from every square. Villages and small towns have a few percent,
   * suburbs of houses some ten, city centres from 40 up.
   */
  tallShare: Map<string, number>;
  /**
   * The outlines of the buildings standing on the ground (no upper part), as each tile has them, in the square
   * and `OUTLINES_AROUND_M` round it: a house finds its neighbours here (a row's shared walls, `roofShapes.ts`),
   * also one at the square's edge, the same from every square.
   */
  outlines: Polygon[];
  features: FeatureSet;
  settlements: Settlement[];
}

/** how far round the square the buildings' outlines are kept for their neighbours (m) */
export const OUTLINES_AROUND_M = 40;

// ---------------------------------------------------------------- fetching

let templatePromise: Promise<string> | null = null;

/** The tile URL template is versioned (it changes with each planet build); read it from the TileJSON. */
export function tileTemplate(signal?: AbortSignal): Promise<string> {
  if (BAKED) return Promise.resolve('baked/{z}/{x}/{y}.pbf');
  templatePromise ??= (async () => {
    const cached = await cacheGet<string>('ofm:template', 12 * 3600 * 1000);
    if (cached) return cached;
    let res: Response;
    try {
      res = await fetch(TILEJSON_URL, { signal });
      if (!res.ok) throw new Error(`Map tiles: HTTP ${res.status}`);
    } catch (err) {
      // offline: the tiles saved on the device use the last template we had, however old
      const old = await cacheGet<string>('ofm:template', Infinity);
      if (old && !signal?.aborted) return old;
      throw err;
    }
    const json = (await res.json()) as { tiles?: string[] };
    const t = json.tiles?.[0];
    if (!t) throw new Error('Map tiles: no tile URL');
    void cacheSet('ofm:template', t);
    return t;
  })().catch((err) => {
    templatePromise = null;
    throw err;
  });
  return templatePromise;
}

/** Tiles at zoom z covering the square of `sizeM` around `center` (plus `marginM`). */
export function tilesForSquare(center: LngLat, sizeM: number, z: number, marginM = 0): TileRef[] {
  const p = makeProjector(center);
  const h = sizeM / 2 + marginM;
  const nw = p.toLngLat(-h, h);
  const se = p.toLngLat(h, -h);
  const [x0, y0] = lngLatToTile(nw.lon, nw.lat, z);
  const [x1, y1] = lngLatToTile(se.lon, se.lat, z);
  const out: TileRef[] = [];
  for (let y = Math.floor(y0); y <= Math.floor(y1); y++) for (let x = Math.floor(x0); x <= Math.floor(x1); x++) out.push({ z, x, y });
  return out;
}

export function decodeTile(buf: ArrayBuffer | Uint8Array): VectorTile {
  return new VectorTile(new Pbf(buf instanceof Uint8Array ? buf : new Uint8Array(buf)));
}

export async function fetchTiles(refs: TileRef[], signal?: AbortSignal): Promise<LoadedTile[]> {
  const template = await tileTemplate(signal);
  return Promise.all(
    refs.map(async (r) => {
      // Keep the unwrapped column in LoadedTile for continuous local geometry,
      // but the server's columns wrap at the international date line.
      const n = 2 ** r.z;
      const x = ((r.x % n) + n) % n;
      const url = template.replace('{z}', String(r.z)).replace('{x}', String(x)).replace('{y}', String(r.y));
      let lastErr: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await mapFetch(url, { signal });
          // the CDN answers 204/404 for tiles with no data (open sea): that is an empty tile, not an error
          if (res.status === 204 || res.status === 404) return { ...r, tile: decodeTile(new Uint8Array(0)) };
          if (!res.ok) throw new Error(`Map tile ${r.z}/${r.x}/${r.y}: HTTP ${res.status}`);
          return { ...r, tile: decodeTile(await res.arrayBuffer()) };
        } catch (err) {
          if (signal?.aborted) throw err;
          lastErr = err;
        }
      }
      throw lastErr;
    }),
  );
}

/**
 * The streets around a square for the big map seen from further off: `sizeM` across, from tiles a
 * zoom coarser than the game's (each covers four of them, so a few suffice), and only the streets
 * cars use, as the map draws them. In the square's metres (`makeProjector(center)`).
 */
export async function fetchMapStreets(center: LngLat, sizeM: number, signal?: AbortSignal): Promise<Array<{ kind: LineKind; pts: Pt[] }>> {
  const tiles = await fetchTiles(tilesForSquare(center, sizeM, DATA_ZOOM - 1), signal);
  const proj = makeProjector(center);
  const out: Array<{ kind: LineKind; pts: Pt[] }> = [];
  for (const t of tiles) {
    const layer = t.tile.layers.transportation;
    const toLocal = tileProjector(t, layer?.extent ?? 4096, proj);
    eachFeature(layer, (f) => {
      if (f.type !== 2 || str(f.properties.brunnel) === 'tunnel') return;
      const road = ROAD_KIND[str(f.properties.class)];
      if (!road || road[0] === 'path' || road[0] === 'service') return;
      for (const pts of linesOf(f, toLocal)) if (pts.length >= 2) out.push({ kind: road[0], pts });
    });
  }
  return out;
}

// ---------------------------------------------------------------- geometry

/** Converts tile-local coordinates of one tile into the model's metre frame. */
function tileProjector(t: TileRef, extent: number, proj: Projector): (px: number, py: number) => Pt {
  const n = 2 ** t.z;
  return (px, py) => {
    const X = (t.x + px / extent) / n;
    const Y = (t.y + py / extent) / n;
    const lon = X * 360 - 180;
    const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * Y))) * 180) / Math.PI;
    return proj.toLocal(lon, lat);
  };
}

/** A tile's name, the same from every square: zoom, column (wrapped at the date line) and row. */
export function tileKey(t: TileRef): string {
  const n = 2 ** t.z;
  return `${t.z}/${((t.x % n) + n) % n}/${t.y}`;
}

/** A square's metres in a tile's own (`tileMetres`). */
export interface TileFrame {
  /** a spot */
  at(x: number, y: number): Pt;
  /** what one square metre of the square's is in the tile's: a footprint's area times this */
  area: number;
}

/**
 * Metres in a frame fixed to a tile (`tileKey`; centred on its middle), from a square's metres: the
 * same for a spot on the earth from every square. A square's own metres are scaled at its own middle,
 * so they differ from the next square's by a hair (0.01 % for squares 750 m apart): enough to change
 * a size rounded for a nudge, or which of two nearly as far neighbours is the nearer. Both are
 * scaled by longitude and latitude alone (`makeProjector`), so one is the other stretched and moved.
 * No tile ('') keeps the square's metres.
 */
export function tileMetres(proj: Projector, key: string): TileFrame {
  if (!key) return { at: (x, y) => [x, y], area: 1 };
  const [z, tx, ty] = key.split('/').map(Number);
  const n = 2 ** z;
  const lon = ((tx + 0.5) / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (ty + 0.5)) / n))) * 180) / Math.PI;
  const own = makeProjector({ lat, lon });
  const sx = own.mPerDegLon / proj.mPerDegLon;
  const sy = own.mPerDegLat / proj.mPerDegLat;
  const ox = (proj.center.lon - lon) * own.mPerDegLon;
  const oy = (proj.center.lat - lat) * own.mPerDegLat;
  return { at: (x, y) => [ox + x * sx, oy + y * sy], area: sx * sy };
}

/** The tile's own square (without the buffer) in metres: west, south, east, north. */
export function tileBounds(t: TileRef, proj: Projector): [number, number, number, number] {
  const toLocal = tileProjector(t, 1, proj);
  const [w, n] = toLocal(0, 0);
  const [e, s] = toLocal(1, 1);
  return [w, s, e, n];
}

function polygonsOf(f: VectorTileFeature, toLocal: (x: number, y: number) => Pt): Polygon[] {
  const out: Polygon[] = [];
  for (const rings of classifyRings(f.loadGeometry())) {
    const local: Ring[] = rings.map((r) => r.map((p) => toLocal(p.x, p.y)));
    // drop the closing duplicate vertex
    for (const r of local) {
      const a = r[0];
      const b = r[r.length - 1];
      if (r.length > 1 && a[0] === b[0] && a[1] === b[1]) r.pop();
    }
    const [outer, ...holes] = local;
    if (!outer || outer.length < 3) continue;
    out.push({ outer: withOrientation(outer, true), holes: holes.filter((h) => h.length >= 3).map((h) => withOrientation(h, false)) });
  }
  return out;
}

function linesOf(f: VectorTileFeature, toLocal: (x: number, y: number) => Pt): Pt[][] {
  return f.loadGeometry().map((line) => line.map((p) => toLocal(p.x, p.y)));
}

function eachFeature(layer: VectorTileLayer | undefined, fn: (f: VectorTileFeature) => void): void {
  if (!layer) return;
  for (let i = 0; i < layer.length; i++) fn(layer.feature(i));
}

const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');

// ---------------------------------------------------------------- classification (OpenMapTiles schema)

const LANDCOVER_KIND: Record<string, AreaKind> = {
  wood: 'forest',
  grass: 'green',
  wetland: 'green',
  farmland: 'farmland',
  sand: 'sand',
};

const LANDUSE_KIND: Record<string, AreaKind> = {
  cemetery: 'green',
  pitch: 'green',
  playground: 'green',
  stadium: 'green',
};

const ROAD_KIND: Record<string, [LineKind, number]> = {
  motorway: ['motorway', 15],
  trunk: ['motorway', 13],
  primary: ['primary', 11],
  secondary: ['secondary', 9.5],
  tertiary: ['tertiary', 8],
  minor: ['minor', 6],
  busway: ['minor', 6],
  service: ['service', 3.5],
  track: ['service', 3],
  raceway: ['service', 6],
  path: ['path', 1.8],
  // a pier drawn as a line: a narrow jetty, boards over the water
  pier: ['path', 2.4],
};

const WATERWAY_KIND: Record<string, [LineKind, number]> = {
  river: ['river', 22],
  canal: ['canal', 14],
  stream: ['stream', 3],
  ditch: ['stream', 1.5],
  drain: ['stream', 1.5],
};

const PLACE_KINDS: Record<string, SettlementKind> = {
  city: 'city',
  town: 'town',
  village: 'village',
  hamlet: 'hamlet',
  suburb: 'suburb',
  quarter: 'suburb',
  neighbourhood: 'suburb',
};

// ---------------------------------------------------------------- parsing

/**
 * Turn loaded tiles into model data for the square. Every geometry is clipped to
 * its own tile (removing the overlap buffers) and buildings also to the square.
 */
export function parseTiles(tiles: LoadedTile[], center: LngLat, sizeM: number): TileData {
  const proj = makeProjector(center);
  const h = sizeM / 2;
  const buildings: TileBuilding[] = [];
  const colours: MappedColour[] = [];
  const heights: MappedHeight[] = [];
  const outlines: Polygon[] = [];
  const around = h + OUTLINES_AROUND_M;
  const built = new Map<string, { area: number; tall: number }>();
  // each tile's own square, for a building joined across an edge between two
  const boxes: Array<{ key: string; box: [number, number, number, number] }> = [];
  const areas: AreaFeature[] = [];
  const lines: LineFeature[] = [];
  const sea: Polygon[] = [];
  const settlements = new Map<string, Settlement>();
  // pieces cut off by an edge between two tiles, by height: joined again at the end
  const seamPieces = new Map<string, Polygon[]>();

  for (const t of tiles) {
    const [w, s, e, n] = tileBounds(t, proj);
    const tile = tileKey(t);
    const toTile = tileMetres(proj, tile);
    boxes.push({ key: tile, box: [w, s, e, n] });
    const inTile = (x: number, y: number) => x >= w && x < e && y >= s && y < n;
    // square ∩ tile, for buildings
    const bw = Math.max(w, -h);
    const bs = Math.max(s, -h);
    const be = Math.min(e, h);
    const bn = Math.min(n, h);
    const layers = t.tile.layers;
    const extentOf = (name: string) => layers[name]?.extent ?? 4096;

    if (be > bw && bn > bs) {
      const toLocal = tileProjector(t, extentOf('building'), proj);
      eachFeature(layers.building, (f) => {
        if (f.type !== 3 || f.properties.hide_3d) return; // hide_3d: outline drawn by its building:parts
        const height = Math.max(num(f.properties.render_height, 5), 1);
        // OpenMapTiles falls back to 5 m without a height or floor count; an exact 5 is nearly always that
        const heightKnown = f.properties.render_height != null && num(f.properties.render_height, 5) !== 5;
        const minHeight = Math.max(0, Math.min(num(f.properties.render_min_height, 0), height - 0.5));
        const colour = /^#[0-9a-f]{6}$/i.test(str(f.properties.colour)) ? str(f.properties.colour) : '';
        const id = f.id != null ? String(f.id) : '';
        for (const p of polygonsOf(f, toLocal)) {
          // every recorded colour and height in the tile, also outside the square: a building is
          // guessed from its own tile's, the same from whichever square it is drawn in. A building in
          // the tile's buffer is the next tile's, read there.
          if (colour) {
            const [x0, y0, x1, y1] = ringBounds(p.outer);
            const x = (x0 + x1) / 2;
            const y = (y0 + y1) / 2;
            if (inTile(x, y)) colours.push({ x, y, colour, height, id: id || undefined, tile });
          }
          {
            const [x, y] = centroid(p.outer);
            if (inTile(x, y)) {
              const area = Math.abs(signedArea(p.outer));
              const b = built.get(tile) ?? { area: 0, tall: 0 };
              b.area += area;
              if (height >= 12) b.tall += area;
              built.set(tile, b);
            }
          }
          if (minHeight <= 0.5) {
            const [x0, y0, x1, y1] = ringBounds(p.outer);
            if (x1 > -around && x0 < around && y1 > -around && y0 < around) outlines.push(p);
          }
          // a building standing on the ground: an upper part of one (a tower's top) tells no neighbour's height
          if (heightKnown && minHeight <= 0.5) {
            const [x, y] = centroid(p.outer);
            if (inTile(x, y)) heights.push({ x, y, height, area: Math.abs(signedArea(p.outer)) * toTile.area, tile });
          }
          for (const c of clipBuildingToRect(p, bw, bs, be, bn, 2)) {
            const [x0, y0, x1, y1] = ringBounds(c.outer);
            const eps = 1e-6;
            const onSeam = (bw > -h && x0 <= bw + eps) || (be < h && x1 >= be - eps) || (bs > -h && y0 <= bs + eps) || (bn < h && y1 >= bn - eps);
            if (!onSeam) {
              buildings.push({ poly: c, height, minHeight, heightKnown, id, tile, whole: p });
              continue;
            }
            // the pieces of one building are joined again, and only with each other
            const key = `${height}|${minHeight}|${heightKnown ? 1 : 0}|${id}`;
            const list = seamPieces.get(key);
            if (list) list.push(c);
            else seamPieces.set(key, [c]);
          }
        }
      });
    }

    const clipArea = (kind: AreaKind, polys: Polygon[]) => {
      const clipped = polys.map((p) => clipPolygonToRect(p, w, s, e, n, 1)).filter((p): p is Polygon => !!p);
      if (clipped.length) areas.push({ kind, polys: clipped });
      return clipped;
    };

    {
      const toLocal = tileProjector(t, extentOf('water'), proj);
      eachFeature(layers.water, (f) => {
        if (f.type !== 3 || str(f.properties.brunnel) === 'tunnel') return;
        const before = areas.length;
        const clipped = clipArea('water', polygonsOf(f, toLocal));
        // what kind of water the map calls it (pond, lake, river, swimming_pool, ocean)
        if (areas.length > before) areas[before].cls = str(f.properties.class);
        if (str(f.properties.class) === 'ocean') sea.push(...clipped);
      });
    }
    {
      const toLocal = tileProjector(t, extentOf('landcover'), proj);
      eachFeature(layers.landcover, (f) => {
        const kind = LANDCOVER_KIND[str(f.properties.class)];
        if (!kind || f.type !== 3) return;
        const before = areas.length;
        clipArea(kind, polygonsOf(f, toLocal));
        // what the green is (park, garden, grass, meadow): a lawn is painted over a square, a park under it
        if (areas.length > before && str(f.properties.subclass)) areas[before].cls = str(f.properties.subclass);
      });
    }
    {
      const toLocal = tileProjector(t, extentOf('landuse'), proj);
      eachFeature(layers.landuse, (f) => {
        const kind = LANDUSE_KIND[str(f.properties.class)];
        if (!kind || f.type !== 3) return;
        const before = areas.length;
        clipArea(kind, polygonsOf(f, toLocal));
        // a sports ground is drawn apart from the rest of the green
        if (areas.length > before) areas[before].cls = str(f.properties.class);
      });
    }
    {
      const toLocal = tileProjector(t, extentOf('transportation'), proj);
      eachFeature(layers.transportation, (f) => {
        const cls = str(f.properties.class);
        const brunnel = str(f.properties.brunnel);
        // The tiles call a way through a building a tunnel too (tunnel=building_passage). Those stay at
        // ground level; a real tunnel goes below it (layer -1 or lower). Ground-level ones are kept as
        // candidates, and only those that run under buildings survive (`keepPassages`).
        const layer = Number(f.properties.layer ?? 0) || 0;
        const passage = brunnel === 'tunnel' && f.type === 2 && layer >= 0 && !f.properties.indoor && !!ROAD_KIND[cls];
        // A real tunnel for cars is kept as one (`tunnels.ts`): driven through out of sight, under the hill
        // or the river. Footpaths, railways and anything indoors in tunnels stay out, as before.
        const tunnel = brunnel === 'tunnel' && !passage && f.type === 2 && !f.properties.indoor && !!ROAD_KIND[cls] && ROAD_KIND[cls][0] !== 'path';
        if (brunnel === 'tunnel' && !passage && !tunnel) return;
        if (f.type === 3) {
          // pedestrian squares and platforms come as areas
          if (cls === 'path' && str(f.properties.subclass) === 'pedestrian') clipArea('plaza', polygonsOf(f, toLocal));
          // a pier or wharf over the water; the game draws it as a deck of its own
          if (cls === 'pier') {
            const before = areas.length;
            clipArea('plaza', polygonsOf(f, toLocal));
            if (areas.length > before) areas[before].cls = 'pier';
          }
          return;
        }
        if (f.type !== 2) return;
        const isRail = cls === 'rail' || cls === 'transit';
        const road = ROAD_KIND[cls];
        if (!road && !isRail) return;
        const [kind, width] = isRail ? (['rail', str(f.properties.subclass) === 'tram' ? 1.6 : 3] as [LineKind, number]) : road;
        // a one-way street, for traffic: 1 with the way's points, -1 against them
        const ow = Number(f.properties.oneway);
        const oneway = !isRail && cls !== 'path' && (ow === 1 || ow === -1) ? (ow as 1 | -1) : undefined;
        // the Peak Tram in Hong Kong, the Montmartre funicular, Lisbon's lifts: railway track, run by one car
        const funicular = isRail && str(f.properties.subclass) === 'funicular';
        for (const pts of linesOf(f, toLocal)) if (pts.length >= 2) lines.push({ kind, widthM: width, pts, bridge: brunnel === 'bridge', steps: cls === 'path' && str(f.properties.subclass) === 'steps', ...(passage ? { passage } : {}), ...(tunnel ? { tunnel } : {}), ...(oneway ? { oneway } : {}), ...(funicular ? { funicular } : {}) });
      });
    }
    {
      const toLocal = tileProjector(t, extentOf('waterway'), proj);
      eachFeature(layers.waterway, (f) => {
        if (f.type !== 2 || str(f.properties.brunnel) === 'tunnel') return;
        const k = WATERWAY_KIND[str(f.properties.class)];
        if (!k) return;
        for (const pts of linesOf(f, toLocal)) if (pts.length >= 2) lines.push({ kind: k[0], widthM: k[1], pts, bridge: false });
      });
    }
    collectPlaces(t, proj, settlements);
  }
  for (const [key, pieces] of seamPieces) {
    const [h0, m0, k0, id] = key.split('|');
    const [height, minHeight, known] = [h0, m0, k0].map(Number);
    for (const poly of joinPieces(pieces)) {
      const [x0, y0, x1, y1] = ringBounds(poly.outer);
      const x = (x0 + x1) / 2;
      const y = (y0 + y1) / 2;
      const tile = (boxes.find(({ box: [w, s, e, n] }) => x >= w && x < e && y >= s && y < n) ?? boxes[0]).key;
      buildings.push({ poly, height, minHeight, heightKnown: known === 1, id, tile, whole: poly });
    }
  }

  const tallShare = new Map([...built].map(([k, b]) => [k, b.area > 0 ? b.tall / b.area : 0]));
  return { buildings, colours, heights, tallShare, outlines, features: { areas, lines, coastlines: [], sea }, settlements: [...settlements.values()] };
}

function collectPlaces(t: LoadedTile, proj: Projector, into: Map<string, Settlement>): void {
  const layer = t.tile.layers.place;
  if (!layer) return;
  const toLocal = tileProjector(t, layer.extent, proj);
  eachFeature(layer, (f) => {
    const kind = PLACE_KINDS[str(f.properties.class)];
    const name = str(f.properties.name);
    if (!kind || !name || f.type !== 1) return;
    const pt = f.loadGeometry()[0]?.[0];
    if (!pt) return;
    // places near tile edges are repeated in the neighbours' buffers
    if (pt.x < 0 || pt.y < 0 || pt.x >= layer.extent || pt.y >= layer.extent) return;
    const [e, n] = toLocal(pt.x, pt.y);
    const key = `${name}|${kind}`;
    const distanceM = Math.hypot(e, n);
    const prev = into.get(key);
    if (prev && prev.distanceM <= distanceM) return;
    into.set(key, {
      name,
      kind,
      center: proj.toLngLat(e, n),
      distanceM,
      bearingDeg: ((Math.atan2(e, n) * 180) / Math.PI + 360) % 360,
    });
  });
}

/** Settlements within roughly `radiusM` of a point, from lower-zoom tiles (one request for a few km). */
export async function settlementsFromTiles(center: LngLat, radiusM: number, zoom: number, signal?: AbortSignal): Promise<Settlement[]> {
  const refs = tilesForSquare(center, radiusM * 2, zoom);
  const tiles = await fetchTiles(refs, signal);
  const proj = makeProjector(center);
  const found = new Map<string, Settlement>();
  for (const t of tiles) collectPlaces(t, proj, found);
  return [...found.values()].filter((s) => s.distanceM <= radiusM * 1.05);
}

export function polygonArea(p: Polygon): number {
  return Math.abs(signedArea(p.outer)) - p.holes.reduce((a, r) => a + Math.abs(signedArea(r)), 0);
}
