/**
 * Homes: flats and houses the player can buy with the cash from deliveries. They pay rent once for
 * each day the player comes back: on the first visit of a calendar day, the same however long they
 * were away. Nothing comes in while playing, and a day missed is not made up.
 *
 * Each player owns their own copy of the city: two players can own the same flat. What is owned is
 * kept in the browser under `3da-homes`, beside the cash, so saving online carries it along.
 *
 * Which buildings are for sale, and for how much, comes from the map alone, so that it works in
 * any town:
 * - A building of three floors or more with room for several flats is split into flats: one can
 *   be bought, or the whole building. A smaller one is a house, bought whole. Sheds, garages and
 *   big low halls (shops, factories, gyms) are not for sale, nor anything at a sight, a school,
 *   a place of worship or a station the game marks.
 * - The price of a spot is guessed from what is around it: a dense part of town, a park or water
 *   close by, a well-known sight raise it; a big road or a railway outside and a district of halls
 *   lower it. The spots are then ranked within the square, so every town has its cheap and its
 *   dear streets, and the cheapest flats cost about what one run of three deliveries pays.
 * The price says nothing about the real place: it is a game's guess from the shape of the map.
 */

import type { Pt, Polygon } from '../geo/polygon';
import type { AreaFeature, LineFeature } from '../geo/osm';
import { T } from '../i18n';

/** what one flat of 70 m² costs where the spot is average */
const FLAT_BASE = 900;
const FLAT_M2 = 70;
/**
 * Rent for each day one comes back, as a share of what was paid: a home pays for itself in about ten
 * visits. Until 1 December 2026 it was 24 %, and homes bought before then keep that (`RENT_OLD`): nobody
 * loses what they have. It was cut because rent outgrew driving within a week (the playthrough of
 * 30 November: by day 16 a day's rent was $8,957, a day of jobs $1,500).
 */
export const RENT_PER_VISIT = 0.1;
export const RENT_OLD = 0.24;
/**
 * Upkeep: all one's homes together keep rent × K ÷ (homes + K) of their rent, K = `UPKEEP_BASE` + the
 * driving level. Each home still adds rent, a little less than the one before, and a higher level
 * raises the ceiling (the plan of 1 December: without it rent snowballs, whatever else is done).
 */
export const UPKEEP_BASE = 3;
/** Upkeep stops easing at this level, the same top as job pay (`PAY_LEVEL_TOP`). */
export const UPKEEP_LEVEL_TOP = 10;
const STORE = '3da-homes';

export type LotKind = 'flats' | 'house';

/** A building that is for sale. */
export interface Lot {
  /** the map's number for the building; '' where the tiles gave none */
  id: string;
  /** its middle, metres east and north of the square's middle */
  x: number;
  y: number;
  poly: Polygon;
  kind: LotKind;
  floors: number;
  /** flats in it; 1 for a house */
  units: number;
  /** one flat (for a house: the house) */
  price: number;
  /** the whole building */
  whole: number;
  /** the street it stands on, where the map names one near enough */
  street: string;
  /** flats in what looks like a house: where a place has hardly any blocks of flats */
  inHouse?: boolean;
}

export interface LotBuilding {
  poly: Polygon;
  /** metres, as the map gives it (roof included) */
  height: number;
  id?: string;
}

/** What the guess of a spot's worth looks at. */
export interface Surroundings {
  areas: AreaFeature[];
  lines: LineFeature[];
  /** sights, stations the game marks, schools and the like: nothing near them is for sale */
  keepClear: Pt[];
  /** well-known sights: they raise the worth of what is around them */
  sights: Pt[];
  streets: Array<{ name: string; pts: Pt[] }>;
  /** half the square's side (m) */
  half: number;
}

export function ringArea(r: Pt[]): number {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
  return Math.abs(a) / 2;
}

function middle(r: Pt[]): Pt {
  let x = 0;
  let y = 0;
  for (const p of r) {
    x += p[0];
    y += p[1];
  }
  return [x / r.length, y / r.length];
}

