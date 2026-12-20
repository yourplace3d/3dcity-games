/**
 * The player's drivers on the road (`game/staff.ts`, step 2; the owner chose "both", 3 December 2026): while
 * one plays in the home town, each driver's car drives its route, from where the package was picked up to
 * where it went and back, in the kept car's own paint, with a dot on the little map. Each time it gets to the
 * drop-off, the trip pays at once (`GarageUi.trip`), as far as the day's most allows.
 *
 * A car is on the road only where its whole route lies in the part of town being played; elsewhere its driver
 * works unseen while the game is active. The car cannot be taken (`Driver` 'staff'), and one
 * that is stuck for a while is put a little further along its way. Nothing of it is kept: a new part of town,
 * or a page loaded again, puts each car back at the start of its route.
 */

import type { Car } from './game/cars';
import type { Game } from './game/game';
import type { KeptCar } from './game/garage';
import { special } from './game/specials';
import type { Hire, Staff } from './game/staff';
import type { World } from './game/world';
import type { Pt } from './geo/polygon';
import { carMixAt, taxiOf } from './game/carRegions';
import { CrewPath } from './game/crewPath';
import { routeKm } from './game/staff';

/** how fast a driver goes at most (m/s): steady, not racing */
const PACE = 11;
/** this near the end of a leg (m), it is there */
const THERE_M = 10;
/** a route's ends lie this far inside the part of town at least (m), for its car to be on the road */
const INSIDE_M = 40;
/** slower than this (m/s) for this long (s), and the car is put further along */
const STUCK_SPEED = 0.7;
const STUCK_S = 12;
/** how often the cars on the road are matched with the drivers (s) */
const SYNC_S = 1;

export interface CrewHost {
  game: Game;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a city being guessed, the tour, a friend's run: no drivers about meanwhile */
  quiet?: () => boolean;
  /** The sample shift gives a new arrival time to read the lift choices. */
  welcomeCab?: boolean;
  /** the drivers at work, and the cars kept */
  staff: () => Staff;
  kept: () => readonly KeptCar[];
  /** a trip done: what it paid */
  trip: (car: number) => number;
}

interface OnRoad {
  hire: Hire;
  car: Car;
  /** the way to the drop-off, and back to where the package was picked up (local metres) */
  out: Pt[];
  back: Pt[];
  leg: 'out' | 'back';
  /** the point of the leg aimed past */
  i: number;
  stuck: number;
  dwell: number;
  diversion?: { path: CrewPath; arrived: boolean; returning?: boolean };
}

export class CrewUi {
  private world: World | null = null;
  private readonly road = new Map<number, OnRoad>();
  /** drivers whose route found no way in this part of town: not tried again until another is loaded */
  private readonly noWay = new Set<number>();
  private syncT = 0;
  private welcomed = false;
  /** Distant drivers use elapsed game time only. Never catch up from wall time. */
  private remote = new Map<number, { hire: Hire; left: number }>();
  private previous = new Map<number, Hire>();
  refresh(): void {
    this.syncT = 0;
  }

  constructor(private readonly host: CrewHost) {
    host.game.ticks.push((dt) => this.tick(dt));
  }

  /** The drivers' cars on the road now, for tests and add-ons. */
  onRoad(): Array<{ car: number; name: string; leg: 'out' | 'back'; x: number; y: number }> {
    return [...this.road.values()].map((r) => ({ car: r.hire.car, name: r.hire.name, leg: r.leg, x: r.car.x, y: r.car.y }));
  }

  vehicle(h: Hire) {
    const r = this.road.get(h.car);
    return r?.hire === h && !r.car.gone && r.car.hp > 0 ? r.car : null;
  }

  /** Keep the actual car on the road. No shift income until it rejoins at its pickup. */
  divert(h: Hire, target: Pt, mode: 'stop' | 'shared' | 'return' = 'stop') {
    const r = this.road.get(h.car);
    if (!r || r.hire !== h || !this.world || r.car.gone) return false;
    const field = this.world.roads.field(...target);
    const route = field && this.world.roads.route(field, r.car.x, r.car.y, Infinity, r.car.under);
    const near = Math.hypot(target[0] - r.car.x, target[1] - r.car.y) < 5;
    if (!near && (!route || route.pts.length < 2)) return false;
    const path = near ? [target] : route!.pts;
    const end = path.at(-1)!;
    if (Math.hypot(end[0]-target[0],end[1]-target[1]) > 6) return false;
    r.diversion = { path: new CrewPath(r.car,path,mode === 'shared'), arrived: false, returning: mode === 'return' };
    r.car.guided = true;
    r.stuck = r.dwell = 0;
    r.i = 1;
    return true;
  }

