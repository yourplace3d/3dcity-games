/**
 * Christmas (the owner, 6 December 2026: "first Christmas you need to buy the Christmas tree and drive it to your
 * home additionally presents. It is an introduction to the game and from now on we could think about making the
 * three runs at the beginning seasonal"; built as planned on 8 December, after section 13 of
 * `docs/plan-returning-players.md`. Then, having played it: "make the Christmas tree a little bigger ... The second
 * run gets a present on top ... And the last will be the missing sled", which the car is put in; the Christmas food
 * left out).
 *
 * From 1 to 26 December, by the player's own clock, a run of three is the tree, the presents and Santa's missing
 * sled, all to one home: the player's own where one stands in the part of town loaded, else a family's. Each is
 * fetched from a place of its kind where the map has one at the right distance (the tree from a florist or a
 * garden centre, else a hardware store; the presents from a bookshop, else a shop; the sled from the post office,
 * where the letters to Santa go, else a bike shop or a hardware store), else from a street there. The way from
 * each to the home is as long as a run's delivery of that number (`RUN_STEPS` in `game.ts`), so the clock, the pay
 * and the score are a run's, and a Christmas run sent to a friend compares as any run does. The tree rides on the
 * car's roof, then a present; with the sled the car sits in Santa's sleigh, two reindeer in front
 * (`christmasLoads.ts`). The tree stands lit at the home until 6 January.
 */

import { PLACE_M, type CargoPlace, type PlaceKind } from './cargo';
import type { Tune } from './invite';
import type { RoadNet } from './roads';
import { ringAlong } from './services';

type Pt = [number, number];

export type Gift = 'tree' | 'gifts' | 'sled';
/** in the order they are fetched: the tree first, as it goes up before the presents go under it; the sled last */
export const GIFTS: readonly Gift[] = ['tree', 'gifts', 'sled'];

/** Where each is fetched, best first: kinds of place the map records (`cargo.ts`). */
export const FETCH: Record<Gift, readonly PlaceKind[]> = {
  // `florist` takes in garden centres, where trees are sold; a hardware store's car park often has a stand
  tree: ['florist', 'hardware'],
  gifts: ['books', 'supermarket'],
  // Santa's sled turns up where the letters to him go; else where sleds are mended, or sold
  sled: ['post', 'bikes', 'hardware'],
};

/** the last day of December the runs are Christmas runs */
export const LAST_DAY = 26;

/**
 * Whether a run of three is a Christmas run on this day: 1 to 26 December, by the player's own clock. In the
 * link, `?try=christmas` turns it on whatever the day, and `?try=nochristmas` off (`tries`: the words after `try=`).
 */
export function christmasOn(now: Date, tries: readonly string[] = []): boolean {
  if (tries.includes('nochristmas')) return false;
  if (tries.includes('christmas')) return true;
  return now.getMonth() === 11 && now.getDate() <= LAST_DAY;
}

/**
 * A run's legs with its Christmas loads as plain deliveries, from the same places to the same: as a friend's
 * Christmas run is played out of season (`main.ts`, `startRun`), and as a page from before Christmas reads its link.
 */
export function plainLegs<L extends { gift?: Gift }>(legs: readonly L[]): Array<Omit<L, 'gift'>> {
  return legs.map(({ gift: _gift, ...leg }) => leg);
}

/**
 * Whether a tree brought home now is kept, to stand lit: from 1 December to 6 January (`?try=christmas` any day).
 * Until 9 December 2026 a friend's Christmas run from a link was one on any day, and its tree, brought in March,
 * stood until the next January; out of season such a run is a plain one now (`plainLegs`), and this holds for a
 * run begun at Christmas and brought home after it.
 */
export function treeKept(now: Date, tries: readonly string[] = []): boolean {
  if (tries.includes('christmas')) return true;
  return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
}

/** The last day a tree brought now stands: the 6 January to come (as 'YYYY-MM-DD'). */
export function treeUntil(now: Date): string {
  const y = now.getMonth() === 0 && now.getDate() <= 6 ? now.getFullYear() : now.getFullYear() + 1;
  return `${y}-01-06`;
}

// ---------------------------------------------------------------- where each is fetched

