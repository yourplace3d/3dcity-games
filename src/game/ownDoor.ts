/**
 * Trial `?try=owndoor`: a newcomer's first delivery goes to their own door.
 *
 * Why. The start screen says "Drive any city" and "Choose a city": neither names a place a newcomer cares about,
 * and a newcomer's first delivery goes to a stranger's door a short way on (`firstDelivery.ts`). Another browser
 * game on real map data opens with "the building you actually live in". The owner, 19 December 2026: "Start
 * building the last three suggestions you had form the Reddit post" (the devlog's proposal of that day, "Your own
 * street first"). A trial behind its switch: it is in no player's game until the owner says so.
 *
 * What. A place counts as a door where the search found a street or a house rather than a town (`Found.door`,
 * `places.ts`), where coordinates were typed or came in the link, and where "Where I am" asked the device. A
 * player who has never
 * delivered anything and starts a run of the game's own at such a place is put down about 300 m of road from it
 * (`OWN_WAY`), beside the car, which faces the way there, and the first delivery ends at the place they named:
 *   a plain run       one ring on the way, a short way on from the car (`FIRST_RING_ON`, as any newcomer's), and
 *                     its drop-off at the door (`Game.firstRing`)
 *   a Christmas run   the tree is on the car beside them and goes to the door (`ChristmasUi.course`)
 * The length is that of a newcomer's first delivery of today, which was measured to bring the first "Delivered"
 * inside the first minute; only its end is another.
 *
 * What stays from `firstDelivery.ts`: no way against a one-way street (`against` of `RoadNet.route`), the way sets
 * off the way the car faces (`facing`), and where nothing can be laid (no street within `OWN_DOOR_STREET_M` of the
 * place, no room for a ring there, no place that far off by road even within the wider bounds of a second go
 * (`OWN_WAY_WIDE`), the edge of the part of town loaded) the first delivery of today is laid instead, from the
 * place they named.
 *
 * The door is kept as a place on the earth (`Game.ownDoor`): where the way to it crosses into the next part of
 * town (`World.needsRecentre`), its ring and its drop-off are laid again there. A start where the next part is
 * not asked for at once is taken before any other (`startForDoor`, `calm`).
 *
 * Measured on map tiles, 19 December 2026 (`tools/first-delivery.mjs`, 24 street corners each in Berlin, Hamburg,
 * Nuremberg, Lisbon, New York, Paris, Tübingen and São Paulo, each taken as a door): a plain run laid to the door
 * at 190 of 192 and the tree at 190 of 192; no way against a one-way street; ring and delivery together 295 to
 * 304 m in the middle of each town, 448 m the longest; the tree's way 295 to 308 m in the middle, 475 m the
 * longest. Laid out, none of them driven; one street in Berlin was driven in the browser by the game's own driver
 * (`tools/own-door-test.mjs`): the first "Delivered" after 21 s of play, the tree at the door after 22 s.
 *
 * The numbers are those of `firstDelivery.ts` where it has one; `OWN_START` and the tries are estimates.
 */

import { FIRST_DROP_WAY, FIRST_RING_ON, setsOffAhead } from './firstDelivery';
import { mayGo, type PathState, type RoadNet, type RouteField } from './roads';

type Pt = [number, number];

/**
 * the way by road from where the newcomer is put down to their door (m: from, to). A newcomer's first delivery
 * of today is 269 to 306 m in the middle of a town's 24 street corners, none over 386 m (`firstDelivery.ts`)
 */
export const OWN_WAY: readonly [number, number] = [240, 380];
/** and the length looked for: the place whose way comes nearest this is taken (m) */
export const OWN_WAY_WANT = 300;
/** where they are put down lies this far from the door as the crow flies (m: from, to). An estimate */
export const OWN_START: readonly [number, number] = [110, 330];
/**
 * where the streets have no such place (one-way streets, a dead end, a river: measured on 19 December 2026 at 11
 * of 192 street corners in eight towns; with these, at 1 of 192), a way and a place within these wider bounds
 * (m: from, to), before the first delivery of today is laid. Still well under the kilometre and more of a usual first delivery, and under
 * the 600 m a newcomer's tree may go where no home is nearer (`FIRST_TREE_FAR`). Estimates
 */