  waiting(h: Hire) {
    const r = this.road.get(h.car);
    return r?.hire === h && !!r.diversion?.arrived;
  }

  resume(h: Hire) {
    const r = this.road.get(h.car);
    if (!r || r.hire !== h || !r.diversion) return;
    r.leg = 'back';
    if (!this.divert(h, r.out[0], 'return')) {
      this.takeOff(h.car);
      this.refresh();
    }
  }

  private tick(dt: number): void {
    const { game } = this.host;
    const world = game.world;
    if (!world) return;
    if (world !== this.world) {
      // a new part of town: the cars of the last one went with it
      this.world = world;
      for (const id of this.road.keys()) this.takeOff(id);
      this.noWay.clear();
      this.syncT = 0;
    }
    this.syncT -= dt;
    if (this.syncT <= 0) {
      this.syncT = SYNC_S;
      this.sync(world);
    }
    if (this.host.quiet?.()) return;
    for (const r of this.road.values()) this.steer(r, dt);
    for (const [id, shift] of this.remote) {
      shift.left -= dt;
      if (shift.left > 0) continue;
      if (this.host.staff().hires.includes(shift.hire)) this.host.trip(id);
      shift.left = this.duration(shift.hire);
    }
  }

  private duration(h: Hire): number {
    return Math.max(50, 20 + routeKm(h.route) * 260);
  }

  /** The cars on the road, matched with the drivers at work whose route lies in this part of town. */
  private sync(world: World): void {
    const quiet = !!this.host.quiet?.();
    const hires = quiet ? [] : this.host.staff().hires;
    for (const [id, h] of this.previous)
      if (!hires.includes(h)) {
        this.remote.delete(id);
        this.noWay.delete(id);
        this.takeOff(id);
      }
    this.previous = new Map(hires.map((h) => [h.car, h]));
    for (const [id, r] of this.road) {
      const h = hires.find((x) => x.car === id);
      if (!h || r.car.gone || h.route.at !== r.hire.route.at || h.route.to.lat !== r.hire.route.to.lat) {
        this.takeOff(id);
        // still at work, on another route, or its car lost: on the road again at the next look
        if (h && r.car.gone) this.noWay.delete(id);
      }
    }
    for (const h of hires) {
      if (!this.road.has(h.car) && !this.noWay.has(h.car) && this.road.size < 4) this.putOn(world, h);
      if (this.road.has(h.car)) this.remote.delete(h.car);
      else if (!this.remote.has(h.car)) this.remote.set(h.car, { hire: h, left: this.duration(h) });
    }
  }

  private takeOff(id: number): void {
    const r = this.road.get(id);
    this.road.delete(id);
    if (r && !r.car.gone) this.host.game.remove(r.car);
  }

  /** A driver's car on the road, at the start of its route; none where the route has no way in this part of town. */
  private putOn(world: World, h: Hire): void {
    const kept = this.host.kept().find((c) => c.id === h.car);
    if (!kept) return;
    const [fx, fy] = world.proj.toLocal(h.route.from.lon, h.route.from.lat);
    const [tx, ty] = world.proj.toLocal(h.route.to.lon, h.route.to.lat);
    const edge = world.half - INSIDE_M;
    if (Math.max(Math.abs(fx), Math.abs(fy), Math.abs(tx), Math.abs(ty)) > edge) {
      this.noWay.add(h.car);
      return;
    }
    const toField = world.roads.field(tx, ty);
    const fromField = world.roads.field(fx, fy);
    const out = toField ? world.roads.route(toField, fx, fy)?.pts : null;
    const back = fromField ? world.roads.route(fromField, tx, ty)?.pts : null;
    if (!out || !back || out.length < 2 || back.length < 2) {
      this.noWay.add(h.car);
      return;
    }
    const sp = kept.special ? special(kept.special) : null;
    const [x0, y0] = out[0];
    const th = Math.atan2(out[1][1] - y0, out[1][0] - x0);
    const { game } = this.host;
    const cab = h.route.fare && kept.kind !== 'van' && taxiOf(carMixAt(h.route.from.lat, h.route.from.lon).taxi);
    const car = cab
      ? game.place('sedan', x0, y0, th, { look: cab.look, colour: cab.colour ?? kept.colour })
      : sp
        ? game.place(sp.kind, x0, y0, th, {
            colour: sp.colour,
            top: sp.top,
            acc: sp.acc,
            dent: sp.dent,
            len: sp.len,
            look: sp.look,
          })
        : game.place(kept.kind, x0, y0, th, {
            colour: kept.colour,
            top: kept.top,
            acc: kept.acc,
            dent: kept.dent,
            look: kept.painted ? 'painted' : (kept.look ?? ''),
          });
    car.driver = 'staff';
    const welcome = this.host.welcomeCab && !this.welcomed && h.route.fare && !game.car &&
      Math.hypot(game.me.x - x0, game.me.y - y0) < 35;
    if (welcome) this.welcomed = true;
    this.road.set(h.car, { hire: h, car, out, back, leg: 'out', i: 1, stuck: 0, dwell: welcome ? 30 : h.route.fare ? 1.4 : 0 });
  }