/** What the plan needs of a part of town: its streets, its places, and where a ring can stand. */
export interface XmasSquare {
  half: number;
  roads: RoadNet;
  places: readonly CargoPlace[];
  free: (x: number, y: number, r: number) => boolean;
}

/** One of the three: what it is, where its ring stands, and the kind of place it comes from (null: a street). */
export interface XmasLeg {
  gift: Gift;
  at: Pt;
  from: PlaceKind | null;
}

/** no way from a place to the home longer than a run's drop-off may be (m, by road) */
export const MAX_WAY = 2400;
/** nor shorter: the ring would be at the door */
export const MIN_WAY = 150;
/** the presents and the sled come from another side of the home than what came before, where they can (degrees) */
const APART_DEG = 60;
/** two rings of the run are never this near each other (m) */
const RINGS_APART = 80;
/**
 * the tree is fetched no further from the player than this (m, as the crow flies): as far as a run's first rings lie
 * from them at most (`Game.jobs`). A florist further off is passed over for a street nearer by: measured on 9
 * December 2026 (`tools/christmas-pay.mjs`), the way to the tree's ring was 820 m by road in Nuremberg and 950 m in
 * Berlin (the middle one of 24), against 390 m and 270 m to a plain run's first ring
 */
export const TREE_REACH = 520;

/**
 * The places to fetch from (`only`: which of the three; all of them unless said), for a home whose ring stands
 * at `door`, the player at `me`. Each lies as far from the door as a run's delivery of its number (`bands`: near
 * and far, as the crow flies), and a road leads from it to the door, between `MIN_WAY` and `MAX_WAY`. The tree's
 * is the one nearest the player and within `TREE_REACH` of them, so the run begins where they are; the presents and
 * the sled lie on other sides of
 * the home where they can (than the tree's, or than the player, where the tree comes on their car), so the run
 * goes round it. A place of the kind where the map has one, else a street at that distance. Null where no road
 * leads to the door, or no place for one of them was found.
 */
export function planGifts(sq: XmasSquare, door: Pt, me: Pt, bands: ReadonlyArray<readonly [number, number]>, rnd: () => number = Math.random, only: readonly Gift[] = GIFTS): XmasLeg[] | null {
  const { roads } = sq;
  const f = roads.field(door[0], door[1]);
  if (!f) return null;
  const edge = sq.half - 10;
  const inside = ([x, y]: Pt) => Math.abs(x) < edge && Math.abs(y) < edge;
  const bearing = ([x, y]: Pt) => (Math.atan2(y - door[1], x - door[0]) * 180) / Math.PI;
  const gap = (a: number, b: number) => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  };
  // where a ring can stand for a spot, on the street nearest it; and whether a road leads from there to the door
  const stand = (x: number, y: number, reach: number): Pt | null => {
    const n = roads.nearest(x, y, reach, 'traffic');
    const s = n ? ringAlong(roads, sq.free, n.line, n.s) : null;
    if (!n || s === null) return null;
    const at = roads.point(n.line, s);
    if (!inside(at)) return null;
    const r = roads.route(f, at[0], at[1]);
    return r && r.metres >= MIN_WAY && r.metres <= MAX_WAY ? at : null;
  };
  const legs: XmasLeg[] = [];
  // where the tree comes on the player's car, the run begins where they are: the others from other sides
  const start: Pt[] = only.includes('tree') ? [] : [me];
  for (const gift of only) {
    const i = GIFTS.indexOf(gift);
    const [near, far] = bands[Math.min(i, bands.length - 1)];
    const taken = [...start, ...legs.map((l) => l.at)];
    const away = (p: Pt) => taken.every((t) => Math.hypot(t[0] - p[0], t[1] - p[1]) >= RINGS_APART) && Math.hypot(p[0] - door[0], p[1] - door[1]) >= RINGS_APART;
    const sides = taken.map(bearing);
    const apart = (p: Pt) => sides.every((b) => gap(b, bearing(p)) >= APART_DEG);
    // the order to try them in: the tree's nearest the player first; the others on another side first, then by kind
    const rank = (p: Pt, kind: number) => (i === 0 ? Math.hypot(p[0] - me[0], p[1] - me[1]) : (apart(p) ? 0 : 1e6) + kind * 1e4 + Math.abs(Math.hypot(p[0] - door[0], p[1] - door[1]) - (near + far) / 2));
    const kinds = FETCH[gift];
    const places = sq.places
      .filter((p) => kinds.includes(p.kind))
      .map((p) => ({ p, d: Math.hypot(p.x - door[0], p.y - door[1]) }))
      .filter((c) => c.d >= near * 0.8 && c.d <= far * 1.2 && inside([c.p.x, c.p.y]))
      // the tree from a place within reach of the player, so the run begins where they are
      .filter((c) => i > 0 || Math.hypot(c.p.x - me[0], c.p.y - me[1]) <= TREE_REACH)
      .sort((a, b) => rank([a.p.x, a.p.y], kinds.indexOf(a.p.kind)) - rank([b.p.x, b.p.y], kinds.indexOf(b.p.kind)))
      .slice(0, 24);
    // the best place in that order where a ring can stand and a road leads home
    let leg: XmasLeg | null = null;
    for (const { p } of places) {
      const at = stand(p.x, p.y, PLACE_M - 5);
      if (at && away(at)) {
        leg = { gift, at, from: p.kind };
        break;
      }
    }
    // no such place there: a street at that distance, the best of a few tried
    if (!leg) {
      let best: { at: Pt; r: number } | null = null;
      for (let k = 0; k < 14; k++) {
        const ps = roads.randomPlace('traffic', door[0], door[1], near, far, rnd);
        if (!ps) continue;
        const [x, y] = roads.point(ps.line, ps.s);
        const at = stand(x, y, 4);
        if (!at || !away(at)) continue;
        const r = rank(at, 0);
        if (!best || r < best.r) best = { at, r };
      }
      if (best) leg = { gift, at: best.at, from: null };
    }
    if (!leg) return null;
    legs.push(leg);
  }
  return legs;
}

