/**
 * Errands: small side missions at places every town has (the owner, 6 December 2026: "We should make random
 * missions built on things every city should have. Like go take a swim: local swimming pool, else river, else
 * lake, else it needs to be invented, maybe an indoor pool").
 *
 * Each errand has a chain of kinds of place, best first. The first kind the loaded part of town has within reach
 * is used, at its nearest spot; where it has none of them, a place is made up on a building, at a spot worked out
 * from its position on the earth (the same for every player), and its symbol has a dashed ring, as the made-up
 * stations' have. Nothing here asks a server: the places come from the map tiles the town is drawn from.
 *
 * - Go for a swim: a public pool, else a river, else a lake, else the sea, else an indoor pool (made up).
 * - Fresh bread for the neighbour: a bakery, else a café, else a supermarket, else a bakery (made up).
 * - A walk in the park with a friend: a park, else a garden, else a wood, else a small park (made up).
 * - The neighbour's prescription: a pharmacy, else a doctor's, else a pharmacy (made up). Never a hospital:
 *   the game leaves those alone (`RESERVED` in `services.ts`).
 * - The neighbour's shopping: a supermarket, else a market or greengrocer, else a corner shop, else a shop (made up).
 *
 * The rules and the choice of place are here; what is on screen is in `src/errandsUi.ts`. Kept in the browser
 * under `3da-errands`, so saving online carries it along.
 */

import type { AreaFeature, LineFeature } from '../geo/osm';
import { centroid, signedArea, type Ring } from '../geo/polygon';

export type ErrandKind = 'swim' | 'bread' | 'park' | 'pharmacy' | 'groceries';
export const ERRANDS: ErrandKind[] = ['swim', 'bread', 'park', 'pharmacy', 'groceries'];

/** the kinds of place an errand can be done at */
export type SpotKind =
  | 'pool' | 'river' | 'lake' | 'sea'
  | 'bakery' | 'cafe' | 'supermarket' | 'market' | 'corner'
  | 'park' | 'garden' | 'forest'
  | 'pharmacy' | 'doctors';

/** Each errand's places, best first: the first kind found within reach is the one used. */
export const CHAINS: Record<ErrandKind, SpotKind[]> = {
  swim: ['pool', 'river', 'lake', 'sea'],
  bread: ['bakery', 'cafe', 'supermarket'],
  park: ['park', 'garden', 'forest'],
  pharmacy: ['pharmacy', 'doctors'],
  groceries: ['supermarket', 'market', 'corner'],
};

/** Who asks: a friend (a text) for going out, the neighbour (a card) for a favour. */
export const ASKER: Record<ErrandKind, 'friends' | 'neighbour'> = { swim: 'friends', bread: 'neighbour', park: 'friends', pharmacy: 'neighbour', groceries: 'neighbour' };

/** The map's sub-kinds of point, by the kind of place they make for an errand. */
export const POI: Record<string, SpotKind> = {
  swimming_pool: 'pool', water_park: 'pool', swimming_area: 'pool',
  bakery: 'bakery', pastry: 'bakery',
  cafe: 'cafe',
  supermarket: 'supermarket',
  marketplace: 'market', greengrocer: 'market',
  convenience: 'corner',
  park: 'park',
  pharmacy: 'pharmacy', chemist: 'pharmacy',
  doctors: 'doctors', clinic: 'doctors',
};

export interface Spot {
  kind: SpotKind;
  x: number;
  y: number;
}

/** a pool drawn on the map counts as a public one from this size (m²): a garden's pool is smaller */
export const POOL_M2 = 300;
/** a lake or pond counts from this size (m²) */
export const LAKE_M2 = 3000;
/** a park or garden counts from this size (m²) */
export const PARK_M2 = 2000;
/** along a shore or a park's edge, a spot every this many metres */
const EDGE_STEP = 45;

/** Points along a ring, about `step` apart. */
function along(ring: Ring, step: number, out: Array<[number, number]>): void {
  let left = 0;
  for (let i = 0; i < ring.length; i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[(i + 1) % ring.length];
    const len = Math.hypot(bx - ax, by - ay);
    let s = left;
    while (s < len) {
      out.push([ax + ((bx - ax) * s) / len, ay + ((by - ay) * s) / len]);
      s += step;
    }
    left = s - len;
  }
}

/**
 * The spots of water and green in a square, from its areas and lines (`FeatureSet`): a pool's middle, points
 * along a river, a lake's shore or the coast, and along a park's or a wood's edge. `half`: only those this
 * near the middle, each way (m).
 */