/** a number from 0 to 1 that is always the same for one building, so prices don't end in round hundreds everywhere */
function wobble(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/** Prices a player reads: two figures that matter, the rest zeros ($780, $4,300, $18,000). */
export function roundPrice(v: number): number {
  const step = v < 1000 ? 10 : v < 10000 ? 100 : 1000;
  return Math.max(step, Math.round(v / step) * step);
}

/** A coarse grid over the square that counts what lies in each cell. */
class Grid {
  readonly n: number;
  readonly cells: Float32Array;
  constructor(
    readonly half: number,
    readonly cell: number,
  ) {
    this.n = Math.ceil((2 * half) / cell);
    this.cells = new Float32Array(this.n * this.n);
  }
  index(x: number, y: number): number {
    const i = Math.floor((x + this.half) / this.cell);
    const j = Math.floor((y + this.half) / this.cell);
    return i < 0 || j < 0 || i >= this.n || j >= this.n ? -1 : j * this.n + i;
  }
  add(x: number, y: number, v = 1): void {
    const k = this.index(x, y);
    if (k >= 0) this.cells[k] += v;
  }
  /** along a line, a point every `step` metres */
  addLine(pts: Pt[], step: number, v = 1): void {
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1];
      const [bx, by] = pts[k];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
      for (let s = 0; s < n; s++) this.add(ax + ((bx - ax) * s) / n, ay + ((by - ay) * s) / n, v);
    }
  }
  private sums: Float64Array | null = null;
  /** the sum over the cells of the square of side 2r around a point (a summed-area table: quick for any r) */
  around(x: number, y: number, r: number): number {
    const n = this.n;
    if (!this.sums) {
      // sums[(j+1)*(n+1)+(i+1)] = everything in cells [0..i]×[0..j]
      const t = new Float64Array((n + 1) * (n + 1));
      for (let j = 0; j < n; j++) {
        let row = 0;
        for (let i = 0; i < n; i++) {
          row += this.cells[j * n + i];
          t[(j + 1) * (n + 1) + i + 1] = t[j * (n + 1) + i + 1] + row;
        }
      }
      this.sums = t;
    }
    const clampI = (v: number) => Math.max(0, Math.min(n, v));
    const i0 = clampI(Math.floor((x - r + this.half) / this.cell));
    const i1 = clampI(Math.floor((x + r + this.half) / this.cell) + 1);
    const j0 = clampI(Math.floor((y - r + this.half) / this.cell));
    const j1 = clampI(Math.floor((y + r + this.half) / this.cell) + 1);
    const t = this.sums;
    const w = n + 1;
    return t[j1 * w + i1] - t[j0 * w + i1] - t[j1 * w + i0] + t[j0 * w + i0];
  }
}

/** The named street pieces, sorted into 60 m cells, to say quickly which street a building stands on. */
class StreetIndex {
  private readonly cells = new Map<string, Array<[number, number, number, number, string]>>();
  constructor(streets: Surroundings['streets']) {
    for (const st of streets) {
      for (let k = 1; k < st.pts.length; k++) {
        const [ax, ay] = st.pts[k - 1];
        const [bx, by] = st.pts[k];
        const seg: [number, number, number, number, string] = [ax, ay, bx, by, st.name];
        for (let i = Math.floor(Math.min(ax, bx) / 60); i <= Math.floor(Math.max(ax, bx) / 60); i++) {
          for (let j = Math.floor(Math.min(ay, by) / 60); j <= Math.floor(Math.max(ay, by) / 60); j++) {
            const key = `${i},${j}`;
            const list = this.cells.get(key);
            if (list) list.push(seg);
            else this.cells.set(key, [seg]);
          }
        }
      }
    }
  }
  /** the name of the nearest street piece within 60 m, or '' */
  nearest(x: number, y: number): string {
    let best = 60;
    let name = '';
    const i0 = Math.floor(x / 60);
    const j0 = Math.floor(y / 60);
    for (let i = i0 - 1; i <= i0 + 1; i++) {
      for (let j = j0 - 1; j <= j0 + 1; j++) {
        for (const [ax, ay, bx, by, n] of this.cells.get(`${i},${j}`) ?? []) {
          const dx = bx - ax;
          const dy = by - ay;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
          const d = Math.hypot(ax + dx * t - x, ay + dy * t - y);
          if (d < best) {
            best = d;
            name = n;
          }
        }
      }
    }
    return name;
  }
}

