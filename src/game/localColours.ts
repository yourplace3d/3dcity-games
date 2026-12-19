/**
 * Roofs in the colours of the place. Where a mapper recorded a building's colour or material, the
 * building gets it. One with nothing recorded takes the colour of one of its nearest recorded
 * neighbours, so a brick quarter comes out brick and a plastered one pale. Where too little is
 * recorded nearby, the tile's own mix is used if it has one, and otherwise the plain palette
 * every place had before.
 *
 * Neighbours and mix are those of the tile the building stands in, all of it: every square that
 * draws the building has read that tile, so the guess is the same from each (the squares' other
 * tiles differ). Near a tile's edge a building sees neighbours on one side only: a seam, but one
 * that looks the same from every square.
 *
 * The pick comes from the map's number for the building (where it stands on the earth when it has
 * none), so a building keeps its colour on every visit and when the next square loads.
 *
 * Where a satellite picture was read for the place (`roofSquares.ts`, docs/roof-squares.md), a house with no
 * colour recorded for it takes its roof from what the satellite saw of the houses around it: red-brown with
 * the chance of their share of red-brown roofs, else in their other colour.
 */

import { Color, SRGBColorSpace } from 'three';
import { signedArea, type Polygon } from '../geo/polygon';
import type { Projector } from '../geo/projection';
import type { RoofEstimate, RoofSquares, Rgb } from '../geo/roofSquares';
import type { MappedColour } from '../geo/tiles';
import { tileMetres, type TileFrame } from '../geo/tileMetres';
import { roofHabitsAt } from './roofRegions';

/** The plain roofs of a place with nothing recorded. */
const PLAIN = /* @__PURE__ */ ['#e9e2d3', '#d9cfc0', '#c9b9a6', '#b9a394', '#cfd3d6', '#b4bcc2', '#d6b9a0', '#c98f78', '#a8b3a0', '#e3d8b8'].map((c) => new Color(c));

/**
 * A house's tiled roof: brick red to terracotta, different from house to house as a city's houses
 * are, and some weathered darker. A village of low houses with nothing recorded came out as one pale
 * colour (the tiles give all such houses one number, and the colour was picked by it): from above it
 * read as boxes, not as a village. `r1` to `r3` in [0, 1) pick hue, depth and lightness.
 */
function tiles(r1: number, r2: number, r3: number): Color {
  const old = r3 < 0.15;
  const h = 5 + 14 * r1;
  const s = (old ? 0.36 : 0.46) + 0.16 * r2;
  const l = (old ? 0.3 : 0.36) + 0.12 * ((r3 * 7) % 1);
  return new Color().setHSL(h / 360, s, l, SRGBColorSpace);
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** A colour's hue (0 to 1), saturation and lightness, as sRGB. */
function hslOf(c: Rgb): { h: number; s: number; l: number } {
  const hsl = { h: 0, s: 0, l: 0 };
  new Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, SRGBColorSpace).getHSL(hsl, SRGBColorSpace);
  return hsl;
}

/**
 * The red-brown the satellite usually sees (the middle of Rostock's and Dresden's, as `tools/roof-squares`
 * reads it): hue in degrees, saturation, lightness. Much paler than the roofs: a 10 m pixel mixes a roof
 * with what is around it.
 */
const SATELLITE_RED = { h: 20.6, s: 0.158, l: 0.567 };

/**
 * A tiled roof where the satellite saw the houses' red-brown: `tiles()`, its hue moved by how far that red's
 * is from the one it usually sees (browner in one place, more orange in another), and its lightness a little;
 * as `tiles()` where it saw too few red roofs to tell. Not its saturation: how pale the satellite's red is
 * says more about how much else is in its 10 m pixels than about the roofs.
 */
