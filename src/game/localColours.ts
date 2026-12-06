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
 */

import { Color, SRGBColorSpace } from 'three';
import { signedArea, type Polygon } from '../geo/polygon';
import type { Projector } from '../geo/projection';
import { tileMetres, type MappedColour, type TileFrame } from '../geo/tiles';

/** The plain roofs of a place with nothing recorded. */
const PLAIN = ['#e9e2d3', '#d9cfc0', '#c9b9a6', '#b9a394', '#cfd3d6', '#b4bcc2', '#d6b9a0', '#c98f78', '#a8b3a0', '#e3d8b8'].map((c) => new Color(c));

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
/** and its walls, where nothing is recorded around it: light plaster */
const PLASTER = ['#efe8da', '#e8dfcb', '#f2ede3', '#e4d9c4', '#ebe2cf', '#e1d8ca'].map((c) => new Color(c));
/**
 * a house: up to four floors (m: an old town's houses stand three or four, 11 to 15 m, Lübeck's 15 where
 * recorded), and a footprint between a garage's and a barn's (m²)
 */
const HOUSE_HIGH = 15;
const HOUSE_SMALL = 25;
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

/** A recorded colour as a roof seen from above: toned down, never a signal colour. */
function roof(hex: string, key = keyOf(hex)): Shade {
  const c = new Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  const hue = hsl.h * 360;
  const spreads = !(hsl.s > 0.22 && hue > 75 && hue < 300);
  // pure yellow turns olive when darkened: keep it light and warm
  const s = Math.min(hsl.s, 0.42);
  const l = Math.min(0.86, Math.max(0.42, hsl.l * 0.8 + 0.16));
  return { colour: new Color().setHSL(hsl.h, s, l), spreads, key };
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
   * town, a suburb, not a city's centre), a low house with no colour recorded for it: a red roof,
   * over walls in the colour guessed for it (light plaster where nothing is recorded around). Else
   * null, and `at` gives its colour. Picked from the house's own outline, measured in its tile's
   * metres, so each house of a village has its own shade, the same from every square.
   */
  house(e: number, n: number, b: HouseAsked): TwoTone | null;
  /** of the buildings asked about: how many had a recorded colour, took a neighbour's, the tile's mix (`square`), or stayed plain; and how many of those are houses with a tiled roof */
  counts: { mapped: number; neighbours: number; square: number; plain: number; houses: number };
}

/** `lowPlace`: whether a tile (`tileKey`) is a place of low houses (`LOW_PLACE`); without, every one is. */
export function localColours(mapped: MappedColour[], proj: Projector, lowPlace: (tile: string) => boolean = () => true): LocalColours {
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

  const counts = { mapped: 0, neighbours: 0, square: 0, plain: 0, houses: 0 };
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
    house(e0, n0, b) {
      const ll = proj.toLngLat(e0, n0);
      const tile = b.tile ?? '';
      if (!tiledRoofs(ll.lat, ll.lon) || b.height > HOUSE_HIGH || !lowPlace(tile)) return null;
      const outer = (b.whole ?? b.poly).outer;
      const area = Math.abs(signedArea(outer)) * frameOf(tile).area;
      if (area < HOUSE_SMALL || area > HOUSE_LARGE) return null;
      // one number for many houses: the shades are picked by each one's outline as well, its size
      // in its tile's metres (the same from every square) and its corners
      const seed = (Math.floor((b.id ? hashId(b.id) : 0) * 0x7fffffff) ^ Math.imul(outer.length, 0x9e3779b1)) >>> 0;
      const r = hash(Math.round(area * 10), seed);
      const g = guess(e0, n0, b.id, tile, r);
      // what a mapper recorded for it stays as it is (`at` gives it)
      if (g.how === 'mapped') return null;
      counts[g.how]++;
      counts.houses++;
      const r2 = hash(seed, Math.round(area * 10));
      const roof = tiles(r, hash(r2 * 4294967296, seed), hash(seed ^ 0x5bd1e995, Math.round(area)));
      return { walls: g.how === 'plain' ? PLASTER[Math.floor(r2 * PLASTER.length)] : g.colour, roof, pitched: true };
    },
  };
}
