import type { Pt } from '../geo/polygon';
import type { CrewUi } from '../crewUi';
import type { GarageUi } from '../garageUi';
import { MAX_CASH, type Game } from './game';
import type { Hire } from './staff';
import type { Relationships } from './relationships';
import { passengerCar } from './taxi';
import { curb, dist, liftOptions, sharedStops, type Stop } from './teamRoutes';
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
  places?: () => Stop[];
}

export class TeamDrive {
  private ring?: { remove: () => void };
  private current?: {
    trip: TeamTrip; driver: Hire; pick: Pt; drop: Stop; world: Game['world']; run: Game['run'];
    released: boolean; driverSeconds: number; handoff?: number; collected?: number;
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

  destinations(h: Hire, pin?: Pt) {
    return Array.from(this.search(h,pin)).filter(s => s !== undefined);
  }

  *search(h: Hire, pin?: Pt) {
    const { game, garage } = this.host;
    const car = this.host.crew.vehicle(h);
    if (!car) return;
    const fixed = garage.owned().map(spot=>({
      point:game.world.proj.toLocal(spot.lon,spot.lat), name:T.garage
    }));
    yield* liftOptions(game,h,car,[...fixed,...(this.host.places?.() ?? [])],pin);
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
    // The cab stays on shift while the sheet is open. Recheck just this
    // curb before diverting it, in case the pickup now takes too long.
    if (lift && destination && !liftOptions(g,driver,partner,[],destination.point).next().value) {
      this.host.toast(T.teamWalk, 'info');
      return false;
    }
    const world = g.world;
    const job = task==='lift' ? null : sharedStops(g,partner,task,
      g.delivered + (task==='wedding' ? 3 : 1));
    const pick = job?.pick ?? (lift ? curb(g,g.pos(),36) : null);
    const drop = job?.drop ?? destination;
    const first = job?.guests ?? pick;
    if (!pick || !drop || !first || dist(pick,drop.point)<25 || !crew.divert(driver,first,task === 'relay' ? 'shared' : 'stop')) {
      this.host.toast(T.teamNoRoad, 'info');
      return false;
    }
    this.current = { trip:new TeamTrip(task), driver, pick, drop, world, run:g.run, car:g.car, partner, elapsed:0,
      released:false, driverSeconds:job?.driverSeconds ?? 0 };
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
    if (g.world === c.world && !c.released) crew.resume(c.driver);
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
    if (!collected && trip.driverReady) {
      c.collected = c.elapsed;
      if (!crew.divert(h,c.drop.point,'shared')) return this.cancel(T.teamNoRoad);
    }
    if (before !== trip.phase && trip.phase === 'finish') {
      if (trip.task === 'relay') {
        c.released = true;
        c.handoff = c.elapsed;
        crew.resume(h);
      }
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