export function readAreaSpots(areas: readonly AreaFeature[], lines: readonly LineFeature[], half: number): Spot[] {
  const out: Spot[] = [];
  const inside = (x: number, y: number) => Math.abs(x) <= half && Math.abs(y) <= half;
  const push = (kind: SpotKind, pts: Array<[number, number]>) => {
    for (const [x, y] of pts) if (inside(x, y)) out.push({ kind, x, y });
  };
  for (const a of areas) {
    for (const p of a.polys) {
      const area = Math.abs(signedArea(p.outer));
      const edge: Array<[number, number]> = [];
      let kind: SpotKind | null = null;
      if (a.kind === 'water') {
        if (a.cls === 'swimming_pool') {
          if (area >= POOL_M2) push('pool', [centroid(p.outer)]);
          continue;
        }
        if (a.cls === 'river') kind = 'river';
        else if (a.cls === 'ocean') kind = 'sea';
        else if ((a.cls === 'lake' || a.cls === 'pond' || !a.cls) && area >= LAKE_M2) kind = 'lake';
      } else if (a.kind === 'green' && area >= PARK_M2) {
        if (a.cls === 'park') kind = 'park';
        else if (a.cls === 'garden') kind = 'garden';
      } else if (a.kind === 'forest' && area >= PARK_M2) kind = 'forest';
      if (!kind) continue;
      along(p.outer, EDGE_STEP, edge);
      push(kind, edge);
    }
  }
  for (const l of lines) {
    if (l.kind !== 'river') continue;
    const pts: Array<[number, number]> = [];
    // a line, not a ring: along it, without the closing piece
    let left = 0;
    for (let i = 0; i + 1 < l.pts.length; i++) {
      const [ax, ay] = l.pts[i];
      const [bx, by] = l.pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      let s = left;
      while (s < len) {
        pts.push([ax + ((bx - ax) * s) / len, ay + ((by - ay) * s) / len]);
        s += EDGE_STEP;
      }
      left = s - len;
    }
    push('river', pts);
  }
  return out;
}

/** An errand's place is looked for this far from the player at the least and at the most (m). */
export const NEAR_M = 150;
export const FAR_M = 950;

/** Where an errand is done: the kind of place (null: made up), where its symbol stands, and where its ring is on the street. */
export interface Pick {
  errand: ErrandKind;
  /** the kind of place found, or null for one made up */
  kind: SpotKind | null;
  /** the place itself (its symbol) */
  x: number;
  y: number;
  /** the ring, on a street beside it */
  rx: number;
  ry: number;
}

/**
 * The place for an errand, from the player at (`px`, `py`): the first kind of its chain with a spot between
 * `NEAR_M` and `FAR_M` away whose ring can stand on a street (`ringBy`), at the nearest such spot. Null where
 * there is none: then one is made up (`inventPick`).
 */
export function pickSpot(
  errand: ErrandKind,
  spots: readonly Spot[],
  px: number,
  py: number,
  ringBy: (x: number, y: number) => [number, number] | null,
): Pick | null {
  for (const kind of CHAINS[errand]) {
    const near = spots
      .filter((s) => s.kind === kind)
      .map((s) => ({ s, d: Math.hypot(s.x - px, s.y - py) }))
      .filter((c) => c.d >= NEAR_M && c.d <= FAR_M)
      .sort((a, b) => a.d - b.d);
    // the first few nearest: a spot out in a lake whose ring finds no street gives way to the next
    for (const { s } of near.slice(0, 12)) {
      const r = ringBy(s.x, s.y);
      if (r) return { errand, kind, x: s.x, y: s.y, rx: r[0], ry: r[1] };
    }
  }
  return null;
}

