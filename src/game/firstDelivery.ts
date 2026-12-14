/**
 * A player's very first delivery is a short one. The review of December 2026 proposed "a short first delivery on
 * a first visit: about 300 m by road instead of about 1 km ... the same in the Christmas run and a plain run"; the
 * owner, 13 December 2026: "do the 1. Of the bigger ones".
 *
 * Why. The review found that the first "Delivered" comes too late for most first visits, and that newcomers are
 * lost at every step on the way to it rather than at one, which points at the length of the way (the counts are
 * the owner's and stay out of this repository). Measured on 13 December 2026 from 24 street corners each in
 * Berlin, Hamburg, Nuremberg, Lisbon, New York, Paris, Tübingen and São Paulo (`tools/first-delivery.mjs`; "the
 * middle" is the middle one of a town's 24, and of all 191 where it says so: at one corner no run can be laid):
 * for a player who has delivered before, a plain run's ring the arrow leads to was 265 to 622 m of road from the
 * car and its drop-off another 822 to 1,239 m, 1.2 to 1.8 km in all; in a Christmas run the tree's way home was
 * 632 to 878 m. The first "Delivered" came minutes in. Laid out as below, from the same corners: the ring 74 to
 * 96 m on and its drop-off another 174 to 212 m, 269 to 306 m in all (none over 386 m); the tree's way 265 to
 * 333 m (2 of the 191 over 400 m, the longest 585 m).
 *
 * What. For a player who has never delivered anything (`Game.delivered` is 0, kept in the browser), in a run of
 * the game's own (not one a friend sent, nor a Christmas wish to an address), the first delivery is about 300 m of
 * road from where they stand to "Delivered", and begins the way the car beside them faces:
 *   a plain run       one ring a short way on along the street (`FIRST_RING_ON`), and its drop-off a short way
 *                     on from there, the way they come to the ring (`FIRST_DROP_WAY`, `comingAlong`)
 *   a Christmas run   the tree is on the car beside them: a family's home a short way on (`FIRST_TREE_ON`,
 *                     `FIRST_FAMILY`, `FIRST_TREE_WAY`); where none is that near by road, a place on the street
 *                     a short way on, "a family round the corner"
 * The places are found by going on along the streets as they may be driven (`onAlong`), not by the straight line:
 * picked by the straight line (the first version, the same day), no near ring was found at 17 of 190 corners,
 * 14 of them on the one-way streets of Lisbon, New York and São Paulo, where a place 100 m off is often a long
 * way round. Now one is found at 190 of 191, at 166 of them at the first try; at 182 of the 190 the way to it sets
 * off the way the car faces, and at 185 the way on to its drop-off goes on from the ring and does not turn the
 * player round there (at the one corner without, on a viaduct in New York, the run's usual three rings are laid).
 * So that this can be so, the car a player starts beside stands the way its street goes on (`wayToFace`).
 *
 * None of these places is one whose only way by road, in the part of town loaded, runs against a one-way street
 * (`against` of `RoadNet.route`): the arrow would lead a newcomer up it against the traffic. A family's home near
 * by as the crow flies can be such a place, where its street is entered from outside the part of town loaded:
 * from one street corner in the old town of Lisbon the tree's way ran against a one-way street in 10 of 12
 * lay-outs, and the game's own driver did not get there in time; now in none of 12 (13 December 2026). From the
 * 191 corners no newcomer's first way runs against one; of the ways laid out as usual from them, 2 plain runs'
 * and 4 trees' do. The rule costs nothing: from 24 corners in Lisbon a ring was found along the streets in 781
 * of 960 tries with it and in 781 without.
 *
 * Its clock and its pay are worked out as any delivery's, from its way: in the middle 53 s on the clock and $100
 * before the time left in a plain run (44 to 64 s, $70 to $140), 67 s and $150 for the tree (50 to 109 s, $90 to
 * $290), where a usual first delivery's way is worth $510 in the middle by the same rule, and the tree's $350 (of
 * which a job pays out $300 at most). So a newcomer's first run scores lower by that. Where the streets have no
 * such place, the run is laid out as it always was. From the second delivery on, and for anyone who has delivered
 * before, nothing changes. A run sent on to a friend carries its places, so theirs has the same short first leg.
 */

