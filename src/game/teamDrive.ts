import type { Pt } from '../geo/polygon';
import type { CrewUi } from '../crewUi';
import type { GarageUi } from '../garageUi';
import { MAX_CASH, type Game } from './game';
import type { Hire } from './staff';
import type { Relationships } from './relationships';
import { fareAt, passengerCar } from './taxi';
import { TeamTrip, type Assignment } from './team';
import { T, money } from '../i18n';

interface Host {
  game: Game;
  garage: GarageUi;
  crew: CrewUi;
  history: Relationships;
  record: (text: string) => void;
  toast: (text: string, kind?: 'good' | 'info' | 'bad') => void;
  available: () => boolean;
}

export interface Stop { point: Pt; name: string }

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Use a drivable curb, avoiding tunnels, water and points through a wall. */
function curb(game: Game, p: Pt, range: number): Pt | null {
  const w = game.world, roads = w.roads;
  const n = roads.nearest(...p, range, 'drive');
  if (!n) return null;
  const road = roads.lines[n.line];
  if (road.tunnel || road.passage) return null;
  for (const by of [0, 4, -4, 9, -9]) {
    const [x,y] = roads.point(n.line, Math.max(0, Math.min(road.len, n.s + by)));
    if (Math.max(Math.abs(x), Math.abs(y)) < w.half - 40 && dist([x,y], p) <= range &&
        !w.inWater(x,y) && w.free(x,y,1.1)) return [x,y];
  }
  return null;
}

export class TeamDrive {
  private ring?: { remove: () => void };
  private current?: {
    trip: TeamTrip; driver: Hire; pick: Pt; drop: Stop; world: Game['world']; run: Game['run'];
    car: Game['car']; partner: NonNullable<Game['car']>; elapsed: number;
  };
  get active() { return this.current; }

  constructor(private host: Host) {
    host.game.ticks.push(dt => this.tick(dt));
    host.game.actions.unshift(() => {
      if (this.current?.trip.task !== 'lift') return false;
      if (this.canBoard()) this.board();
      return true;
    });
  }

  private interrupted() {
    const { game: g } = this.host;
    return !this.host.available() || !g.run.over || g.inside || g.heat > 0 || g.recovering ||
      !!(g.find || g.bell || g.party || g.special || g.retryFare || g.order || g.job);
  }

  free() {
    const g = this.host.game;
    return !this.current && g.landed && !g.held && !this.interrupted() &&
      (!g.offersPaused || (g.atRecovery && !g.car));
  }

  destinations(h: Hire) {
    const { game, garage } = this.host;
    const pos = game.pos();
    const local = (p: {lon: number; lat: number}) => game.world.proj.toLocal(p.lon, p.lat);
    const stops: Stop[] = [];
    const add = (point: Pt, name: string) => {
      if (dist(pos,point) < 40 || stops.some(s => dist(s.point,point) < 30)) return;
      const at = curb(game,point,70);
      if (at && dist(pos,at) >= 35) stops.push({point: at, name});
    };
    for (const garageSpot of garage.owned()) add(local(garageSpot), T.garage);
    add(local(h.route.to), h.route.fare ?? T.taxiCorner);
    add(local(h.route.from), T.teamStart);
    return stops;
  }

  private target(point: Pt) {
    const { game } = this.host;
    this.ring?.remove();
    this.ring = game.ring('#58efbc', ...point);
    game.teamTarget = {x:point[0], y:point[1]};
  }

  start(driver: Hire, task: Assignment, destination?: Stop) {
    const { game: g, garage, crew } = this.host;
    if (!this.free() || !driver.route.fare || !garage.drivers().hires.includes(driver)) return false;
    const partner = crew.vehicle(driver);
    const lift = task === 'lift';
    if (!partner || (lift ? !!g.car : !passengerCar(g.car) || !g.car || g.car.hp <= 0)) return false;
    const world = g.world;
    const local = (p: {lat:number; lon:number}) => world.proj.toLocal(p.lon,p.lat);
    const endpoints = [local(driver.route.from),local(driver.route.to)];
    const guestsAt = (from: Pt, to: Pt) => {
      const car: Pt = [partner.x, partner.y];
      const detour = (p: Pt) => dist(car,p) + dist(p,to);
      return endpoints.filter(p => dist(p,from) >= 20 && dist(p,to) >= 45)
        .sort((a,b) => detour(a) - detour(b))[0];
    };
    // Prefer a nearby finish so the next booking can use the same local crew.
    // In a small village keep the longer trip if it is the only one available.
    const seek = (near: boolean) => fareAt(world, g.pos(), g.delivered + (task === 'wedding' ? 3 : 1),
      (from, to) => (near && !!world.needsRecentre(...local(to))) ||
        (task === 'wedding' && !guestsAt(local(from),local(to))), task);
    const job = lift ? null : seek(true) ?? seek(false);
    const pick = job ? local(job.pick) : lift ? curb(g,g.pos(),36) : null;
    const drop = job ? {point:local(job.drop), name:job.destination} : destination;
    const first = task === 'wedding' && pick && drop ? guestsAt(pick,drop.point) : pick;
    if (!pick || !drop || !first || dist(pick,drop.point)<25 || !crew.divert(driver,first,task === 'relay' ? 'shared' : 'stop')) {
      this.host.toast(T.teamNoRoad, 'info');
      return false;
    }
    this.current = { trip:new TeamTrip(task), driver, pick, drop, world, run:g.run, car:g.car, partner, elapsed:0 };
    this.target(pick);
    return true;
  }

