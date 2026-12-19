/**
 * Christmas in play (`game/christmas.ts`): a Christmas run laid out from where the player is, to their own home
 * in the part of town loaded (the nearest of them), else to a family's; the trees brought home kept, and those
 * still standing shown, lit, until 6 January.
 */

import type { LngLat } from './geo/projection';
import { RUN_BANDS, type Course, type Game, type GameEvent } from './game/game';
import { christmasOn, FAMILY_FAR, FAMILY_NEAR, FAMILY_WAY_MAX, familyLots, GIFTS, loadXmas, MAX_WAY, MIN_WAY, planGifts, standing, storeXmas, treeKept, treeNear, treeUntil, withTree, type XmasStore } from './game/christmas';
import { dayOf, doorPoint, type Lot } from './game/homes';
import { openSpot, ringAlong } from './game/services';
import { FIRST_FAMILY, FIRST_TREE_WAY, firstFamily, homesAt, placesAhead } from './game/firstDelivery';
import { OWN_WAY_WIDE, placeAway, startForDoor } from './game/ownDoor';
import type { World } from './game/world';
import type { HomesUi } from './homesUi';
import { T } from './i18n';

export interface ChristmasHost {
  game: Game;
  homes: () => HomesUi | null;
  /** something kept changed (for saving online) */
  save: () => void;
  /** the words after `try=` in the link (`christmasOn`) */
  tries: readonly string[];
}

/** a home's ring stands on a street this near its building (m), as a party's does at most */
const DOOR_FAR = 200;
/** the building a friend's run's ring is for lies this near it (m) */
const RING_HOME_M = 60;
/** a wish to an address starts this far from the home by road (m): about a run's first delivery */
const START_WAY = 800;
/** the room a tree needs, clear of walls and water (m): its branches (`TREE_R`, 2.1) may brush a wall */
const TREE_ROOM = 1.6;
/**
 * a newcomer's tree to their own door (`ownDoor.ts`): its way from the car may be this much longer than the way
 * the start was picked by (m), which was measured from the kerb before the car was parked a step along it
 */
const OWN_SLACK_M = 40;

type Pt = [number, number];
/** where a Christmas run goes: a building of the map's, or a spot where none stands (an address from a wish) */
type Home = Lot | { x: number; y: number };

/** metres between two places near each other */
function apart(a: LngLat, b: LngLat): number {
  return Math.hypot((a.lat - b.lat) * 111_320, (a.lon - b.lon) * 111_320 * Math.cos((a.lat * Math.PI) / 180));
}

export class ChristmasUi {
  private store: XmasStore = loadXmas();
  /** the run laid out last: its home's ring, where the tree will stand there, and that home in words */
  private laid: { drop: LngLat; tree: LngLat; where: string } | null = null;

  constructor(private readonly host: ChristmasHost) {
    host.game.events.push((e) => this.heard(e));
    this.show();
  }

  /** Whether a run of three is a Christmas run today. */
  season(now = new Date()): boolean {
    return christmasOn(now, this.host.tries);
  }

