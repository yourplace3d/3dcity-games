/**
 * Christmas in play (`game/christmas.ts`): a Christmas run laid out from where the player is, to their own home
 * in the part of town loaded (the nearest of them), else to a family's; the trees brought home kept, and those
 * still standing shown, lit, until 6 January.
 */

import type { LngLat } from './geo/projection';
import { RUN_BANDS, type Course, type Game, type GameEvent } from './game/game';
import { christmasOn, familyLot, loadXmas, planGifts, standing, storeXmas, treeNear, treeUntil, withTree, type XmasStore } from './game/christmas';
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
/** the room a tree needs, clear of walls and water (m): its branches (`TREE_R`, 2.1) may brush a wall */
const TREE_ROOM = 1.6;

type Pt = [number, number];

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
   * A Christmas run from where the player is: to their own home in the part of town loaded (the nearest), else
   * to a family's. Null out of season, or where none can be laid out here (no home a road leads to): a run of
   * plain packages then, as always.
   */
  course(): { course: Course; where: string } | null {
    const { game } = this.host;
    const w = game.world;
    this.laid = null;
    if (!w || !this.season()) return null;
    const me = game.pos();
    const own = this.host.homes()?.ownIn(w) ?? [];
    const dist = (l: Lot) => Math.hypot(l.x - me[0], l.y - me[1]);
    own.sort((a, b) => dist(a.lot) - dist(b.lot));
    const tries: Array<{ lot: Lot; where: string }> = own.slice(0, 2).map(({ home, lot }) => ({ lot, where: T.xmasMine(home.kind, home.street) }));
    // a family's, where the player has no home here (or none a run can be laid out to)
    const mine = new Set(own.map((o) => o.lot));
    const family = familyLot(
      w.lots.filter((l) => !mine.has(l)),
      me,
      w.half,
    );
    if (family) tries.push({ lot: family, where: T.xmasFamily(family.street) });
    for (const t of tries) {
      const laid = this.layOut(w, t.lot, me);
      if (!laid) continue;
      this.laid = { drop: laid.drop, tree: laid.tree, where: t.where };
      return { course: { start: w.proj.toLngLat(me[0], me[1]), legs: laid.legs }, where: t.where };
    }
    return null;
  }

  /** The way to a home: its ring on the street before it, the three places to fetch from, and where the tree will stand. */
  private layOut(w: World, lot: Lot, me: Pt): { drop: LngLat; tree: LngLat; legs: Course['legs'] } | null {
    const free = (x: number, y: number, r: number) => w.free(x, y, r);
    const n = w.roads.nearest(lot.x, lot.y, DOOR_FAR, 'traffic');
    const s = n ? ringAlong(w.roads, free, n.line, n.s) : null;
    if (!n || s === null) return null;
    const street = w.roads.point(n.line, s);
    const plan = planGifts({ half: w.half, roads: w.roads, places: w.places ?? [], free }, street, me, RUN_BANDS);
    if (!plan) return null;
    const [tx, ty] = this.treeBy(w, lot, street);
    const drop = w.proj.toLngLat(street[0], street[1]);
    return {
      drop,
      tree: w.proj.toLngLat(tx, ty),
      legs: plan.map((l) => ({ from: w.proj.toLngLat(l.at[0], l.at[1]), to: drop, kind: 'plain' as const, gift: l.gift })),
    };
  }

  /** The tree brought home: it stands there, lit, until 6 January. */
  private heard(e: GameEvent): void {
    if (e.kind !== 'gift' || e.gift !== 'tree') return;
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
    if (best) {
      const [tx, ty] = this.treeBy(w, best, [x, y]);
      return w.proj.toLngLat(tx, ty);
    }
    const n = w.roads.nearest(x, y, 12, 'traffic');
    if (n) {
      const [hx, hy] = w.roads.heading({ line: n.line, s: n.s, dir: 1 });
      const side = w.roads.lines[n.line].w / 2 + 2.2;
      for (const k of [1, -1]) {
        const cx = x + hy * side * k;
        const cy = y - hx * side * k;
        if (w.free(cx, cy, 1.2)) return w.proj.toLngLat(cx, cy);
      }
    }
    return ring;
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