function hash(a: number, b: number, c: number): number {
  let h = (Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b) ^ Math.imul(c, 0xc2b2ae35)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** a cell of the earth about 600 m across has one made-up place of each errand */
export const CELL_DEG = 0.0055;
/** a building counts for a made-up place from this footprint (m²): an indoor pool or a shop needs room */
export const BIG_M2 = 350;

/**
 * A made-up place for an errand where the part of town has none of its chain: on the biggest building near a
 * spot worked out from the cell of the earth it lies in, so that it is the same for every player and on every
 * visit. Of the cells around the player, the nearest whose place lies between `NEAR_M` and `FAR_M` away.
 * `toLngLat`/`toLocal`: the square's projection; `buildings`: footprints' middles and sizes.
 */
export function inventPick(
  errand: ErrandKind,
  px: number,
  py: number,
  proj: { toLngLat: (x: number, y: number) => { lon: number; lat: number }; toLocal: (lon: number, lat: number) => [number, number] },
  buildings: ReadonlyArray<{ x: number; y: number; area: number }>,
  ringBy: (x: number, y: number) => [number, number] | null,
): Pick | null {
  const k = ERRANDS.indexOf(errand);
  const here = proj.toLngLat(px, py);
  const row0 = Math.floor(here.lat / CELL_DEG);
  const found: Array<{ p: Pick; d: number }> = [];
  for (let row = row0 - 2; row <= row0 + 2; row++) {
    const lonStep = CELL_DEG / Math.max(0.2, Math.cos((((row + 0.5) * CELL_DEG) * Math.PI) / 180));
    const col0 = Math.floor(here.lon / lonStep);
    for (let col = col0 - 2; col <= col0 + 2; col++) {
      const lat = (row + 0.2 + 0.6 * hash(row, col, k * 2 + 101)) * CELL_DEG;
      const lon = (col + 0.2 + 0.6 * hash(row, col, k * 2 + 102)) * lonStep;
      const [cx, cy] = proj.toLocal(lon, lat);
      // the biggest building within 120 m of the cell's spot
      let best: { x: number; y: number; area: number } | null = null;
      for (const b of buildings) {
        if (b.area < BIG_M2 || Math.hypot(b.x - cx, b.y - cy) > 120) continue;
        if (!best || b.area > best.area) best = b;
      }
      if (!best) continue;
      const d = Math.hypot(best.x - px, best.y - py);
      if (d < NEAR_M || d > FAR_M) continue;
      const r = ringBy(best.x, best.y);
      if (r) found.push({ p: { errand, kind: null, x: best.x, y: best.y, rx: r[0], ry: r[1] }, d });
    }
  }
  found.sort((a, b) => a.d - b.d);
  return found[0]?.p ?? null;
}

// ------------------------------------------------------------------ when one comes

const STORE = '3da-errands';

export interface ErrandsSave {
  /** the day of `n` (YYYY-MM-DD) */
  day: string;
  /** errands offered that day */
  n: number;
  /** the last errand offered, so the next is another */
  last: ErrandKind | null;
  /** errands done, ever */
  done: number;
}

/** seconds of free play on a visit before the first errand is offered */
export const FIRST_S = 120;
/** seconds of free play between one errand (offered, done or put off) and the next */
export const EVERY_S = 240;
/** errands offered in a day, at the most */
export const PER_DAY = 6;

export function readErrands(raw: string | null): ErrandsSave {
  try {
    const o = raw ? (JSON.parse(raw) as Partial<ErrandsSave>) : {};
    return {
      day: typeof o.day === 'string' ? o.day : '',
      n: typeof o.n === 'number' && o.n >= 0 ? Math.floor(o.n) : 0,
      last: ERRANDS.includes(o.last as ErrandKind) ? (o.last as ErrandKind) : null,
      done: typeof o.done === 'number' && o.done >= 0 ? Math.floor(o.done) : 0,
    };
  } catch {
    return { day: '', n: 0, last: null, done: 0 };
  }
}

export function loadErrands(): ErrandsSave {
  try {
    return readErrands(localStorage.getItem(STORE));
  } catch {
    return readErrands(null);
  }
}

export function storeErrands(s: ErrandsSave): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(s));
  } catch {
    /* private mode: kept for this visit */
  }
}

/**
 * Whether an errand is offered now: once the player has a home (the neighbour and the friends exist), after
 * `FIRST_S` of free play on a visit and `EVERY_S` since the last, up to `PER_DAY` a day. `free`: nothing else is on
 * (no run, job, party, car to find, way, doorbell) and the story has nothing to say.
 */
export function errandDue(s: ErrandsSave, o: { today: string; playedS: number; sinceS: number; home: boolean; free: boolean }): boolean {
  if (!o.home || !o.free || o.playedS < FIRST_S || o.sinceS < EVERY_S) return false;
  return s.day !== o.today || s.n < PER_DAY;
}

/** The next errand: one at random, never the one before. `r` in [0, 1). */
export function nextErrand(last: ErrandKind | null, r: number): ErrandKind {
  const from = ERRANDS.filter((e) => e !== last);
  return from[Math.min(from.length - 1, Math.floor(r * from.length))];
}

/** What an errand pays (before the driving level): a little for the way there, in tens; a swim or a walk less, being for yourself. */
export function errandPay(errand: ErrandKind, metres: number): number {
  const base = ASKER[errand] === 'neighbour' ? 40 : 20;
  return Math.min(150, Math.round((base + metres * 0.1) / 10) * 10);
}

/** At the place: stopped in the car this near the ring (m), or on foot this near. */
export const AT_CAR_M = 14;
export const AT_FOOT_M = 6;