function satelliteTiles(seen: RoofEstimate, r1: number, r2: number, r3: number): Color {
  const own = tiles(r1, r2, r3);
  if (seen.share * seen.n < 3) return own;
  const hsl = { h: 0, s: 0, l: 0 };
  own.getHSL(hsl, SRGBColorSpace);
  const sat = hslOf(seen.red);
  const dh = clamp(((sat.h * 360 - SATELLITE_RED.h + 540) % 360) - 180, -8, 8);
  const dl = clamp((sat.l - SATELLITE_RED.l) * 0.5, -0.06, 0.06);
  return new Color().setHSL((((hsl.h * 360 + dh) % 360) + 360) % 360 / 360, hsl.s, clamp(hsl.l + dl, 0.2, 0.6), SRGBColorSpace);
}

/**
 * A roof that is not red-brown, where the satellite saw the houses' other colour: a grey as light or dark as
 * that (the satellite's usual one as a mid-grey), a little different from house to house (`r` in [0, 1)).
 */
function satelliteOther(other: Rgb, r: number): Color {
  const sat = hslOf(other);
  const l = clamp(0.54 + (sat.l - 0.58) * 1.2 + (r - 0.5) * 0.08, 0.36, 0.84);
  return new Color().setHSL(sat.h, Math.min(0.06, sat.s * 0.6), l, SRGBColorSpace);
}

/**
 * A pitched roof that is not red tiles, where no satellite picture tells its colour (`roofRegions.ts`, its
 * `redRoofs`): slate or concrete tiles, blue-grey, or shingle and metal, brown-grey; `r1`, `r2` in [0, 1).
 */
function slate(r1: number, r2: number): Color {
  const h = r1 < 0.55 ? 212 : 28;
  return new Color().setHSL(h / 360, 0.06 + 0.07 * r2, 0.3 + 0.16 * ((r1 * 7) % 1), SRGBColorSpace);
}

/** and its walls, where nothing is recorded around it: light plaster */
const PLASTER = /* @__PURE__ */ ['#efe8da', '#e8dfcb', '#f2ede3', '#e4d9c4', '#ebe2cf', '#e1d8ca'].map((c) => new Color(c));
/**
 * a house: up to four floors (m: an old town's houses stand three or four, 11 to 15 m, Lübeck's 15 where
 * recorded), and a footprint between a garage's and a barn's (m²)
 */
export const HOUSE_HIGH = 15;
export const HOUSE_SMALL = 25;
export const HOUSE_LARGE = 600;

/** a place of low houses: under this share of its tile's built area stands 12 m or more (`TileData.tallShare`) */
export const LOW_PLACE = 0.15;

/**
 * Where houses have tiled roofs, red ones: Europe, but for Britain and Ireland, whose houses are
 * mostly under grey slate. Elsewhere low houses keep the colours guessed for them (grey shingle in
 * America, dark tiles in Japan).
 */
export function tiledRoofs(lat: number, lon: number): boolean {
  const isles = lat > 49.8 && lon < 1.8;
  return lat > 35 && lat < 62 && lon > -10.5 && lon < 32 && !isles;
}

/** A house's two colours: its walls, and its roof as seen from above. */
export interface TwoTone {
  walls: Color;
  roof: Color;
  /** a pitched roof: two slopes in two tones (`roofRidge`) */
  pitched: boolean;
}

/** What `house` is asked about: the building as drawn (`BuildingSpec`). */
export interface HouseAsked {
  id?: string;
  tile?: string;
  /** its height (m) */
  height: number;
  poly: Polygon;
  /** its outline as a whole, where `poly` is a piece of it */
  whole?: Polygon;
  /** its roof pitched in its shape (`roofShapes.ts`): asked of only where `localColours` was told the shapes */
  roof?: unknown;
}

const CELL = 80;
/** a building looks this far for recorded neighbours (m), and needs this many to follow them */
const REACH = 400;
const ENOUGH = 6;
const NEAREST = 12;
/** the whole tile's mix is used from this many recorded buildings */
const SQUARE_ENOUGH = 15;

interface Shade {
  colour: Color;
  /** greens and blues are shown where recorded but never handed on: a guessed roof must not read as a park, water or a package */
  spreads: boolean;
  /** colours that differ by a hair share it (`keyOf`); a mix is walked in its order */
  key: string;
}

