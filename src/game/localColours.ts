/**
 * Roofs in the colours of the place. Where a mapper recorded a building's colour or material, the
 * building gets it. One with nothing recorded takes the colour of one of its nearest recorded
 * neighbours, so a brick quarter comes out brick and a plastered one pale. Where too little is
 * recorded nearby, the square's own mix is used if it has one, and otherwise the plain palette
 * every place had before.
 *
 * The pick comes from the map's number for the building (where it stands on the earth when it has
 * none), so a building keeps its colour on every visit and when the next square loads.
 */

import { Color } from 'three';
import type { Projector } from '../geo/projection';
import type { MappedColour } from '../geo/tiles';

/** The plain roofs of a place with nothing recorded. */
const PLAIN = ['#e9e2d3', '#d9cfc0', '#c9b9a6', '#b9a394', '#cfd3d6', '#b4bcc2', '#d6b9a0', '#c98f78', '#a8b3a0', '#e3d8b8'].map((c) => new Color(c));

const CELL = 80;
/** a building looks this far for recorded neighbours (m), and needs this many to follow them */
const REACH = 400;
const ENOUGH = 6;
const NEAREST = 12;
/** the whole square's mix is used from this many recorded buildings */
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
  /** `id`: the map's number for the building; with it the colour is the same in every square it is drawn in */
  at(e: number, n: number, id?: string): Color;
  /** of the buildings asked about: how many had a recorded colour, took a neighbour's, the square's, or stayed plain */
  counts: { mapped: number; neighbours: number; square: number; plain: number };
}

export function localColours(mapped: MappedColour[], proj: Projector): LocalColours {
  // a building shows the colour recorded for it; what it hands on to its neighbours is the one shade
  // of its key. Both depend on the colour alone, not on what else was read before it.
  const owns = new Map<string, Shade>();
  const keys = new Map<string, Shade>();
  const pts = mapped.map((m) => {
    const hex = m.colour.toLowerCase();
    const key = keyOf(hex);
    let own = owns.get(hex);
    if (!own) owns.set(hex, (own = roof(hex, key)));
    let shade = keys.get(key);
    if (!shade) keys.set(key, (shade = roof(middleOf(key), key)));
    return { x: m.x, y: m.y, own, shade, tall: m.height >= 25 };
  });
  const byId = new Map<string, Shade>();
  for (const [i, m] of mapped.entries()) if (m.id) byId.set(m.id, pts[i].own);
  const cells = new Map<number, number[]>();
  const cellOf = (cx: number, cy: number) => (cx + 512) * 1024 + cy + 512;
  pts.forEach((p, i) => {
    const k = cellOf(Math.floor(p.x / CELL), Math.floor(p.y / CELL));
    const list = cells.get(k);
    if (list) list.push(i);
    else cells.set(k, [i]);
  });
  // the square's own mix, for buildings with too few recorded neighbours
  const whole = new Map<Shade, number>();
  for (const p of pts) if (p.shade.spreads && !p.tall) whole.set(p.shade, (whole.get(p.shade) ?? 0) + 1);
  const wholeN = [...whole.values()].reduce((a, b) => a + b, 0);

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
    at(e, n, id) {
      // A building on the edge of a square is cut off there, so the middle of what is drawn moves
      // from one square to the next; its number does not. Picked by the spot it stood on, it could
      // take another colour when the next square loaded: a roof that suddenly changed colour.
      const own = id ? byId.get(id) : undefined;
      if (own) {
        counts.mapped++;
        return own.colour;
      }
      const ll = proj.toLngLat(e, n);
      const a = Math.round(ll.lat * 1e5);
      const b = Math.round(ll.lon * 1e5);
      const r = id ? hashId(id) : hash(a, b);
      const cx = Math.floor(e / CELL);
      const cy = Math.floor(n / CELL);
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
        // what the next ring holds is further off than a ring's width
        if (near.length >= NEAREST && ring >= 1) break;
      }
      // as far off: the one further west, then south, not the one read first
      near.sort((p, q) => p.d - q.d || pts[p.i].x - pts[q.i].x || pts[p.i].y - pts[q.i].y);
      // its own recorded colour
      if (near.length && near[0].d < 2.5) {
        counts.mapped++;
        return pts[near[0].i].own.colour;
      }
      const mix = new Map<Shade, number>();
      let got = 0;
      for (const { i } of near) {
        const p = pts[i];
        // houses take from houses: a tower's glass or a recorded green doesn't spread
        if (!p.shade.spreads || p.tall) continue;
        mix.set(p.shade, (mix.get(p.shade) ?? 0) + 1);
        if (++got >= NEAREST) break;
      }
      if (got >= ENOUGH) {
        counts.neighbours++;
        return pick(mix, r).colour;
      }
      if (wholeN >= SQUARE_ENOUGH && hash(b, a) < 0.6) {
        counts.square++;
        return pick(whole, r).colour;
      }
      counts.plain++;
      return PLAIN[Math.floor(r * PLAIN.length)];
    },
  };
}