/** How far a point is from a building: 0 inside it. */
export function edgeDistance(r: Pt[], x: number, y: number): number {
  let inside = false;
  let best = Infinity;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[j];
    const [bx, by] = r[i];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y));
  }
  return inside ? 0 : best;
}

/** How many floors a building of this height has: 3.5 m each, as the height includes the roof. */
export function floorsOf(height: number): number {
  return Math.max(1, Math.round(height / 3.5));
}

/** What kind of lot a building is, or null where it is not for sale. */
export function lotKind(area: number, floors: number): { kind: LotKind; units: number } | null {
  if (area < 35) return null; // a shed or a garage
  if (floors >= 3 && area >= 80) return { kind: 'flats', units: Math.min(400, Math.max(2, Math.round((area * floors * 0.8) / FLAT_M2))) };
  if (area <= 300) return { kind: 'house', units: 1 };
  return null; // a big low hall
}

/** The buildings of a square that are for sale, with their prices. */
export function findLots(buildings: LotBuilding[], around: Surroundings): Lot[] {
  const { half } = around;
  const built = new Grid(half, 25);
  const halls = new Grid(half, 25);
  for (const b of buildings) {
    const a = ringArea(b.poly.outer);
    const [x, y] = middle(b.poly.outer);
    built.add(x, y, a);
    if (a > 1500 && floorsOf(b.height) <= 2) halls.add(x, y, a);
  }
  const green = new Grid(half, 25);
  const water = new Grid(half, 25);
  for (const f of around.areas) {
    const g = f.kind === 'water' ? water : f.kind === 'green' || f.kind === 'forest' ? green : null;
    if (!g) continue;
    for (const p of f.polys) g.addLine([...p.outer, p.outer[0]], 15);
  }
  const loud = new Grid(half, 25);
  for (const l of around.lines) {
    const v = l.kind === 'motorway' ? 3 : l.kind === 'primary' ? 1.5 : l.kind === 'rail' ? 2 : 0;
    if (v) loud.addLine(l.pts, 10, v);
  }
  const sights = new Grid(half, 50);
  for (const [x, y] of around.sights) sights.add(x, y);

  const lots: Array<Lot & { worth: number }> = [];
  for (const b of buildings) {
    const area = ringArea(b.poly.outer) - b.poly.holes.reduce((s, h) => s + ringArea(h), 0);
    const floors = floorsOf(b.height);
    const kind = lotKind(area, floors);
    if (!kind) continue;
    // a tower: of a church, a castle, a town hall; or a chimney
    if (b.height > 25 && b.height / Math.sqrt(area) > 1.9) continue;
    const [x, y] = middle(b.poly.outer);
    if (Math.abs(x) > half - 10 || Math.abs(y) > half - 10) continue;
    // a sight or a school is a point somewhere on or beside its building, which may be big
    if (around.keepClear.some(([px, py]) => Math.hypot(px - x, py - y) < 40 || (Math.hypot(px - x, py - y) < 200 && edgeDistance(b.poly.outer, px, py) < 20))) continue;
    // how much of the ground within about 200 m is built on (0 to about 0.6)
    const dense = built.around(x, y, 200) / (400 * 400);
    const worth =
      2.2 * Math.min(dense, 0.6) +
      (green.around(x, y, 120) > 0 ? 0.35 : 0) +
      (water.around(x, y, 150) > 0 ? 0.45 : 0) +
      Math.min(sights.around(x, y, 500), 3) * 0.2 -
      (loud.around(x, y, 30) > 0 ? 0.45 : 0) -
      Math.min(halls.around(x, y, 200) / (400 * 400), 0.3) * 2 +
      wobble(b.id || `${Math.round(x)},${Math.round(y)}`) * 0.15;
    lots.push({ id: b.id ?? '', x, y, poly: b.poly, ...kind, floors, price: 0, whole: 0, street: '', worth });
  }
  // A village has houses and hardly a block of flats: its bigger houses then hold flats, as many
  // do, so that a first home is in reach there too.
  if (lots.filter((l) => l.kind === 'flats').length < 10) {
    for (const l of lots) {
      const space = ringArea(l.poly.outer) * l.floors;
      if (l.kind === 'house' && space >= 160) Object.assign(l, { kind: 'flats', units: Math.max(2, Math.round((space * 0.8) / FLAT_M2)), inHouse: true });
    }
  }
  // ranked within the square: from 0.75 times the base to 3 times
  const order = [...lots].sort((a, b) => a.worth - b.worth);
  order.forEach((l, i) => {
    const rank = order.length > 1 ? i / (order.length - 1) : 0.5;
    const factor = 0.75 * 4 ** rank;
    const flat = FLAT_BASE * factor * (0.92 + wobble(`${l.id}p`) * 0.16);
    if (l.kind === 'flats') {
      l.price = roundPrice(flat);
      l.whole = roundPrice(flat * l.units);
    } else {
      // a house: its floor space in flats, a little dearer for having it to oneself
      const size = Math.max(1, (ringArea(l.poly.outer) * l.floors) / FLAT_M2);
      l.price = l.whole = roundPrice(flat * size * 1.2);
    }
  });
  const streets = new StreetIndex(around.streets);
  for (const l of lots) l.street = streets.nearest(l.x, l.y);
  return lots.map(({ worth: _w, ...l }) => l);
}