/** a family's home is as far from the player (m, as the crow flies) as a run's first delivery: the tree comes on their car */
export const FAMILY_NEAR = 250;
export const FAMILY_FAR = 550;

/**
 * The way by road from the tree's car to a family's home is no longer than this (m): about a run's first delivery
 * from a street corner (1,050 m on average in Nuremberg's old town, measured 8 December, where a straight 400 m
 * can be 2 km round by road). A home of the player's own may be as far as any drop-off (`MAX_WAY`).
 */
export const FAMILY_WAY_MAX = 1100;

/**
 * Families' homes, where the player has none in the part of town loaded, best first: houses, else buildings of
 * flats, `FAMILY_NEAR` to `FAMILY_FAR` from the player, those named after their street first, the nearest to the
 * middle of that first. The first few in an order by chance, so it is not the same family every time. At most `n`.
 * `band`: another distance from the player (m, as the crow flies: from, to), as a newcomer's first tree goes a
 * short way (`firstDelivery.ts`).
 */
export function familyLots<L extends { x: number; y: number; kind: 'flats' | 'house'; street: string }>(lots: readonly L[], me: Pt, half: number, rnd: () => number = Math.random, n = 8, band: readonly [number, number] = [FAMILY_NEAR, FAMILY_FAR]): L[] {
  const edge = half - 60;
  const mid = (band[0] + band[1]) / 2;
  const fit = lots
    .filter((l) => Math.abs(l.x) < edge && Math.abs(l.y) < edge)
    .map((l) => ({ l, d: Math.hypot(l.x - me[0], l.y - me[1]) }))
    .filter((c) => c.d >= band[0] && c.d <= band[1])
    .sort((a, b) => (a.l.street ? 0 : 1) - (b.l.street ? 0 : 1) || Math.abs(a.d - mid) - Math.abs(b.d - mid));
  // houses where there are any, else buildings of flats
  const houses = fit.filter((c) => c.l.kind === 'house');
  const pool = (houses.length ? houses : fit).slice(0, n).map((c) => c.l);
  // the first few by chance
  const head = pool.slice(0, 4);
  for (let i = head.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [head[i], head[j]] = [head[j], head[i]];
  }
  return [...head, ...pool.slice(4)];
}

/** A family's home (`familyLots`, the first): null where none is near. */
export function familyLot<L extends { x: number; y: number; kind: 'flats' | 'house'; street: string }>(lots: readonly L[], me: Pt, half: number, rnd: () => number = Math.random): L | null {
  return familyLots(lots, me, half, rnd)[0] ?? null;
}