import { mayGo, type PathState, type RoadNet } from './roads';

type Pt = [number, number];

/**
 * a plain run's first ring lies this far on along the street from the car beside the player (m by road: from,
 * to), the way the car faces: found by going along the streets, not by the straight line. On the one-way streets
 * of New York, 6 to 9 of 10 places within 110 m as the crow flies were more than 170 m of road away (behind the
 * car, or one street over), and at 7 street corners of 40 no ring was found in 30 tries (measured 13 December 2026)
 */
export const FIRST_RING_ON: readonly [number, number] = [45, 140];
/** where the streets ahead give none (a dead end, the edge of the part of town): one this far from the player (m, as the crow flies: from, to) */
export const FIRST_RING: readonly [number, number] = [40, 110];
/** either way, no further than this by road (m): across a river or a railway a ring 100 m off can be 600 m of road away */
export const FIRST_RING_WAY = 170;
/** nor nearer than this as the crow flies (m): a ring is somewhere to drive to */
export const FIRST_RING_OFF = 30;
/**
 * its drop-off lies this far by road from the ring (m: from, to): a place on along the streets from the ring, the
 * way the player came to it, so that they drive on and need not turn round; in front of a shop or public place a
 * package can be for, where one is passed
 */
export const FIRST_DROP_WAY: readonly [number, number] = [120, 280];
/** where going on along the streets finds none: a shop, a sight or a street this far from the ring (m, as the crow flies: from, to) */
export const FIRST_DROP: readonly [number, number] = [90, 230];
/**
 * such a ring is tried for this many times, one a frame: the first half of them on along the streets from the
 * car, the rest on any street near by. Then the run's usual three rings are laid
 */
export const FIRST_TRIES = 30;
/** drop-offs tried for each of those rings: each costs a search of the streets, and a frame should not wait for ten */
export const FIRST_DROP_TRIES = 4;

/**
 * at Christmas, a family's home this far from the car with the tree (m, as the crow flies: from, to). Houses first,
 * as for any Christmas run, then buildings of flats: in the middle of a big town houses are few (114 of 1,152
 * buildings in the middle of Hamburg), and the few near by are often a long way round by road
 */
export const FIRST_FAMILY: readonly [number, number] = [80, 320];
/** and the tree's way there by road (m: from, to) */
export const FIRST_TREE_WAY: readonly [number, number] = [200, 400];
/** where none of those homes is that near by road, one of them up to this far (m), before any further off */
export const FIRST_TREE_FAR = 600;

/**
 * the homes this far on along the streets from that car are tried first (m by road: from, to), found as a plain
 * run's first ring is (`FIRST_RING_ON`): the tree's way to them is about as long, and sets off the way the car
 * faces. Where no home at all is near by road (a part of town with none on the map, or each a long way round: 4
 * street corners of 191, where the tree then went 1 to 2.3 km), the tree goes to such a place itself, "a family
 * round the corner", and stands beside the street there
 */
export const FIRST_TREE_ON: readonly [number, number] = [220, 380];
/**
 * where the streets ahead give fewer than two places that far on (alleys that wind and end, as in the Alfama in
 * Lisbon: at one street corner there 9 goes of 12 found none, and the tree went 950 m), places this far on as
 * well (m by road: from, to): no nearer than any Christmas delivery may be (`MIN_WAY`, 150 m)
 */
export const FIRST_TREE_ON_SHORT: readonly [number, number] = [160, 230];
/** a home stands on the street within this of its middle (m) */
const HOME_BY_M = 50;
/** places along the streets ahead that a home is looked for at */
const HOMES_AHEAD = 6;
/**
 * where those goes find no place at all, this many more before giving up: at that corner in the Alfama one go in
 * six finds a place, twelve goes found none one time in ten, and the tree then went 950 m (13 December 2026).
 * A go costs a walk along the streets, no search of them
 */
const MORE_GOES = 18;