// ---------------------------------------------------------------- what the player owns

export interface Home {
  /** the map's number for the building; '' where there was none */
  id: string;
  lat: number;
  lon: number;
  /** a flat, a house, or a whole building of flats */
  kind: 'flat' | 'house' | 'building';
  /** what was paid, in all */
  paid: number;
  /** rent per day the player returns, fixed when bought (before upkeep) */
  rent: number;
  /** bought before 1 December 2026: keeps the old rent (`RENT_OLD`) */
  old?: true;
  street: string;
  place: string;
  /** when it was bought (ms) */
  at: number;
  /** the colour it is painted (#rrggbb), for a house or a whole building; none: the map's own */
  colour?: string;
}

// ---------------------------------------------------------------- what can be bought when

/** A first home is a flat: houses open once this many homes are owned */
export const HOUSES_AFTER = 3;
/** and whole buildings of flats once this many */
export const BUILDINGS_AFTER = 6;

/** Whether a kind of home can be bought yet: flats first, then houses, then whole buildings. */
export function canBuy(h: Homes, what: Home['kind']): boolean {
  if (what === 'flat') return true;
  return h.homes.length >= (what === 'house' ? HOUSES_AFTER : BUILDINGS_AFTER);
}

/** "after your 3rd home": what opens a kind of home */
export function opensAfter(what: Home['kind']): string {
  const n: number = what === 'house' ? HOUSES_AFTER : BUILDINGS_AFTER;
  return T.opensAfter(n, what === 'house');
}

/** Colours a whole house or building can be painted. */
export const PAINTS: Array<{ name: string; hex: string }> = [
  { name: 'white', hex: '#f2efe8' },
  { name: 'cream', hex: '#efe2bd' },
  { name: 'yellow', hex: '#e8c35a' },
  { name: 'terracotta', hex: '#c9714a' },
  { name: 'red', hex: '#a8423a' },
  { name: 'green', hex: '#8fae86' },
  { name: 'blue', hex: '#7ea3c4' },
  { name: 'grey', hex: '#8a8f96' },
];

export interface Homes {
  v: 1;
  homes: Home[];
  /** the calendar day (on this device, YYYY-MM-DD) rent was last paid for */
  paidDay: string;
  /** A forced refund that did not yet fit in cash or savings. */
  refund?: number;
}