/** Colours that differ by a hair are one colour: the first hex digit of each channel. */
function keyOf(hex: string): string {
  const h = hex.toLowerCase();
  const m = /^#([0-9a-f])[0-9a-f]([0-9a-f])[0-9a-f]([0-9a-f])[0-9a-f]$/.exec(h);
  return m ? m[1] + m[2] + m[3] : h;
}

/**
 * The colour handed on to neighbours for all the colours of one key: the middle of its range. Not the
 * first of them read, which depends on the order the tiles are read in, and that differs by square.
 */
function middleOf(key: string): string {
  return key.length === 3 ? `#${key[0]}8${key[1]}8${key[2]}8` : key;
}

/**
 * A colour as a flat roof seen from above: toned down, never a signal colour. Measured in the working
 * (linear) space for the colours recorded for buildings, as always. The satellite's are measured in sRGB
 * (`space`), so its dark roofs stay darker than its light ones and house differs from house: in the working
 * space every roof darker than a mid-grey came out the same light grey, and every red the same pale salmon.
 */
function toned(c: Color, space?: string): Color {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl, space);
  // pure yellow turns olive when darkened: keep it light and warm
  const s = Math.min(hsl.s, 0.42);
  const l = Math.min(0.86, Math.max(0.42, hsl.l * 0.8 + 0.16));
  return new Color().setHSL(hsl.h, s, l, space);
}

/** A recorded colour as a roof seen from above (`toned`). */
function roof(hex: string, key = keyOf(hex)): Shade {
  const c = new Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  const hue = hsl.h * 360;
  const spreads = !(hsl.s > 0.22 && hue > 75 && hue < 300);
  return { colour: toned(c), spreads, key };
}

