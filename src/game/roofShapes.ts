/**
 * Which building gets which roof: pitched (gabled, hipped or a pyramid, built in its shape by `buildingsMesh.ts`
 * from `roof.ts`) or flat. The owner, 10 December 2026: the houses looked "a little Minecraft"; and in São Paulo
 * many small houses have flat concrete roofs (laje) where a German suburb has tiled pitched ones, so one rule for
 * the world is wrong. Decided per building, the strongest signal first:
 *
 * 1. **What the map says.** The game's tiles carry no roof shapes, so the roof squares' bake reads OpenStreetMap's
 *    `roof:shape` for the places it makes (`MapRoofs`, `src/geo/roofShapesFile.ts`): a house with one recorded
 *    has it; else the houses with one recorded in its square of about 200 m weigh in, as many of them as they
 *    are against the guess below counting `TAGS_WEIGH` (so a few tell little, many nearly all).
 * 2. **What the satellite says** (`roofSquares.ts`). Its 10 m picture cannot see a roof's shape, but it tells
 *    the share of red-brown roofs, and red-brown is mostly clay tiles, mostly pitched; grey, white or concrete
 *    small roofs are much more often flat. So a house's chance of a pitched roof is the region's share for red
 *    roofs times the square's red share, plus its share for the others times the rest; and the houses drawn red
 *    (`redDraw`, the same draw `localColours.ts` colours them by) get the pitched roofs first.
 * 3. **The region** (`roofRegions.ts`), where neither is known.
 * 4. **The building itself.** Tall (over `HOUSE_HIGH`), small, large (outside `HOUSE_SMALL` to `HOUSE_LARGE`),
 *    round a courtyard, an odd outline one roof does not fit (`roofFrame`), a piece standing off the ground, or
 *    at a well-known sight: flat, everywhere. Houses in a row (walls shared with neighbours) take the region's
 *    share for rows, and a row's ridges all run across the shared walls, along the street, so a row looks like a
 *    row and not like a saw.
 *
 * Each building's draw comes from its own number and outline in its tile's metres (`houseSeed`) and is made for
 * the whole building, not for the pieces a passage or a square's edge cut it into: the same in every square and on
 * every visit, so a roof never changes shape when the next square loads. The pieces share the whole building's
 * roof, so they close on each other.
 *
 * `?try=noroofs` leaves this out: every roof flat, with the two tones painted on where roofs are tiled, as
 * before (`roofsOn`).
 */

import { roofFamily } from './europeRoofs';
import { nearbyPlots, streetRoof } from './oldTown';
import { centroid, ringBounds, signedArea, type Polygon, type Pt } from '../geo/polygon';
import type { Projector } from '../geo/projection';
import { boundingRectangle, roofFrame, type RoofChoice, type RoofFrame } from '../geo/roof';
import type { RoofSquares } from '../geo/roofSquares';
import { tileMetres, type TileFrame } from '../geo/tileMetres';
import type { BuildingSpec } from '../scene/buildingsMesh';
import { HOUSE_HIGH, HOUSE_LARGE, HOUSE_SMALL, houseDraw, houseSeed, redDraw } from './localColours';
import { roofHabitsAt } from './roofRegions';

/** Whether roofs are built in their shapes in this browser: `?try=noroofs` keeps them flat, as before. */
export function roofsOn(): boolean {
  try {
    return !(new URLSearchParams(location.search).get('try') ?? '').split(',').includes('noroofs');
  } catch {
    return true;
  }
}

/** A roof shape as OpenStreetMap records it, in the few kinds the game builds. */
export type MappedShape = 'flat' | 'gabled' | 'hipped' | 'pyramidal' | 'other';