export const OWN_WAY_WIDE: readonly [number, number] = [200, 480];
export const OWN_START_WIDE: readonly [number, number] = [90, 420];
/** the goes at a place to start from, in this order: as the crow flies and by road (m) */
export const OWN_ASKS: ReadonlyArray<{ crow: readonly [number, number]; way: readonly [number, number] }> = [
  { crow: OWN_START, way: OWN_WAY },
  { crow: OWN_START_WIDE, way: OWN_WAY_WIDE },
];
/**
 * places tried for it: each costs a way worked out, none a search of the streets. In a stand-in town of one-way
 * blocks 100 m square, of 400 starts 24 tries found none 8 times, 40 once, 60 never (19 December 2026)
 */
export const OWN_START_TRIES = 48;
/** the door's ring stands on a street within this of the place named (m), as a home's does at Christmas */
export const OWN_DOOR_STREET_M = 200;
/** a plain run's ring lies on the way no nearer the door than this (m): a first drop-off is that far on (`FIRST_DROP_WAY`) */
export const OWN_RING_BEFORE = FIRST_DROP_WAY[0];
/** a ring on the way is tried for this many times, one a frame; then the first delivery of today is laid */
export const OWN_RING_TRIES = 6;
/** where they start stays this far inside the part of town loaded (m), as a Christmas wish's start does */
const START_INSIDE_M = 120;

/**
 * A place on a street, turned the way a way by road sets off from it (`pts`: that way, beginning there): the car
 * parked there faces the way to drive. On a one-way street, the way the street goes.
 */
export function facing(roads: RoadNet, at: PathState, pts: readonly Pt[]): PathState {
  const [hx, hy] = roads.heading({ line: at.line, s: at.s, dir: 1 });
  const dir = setsOffAhead(pts, Math.atan2(hy, hx)) ? 1 : -1;
  return { ...at, dir: mayGo(roads.lines[at.line], dir) ? dir : dir > 0 ? -1 : 1 };
}

export interface AwayAsk {
  /** as the crow flies from the goal (m): from, to */
  near: number;
  far: number;
  /** by road to the goal (m): no shorter, no longer, and the length looked for */
  wayMin: number;
  wayMax: number;
  want: number;
  /** no further from the middle of the part of town loaded than this (m) */
  inside: number;
  tries: number;
  /** none whose way runs against a one-way street, and the place is turned the way its way sets off (`facing`) */
  legal?: boolean;
  /** only places where this holds (x, y: where the car will stand) */
  only?: (x: number, y: number) => boolean;
  rnd?: () => number;
}

/**
 * A place on a street to start from, a given way by road from a goal (`f`: the ways to the goal, `RoadNet.field`):
 * of a few places near it, the one whose way comes nearest the length looked for. The way is measured from where
 * the car will stand, at the kerb. Null where none of them has such a way. A Christmas wish to an address starts
 * so (`ChristmasUi.startAway`), and a newcomer's own door (`startForDoor`).
 */
export function placeAway(roads: RoadNet, f: RouteField, goal: Pt, ask: AwayAsk): { at: PathState; metres: number } | null {
  const rnd = ask.rnd ?? Math.random;
  let best: { at: PathState; metres: number; off: number } | null = null;
  for (let i = 0; i < ask.tries; i++) {
    const at = roads.randomPlace('traffic', goal[0], goal[1], ask.near, ask.far, rnd);
    if (!at) continue;
    const [x, y] = roads.lanePoint(at, roads.lines[at.line].w / 2 + 1);
    if (Math.abs(x) > ask.inside || Math.abs(y) > ask.inside || (ask.only && !ask.only(x, y))) continue;
    const r = roads.route(f, x, y);
    if (!r || r.metres < ask.wayMin || r.metres > ask.wayMax) continue;
    let place = at;
    if (ask.legal) {
      if (r.against) continue;
      place = facing(roads, at, r.pts);
      // on a one-way street a way can begin with a few metres back to the corner just passed, against the
      // street (`route` does not count those as `against`): the car would face away from its way. Not a start
      const [hx, hy] = roads.heading(place);
      if (!setsOffAhead(r.pts, Math.atan2(hy, hx))) continue;
    }
    const off = Math.abs(r.metres - ask.want);
    if (!best || off < best.off) best = { at: place, metres: r.metres, off };
  }
  return best && { at: best.at, metres: best.metres };
}

