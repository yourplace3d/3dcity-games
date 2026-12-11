/**
 * Christmas in play (`game/christmas.ts`): a Christmas run laid out from where the player is, to their own home
 * in the part of town loaded (the nearest of them), else to a family's; the trees brought home kept, and those
 * still standing shown, lit, until 6 January.
 */

import type { LngLat } from './geo/projection';
import { RUN_BANDS, type Course, type Game, type GameEvent } from './game/game';
import { christmasOn, FAMILY_FAR, FAMILY_NEAR, FAMILY_WAY_MAX, familyLots, GIFTS, loadXmas, MAX_WAY, MIN_WAY, planGifts, standing, storeXmas, treeKept, treeNear, treeUntil, withTree, type XmasStore } from './game/christmas';
import type { PathState } from './game/roads';
import { dayOf, doorPoint, type Lot } from './game/homes';
import { ringAlong } from './game/services';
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
   */
  course(o: { home?: LngLat } = {}): { course: Course; where: string } | null {
    const { game } = this.host;
    const w = game.world;
    this.laid = null;
    if (!w || !this.season()) return null;
    // `wayMax`: how long the tree's way by road may be, from its car (the player's own home: as any drop-off)
    const tries: Array<{ home: Home; where: string; wayMax: number }> = [];
    // a wish to someone's own address: the building there, else the street there; they start a little way off
    if (o.home) {
      const [hx, hy] = w.proj.toLocal(o.home.lon, o.home.lat);
      const lot = w.lots.filter((l) => Math.hypot(l.x - hx, l.y - hy) < RING_HOME_M).sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0];
      const home = lot ?? { x: hx, y: hy };
      this.startAway(w, home);
      tries.push({ home, where: T.xmasYours(), wayMax: MAX_WAY });
    }
    const car = game.treeCar();
    const me: Pt = car ? [car.x, car.y] : game.pos();
    const own = this.host.homes()?.ownIn(w) ?? [];
    const dist = (l: Lot) => Math.hypot(l.x - me[0], l.y - me[1]);
    own.sort((a, b) => dist(a.lot) - dist(b.lot));
    tries.push(...own.slice(0, 2).map(({ home, lot }) => ({ home: lot, where: T.xmasMine(home.kind, home.street), wayMax: MAX_WAY })));
    // a family's, where the player has no home here (or none a run can be laid out to): the tree's way by road as
    // long as a run's first delivery, so the run pays and takes as a run of three does
    const mine = new Set(own.map((o) => o.lot));
    for (const family of familyLots(w.lots.filter((l) => !mine.has(l)), me, w.half)) tries.push({ home: family, where: T.xmasFamily(family.street), wayMax: car ? FAMILY_WAY_MAX : MAX_WAY });
    // where no family's home is that near by road (a river, a town wall), the first a way leads to at all, rather
    // than no Christmas
    const again = tries.filter((t) => t.wayMax < MAX_WAY).map((t) => ({ ...t, wayMax: MAX_WAY }));
    for (const t of [...tries, ...again]) {
      const laid = this.layOut(w, t.home, me, !!car, t.wayMax);
      if (!laid) continue;
      this.laid = { drop: laid.drop, tree: laid.tree, where: t.where };
      return { course: { start: w.proj.toLngLat(me[0], me[1]), legs: laid.legs }, where: t.where };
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
    const [rx, ry] = w.roads.point(n.line, ringAlong(w.roads, (x, y, r) => w.free(x, y, r), n.line, n.s) ?? n.s);
    const f = w.roads.field(rx, ry);
    if (!f) return;
    const inside = w.half - 120;
    let best: { at: PathState; off: number } | null = null;
    for (let i = 0; i < 16; i++) {
      const at = w.roads.randomPlace('traffic', rx, ry, FAMILY_NEAR, FAMILY_FAR);
      if (!at) continue;
      const [x, y] = w.roads.lanePoint(at, w.roads.lines[at.line].w / 2 + 1);
      if (Math.abs(x) > inside || Math.abs(y) > inside) continue;
      const way = w.roads.route(f, x, y)?.metres;
      if (way === undefined || way < MIN_WAY || way > FAMILY_WAY_MAX) continue;
      // about as far as a run's first delivery goes by road
      const off = Math.abs(way - START_WAY);
      if (!best || off < best.off) best = { at, off };
    }
    if (best) game.moveStart(best.at);
  }

  /**
   * The way to a home: its ring on the street before it, the places to fetch from, and where the tree will stand.
   * `carFirst`: the tree is on the car at `me` (its leg begins there), and only the presents and the sled are
   * fetched; its way by road from there is `MIN_WAY` to `wayMax`, or there is no way to this home.
   */
  private layOut(w: World, home: Home, me: Pt, carFirst: boolean, wayMax = MAX_WAY): { drop: LngLat; tree: LngLat; legs: Course['legs'] } | null {
    const free = (x: number, y: number, r: number) => w.free(x, y, r);
    const n = w.roads.nearest(home.x, home.y, DOOR_FAR, 'traffic');
    const s = n ? ringAlong(w.roads, free, n.line, n.s) : null;
    if (!n || s === null) return null;
    const street = w.roads.point(n.line, s);
    if (carFirst) {
      const f = w.roads.field(street[0], street[1]);
      const way = f ? w.roads.route(f, me[0], me[1])?.metres : undefined;
      if (way === undefined || way < MIN_WAY || way > wayMax) return null;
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