/** What the map records of roof shapes (the bake's shapes files, `roofShapesFile.ts`), as the game asks it. */
export interface MapRoofs {
  /**
   * The buildings with a `roof:shape` recorded within a box (west, south, east, north, degrees): a point inside
   * each, and its shape. A building is matched by its outline holding the point: the same from every square,
   * whatever number the tiles give it.
   */
  within(w: number, s: number, e: number, n: number): Array<{ lon: number; lat: number; shape: MappedShape }>;
  /** the houses with a recorded shape around a spot (its square of about 200 m): how many, of them pitched, and of those hipped */
  square(lon: number, lat: number): { n: number; pitched: number; hipped: number } | null;
}

/** A building's own recorded shape: of the points recorded, the one its outline holds (the first, by place, of several). */
function ownShape(mapped: MapRoofs, proj: Projector, whole: Polygon): MappedShape | undefined {
  const [x0, y0, x1, y1] = ringBounds(whole.outer);
  const sw = proj.toLngLat(x0, y0);
  const ne = proj.toLngLat(x1, y1);
  const inside = mapped
    .within(sw.lon, sw.lat, ne.lon, ne.lat)
    .filter((p) => {
      const at = proj.toLocal(p.lon, p.lat) as Pt;
      return inRing(at, whole.outer) && !whole.holes.some((h) => inRing(at, h));
    })
    .sort((a, b) => a.lon - b.lon || a.lat - b.lat);
  return inside[0]?.shape;
}

/** the houses recorded in a square count against the guess as this many houses do (a Bayesian prior's weight) */
export const TAGS_WEIGH = 6;
/** a building with its shape recorded gets it up to this height (m): a tower's recorded gable is left alone */
const TAGGED_HIGH = 30;
/** two walls are one shared wall where they lie within this much of each other (m) and run within `WALL_DEG` */
const WALL_GAP = 0.45;
const WALL_DEG = 8;
/** and overlap by this much (m), or half the shorter wall */
const WALL_OVERLAP = 2;
/** a house is in a row with this much of its walls shared (m) */
const ROW_SHARED = 3;
/** the walls keep at least this much under the roof over a passage (m): a piece raised over one has its floor up */
const PASSAGE_WALL = 1;

/** Why a building got its roof: the counts of a square's (`roofCounts.shapes` on the model, for the tools). */
export interface RoofShapeCounts {
  /** buildings (whole, not pieces) looked at */
  buildings: number;
  /** of them pitched, and of those gabled, hipped, pyramidal */
  pitched: number;
  gabled: number;
  hipped: number;
  pyramidal: number;
  /** flat because: recorded so, too tall, too small or large, its outline (a courtyard, an odd shape), raised off the ground, at a sight; or by the draw */
  flatTagged: number;
  tall: number;
  size: number;
  outline: number;
  raised: number;
  sight: number;
  drawn: number;
  /** of the houses drawn: with their own shape recorded, with recorded neighbours in their square, with a satellite estimate, in a row */
  tagged: number;
  squareTags: number;
  satellite: number;
  rows: number;
}

/** What `roofShapes` needs besides the buildings. */
export interface RoofShapesInput {
  oldTown?: boolean;
  courts?: boolean;
  /** A snapshot of map lookups, keyed by whole outline for worker jobs. */
  samples?: Map<Polygon, RoofSample>;
  /** the square's metres */
  proj: Projector;
  /** what a satellite picture tells of the houses' roofs (`loadRoofSquares`), or null */
  satellite?: RoofSquares | null;
  /** what the map records of roof shapes, or null */
  mapped?: MapRoofs | null;
  /** well-known sights (metres east and north of the square's middle): the buildings at them stay flat */
  sights?: ReadonlyArray<{ x: number; y: number }>;
  /**
   * The outlines of the buildings standing on the ground around (`TileData.outlines`): the tiles' own, also a
   * little outside the square, so a house at its edge finds its neighbours from every square. Without, the
   * buildings themselves.
   */
  outlines?: readonly Polygon[];
}

interface RoofSample {
  own?: MappedShape;
  square?: ReturnType<MapRoofs['square']>;
  seen?: { share: number };
}