/** how far along a way its direction is read (m): past the first bend of a kerb or a junction's corner */
const SET_OFF_M = 25;
/** going along the streets: a step (m), and how often a turn is taken where one could go straight on */
const STEP_M = 5;
const TURN_SHARE = 0.25;
/** a way on counts as straight on when it bends no more than 45 degrees */
const STRAIGHT = Math.SQRT1_2;
/**
 * and as going on, not back, when the place it comes to is at least this share of its length away as the crow
 * flies: once round a corner is 7 tenths at the least, round two corners back the way it came is less. On a
 * street the map draws as two carriageways, the way on led to the next crossing and back down the other side:
 * the first drop-off lay 15 m across the road from its ring, with "160 m" on the arrow (Ebertstraße in Berlin,
 * 13 December 2026)
 */
const ON_SHARE = 0.6;
/** a car belongs to the street within this of it (m): it is parked at its kerb */
const KERB_M = 30;
/** which way a way comes to its end is read over its last metres, this many at the least (`comingAlong`) */
const ARRIVE_M = 5;
/** goes along the streets each way, to tell which way a street leads on (`wayToFace`) */
const FACE_TRIES = 6;

/**
 * The place on the street a car stands in or beside (at x, y, facing `th`, radians), going the way the car
 * faces; on a one-way street, the way the street goes. Null where no street is that near.
 */
export function streetAt(roads: RoadNet, x: number, y: number, th: number): PathState | null {
  const n = roads.nearest(x, y, KERB_M, 'traffic') ?? roads.nearest(x, y, KERB_M, 'drive');
  if (!n) return null;
  const [hx, hy] = roads.heading({ line: n.line, s: n.s, dir: 1 });
  const dir = hx * Math.cos(th) + hy * Math.sin(th) >= 0 ? 1 : -1;
  return { line: n.line, s: n.s, dir: mayGo(roads.lines[n.line], dir) ? dir : dir > 0 ? -1 : 1 };
}

/**
 * A place `metres` on along the streets from another, the way they may be driven: mostly straight on, a turn
 * taken now and then, never against a one-way street, and on real streets only (no driveway, car park or
 * tunnel). It sets off the way `from.dir` says, or the other way where that is against a one-way street. Null
 * where the streets end before that far (a dead end), where it ends on no real street, or where the way led
 * round and back towards where it began (`ON_SHARE`).
 */
export function onAlong(roads: RoadNet, from: PathState, metres: number, rnd: () => number = Math.random): PathState | null {
  const p: PathState = { ...from };
  const street = (line: number): boolean => roads.lines[line].traffic && !roads.lines[line].tunnel;
  const may = (o: PathState): boolean => street(o.line) && mayGo(roads.lines[o.line], o.dir);
  if (!mayGo(roads.lines[p.line], p.dir)) p.dir = p.dir > 0 ? -1 : 1;
  const one = (list: PathState[]): PathState => list[Math.floor(rnd() * list.length)];
  for (let left = metres; left > 0; left -= STEP_M) {
    const { line, dir } = p;
    roads.advance(p, Math.min(STEP_M, left), 'drive', (options, passing) => {
      const ok = options.filter(may);
      if (!ok.length) return null;
      const turn = rnd() < TURN_SHARE;
      // passing a side street: mostly straight on along this one
      if (passing) return turn ? one(ok) : null;
      // where this line ends: mostly the way on that goes straight on, where there is one; and not back down
      // the other side of the same street, where another way leads on
      const [hx, hy] = roads.heading(p);
      const ways = ok.map((o) => {
        const [ox, oy] = roads.heading(o);
        return { o, dot: ox * hx + oy * hy };
      });
      const on = ways.reduce((a, b) => (b.dot > a.dot ? b : a));
      if (!turn && on.dot >= STRAIGHT) return on.o;
      const notBack = ways.filter((v) => v.dot > -STRAIGHT);
      return one((notBack.length ? notBack : ways).map((v) => v.o));
    });
    // turned round where the street ends: no way on
    if (p.line === line && p.dir !== dir) return null;
  }
  if (!street(p.line)) return null;
  const [ax, ay] = roads.point(from.line, from.s);
  const [bx, by] = roads.point(p.line, p.s);
  return Math.hypot(bx - ax, by - ay) < metres * ON_SHARE ? null : p;
}

/**
 * A place on a street, going the way a way by road comes to it (`pts`: that way, ending there): on from there is
 * then on the way the player was driving. As it was given where the way cannot tell: none to speak of, or one that
 * comes in across the street (a ring at a junction's corner).
 */