  canBoard() {
    const c = this.current;
    return !!c && c.trip.phase === 'board' && dist(this.host.game.pos(),[c.partner.x,c.partner.y]) < 10;
  }

  board() {
    const c = this.current;
    if (!c || !this.canBoard() || this.interrupted() || this.host.game.car || !c.trip.board(true)) return;
    if (!this.host.crew.divert(c.driver,c.drop.point)) return this.cancel(T.teamNoRoad);
    this.host.game.passengerIn = c.partner;
    this.host.game.onSound('door');
    this.target(c.drop.point);
  }

  private leave() {
    const c = this.current;
    if (!c) return;
    const { game:g, crew } = this.host;
    if (g.passengerIn && g.world === c.world && !g.car) {
      const {x,y,th} = g.passengerIn;
      // On an aborted trip in a tunnel the original boarding point remains safe.
      if (!g.passengerIn.under) {
        outer: for (const gap of [2.4, 3.8, 5, 0]) for (const angle of [1,-1,2,0]) {
          const a = th + angle * Math.PI/2;
          const px = x + gap*Math.cos(a), py = y + gap*Math.sin(a);
          if (!g.world.inWater(px,py) && g.world.free(px,py,0.5)) {
            Object.assign(g.me,{x:px,y:py,vx:0,vy:0});
            break outer;
          }
        }
      }
      g.onSound('door');
    }
    g.passengerIn = null;
    g.teamTarget = null;
    this.ring?.remove();
    this.ring = undefined;
    this.current = undefined;
    if (g.world === c.world) crew.resume(c.driver);
  }

  cancel(why = T.teamCancelled) {
    if (!this.current) return;
    this.leave();
    this.host.toast(why,'info');
  }

  private tick(dt: number) {
    const c = this.current;
    if (!c) return;
    const {game:g, crew, garage, history} = this.host;
    const {driver:h, trip, partner} = c;
    c.elapsed += dt;
    const interrupted = this.interrupted() || c.world !== g.world || c.run !== g.run || c.car !== g.car ||
      (g.car !== null && g.car.hp <= 0) || !garage.drivers().hires.includes(h) ||
      partner !== crew.vehicle(h) || c.elapsed > 360;
    const target = trip.phase === 'finish' ? c.drop.point : c.pick;
    const playerHere = dist(g.pos(),target) < 8 && g.speed() < 2;
    const waiting = crew.waiting(h);
    const before = trip.phase;
    const collected = trip.driverReady;
    const paid = trip.step({ interrupted, playerHere, driverHere: waiting && (trip.task !== 'wedding' || collected),
      driverAtGuests: waiting && !collected });
    if (trip.phase === 'cancelled') return this.cancel();
    if (!collected && trip.driverReady && !crew.divert(h,c.drop.point,'shared')) return this.cancel(T.teamNoRoad);
    if (before !== trip.phase && trip.phase === 'finish') {
      this.target(c.drop.point);
      g.onSound('door');
    }
    if (paid === undefined) return;
    this.leave();
    history.shared(h, trip.task);
    const net = Math.max(0,Math.min(paid, MAX_CASH - g.cash));
    g.cash += net;
    const text = trip.task === 'lift' ? T.teamArrived(h.name,c.drop.name) :
      T.teamTogether(h.name, trip.task === 'relay' ? T.teamRelay : T.teamWedding) + ' · +' + money(net);
    this.host.record(text);
    this.host.toast(text,'good');
    g.onSound('deliver');
    g.onSave();
  }
}