/** Resolve just the local data requested by these houses. Never clone the full
 * satellite layer or decoded regional files into a worker. */
export function roofSamples(pieces: BuildingSpec[], input: RoofShapesInput) {
  const samples = new Map<Polygon, RoofSample>();
  if (!input.mapped && !input.satellite) return samples;
  for (const piece of pieces) {
    const poly = piece.whole ?? piece.poly;
    if (samples.has(poly)) continue;
    const [l,b,r,t] = ringBounds(poly.outer);
    const { lon, lat } = input.proj.toLngLat((l+r)/2, (b+t)/2);
    const own = input.mapped ? ownShape(input.mapped, input.proj, poly) : undefined;
    const seen = own ? null : input.satellite?.houses(lon,lat);
    samples.set(poly, { own, square: own ? null : input.mapped?.square(lon,lat),
      seen: seen ? { share: seen.share } : undefined });
  }
  return samples;
}

/** a whole building, as the pieces drawn of it */
interface Group {
  whole: Polygon;
  height: number;
  id?: string;
  tile: string;
  pieces: BuildingSpec[];
}

/** A unit vector's direction folded to [0, 180) degrees. */
function axisDeg(dx: number, dy: number): number {
  return ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 180;
}

/**
 * For each building, the length of its walls it shares with a neighbour, and of that the length running along
 * each of its roof's two axes. Shared: another outline's wall within `WALL_GAP`, within `WALL_DEG` of the same
 * direction, overlapping by `WALL_OVERLAP` (or half the shorter of the two). An outline that overlaps the
 * building (a part of it, a piece of it from another tile) is no neighbour.
 */
function sharedWalls(groups: Group[], frames: Array<RoofFrame | null>, outlines: readonly Polygon[]): Array<{ along: number; across: number }> {
  const CELL = 24;
  const key = (cx: number, cy: number) => (cx + 4096) * 8192 + (cy + 4096);
  type Edge = { o: number; ax: number; ay: number; bx: number; by: number; len: number; deg: number };
  const cells = new Map<number, Edge[]>();
  outlines.forEach((poly, o) => {
    const r = poly.outer;
    for (let k = 0; k < r.length; k++) {
      const [ax, ay] = r[k];
      const [bx, by] = r[(k + 1) % r.length];
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1) continue;
      const e: Edge = { o, ax, ay, bx, by, len, deg: axisDeg(bx - ax, by - ay) };
      const c0 = Math.floor(Math.min(ax, bx) / CELL), c1 = Math.floor(Math.max(ax, bx) / CELL);
      const r0 = Math.floor(Math.min(ay, by) / CELL), r1 = Math.floor(Math.max(ay, by) / CELL);
      for (let cx = c0; cx <= c1; cx++)
        for (let cy = r0; cy <= r1; cy++) {
          const list = cells.get(key(cx, cy));
          if (list) list.push(e);
          else cells.set(key(cx, cy), [e]);
        }
    }
  });
  const middles = outlines.map((p) => centroid(p.outer));
  return groups.map((g, gi) => {
    const out = { along: 0, across: 0 };
    const f = frames[gi];
    if (!f) return out;
    const ring = g.whole.outer;
    const [x0, y0, x1, y1] = ringBounds(ring);
    // an outline whose middle lies in this building, or this building's middle in it, overlaps it: no neighbour
    const own = centroid(ring);
    const overlaps = new Map<number, boolean>();
    const isOverlap = (o: number) => {
      let v = overlaps.get(o);
      if (v === undefined) {
        const m = middles[o];
        v = (m[0] > x0 && m[0] < x1 && m[1] > y0 && m[1] < y1 && inRing(m, ring)) || inRing(own, outlines[o].outer);
        overlaps.set(o, v);
      }
      return v;
    };
    const sin = Math.sin((WALL_DEG * Math.PI) / 180);
    for (let k = 0; k < ring.length; k++) {
      const [ax, ay] = ring[k];
      const [bx, by] = ring[(k + 1) % ring.length];
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      let best = 0;
      const seen = new Set<Edge>();
      const c0 = Math.floor(Math.min(ax, bx) / CELL), c1 = Math.floor(Math.max(ax, bx) / CELL);
      const r0 = Math.floor(Math.min(ay, by) / CELL), r1 = Math.floor(Math.max(ay, by) / CELL);
      for (let cx = c0; cx <= c1; cx++)
        for (let cy = r0; cy <= r1; cy++)
          for (const e of cells.get(key(cx, cy)) ?? []) {
            if (seen.has(e)) continue;
            seen.add(e);
            // the same direction (either way round), on the same line
            const ex = (e.bx - e.ax) / e.len, ey = (e.by - e.ay) / e.len;
            if (Math.abs(ux * ey - uy * ex) > sin) continue;
            const d1 = Math.abs((e.ax - ax) * uy - (e.ay - ay) * ux);
            const d2 = Math.abs((e.bx - ax) * uy - (e.by - ay) * ux);
            if (d1 > WALL_GAP || d2 > WALL_GAP) continue;
            // how far they overlap along this wall
            const t1 = (e.ax - ax) * ux + (e.ay - ay) * uy;
            const t2 = (e.bx - ax) * ux + (e.by - ay) * uy;
            const over = Math.min(len, Math.max(t1, t2)) - Math.max(0, Math.min(t1, t2));
            if (over < Math.min(WALL_OVERLAP, 0.5 * Math.min(len, e.len))) continue;
            if (isOverlap(e.o)) continue;
            best = Math.max(best, over);
          }
      if (best <= 0) continue;
      // along the roof's long axis or across it
      if (Math.abs(ux * f.ux + uy * f.uy) >= Math.SQRT1_2) out.along += best;
      else out.across += best;
    }
    return out;
  });
}