  /** Along the leg: a point a little way ahead, on the right of the road; at its end, the trip is done or begins again. */
  private steer(r: OnRoad, dt: number): void {
    const c = r.car;
    if (c.gone) return;
    if (r.dwell > 1.4) {
      const g = this.host.game;
      if (g.car || Math.hypot(g.me.x - c.x, g.me.y - c.y) > 35) r.dwell = 0;
    }
    if (r.dwell > 0) {
      r.dwell -= dt;
      c.vx = c.vy = c.controls.throttle = 0;
      return;
    }
    if (r.diversion) {
      if (!r.diversion.arrived && r.diversion.path.step(c,dt)) {
        r.diversion.arrived = true;
        if (r.diversion.returning) {
          c.guided = false;
          delete r.diversion;
          this.arrived(r);
        }
      }
      return;
    }
    const pts = r.leg === 'out' ? r.out : r.back;
    const end = pts[pts.length - 1];
    const toEnd = Math.hypot(end[0] - c.x, end[1] - c.y);
    if (toEnd < THERE_M) {
      this.arrived(r);
      return;
    }
    // where along the leg the car is: the nearest of the next few stretches, so a corner cut wide still counts
    let best = Infinity;
    let at = r.i;
    for (let k = Math.max(1, r.i); k < Math.min(pts.length, r.i + 6); k++) {
      const d = toSegment(c.x, c.y, pts[k - 1], pts[k]);
      if (d < best - 0.5) {
        best = d;
        at = k;
      }
    }
    r.i = at;
    while (r.i < pts.length - 1 && Math.hypot(pts[r.i][0] - c.x, pts[r.i][1] - c.y) < 8) r.i++;
    // a point a little way down the leg from the one aimed past, on the right (or left) of the road
    let [tx, ty] = pts[r.i];
    let left = 6 + Math.abs(c.forward) * 0.55;
    const side = this.world?.leftHand ? -1.7 : 1.7;
    for (let k = r.i; k < pts.length - 1 && left > 0; k++) {
      const a = pts[k];
      const b = pts[k + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 1e-3) continue;
      const t = Math.min(1, left / d);
      tx = a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) / d) * side;
      ty = a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) / d) * side;
      left -= d;
    }
    // slower towards the end of the leg
    this.host.game.pilotTo(c, tx, ty, Math.min(PACE, 3 + toEnd * 0.5), dt);
    r.stuck = c.speed < STUCK_SPEED ? r.stuck + dt : 0;
    if (r.stuck > STUCK_S) {
      // held up for good (a car across the road, a corner it can't take): a little further along
      r.stuck = 0;
      const k = Math.min(pts.length - 1, r.i + 2);
      const n = Math.min(pts.length - 1, k + 1);
      Object.assign(c, {
        x: pts[k][0],
        y: pts[k][1],
        vx: 0,
        vy: 0,
        th: n > k ? Math.atan2(pts[n][1] - pts[k][1], pts[n][0] - pts[k][0]) : c.th,
      });
      r.i = n;
    }
  }

  /** At the end of a leg: at the drop-off, the trip pays; then back the other way. */
  private arrived(r: OnRoad): void {
    if (r.leg === 'out') {
      if (!this.host.quiet?.() && this.host.staff().hires.includes(r.hire)) this.host.trip(r.hire.car);
    }
    r.dwell = r.hire.route.fare ? 1.4 : 0;
    r.leg = r.leg === 'out' ? 'back' : 'out';
    r.i = 1;
    r.stuck = 0;
  }
}

/** How far a point is from the stretch between `a` and `b` (m). */
function toSegment(x: number, y: number, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const t = len2 < 1e-6 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len2));
  return Math.hypot(x - (a[0] + dx * t), y - (a[1] + dy * t));
}