/** how far the tree stands from the wall it is by (m): its branches reach about this far */
export const TREE_OFF_WALL = 2.2;
/** how far from the door a spot for the tree is looked for first (m), in 16 directions */
export const TREE_LOOK_M = 15;
/**
 * and then, where a lane of houses has none that near, how far along it (m): a courtyard, a gap between houses or
 * a square, looked for every 2 m round. Without it the tree stood in the lane in front of the door (Nuremberg's old
 * town, 8 December: "its trunk -1.5 m from the edge of the street").
 */
export const TREE_FAR_M = 40;

/**
 * Where the tree stands at a home: the spot nearest the door where it has room (`room`: clear of walls and water
 * for its width) and its trunk is off the street cars drive on (`offStreet`), towards the street of the two where
 * two are as near; looked for up to `TREE_LOOK_M` from the door. A lane with the houses right on it has no such
 * spot at the door: then along the houses, up to `TREE_FAR_M`; only where there is none at all, in front of the
 * door, a step out from the wall (`treeSpot`).
 */
export function treeNear(door: Pt, street: Pt, room: (x: number, y: number) => boolean, offStreet: (x: number, y: number) => boolean): Pt {
  const len = Math.hypot(street[0] - door[0], street[1] - door[1]);
  const [ux, uy] = len > 0.01 ? [(street[0] - door[0]) / len, (street[1] - door[1]) / len] : [0, 0];
  for (let r = 1.5; r <= TREE_FAR_M; r += 1.5) {
    let best: Pt | null = null;
    let bd = Infinity;
    const n = r <= TREE_LOOK_M ? 16 : Math.ceil(Math.PI * r);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const p: Pt = [door[0] + Math.cos(a) * r, door[1] + Math.sin(a) * r];
      // on the home's side of the street, never across it
      if (len > 0.01 && (p[0] - door[0]) * ux + (p[1] - door[1]) * uy > len) continue;
      if (!room(p[0], p[1]) || !offStreet(p[0], p[1])) continue;
      const d = Math.hypot(p[0] - street[0], p[1] - street[1]);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    if (best) return best;
  }
  return treeSpot(door, street);
}

/**
 * Where the tree stands at a home: in front of its door, a step out from the wall towards the street (`door`:
 * the door as `doorPoint` finds it, `street`: the spot on the street before it).
 */
export function treeSpot(door: Pt, street: Pt): Pt {
  const dx = street[0] - door[0];
  const dy = street[1] - door[1];
  const len = Math.hypot(dx, dy);
  if (len < 0.01) return door;
  const k = Math.min(TREE_OFF_WALL, len / 2) / len;
  return [door[0] + dx * k, door[1] + dy * k];
}

// ---------------------------------------------------------------- the trees at the homes, kept

/** A tree brought to a home: where it stands, and the last day it does. */
export interface XmasTree {
  lat: number;
  lon: number;
  until: string;
}

export interface XmasStore {
  trees: XmasTree[];
}

const KEY = '3da-xmas';
/** the trees kept: the newest */
export const TREES_KEPT = 12;
/** a tree brought this near one already there takes its place (m) */
const SAME_SPOT_M = 15;

/** What is kept, from its text: anything odd in it is left out. */
export function readXmas(raw: string | null): XmasStore {
  try {
    const o = raw ? (JSON.parse(raw) as { trees?: unknown }) : null;
    const trees = Array.isArray(o?.trees)
      ? o.trees.filter((t): t is XmasTree => !!t && typeof t === 'object' && Number.isFinite((t as XmasTree).lat) && Number.isFinite((t as XmasTree).lon) && typeof (t as XmasTree).until === 'string' && /^\d{4}-\d{2}-\d{2}$/.test((t as XmasTree).until))
      : [];
    return { trees: trees.slice(-TREES_KEPT).map((t) => ({ lat: t.lat, lon: t.lon, until: t.until })) };
  } catch {
    return { trees: [] };
  }
}

export function loadXmas(): XmasStore {
  try {
    return readXmas(localStorage.getItem(KEY));
  } catch {
    return { trees: [] };
  }
}

export function storeXmas(s: XmasStore): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: the tree stands for this visit only */
  }
}