/** Whether a point lies in a ring (even-odd). */
function inRing([x, y]: Pt, ring: readonly Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** salts of a house's own draws, apart from the red one (`redDraw`) */
const PITCH_SALT = 0x1b873593;
const KIND_SALT = 0x2f8b1c4d;

/**
 * Decide each building's roof and put it on the building (`BuildingSpec.roof`, on every piece of a building cut
 * in pieces): pitched or, by leaving it out, flat. Returns the counts.
 */
export function roofShapes(specs: BuildingSpec[], input: RoofShapesInput): RoofShapeCounts {
  const counts: RoofShapeCounts = { buildings: 0, pitched: 0, gabled: 0, hipped: 0, pyramidal: 0, flatTagged: 0, tall: 0, size: 0, outline: 0, raised: 0, sight: 0, drawn: 0, tagged: 0, squareTags: 0, satellite: 0, rows: 0 };
  // the whole buildings, as in `roofTops`: the pieces of one at one height are one
  const owners = new Map<Polygon, Map<number, Group>>();
  const groups: Group[] = [];
  for (const s of specs) {
    s.roof = undefined;
    const whole = s.whole ?? s.poly;
    let byHeight = owners.get(whole);
    if (!byHeight) owners.set(whole, (byHeight = new Map()));
    let g = byHeight.get(s.height);
    if (!g) {
      byHeight.set(s.height, (g = { whole, height: s.height, id: s.id || undefined, tile: s.tile ?? '', pieces: [] }));
      groups.push(g);
    }
    g.pieces.push(s);
  }
  counts.buildings = groups.length;
  const tileFrames = new Map<string, TileFrame>();
  const frameOf = (tile: string) => {
    let f = tileFrames.get(tile);
    if (!f) tileFrames.set(tile, (f = tileMetres(input.proj, tile)));
    return f;
  };
  const sights = input.sights ?? [];

  const neighbours = input.courts && nearbyPlots(input.outlines ?? groups.map(g => g.whole));
  // pass 1: what each building may be, and the gabled frame of the ones that may be pitched (for the rows)
  type Plan = { choice: 'flat' | 'tagged' | 'draw'; tagged?: RoofChoice; room: number; raisedTop: number };
  const plans: Plan[] = [];
  const frames: Array<RoofFrame | null> = [];
  for (const g of groups) {
    const floor = Math.min(...g.pieces.map((p) => p.minHeight));
    const raisedTop = Math.max(...g.pieces.map((p) => p.minHeight));
    const room = g.height - (floor > 0.5 ? floor : 0);
    const plan: Plan = { choice: 'flat', room, raisedTop };
    plans.push(plan);
    frames.push(null);
    if (floor > 0.5) {
      counts.raised++;
      continue;
    }
    const [x0, y0, x1, y1] = ringBounds(g.whole.outer);
    if (sights.some((s) => s.x > x0 - 10 && s.x < x1 + 10 && s.y > y0 - 10 && s.y < y1 + 10)) {
      counts.sight++;
      continue;
    }
    const own = input.mapped ? ownShape(input.mapped, input.proj, g.whole) : input.samples?.get(g.whole)?.own;
    if (!own && neighbours && g.height >= 6 && g.height <= 26) {
      const poly = g.whole;
      const area = Math.abs(signedArea(poly.outer)) * frameOf(g.tile).area;
      const holes = poly.holes.length;
      const points = poly.holes.reduce((n,h)=>n+h.length,poly.outer.length);
      const rect = points <= 52 && area >= 100 && area <= 1650 && boundingRectangle(poly.outer);
      if (rect && (holes || area > HOUSE_LARGE || area < .60 * 4 * rect.halfL * rect.halfW)) {
        const x=(x0+x1)/2,y=(y0+y1)/2;
        const {lat,lon}=input.proj.toLngLat(x,y);
        const family=roofFamily(lat,lon);
        const sq=input.mapped?.square(lon,lat) ?? input.samples?.get(poly)?.square;
        const dense=neighbours(x,y) >= (holes ? 2 : 4);
        const narrow=rect.halfW <= 10 || area < .85 * 4 * rect.halfL * rect.halfW;
        if (family && dense && (holes || narrow) && (family !== 'south' || g.height <= 22)
            && !(sq && sq.n >= 5 && sq.pitched < .35 * sq.n)) {
          const pitch=family==='south' ? .42 : .64;
          const rise=Math.min(5, room*.38, pitch*rect.halfW, raisedTop>.5 ? g.height-raisedTop-PASSAGE_WALL : Infinity);
          if (rise >= .5) {
            const f: RoofFrame={...rect, shape:'hipped', rise, wings:{footprint:poly,pitch}};
            for (const piece of g.pieces) piece.roof=f;
            counts.pitched++;
            counts.hipped++;
            continue;
          }
        }
      }
    }
    if (own) {
      if (own === 'flat' || own === 'other' || g.height > TAGGED_HIGH) {
        counts.flatTagged++;
        continue;
      }
      plan.choice = 'tagged';
      plan.tagged = own;
    } else {
      if (g.height > (input.oldTown ? 26 : HOUSE_HIGH)) {
        counts.tall++;
        continue;
      }
      const area = Math.abs(signedArea(g.whole.outer)) * frameOf(g.tile).area;
      if (area < HOUSE_SMALL || area > HOUSE_LARGE) {
        counts.size++;
        continue;
      }
      plan.choice = 'draw';
    }
    const f = roofFrame(g.whole, 'gabled', room);
    if (!f) {
      plan.choice = 'flat';
      counts.outline++;
      continue;
    }
    frames[frames.length - 1] = f;
  }

  // houses in a row: walls shared with a neighbour
  const outlines = input.outlines ?? groups.map(g => g.whole);
  const walls = sharedWalls(groups, frames, outlines);
  const plots = input.oldTown ? neighbours || nearbyPlots(outlines) : undefined;

  groups.forEach((g, gi) => {
    const plan = plans[gi];
    if (plan.choice === 'flat') return;
    const ring = g.whole.outer;
    const area = Math.abs(signedArea(ring)) * frameOf(g.tile).area;
    const { seed } = houseSeed(g.id, ring, area);
    // asked where `localColours` asks of the house's colour (the middle of its whole outline's box), so the
    // satellite's red share is the same for its shape as for its colour
    const [bx0, by0, bx1, by1] = ringBounds(ring);
    const { lat, lon } = input.proj.toLngLat((bx0 + bx1) / 2, (by0 + by1) / 2);
    const w = walls[gi];
    const row = w.along + w.across >= ROW_SHARED;
    let choice: RoofChoice;
    if (plan.choice === 'tagged') {
      counts.tagged++;
      choice = plan.tagged!;
    } else {
      const habit = roofHabitsAt(lat, lon);
      // the guess: the region's, or the satellite's red share through the region's shares for red and other roofs
      let p = row ? habit.rows : habit.pitched;
      const seen = input.satellite?.houses(lon, lat) ?? input.samples?.get(g.whole)?.seen;
      if (seen) {
        counts.satellite++;
        p = seen.share * habit.red + (1 - seen.share) * habit.grey;
        if (row) p *= Math.min(1, habit.rows / Math.max(habit.pitched, 0.01));
      }
      // the houses recorded around weigh in, as many as they are against the guess's `TAGS_WEIGH`
      let hipped = habit.hipped;
      const sq = input.mapped?.square(lon, lat) ?? input.samples?.get(g.whole)?.square;
      if (sq && sq.n > 0) {
        counts.squareTags++;
        p = (sq.pitched + TAGS_WEIGH * p) / (sq.n + TAGS_WEIGH);
        hipped = (sq.hipped + TAGS_WEIGH * hipped) / (sq.pitched + TAGS_WEIGH);
      }
      const street = plots && streetRoof({
        lat, lon, area, row, height: g.height, width: 2 * frames[gi]!.halfW,
        neighbours: plots((bx0+bx1)/2,(by0+by1)/2), red: seen?.share, square: sq,
      });
      if (g.height > HOUSE_HIGH && !street) { counts.tall++; return; }
      if (row) counts.rows++;
      // red roofs pitched first: a house drawn red where the satellite saw that share is pitched with p / share
      // of the chance where p is less, always where more; the others take what is left
      const u = houseDraw(seed, area, PITCH_SALT);
      let pitched: boolean;
      if (seen && seen.share > 0) {
        const s = seen.share;
        const red = redDraw(seed, area) < s;
        pitched = red ? u < Math.min(1, p / s) : s < 1 && u < Math.max(0, (p - s) / (1 - s));
      } else pitched = u < p;
      if (street) {
        pitched ||= u < street.probability;
        if (street.south) hipped = Math.max(.56, hipped);
      }
      if (!pitched) {
        counts.drawn++;
        return;
      }
      // a row's ridges run across its shared walls (along the street); a house alone: gabled or hipped
      if (street?.front && w.along > w.across && houseDraw(seed, area, KIND_SALT) < .76) choice = 'gabled';
      else if (row) choice = w.along > w.across ? 'gabled-across' : 'gabled';
      else choice = houseDraw(seed, area, KIND_SALT) < hipped ? 'hipped' : 'gabled';
    }
    const frame = roofFrame(g.whole, choice, plan.room);
    if (!frame) {
      counts.outline++;
      return;
    }
    // over a passage the piece's floor is up: the eaves stay above it
    if (plan.raisedTop > 0.5) frame.rise = Math.min(frame.rise, g.height - plan.raisedTop - PASSAGE_WALL);
    if (!(frame.rise >= 0.3)) {
      counts.outline++;
      return;
    }
    counts.pitched++;
    counts[frame.shape]++;
    for (const p of g.pieces) p.roof = frame;
  });
  return counts;
}