/** A calendar day on this device, as YYYY-MM-DD: rent is paid once for each. */
export function dayOf(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * How homes are kept, short, so a player with a thousand homes still fits in an online save: names of
 * streets and places once each, a home as [map number, lat, lon, kind letter, paid, street, place, day
 * bought]. The rent is not kept: it follows from the price paid.
 */
type Kept = { v: 2; refund?: number; d: string; s: string[]; p: string[]; h: Array<[string, number, number, string, number, number, number, number, string?]>; r?: 2; o?: number[] };
const KINDS = { flat: 'f', house: 'h', building: 'b' } as const;
const DAY_MS = 86400000;

export function packHomes(h: Homes): string {
  const streets: string[] = [];
  const places: string[] = [];
  const index = (list: string[], v: string) => {
    const i = list.indexOf(v);
    return i >= 0 ? i : list.push(v) - 1;
  };
  const kept: Kept = {
    v: 2,
    d: h.paidDay,
    refund: h.refund,
    s: streets,
    p: places,
    h: h.homes.map((x) => [x.id, Math.round(x.lat * 1e5) / 1e5, Math.round(x.lon * 1e5) / 1e5, KINDS[x.kind], x.paid, index(streets, x.street), index(places, x.place), Math.floor(x.at / DAY_MS), ...(x.colour ? [x.colour] : [])] as Kept['h'][number]),
    // the rent of 1 December: which homes keep the old one (a save without `r` has only old ones)
    r: 2,
    o: h.homes.flatMap((x, i) => (x.old ? [i] : [])),
  };
  return JSON.stringify(kept);
}

export function readHomes(raw: string | null, now = Date.now()): Homes {
  const home = (value: unknown, old: boolean): Home | null => {
    if (!value || typeof value !== 'object') return null;
    const x = value as Partial<Home>;
    if (typeof x.id !== 'string' || !['flat', 'house', 'building'].includes(x.kind ?? '')) return null;
    if (typeof x.lat !== 'number' || !Number.isFinite(x.lat) || Math.abs(x.lat) > 90 || typeof x.lon !== 'number' || !Number.isFinite(x.lon) || Math.abs(x.lon) > 180) return null;
    if (typeof x.paid !== 'number' || !Number.isSafeInteger(x.paid) || x.paid < 0 || typeof x.at !== 'number' || !Number.isFinite(x.at) || !Number.isFinite(new Date(x.at).getTime())) return null;
    return { id: x.id, lat: x.lat, lon: x.lon, kind: x.kind as Home['kind'], paid: x.paid, rent: rentFor(x.paid, old), ...(old ? { old: true as const } : {}), street: typeof x.street === 'string' ? x.street : '', place: typeof x.place === 'string' ? x.place : '', at: x.at, ...(typeof x.colour === 'string' && /^#[0-9a-f]{6}$/i.test(x.colour) ? { colour: x.colour } : {}) };
  };
  try {
    const h = JSON.parse(raw ?? '') as (Homes & { paidUntil?: number }) | Kept;
    if (h && h.v === 2 && Array.isArray(h.h)) {
      const kinds: Record<string, Home['kind']> = { b: 'building', h: 'house', f: 'flat' };
      // kept before the rent of 1 December: every home keeps the old rent
      const olds = h.r === 2 ? new Set(Array.isArray(h.o) ? h.o : []) : null;
      const homes = h.h.flatMap((row, i) => {
        if (!Array.isArray(row)) return [];
        const [id, lat, lon, k, paid, si, pi, day, colour] = row;
        const x = home({ id, lat, lon, kind: kinds[k], paid, colour, street: Array.isArray(h.s) ? h.s[si] : '', place: Array.isArray(h.p) ? h.p[pi] : '', at: typeof day === 'number' ? day * DAY_MS : NaN }, !olds || olds.has(i));
        return x ? [x] : [];
      });
      const refund = h.refund && Number.isSafeInteger(h.refund) && h.refund > 0 ? { refund: h.refund } : {};
      return { v: 1, homes, ...refund, paidDay: typeof h.d === 'string' ? h.d : dayOf(now) };
    }
    if (h && h.v === 1 && Array.isArray(h.homes)) {
      // the first way of keeping them; the rent follows the price paid, whatever was kept
      const homes = h.homes.flatMap((x) => {
        const valid = home(x, true);
        return valid ? [valid] : [];
      });
      const paidDay = typeof h.paidDay === 'string' ? h.paidDay : dayOf(Number.isFinite(h.paidUntil) ? h.paidUntil! : now);
      return { v: 1, homes, paidDay };
    }
  } catch {
    /* none yet */
  }
  return { v: 1, homes: [], paidDay: dayOf(now) };
}

export function loadHomes(): Homes {
  try {
    return readHomes(localStorage.getItem(STORE));
  } catch {
    return readHomes(null);
  }
}

export function saveHomes(h: Homes): void {
  try {
    localStorage.setItem(STORE, packHomes(h));
  } catch {
    /* private window: owned for this visit only */
  }
}

/** The share of rent one keeps after upkeep, with `homes` homes at driving level `level` (from 1). */
export function upkeepShare(homes: number, level: number): number {
  const k = UPKEEP_BASE + Math.min(UPKEEP_LEVEL_TOP, Math.max(1, level));
  return homes > 0 ? k / (homes + k) : 1;
}

/** What all one's homes pay on a day one comes back, after upkeep. */
export function rentPerVisit(h: Homes, level = 1): number {
  const share = upkeepShare(h.homes.length, level);
  return Math.round(h.homes.reduce((s, x) => s + x.rent, 0) * share);
}

/** The rent due now: all of it on the first visit of a new day, nothing on a second visit that day. */
export function rentDue(h: Homes, now: number, level = 1): number {
  return dayOf(now) === h.paidDay ? 0 : rentPerVisit(h, level);
}

/** Rent for a day one comes back, from the price paid: $70 for a $700 flat ($168 bought before 1 December). */
export function rentFor(paid: number, old = false): number {
  return Math.max(1, Math.round(paid * (old ? RENT_OLD : RENT_PER_VISIT)));
}

/** Match only inside the server's 5 m ownership radius. A redrawn map ID may move up to 4 m. */
export function lotAt<L extends { id: string; x: number; y: number }>(lots: L[], id: string, x: number, y: number) {
  let best: { lot: L; distance: number; same: boolean } | undefined;
  let tied = false;
  for (const lot of lots) {
    const dx = lot.x - x, dy = lot.y - y;
    if (Math.abs(dx) >= 5 || Math.abs(dy) >= 5) continue;
    const same = !!id && lot.id === id;
    const distance = Math.hypot(dx, dy);
    if (distance >= (same ? 5 : 4)) continue;
    if (!best || (same && !best.same) || (same === best.same && distance < best.distance)) {
      best = { lot, distance, same };
      tied = false;
    } else if (same === best.same && distance === best.distance) tied = true;
  }
  return tied ? undefined : best;
}

/** Never let a weaker match occupy another home's building or spill over to its neighbour. */
export function homesIn<L extends { id: string; x: number; y: number }>(h: Homes, lots: L[], toLocal: (lon: number, lat: number) => [number, number]): Map<L, Home> {
  const found = new Map<L, Home>();
  const scores = new Map<L, number>();
  for (const home of h.homes) {
    const match = lotAt(lots, home.id, ...toLocal(home.lon, home.lat));
    if (!match) continue;
    const { lot, distance, same } = match;
    // Every same-ID match ranks ahead of the redrawn-ID fallback.
    const score = distance + (same ? 0 : 5);
    const previous = scores.get(lot) ?? Infinity;
    if (score < previous) {
      scores.set(lot, score);
      found.set(lot, home);
    } else if (score === previous) found.delete(lot);
  }
  return found;
}

// ---------------------------------------------------------------- a home's door, on foot

/** The nearest point of a building's outline to a point. */
export function nearestOnRing(r: Pt[], x: number, y: number): Pt {
  let best: Pt = r[0];
  let bd = Infinity;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[j];
    const [bx, by] = r[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const px = ax + dx * t;
    const py = ay + dy * t;
    const d = Math.hypot(px - x, py - y);
    if (d < bd) {
      bd = d;
      best = [px, py];
    }
  }
  return best;
}

/** how far apart the steps are when walking from the street to a door (m) */
const DOOR_STEP_M = 0.5;

/**
 * Where one walks in to a home (the owner, 28 November 2026: "for talking with the tenants you should get
 * out of the car and enter the building"): from the street the way to it leads to, straight towards the
 * nearest wall of the home, as far as one can walk. A home on the street: its own wall. A home in a
 * courtyard behind the houses on the street (a Paris "house" is often one): the wall in front of it, where
 * the way in through the house on the street is. `free`: whether someone on foot can stand there.
 */
export function doorPoint(outer: Pt[], street: Pt, free: (x: number, y: number) => boolean): Pt {
  const [sx, sy] = street;
  const [wx, wy] = nearestOnRing(outer, sx, sy);
  const len = Math.hypot(wx - sx, wy - sy);
  let door: Pt = [sx, sy];
  for (let s = DOOR_STEP_M; s < len; s += DOOR_STEP_M) {
    const x = sx + ((wx - sx) * s) / len;
    const y = sy + ((wy - sy) * s) / len;
    if (!free(x, y)) break;
    door = [x, y];
  }
  return door;
}