/** metres between two places on the earth, near enough for a few hundred */
function apartM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const k = Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot((a.lat - b.lat) * 111_320, (a.lon - b.lon) * 111_320 * k);
}

/** A tree brought: one to a spot (the newest stands), and the newest `TREES_KEPT` kept. */
export function withTree(s: XmasStore, t: XmasTree): XmasStore {
  const trees = s.trees.filter((o) => apartM(o, t) > SAME_SPOT_M);
  trees.push({ lat: t.lat, lon: t.lon, until: t.until });
  return { trees: trees.slice(-TREES_KEPT) };
}

/** The trees still standing on a day ('YYYY-MM-DD'). */
export function standing(s: XmasStore, today: string): XmasTree[] {
  return s.trees.filter((t) => today <= t.until);
}

// ---------------------------------------------------------------- O Tannenbaum, on the car radio

/**
 * O Tannenbaum (O Christmas Tree), the tune: a folk tune, sung with Ernst Anschütz's words since 1824, and free to
 * use. In G, 3/4 time, one beat of pick-up, as Happy Birthday is written (`invite.ts`): each note semitones from
 * the key's C and its length in beats. The first verse: the first part twice, the middle, the first part again.
 */
const PART_A: Array<[number, number]> = [
  // O Tan-nen-baum, o Tan-nen-baum, wie treu sind dei-ne Blät-ter
  [7, 0.75], [7, 0.25], [7, 1.5], [9, 0.5], [11, 0.75], [11, 0.25], [11, 1.5], [11, 0.5], [9, 0.5], [11, 0.5], [12, 1], [6, 1], [9, 1], [7, 1],
];
export const O_TANNENBAUM: Tune = {
  notes: [
    [2, 1],
    ...PART_A, [2, 1],
    ...PART_A, [14, 1],
    // Du grünst nicht nur zur Sommerzeit, nein auch im Winter, wenn es schneit
    [14, 0.5], [11, 0.5], [16, 1.5], [14, 0.5], [14, 0.5], [12, 0.5], [12, 1.5], [12, 0.5], [12, 0.5], [9, 0.5], [14, 1.5], [12, 0.5], [12, 0.5], [11, 0.5], [11, 1], [2, 1],
    ...PART_A.slice(0, -1), [7, 2],
  ],
  // G, D and C under the bars (each from the beat it starts at; the pick-up is beat 0)
  chords: [
    [7, 1], [2, 7], [7, 11], [7, 13], [2, 19], [7, 23], [7, 25], [0, 26], [2, 28], [7, 34], [7, 37], [2, 43], [7, 47],
  ],
  beats: 49,
};

/**
 * Jingle Bells, its refrain, for the ride home in Santa's sleigh: James Lord Pierpont's tune of 1857, free to use.
 * In G, 4/4 time, no pick-up.
 */
export const JINGLE_BELLS: Tune = {
  notes: [
    // Jingle bells, jingle bells, jingle all the way
    [11, 1], [11, 1], [11, 2], [11, 1], [11, 1], [11, 2], [11, 1], [14, 1], [7, 1.5], [9, 0.5], [11, 4],
    // Oh what fun it is to ride in a one-horse open sleigh, hey!
    [12, 1], [12, 1], [12, 1.5], [12, 0.5], [12, 1], [11, 1], [11, 1], [11, 0.5], [11, 0.5], [11, 1], [9, 1], [9, 1], [11, 1], [9, 2], [14, 2],
    // Jingle bells, jingle bells, jingle all the way
    [11, 1], [11, 1], [11, 2], [11, 1], [11, 1], [11, 2], [11, 1], [14, 1], [7, 1.5], [9, 0.5], [11, 4],
    // Oh what fun it is to ride in a one-horse open sleigh
    [12, 1], [12, 1], [12, 1], [12, 1], [12, 1], [11, 1], [11, 1], [11, 0.5], [11, 0.5], [14, 1], [14, 1], [12, 1], [9, 1], [7, 4],
  ],
  // G, C, A and D, a bar of four beats each
  chords: [
    [7, 0], [0, 16], [7, 20], [9, 24], [2, 28], [7, 32], [0, 48], [7, 52], [2, 56], [7, 60],
  ],
  beats: 64,
  meter: 4,
};