export function comingAlong(roads: RoadNet, p: PathState, pts: readonly Pt[]): PathState {
  const n = pts.length;
  if (n < 2) return p;
  // the last few metres of the way, past any small step in its line
  const [ex, ey] = pts[n - 1];
  let i = n - 2;
  while (i > 0 && Math.hypot(ex - pts[i][0], ey - pts[i][1]) < ARRIVE_M) i--;
  const dx = ex - pts[i][0];
  const dy = ey - pts[i][1];
  const d = Math.hypot(dx, dy);
  if (d < 1) return p;
  const [hx, hy] = roads.heading({ line: p.line, s: p.s, dir: 1 });
  const along = (dx * hx + dy * hy) / d;
  return Math.abs(along) < 0.5 ? p : { ...p, dir: along > 0 ? 1 : -1 };
}

/**
 * Which way the car a player starts beside faces, put down at a place on a street (`Game.start`): 1 the way the
 * street's line is drawn, -1 against it. On a one-way street, the way the street goes: it stood against the
 * traffic on every one the map drew the other way round, and whoever got in and drove off was driving against
 * it. On any other, the way it is drawn, as it always did, unless the street ends that way before a first ring
 * could lie on it (`FIRST_RING_ON`) and leads on the other way: in the old town of Nuremberg the car faced a dead
 * end at 4 street corners of 24, and the first ring lay behind it (measured 13 December 2026).
 */
export function wayToFace(roads: RoadNet, line: number, s: number, rnd: () => number = Math.random): 1 | -1 {
  const { oneway } = roads.lines[line];
  if (oneway) return oneway;
  // of a few goes along the streets, how many get that far
  const leadsOn = (dir: 1 | -1): number => {
    let n = 0;
    for (let k = 0; k < FACE_TRIES; k++) if (onAlong(roads, { line, s, dir }, FIRST_RING_ON[1], rnd)) n++;
    return n;
  };
  const drawn = leadsOn(1);
  return drawn < FACE_TRIES / 2 && leadsOn(-1) > drawn ? -1 : 1;
}

/**
 * Places along the streets ahead of the car with a newcomer's Christmas tree (at x, y, facing `th`): a few,
 * `FIRST_TREE_ON` on along the streets (`onAlong`), those first; where the streets give fewer than two of them, a
 * few a shorter way on as well (`FIRST_TREE_ON_SHORT`); where they give none at all, the first one that more goes
 * find (`MORE_GOES`). None where the car stands by no street, or the streets lead no further or only round the
 * block and back. Only places well inside the part of town loaded (`half`), as any family's home (`familyLots`).
 */
export function placesAhead(roads: RoadNet, x: number, y: number, th: number, half: number, rnd: () => number = Math.random): Pt[] {
  const from = streetAt(roads, x, y, th);
  if (!from) return [];
  const edge = half - 60;
  const out: Pt[] = [];
  const go = ([near, far]: readonly [number, number]): void => {
    const p = onAlong(roads, from, near + rnd() * (far - near), rnd);
    if (!p) return;
    const at = roads.point(p.line, p.s);
    if (Math.abs(at[0]) < edge && Math.abs(at[1]) < edge) out.push(at);
  };
  for (let k = 0; k < HOMES_AHEAD; k++) go(FIRST_TREE_ON);
  // the shorter way on only where the streets gave fewer than two places the usual way on
  if (out.length < 2) for (let k = 0; k < HOMES_AHEAD; k++) go(FIRST_TREE_ON_SHORT);
  // still none: more goes at either length until one is found, before the tree goes a kilometre
  for (let k = 0; k < MORE_GOES && !out.length; k++) go(k % 2 ? FIRST_TREE_ON : FIRST_TREE_ON_SHORT);
  return out;
}

/**
 * The homes at such places: at each, the home nearest it on that street (`HOME_BY_M`), a house before a building
 * of flats. Each once, in the order found. Only homes well inside the part of town loaded, as the places.
 */