/**
 * Where a newcomer's own door is on the streets, and where they start for it: the door's ring on the street
 * nearest the place they named (`stand`: where along a street a ring can go, null where it cannot), and a place
 * `OWN_WAY` of road from it, turned the way there; where the streets have none, one within the wider bounds
 * (`asks`, in their order). Null where there is none: no street near, no room for a ring, the door at the edge
 * of the part of town loaded (`half`), or no place that far off by a way that keeps to the one-way streets.
 *
 * `calm`: whether a place is one where the next part of town is not asked for (`World.needsRecentre`). Such a
 * place is taken before any other, a wider one too: the place they named lies in the middle of the part of town
 * loaded, a start 300 m from it can lie where the next part loads at once, and a newcomer's first seconds
 * should not begin with that (in the browser, 19 December 2026: the next part was loaded on the way to the first
 * ring). Where there is no calm place, any.
 */
export function startForDoor(
  roads: RoadNet,
  half: number,
  door: Pt,
  stand: (line: number, s: number) => number | null,
  o: { rnd?: () => number; asks?: typeof OWN_ASKS; calm?: (x: number, y: number) => boolean } = {},
): { at: PathState; to: PathState; metres: number } | null {
  const { rnd = Math.random, asks = OWN_ASKS, calm } = o;
  const n = roads.nearest(door[0], door[1], OWN_DOOR_STREET_M, 'traffic');
  const s = n ? stand(n.line, n.s) : null;
  if (!n || s === null) return null;
  const [x, y] = roads.point(n.line, s);
  // a ring stands no nearer the edge than this (`Game.firstRing`)
  const edge = half - 25;
  if (Math.abs(x) > edge || Math.abs(y) > edge) return null;
  const f = roads.field(x, y);
  if (!f) return null;
  for (const only of calm ? [calm, undefined] : [undefined]) {
    for (const { crow, way } of asks) {
      const away = placeAway(roads, f, [x, y], { near: crow[0], far: crow[1], wayMin: way[0], wayMax: way[1], want: OWN_WAY_WANT, inside: half - START_INSIDE_M, tries: OWN_START_TRIES, legal: true, only, rnd });
      if (away) return { at: away.at, to: { line: n.line, s, dir: 1 }, metres: away.metres };
    }
  }
  return null;
}

/**
 * Where on a way by road a plain run's ring goes (`pts`: the way from the car to the door, `metres` long): a
 * short way on from the car as any newcomer's first ring (`FIRST_RING_ON`), and no nearer the door than
 * `OWN_RING_BEFORE`, so that the package is on board for a drive worth the name. Null where the way is too short
 * for both.
 */
export function ringOnWay(pts: readonly Pt[], metres: number, rnd: () => number = Math.random): Pt | null {
  const last = Math.min(FIRST_RING_ON[1], metres - OWN_RING_BEFORE);
  if (last < FIRST_RING_ON[0] || pts.length < 2) return null;
  let left = FIRST_RING_ON[0] + rnd() * (last - FIRST_RING_ON[0]);
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const d = Math.hypot(bx - ax, by - ay);
    if (d >= left) return d > 0 ? [ax + ((bx - ax) * left) / d, ay + ((by - ay) * left) / d] : [ax, ay];
    left -= d;
  }
  return null;
}
