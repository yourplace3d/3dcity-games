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

import { Color } from 'three';
import type { Projector } from '../geo/projection';
import { tileMetres, type MappedColour, type TileFrame } from '../geo/tiles';

/** The plain roofs of a place with nothing recorded. */
const PLAIN = ['#e9e2d3', '#d9cfc0', '#c9b9a6', '#b9a394', '#cfd3d6', '#b4bcc2', '#d6b9a0', '#c98f78', '#a8b3a0', '#e3d8b8'].map((c) => new Color(c));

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
  /** of the buildings asked about: how many had a recorded colour, took a neighbour's, the tile's mix (`square`), or stayed plain */
  counts: { mapped: number; neighbours: number; square: number; plain: number };
}

export function localColours(mapped: MappedColour[], proj: Projector): LocalColours {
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
  /** as far off: the one further west, then south, not the one read first */
  const nearer = (p: { d: number; i: number }, q: { d: number; i: number }) => p.d - q.d || pts[p.i].x - pts[q.i].x || pts[p.i].y - pts[q.i].y;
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

  const counts = { mapped: 0, neighbours: 0, square: 0, plain: 0 };
  const rings = Math.ceil(REACH / CELL);
  return {
    counts,
    at(e0, n0, id, tile = '') {
      // A building on the edge of a square is cut off there, so the middle of what is drawn moves
      // from one square to the next; its number does not. Picked by the spot it stood on, it could
      // take another colour when the next square loaded: a roof that suddenly changed colour.
      const own = id ? byId.get(id) : undefined;
      if (own) {
        counts.mapped++;
        return own.colour;
      }
      const ll = proj.toLngLat(e0, n0);
      const a = Math.round(ll.lat * 1e5);
      const b = Math.round(ll.lon * 1e5);
      const r = id ? hashId(id) : hash(a, b);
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
      if (mine) {
        counts.mapped++;
        return pts[mine.i].own.colour;
      }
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
      if (got >= ENOUGH) {
        counts.neighbours++;
        return pick(mix, r).colour;
      }
      const whole = mixOf(tile);
      if (whole.n >= SQUARE_ENOUGH && hash(b, a) < 0.6) {
        counts.square++;
        return pick(whole.mix, r).colour;
      }
      counts.plain++;
      return PLAIN[Math.floor(r * PLAIN.length)];
    },
  };
}