  /**
   * A Christmas run from where the player is. The tree is on a car from the start (the owner, 8 December: "it
   * starts immediately with the tree on top"): the one they are in, or the one they start beside
   * (`Game.treeCar`); only the presents and the sled are fetched. Where no car is near, the tree is fetched too.
   * To their own home in the part of town loaded (the nearest), else to a family's; from a Christmas wish with an
   * address (`home`), to the home at that address. Null out of season, or where none can be laid out here (no home
   * a road leads to): then the run is as it would have been without Christmas.
   *
   * `door` (trial `?try=owndoor`, `ownDoor.ts`): a newcomer's own door, the place they named. They start about
   * 300 m of road from it and the tree goes there; where that cannot be laid out, the run is a newcomer's as it
   * is today, to a family a short way on.
   */
  course(o: { home?: LngLat; door?: LngLat } = {}): { course: Course; where: string } | null {
    const { game } = this.host;
    const w = game.world;
    this.laid = null;
    if (!w || !this.season()) return null;
    // `wayMax`: how long the tree's way by road may be, from its car (the player's own home: as any drop-off)
    const tries: Array<{ home: Home; where: string; wayMax: number }> = [];
    /** the building at a place, else the place itself, on the street there */
    const homeAt = (at: LngLat): Home => {
      const [hx, hy] = w.proj.toLocal(at.lon, at.lat);
      const lot = w.lots.filter((l) => Math.hypot(l.x - hx, l.y - hy) < RING_HOME_M).sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0];
      return lot ?? { x: hx, y: hy };
    };
    // a wish to someone's own address: the building there, else the street there; they start a little way off
    if (o.home) {
      const home = homeAt(o.home);
      this.startAway(w, home);
      tries.push({ home, where: T.xmasYours(), wayMax: MAX_WAY });
    }
    // a newcomer's own door: they start a first delivery's way from it, the car facing the way there
    const door = o.door && !o.home && game.newcomer && !game.car ? homeAt(o.door) : null;
    const doorStart = door && startForDoor(w.roads, w.half, [door.x, door.y], (line, s) => ringAlong(w.roads, openSpot(w), line, s), { calm: (x, y) => !w.needsRecentre(x, y) });
    if (doorStart) game.moveStart(doorStart.at);
    const car = game.treeCar();
    const me: Pt = car ? [car.x, car.y] : game.pos();
    const own = this.host.homes()?.ownIn(w) ?? [];
    const dist = (l: Lot) => Math.hypot(l.x - me[0], l.y - me[1]);
    own.sort((a, b) => dist(a.lot) - dist(b.lot));
    tries.push(...own.slice(0, 2).map(({ home, lot }) => ({ home: lot, where: T.xmasMine(home.kind, home.street), wayMax: MAX_WAY })));
    // a family's, where the player has no home here (or none a run can be laid out to): the tree's way by road as
    // long as a run's first delivery, so the run pays and takes as a run of three does
    const mine = new Set(own.map((o) => o.lot));
    const others = w.lots.filter((l) => !mine.has(l));
    const done = (laid: { drop: LngLat; tree: LngLat; legs: Course['legs'] }, where: string) => {
      this.laid = { drop: laid.drop, tree: laid.tree, where };
      return { course: { start: w.proj.toLngLat(me[0], me[1]), legs: laid.legs }, where };
    };
    // to their own door, from the start picked for it: no way against a one-way street, as any newcomer's
    if (door && doorStart && car) {
      const laid = this.layOut(w, door, me, true, OWN_WAY_WIDE[1] + OWN_SLACK_M, MIN_WAY, true);
      if (laid) return done(laid, T.xmasOwnDoor());
    }
    // a player who has never delivered: a family's home near by, the tree's way about 300 m of road, so the first
    // "Delivered" comes inside the first minute (`firstDelivery.ts`: which of them, and in what order). Not for a
    // wish to an address, which has its own way, nor where they have a home here (kept on another device, say)
    if (car && game.newcomer && !o.home && !own.length) {
      // the homes along the streets ahead of the car first: on one-way streets a home near by as the crow flies is
      // often a long way round by road. Then those near by any way: houses, as for any Christmas run, then buildings
      // of flats. Each of them once
      const ahead = placesAhead(w.roads, me[0], me[1], car.th, w.half);
      const flats = others.filter((l) => l.kind !== 'house');
      const near = new Set([...homesAt(others, ahead, w.half), ...familyLots(others, me, w.half, Math.random, 8, FIRST_FAMILY), ...familyLots(flats, me, w.half, Math.random, 8, FIRST_FAMILY)]);
      // none whose only way in this square runs against a one-way street (`RoadNet.route`): in the old town of
      // Lisbon, from one street corner, 10 of 12 such ways did (a home near by whose street is entered from
      // outside the square), and the arrow sent a newcomer up it against the traffic (13 December 2026)
      const lay = (family: Home, wayMin: number, wayMax: number) => this.layOut(w, family, me, true, wayMax, wayMin, true);
      const first = firstFamily(near, (family) => this.treeWay(w, family, me), car.th, lay, MIN_WAY);
      if (first) return done(first.laid, T.xmasFamily(first.home.street));
      // no home that near by road (a part of town with none on the map, or each a long way round): a place a short
      // way on along the street, "a family round the corner", where the tree stands beside the street, rather
      // than a first delivery of a kilometre or two. The places the usual way on come first (`placesAhead`); one
      // a shorter way on is no nearer than any Christmas delivery may be
      for (const [x, y] of ahead) {
        const laid = lay({ x, y }, MIN_WAY, FIRST_TREE_WAY[1]);
        if (laid) return done(laid, T.xmasFamily(''));
      }
    }
    for (const family of familyLots(others, me, w.half)) tries.push({ home: family, where: T.xmasFamily(family.street), wayMax: car ? FAMILY_WAY_MAX : MAX_WAY });
    // where no family's home is that near by road (a river, a town wall), the first a way leads to at all, rather
    // than no Christmas
    const again = tries.filter((t) => t.wayMax < MAX_WAY).map((t) => ({ ...t, wayMax: MAX_WAY }));
    // a newcomer's, first to one the tree can be driven to without going against a one-way street
    for (const legal of car && game.newcomer ? [true, false] : [false]) {
      for (const t of [...tries, ...again]) {
        const laid = this.layOut(w, t.home, me, !!car, t.wayMax, MIN_WAY, legal);
        if (laid) return done(laid, t.where);
      }
    }
    return null;
  }

  /**
   * A wish to someone's own address puts them down a run's first delivery away from it, by road, as a party's guest
   * starts a little way off: there the car with the tree stands, and they bring it home. Not while in a car.
   */
  private startAway(w: World, home: Home): void {
    const { game } = this.host;
    if (game.car) return;
    const n = w.roads.nearest(home.x, home.y, DOOR_FAR, 'traffic');
    if (!n) return;
    // the way as the run will have it (`layOut`): from where the car stands, at the kerb (`Game.moveStart`), to where
    // the home's ring stands, moved along the street to room for it. Measured from the street's middle and the spot
    // nearest the home, a way picked near the most came out longer (1,109 m in tools/christmas-test.mjs)
    const [rx, ry] = w.roads.point(n.line, ringAlong(w.roads, openSpot(w), n.line, n.s) ?? n.s);
    const f = w.roads.field(rx, ry);
    if (!f) return;
    // about as far as a run's first delivery goes by road (`placeAway`, shared with a newcomer's own door)
    const best = placeAway(w.roads, f, [rx, ry], { near: FAMILY_NEAR, far: FAMILY_FAR, wayMin: MIN_WAY, wayMax: FAMILY_WAY_MAX, want: START_WAY, inside: w.half - 120, tries: 16 });
    if (best) game.moveStart(best.at);
  }

  /**
   * The way by road from the car with a newcomer's tree (at `me`) to a home's ring, as `layOut` has it; null where
   * there is none, or only one against a one-way street.
   */
  private treeWay(w: World, home: Home, me: Pt): { pts: Pt[]; metres: number } | null {
    const n = w.roads.nearest(home.x, home.y, DOOR_FAR, 'traffic');
    const s = n ? ringAlong(w.roads, openSpot(w), n.line, n.s) : null;
    if (!n || s === null) return null;
    const street = w.roads.point(n.line, s);
    const f = w.roads.field(street[0], street[1]);
    const r = f ? w.roads.route(f, me[0], me[1]) : null;
    return r && !r.against ? r : null;
  }

  /**
   * The way to a home: its ring on the street before it, the places to fetch from, and where the tree will stand.
   * `carFirst`: the tree is on the car at `me` (its leg begins there), and only the presents and the sled are
   * fetched; its way by road from there is `wayMin` (`MIN_WAY` unless said) to `wayMax`, or there is no way to
   * this home. `legal`: nor is one that runs against a one-way street a way (a newcomer's).
   */
  private layOut(w: World, home: Home, me: Pt, carFirst: boolean, wayMax = MAX_WAY, wayMin = MIN_WAY, legal = false): { drop: LngLat; tree: LngLat; legs: Course['legs'] } | null {
    const free = openSpot(w);
    const n = w.roads.nearest(home.x, home.y, DOOR_FAR, 'traffic');
    const s = n ? ringAlong(w.roads, free, n.line, n.s) : null;
    if (!n || s === null) return null;
    const street = w.roads.point(n.line, s);
    if (carFirst) {
      const f = w.roads.field(street[0], street[1]);
      const r = f ? w.roads.route(f, me[0], me[1]) : null;
      if (!r || r.metres < wayMin || r.metres > wayMax || (legal && r.against)) return null;
    }
    const plan = planGifts({ half: w.half, roads: w.roads, places: w.places ?? [], free }, street, me, RUN_BANDS, Math.random, carFirst ? GIFTS.slice(1) : GIFTS);
    if (!plan) return null;
    const [tx, ty] = 'poly' in home ? this.treeBy(w, home, street) : this.besideStreet(w, street);
    const drop = w.proj.toLngLat(street[0], street[1]);
    const legs: Course['legs'] = plan.map((l) => ({ from: w.proj.toLngLat(l.at[0], l.at[1]), to: drop, kind: 'plain' as const, gift: l.gift }));
    if (carFirst) legs.unshift({ from: w.proj.toLngLat(me[0], me[1]), to: drop, kind: 'plain', gift: 'tree' });
    return { drop, tree: w.proj.toLngLat(tx, ty), legs };
  }

  /** The tree brought home: it stands there, lit, until 6 January (one brought after that is not kept). */
  private heard(e: GameEvent): void {
    if (e.kind !== 'gift' || e.gift !== 'tree' || !treeKept(new Date(), this.host.tries)) return;
    const at = this.treeAt(e.at);
    this.store = withTree(this.store, { lat: at.lat, lon: at.lon, until: treeUntil(new Date()) });
    storeXmas(this.store);
    this.host.save();
    this.show();
  }

  /**
   * Where the tree stands for a run's ring: where it was laid out to stand; for a friend's run, in front of the
   * building nearest the ring, else beside the street, off the road.
   */
  private treeAt(ring: LngLat): LngLat {
    if (this.laid && apart(this.laid.drop, ring) < 5) return this.laid.tree;
    const w = this.host.game.world;
    if (!w) return ring;
    const [x, y] = w.proj.toLocal(ring.lon, ring.lat);
    let best: Lot | null = null;
    let bd = RING_HOME_M;
    for (const l of w.lots) {
      const d = Math.hypot(l.x - x, l.y - y);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    const [tx, ty] = best ? this.treeBy(w, best, [x, y]) : this.besideStreet(w, [x, y]);
    return w.proj.toLngLat(tx, ty);
  }

  /** Where a tree stands by a ring with no building to it: beside the street, off the road, where there is room. */
  private besideStreet(w: World, [x, y]: Pt): Pt {
    const n = w.roads.nearest(x, y, 12, 'traffic');
    if (n) {
      const [hx, hy] = w.roads.heading({ line: n.line, s: n.s, dir: 1 });
      const side = w.roads.lines[n.line].w / 2 + 2.2;
      for (const k of [1, -1]) {
        const cx = x + hy * side * k;
        const cy = y - hx * side * k;
        if (w.free(cx, cy, 1.2)) return [cx, cy];
      }
    }
    return [x, y];
  }

  /** Where the tree stands at a home whose ring is at `street`: near its door, with room, off the street cars drive on. */
  private treeBy(w: World, lot: Lot, street: Pt): Pt {
    const door = doorPoint(lot.poly.outer, street, (x, y) => w.free(x, y, 0.4));
    return treeNear(
      door,
      street,
      (x, y) => w.free(x, y, TREE_ROOM),
      (x, y) => {
        const n = w.roads.nearest(x, y, 25, 'traffic');
        return !n || n.d > w.roads.lines[n.line].w / 2 + 1;
      },
    );
  }

  /** The trees standing today, for the game to draw. */
  show(): void {
    this.host.game.setTrees(standing(this.store, dayOf(Date.now())));
  }
}