function hash(a: number, b: number): number {
  let h = (Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** A number in [0, 1) from the map's number for a building. */
function hashId(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return hash(h, id.length);
}

/**
 * A house's own number, from the map's number for it and its outline (its corners), and its size in its
 * tile's metres (m², `tileMetres`): the same from every square. Many houses share one number on the map
 * (or have none), so the outline is part of it.
 */
export function houseSeed(id: string | undefined, outer: readonly unknown[], area: number): { seed: number; area: number } {
  return { seed: (Math.floor((id ? hashId(id) : 0) * 0x7fffffff) ^ Math.imul(outer.length, 0x9e3779b1)) >>> 0, area };
}

/**
 * The draw that makes a house's roof red-brown where the satellite saw a share of them so (red where under the
 * share): in [0, 1), the house's own. `roofShapes.ts` takes the same draw, so the red roofs are pitched first.
 */
export function redDraw(seed: number, area: number): number {
  return hash(seed ^ 0x68e31da4, Math.round(area * 10));
}

/** Another of a house's own draws in [0, 1), by a salt of the asker's (`roofShapes.ts`). */
export function houseDraw(seed: number, area: number, salt: number): number {
  return hash((seed ^ salt) >>> 0, Math.round(area * 10) ^ 0x2545f491);
}

export interface LocalColours {
  /**
   * `id`: the map's number for the building; with it the colour is the same in every square it is
   * drawn in. `tile`: the tile it stands in (`tileKey`); a guess comes from that tile's recorded
   * buildings alone, measured in its own metres (`tileMetres`), the same from every square. Without
   * one, from the recorded buildings without one.
   */
  at(e: number, n: number, id?: string, tile?: string): Color;
  /**
   * Where roofs are tiled (`tiledRoofs`), in a place of low houses (`lowPlace`: a village, a small
   * town, a suburb, not a city's centre), a low house with no colour recorded for it: a pitched red
   * roof, over walls in the colour guessed for it (light plaster where nothing is recorded around).
   * Where the satellite saw the houses around it (`roofs`), its roof is red-brown with the chance of
   * their share, else in their other colour; pitched where roofs are tiled as above, else flat over the
   * walls `at` would give the house. Else null, and `at` gives its colour. Picked from the house's own
   * outline, measured in its tile's metres, so each house has its own shade, the same from every square.
   *
   * Told the roofs' shapes (`shapes`, as `roofShapes.ts` decided them, `HouseAsked.roof`), a house's roof is
   * pitched where it was built so, not where roofs are tiled, and its colour follows: a flat roof is never
   * tiled red where the satellite did not see it red (`at` gives it, or the satellite's colour toned as a
   * flat roof); a pitched roof where nothing tells its colour is red tiles where roofs are tiled, else red with
   * the region's share (`redRoofs`) or slate.
   */
  house(e: number, n: number, b: HouseAsked, shaped?: boolean): TwoTone | null;
  /**
   * of the buildings asked about: how many had a recorded colour, took a neighbour's, the tile's mix
   * (`square`), or stayed plain; how many of those are houses with a tiled roof; and how many houses have
   * the roof the satellite tells (`satellite`), of them red-brown (`satelliteRed`)
   */
  counts: { mapped: number; neighbours: number; square: number; plain: number; houses: number; satellite: number; satelliteRed: number };
}

/**
 * `lowPlace`: whether a tile (`tileKey`) is a place of low houses (`LOW_PLACE`); without, every one is.
 * `roofs`: what a satellite picture tells of the houses' roofs (`loadRoofSquares`); without, nothing.
 * `shapes`: whether the roofs' shapes were decided (`roofShapes.ts`): then a house is pitched where its
 * `roof` says so; without (`?try=noroofs`), where roofs are tiled, as before.
 */
export function localColours(mapped: MappedColour[], proj: Projector, lowPlace: (tile: string) => boolean = () => true, roofs: RoofSquares | null = null, shapes = false): LocalColours {
  // a building shows the colour recorded for it; what it hands on to its neighbours is the one shade
  // of its key. Both depend on the colour alone, not on what else was read before it.
  const owns = new Map<string, Shade>();
  const keys = new Map<string, Shade>();
  const frames = new Map<string, TileFrame>();
  const frameOf = (tile: string) => {
    let f = frames.get(tile);
    if (!f) frames.set(tile, (f = tileMetres(proj, tile)));
    return f;
  };
  const pts = mapped.map((m) => {
    const hex = m.colour.toLowerCase();
    const key = keyOf(hex);
    let own = owns.get(hex);
    if (!own) owns.set(hex, (own = roof(hex, key)));
    let shade = keys.get(key);
    if (!shade) keys.set(key, (shade = roof(middleOf(key), key)));
    const tile = m.tile ?? '';
    // where it stands in its tile's own metres
    const [x, y] = frameOf(tile).at(m.x, m.y);
    return { x, y, own, shade, tall: m.height >= 25, tile };
  });
  const byId = new Map<string, Shade>();
  for (const [i, m] of mapped.entries()) if (m.id) byId.set(m.id, pts[i].own);
  // what is handed on: houses take from houses, a tower's glass or a recorded green doesn't spread
  const spreads = (p: (typeof pts)[number]) => p.shade.spreads && !p.tall;
  // each tile's recorded buildings by cell of its own metres: all of them, and those handed on
  const allCells = new Map<string, Map<number, number[]>>();
  const spreadCells = new Map<string, Map<number, number[]>>();
  const cellOf = (cx: number, cy: number) => (cx + 512) * 1024 + cy + 512;
  const file = (into: Map<string, Map<number, number[]>>, i: number) => {
    const p = pts[i];
    let cells = into.get(p.tile);
    if (!cells) into.set(p.tile, (cells = new Map()));
    const k = cellOf(Math.floor(p.x / CELL), Math.floor(p.y / CELL));
    const list = cells.get(k);
    if (list) list.push(i);
    else cells.set(k, [i]);
  };
  pts.forEach((p, i) => {
    file(allCells, i);
    if (spreads(p)) file(spreadCells, i);
  });
  const none = new Map<number, number[]>();
  /**
   * as far off, to the millimetre: the one further west, then south, then by its shade, not the one
   * read first (each square's metres differ in the last digits, which must not order them)
   */
  const mm = (v: number) => Math.round(v * 1000);
  const nearer = (p: { d: number; i: number }, q: { d: number; i: number }) => {
    const [a, b] = [pts[p.i], pts[q.i]];
    return mm(p.d) - mm(q.d) || mm(a.x) - mm(b.x) || mm(a.y) - mm(b.y) || (a.own.key < b.own.key ? -1 : a.own.key > b.own.key ? 1 : 0);
  };
  // a tile's own mix, for buildings with too few recorded neighbours
  const mixes = new Map<string, { mix: Map<Shade, number>; n: number }>();
  const mixOf = (tile: string) => {
    let got = mixes.get(tile);
    if (!got) {
      got = { mix: new Map(), n: 0 };
      for (const p of pts)
        if (spreads(p) && p.tile === tile) {
          got.mix.set(p.shade, (got.mix.get(p.shade) ?? 0) + 1);
          got.n++;
        }
      mixes.set(tile, got);
    }
    return got;
  };

  /**
   * One of the shades, each with the chance of its count squared: what is common spreads, an odd one
   * barely. Walked in the order of their keys, so the same mix gives the same pick however it was read.
   */
  const pick = (mix: Map<Shade, number>, r: number): Shade => {
    const list = [...mix].sort((p, q) => (p[0].key < q[0].key ? -1 : p[0].key > q[0].key ? 1 : 0));
    let total = 0;
    for (const [, n] of list) total += n * n;
    let t = r * total;
    for (const [shade, n] of list) {
      t -= n * n;
      if (t <= 0) return shade;
    }
    return list[0][0];
  };

  const counts = { mapped: 0, neighbours: 0, square: 0, plain: 0, houses: 0, satellite: 0, satelliteRed: 0 };
  const rings = Math.ceil(REACH / CELL);
  type How = 'mapped' | 'neighbours' | 'square' | 'plain';
  /** A building's colour and where it came from; `pickR` picks among shades in its place (by its number without). */
  const guess = (e0: number, n0: number, id: string | undefined, tile: string, pickR?: number): { colour: Color; how: How } => {
    // A building on the edge of a square is cut off there, so the middle of what is drawn moves
    // from one square to the next; its number does not. Picked by the spot it stood on, it could
    // take another colour when the next square loaded: a roof that suddenly changed colour.
    const own = id ? byId.get(id) : undefined;
    if (own) return { colour: own.colour, how: 'mapped' };
    const ll = proj.toLngLat(e0, n0);
    const a = Math.round(ll.lat * 1e5);
    const b = Math.round(ll.lon * 1e5);
    const r = pickR ?? (id ? hashId(id) : hash(a, b));
    // in its tile's own metres, as the recorded buildings are
    const [e, n] = frameOf(tile).at(e0, n0);
    const cx = Math.floor(e / CELL);
    const cy = Math.floor(n / CELL);
    // its own recorded colour: one recorded where it stands
    let mine: { d: number; i: number } | null = null;
    const all = allCells.get(tile) ?? none;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        for (const i of all.get(cellOf(cx + dx, cy + dy)) ?? []) {
          const o = { d: Math.hypot(pts[i].x - e, pts[i].y - n), i };
          if (o.d < 2.5 && (!mine || nearer(o, mine) < 0)) mine = o;
        }
    if (mine) return { colour: pts[mine.i].own.colour, how: 'mapped' };
    // the nearest of those handed on
    const cells = spreadCells.get(tile) ?? none;
    const near: Array<{ d: number; i: number }> = [];
    for (let ring = 0; ring <= rings; ring++) {
      for (let dy = -ring; dy <= ring; dy++)
        for (let dx = -ring; dx <= ring; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
          for (const i of cells.get(cellOf(cx + dx, cy + dy)) ?? []) {
            const d = Math.hypot(pts[i].x - e, pts[i].y - n);
            if (d <= REACH) near.push({ d, i });
          }
        }
      // once the rings so far hold enough to hand on within a ring's width of it: further rings hold
      // only what is further off. (Counted by distance, not by ring: the rings lie differently in
      // every square, the distances don't.)
      let sure = 0;
      for (const { d } of near) if (d <= ring * CELL) sure++;
      if (sure >= NEAREST) break;
    }
    near.sort(nearer);
    const mix = new Map<Shade, number>();
    let got = 0;
    for (const { i } of near) {
      const p = pts[i];
      mix.set(p.shade, (mix.get(p.shade) ?? 0) + 1);
      if (++got >= NEAREST) break;
    }
    if (got >= ENOUGH) return { colour: pick(mix, r).colour, how: 'neighbours' };
    const whole = mixOf(tile);
    if (whole.n >= SQUARE_ENOUGH && hash(b, a) < 0.6) return { colour: pick(whole.mix, r).colour, how: 'square' };
    return { colour: PLAIN[Math.floor(r * PLAIN.length)], how: 'plain' };
  };

  return {
    counts,
    at(e0, n0, id, tile = '') {
      const g = guess(e0, n0, id, tile);
      counts[g.how]++;
      return g.colour;
    },
    house(e0, n0, b, shaped = shapes) {
      const ll = proj.toLngLat(e0, n0);
      const tile = b.tile ?? '';
      // not asked where it starts: a piece raised off the ground (over a passage the game cuts, a gateway, an
      // upper floor) is the house's as much as the rest of it, the same roof from the same number
      if (b.height > HOUSE_HIGH) return null;
      const tiled = tiledRoofs(ll.lat, ll.lon) && lowPlace(tile);
      // pitched in its shape, or as before where roofs are tiled
      const pitched = shaped ? !!b.roof : tiled;
      // what the satellite saw of the houses' roofs around it
      const seen = roofs?.houses(ll.lon, ll.lat) ?? null;
      if (!seen && !pitched) return null;
      if (!tiled && !seen && !shaped) return null;
      const outer = (b.whole ?? b.poly).outer;
      const area = Math.abs(signedArea(outer)) * frameOf(tile).area;
      if (area < HOUSE_SMALL || area > HOUSE_LARGE) return null;
      // one number for many houses: the shades are picked by each one's outline as well, its size
      // in its tile's metres (the same from every square) and its corners
      const { seed } = houseSeed(b.id, outer, area);
      const r = hash(Math.round(area * 10), seed);
      // a house of a village picks among its neighbours' colours by its own outline; another keeps the
      // walls `at` gives it
      const g = guess(e0, n0, b.id, tile, tiled ? r : undefined);
      // what a mapper recorded for it stays as it is (`at` gives it)
      if (g.how === 'mapped') return null;
      counts[g.how]++;
      if (tiled) counts.houses++;
      const r2 = hash(seed, Math.round(area * 10));
      const [r3, r4] = [hash(r2 * 4294967296, seed), hash(seed ^ 0x5bd1e995, Math.round(area))];
      let roof: Color;
      if (!seen) {
        // pitched: red tiles where roofs are tiled, else red with the region's share, or slate
        roof = tiled || redDraw(seed, area) < roofHabitsAt(ll.lat, ll.lon).redRoofs ? tiles(r, r3, r4) : slate(r2, r3);
      } else {
        counts.satellite++;
        // red-brown with the chance the satellite saw, by a number of the house's own (not the one that
        // picks the shade of red)
        if (redDraw(seed, area) < seen.share) {
          counts.satelliteRed++;
          roof = satelliteTiles(seen, r, r3, r4);
        } else roof = satelliteOther(seen.other, r2);
        // a flat roof toned as the recorded flat roofs are, but keeping the satellite's light and dark
        if (!pitched) roof = toned(roof, SRGBColorSpace);
      }
      return { walls: tiled && g.how === 'plain' ? PLASTER[Math.floor(r2 * PLASTER.length)] : g.colour, roof, pitched };
    },
  };
}