export function homesAt<L extends { x: number; y: number; kind: 'flats' | 'house' }>(lots: readonly L[], places: readonly Pt[], half: number): L[] {
  const edge = half - 60;
  const inside = lots.filter((l) => Math.abs(l.x) < edge && Math.abs(l.y) < edge);
  const out = new Set<L>();
  for (const [px, py] of places) {
    let best: L | null = null;
    let least = Infinity;
    for (const l of inside) {
      const d = Math.hypot(l.x - px, l.y - py);
      if (d > HOME_BY_M) continue;
      // any house there before any building of flats
      const rank = d + (l.kind === 'house' ? 0 : HOME_BY_M);
      if (rank < least) [best, least] = [l, rank];
    }
    if (best) out.add(best);
  }
  return [...out];
}

/** The homes along the streets ahead of that car: those at the places ahead of it (`placesAhead`, `homesAt`). */
export function homesAhead<L extends { x: number; y: number; kind: 'flats' | 'house' }>(roads: RoadNet, lots: readonly L[], x: number, y: number, th: number, half: number, rnd: () => number = Math.random): L[] {
  return homesAt(lots, placesAhead(roads, x, y, th, half, rnd), half);
}

/**
 * Whether a way by road sets off in the direction a car faces (`th`, radians), so that it can be driven without
 * turning round in the street first: the first `SET_OFF_M` of it lead forward, not back. A newcomer's first ring
 * is laid ahead of the car they start beside where it can be.
 */
export function setsOffAhead(pts: readonly Pt[], th: number): boolean {
  if (pts.length < 2) return true;
  let [x, y] = pts[0];
  let left = SET_OFF_M;
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const d = Math.hypot(bx - ax, by - ay);
    const t = d > 0 ? Math.min(1, left / d) : 0;
    x = ax + (bx - ax) * t;
    y = ay + (by - ay) * t;
    left -= d;
  }
  const dx = x - pts[0][0];
  const dy = y - pts[0][1];
  if (Math.hypot(dx, dy) < 1) return true;
  return dx * Math.cos(th) + dy * Math.sin(th) > 0;
}

/**
 * The home a newcomer's Christmas tree goes to, of the families' homes near by (`homes`, best first), or null where
 * none of them will do. `wayOf`: the way by road from the car with the tree to a home's ring, null where there is
 * none; `th`: the way that car faces; `lay`: the run laid out to a home whose tree's way is between two lengths,
 * null where that cannot be done (no place to fetch the presents from, say). `minWay`: no way shorter than this
 * at all (the ring would be at the door).
 *
 * In this order: the first home whose way is within `FIRST_TREE_WAY` and sets off the way the car faces; then one
 * within it that they have to turn round for; then, up to `FIRST_TREE_FAR`, the one whose way comes nearest the
 * middle of it. A way is worked out only as far down the list as needed: each costs a search of the streets.
 */
export function firstFamily<H, R>(homes: Iterable<H>, wayOf: (home: H) => { pts: readonly Pt[]; metres: number } | null, th: number, lay: (home: H, wayMin: number, wayMax: number) => R | null, minWay: number): { home: H; laid: R } | null {
  const [wayMin, wayMax] = FIRST_TREE_WAY;
  const mid = (wayMin + wayMax) / 2;
  const behind: H[] = [];
  const rest: Array<{ home: H; metres: number }> = [];
  for (const home of homes) {
    const r = wayOf(home);
    if (!r) continue;
    if (r.metres < wayMin || r.metres > wayMax) rest.push({ home, metres: r.metres });
    else if (!setsOffAhead(r.pts, th)) behind.push(home);
    else {
      const laid = lay(home, wayMin, wayMax);
      if (laid) return { home, laid };
    }
  }
  for (const home of behind) {
    const laid = lay(home, wayMin, wayMax);
    if (laid) return { home, laid };
  }
  // none of them that near by road (a river, a railway, one-way streets): the one whose way comes nearest to it,
  // still well under a usual first delivery's
  rest.sort((a, b) => Math.abs(a.metres - mid) - Math.abs(b.metres - mid));
  for (const { home, metres } of rest) {
    if (metres < minWay || metres > FIRST_TREE_FAR) continue;
    const laid = lay(home, minWay, FIRST_TREE_FAR);
    if (laid) return { home, laid };
  }
  return null;
}
