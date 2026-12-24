import type { Game } from './game/game';
import type { HomesUi } from './homesUi';
import type { GarageUi } from './garageUi';
import type { DepotUi } from './depotUi';
import { homeKey } from './game/events';
import { fareAt, passengerCar, type Fare } from './game/taxi';
import { MANAGER_TRIPS, personId, Relationships, sameLine, type Resident } from './game/relationships';
import { type Hire, type Route, tripPay } from './game/staff';
import { T, metres, money } from './i18n';

interface Host {
  game: Game;
  homes: HomesUi;
  garage: GarageUi;
  depot: DepotUi;
  ready: () => boolean;
  /** the company takes nobody on any more (`companyGone`, `game/returning.ts`) */
  closed?: () => boolean;
  changed?: () => void;
  record?: (text: string) => void;
}

export interface WorkOffer {
  kind: 'tenant' | 'driver' | 'employee' | 'partner' | 'manager' | 'dispatch' | 'scout';
  key: string;
  sender: string;
  summary: string;
  from: string;
  title: string;
  body: string;
  terms?: [number, number, number];
  yes: string;
  valid: () => boolean;
  accept: () => void;
  later?: () => void;
}

/** Only proposals live here. The garage, homes and depot remain authoritative. */
export class WorkContacts {
  readonly history: Relationships;
  private revision = 0;
  private postponed = new Set<string>();

  constructor(private host: Host, private drive: (ride: Fare) => void) {
    this.history = Relationships.load(host.changed);
  }

  lifted(id: string, destination: string) {
    const who = this.host.homes.staffPeople().find(p => personId(p) === id);
    // The garage records the delivery before the company sees the event.
    const route = this.host.garage.routes()[0];
    if (who && route?.fare === destination) this.history.lifted(who, route);
  }

  private current(h: Hire) {
    return this.host.garage.drivers().hires.includes(h) &&
      this.host.homes.staffPeople().some(p => personId(p) === personId(h));
  }

  paid(h: Hire, net: number) {
    if (!this.current(h) || net <= 0) return;
    this.history.paid(h, net);
    const n = this.history.find(h)?.taxi;
    if (h.route.fare && (n === 1 || n === MANAGER_TRIPS)) this.revision++;
  }

  recalled(h: Hire) {
    const p = this.history.find(h);
    if (p?.receipt) {
      p.receipt = 0;
      this.history.save();
    }
    this.revision++;
  }

  manager() {
    return this.host.garage.drivers().hires.find(h => h.route.fare &&
      personId(h) === this.history.manager && this.current(h));
  }

  eligible(h: Hire) {
    return !!h.route.fare && (this.history.find(h)?.taxi ?? 0) >= MANAGER_TRIPS &&
      !this.manager() && this.current(h);
  }

  promote(h: Hire) {
    if (!this.eligible(h) || !this.host.homes.atHomeTown() || !this.host.ready()) return;
    this.history.manager = personId(h);
    this.history.save();
    this.host.record?.(T.managerLog(h.name));
    this.revision++;
  }

  private promotion(h: Hire, local: () => boolean): WorkOffer {
    const p = this.history.find(h)!;
    return {
      kind: 'manager', key: 'manager:' + p.id, sender: h.name, summary: T.managerTitle,
      from: h.name + ' · ' + T.taxi, title: T.managerTitle,
      body: (p.lift ? T.rememberLift(p.lift) + ' ' : '') + T.managerAsk(p.taxi) + '\n' + T.managerTerms,
      yes: T.promote,
      valid: () => local() && this.eligible(h),
      later: () => { p.deferred = true; this.history.save(); },
      accept: () => this.promote(h),
    };
  }

  /** Match only a personally driven line with no taxi on it. No keys change hands until approval. */
  private dispatch(lead: Hire, who: Resident, local: () => boolean): WorkOffer | undefined {
    const { game, garage } = this.host;
    const taxis = garage.drivers().hires.filter(h => h.route.fare);
    const unused = (r: Route) => r.fare && !taxis.some(h => sameLine(h.route, r));
    const route = garage.routes().find(unused);
    const vehicle = garage.kept().find(c => garage.choices(c).some(r => route ? r === route : r.fare));
    if (!vehicle) return;
    const from = lead.name + ' · ' + T.managerTitle;
    const sender = lead.name;
    const available = () => local() && this.manager() === lead &&
      this.people().some(p => personId(p) === personId(who)) && garage.kept().includes(vehicle);
    if (route) {
      const key = 'dispatch:' + personId(lead) + ':' + route.at;
      if (this.postponed.has(key)) return;
      const car = T.garageCar(vehicle.special ?? vehicle.kind) + ' #' + vehicle.id;
      const keep = tripPay(route);
      return {
        kind: 'dispatch', key, sender, from, title: garage.routeName(route), summary: T.suggestDriver(who.name),
        body: T.dispatchAsk(who.name, car), terms: [route.pay, route.pay - keep, keep], yes: T.handKeys,
        valid: () => available() && garage.choices(vehicle).includes(route) &&
          !garage.drivers().hires.some(h => h.route.fare && sameLine(h.route, route)),
        later: () => { this.postponed.add(key); },
        accept: () => {
          if (!garage.hireOn(vehicle, who, route)) return;
          this.history.find(lead)!.referrals++;
          this.history.save();
          this.host.record?.(T.dispatchLog(lead.name, who.name));
        },
      };
    }
    // When the company only knows its first line, give the player a concrete way to grow it.
    const key = 'scout:' + personId(lead);
    const car = game.car;
    if (taxis.length > 1 || this.postponed.has(key) || !passengerCar(car)) return;
    const ride = fareAt(game.world, game.pos(), game.delivered,
      (from, to) => taxis.some(h => sameLine(h.route, { from, to })));
    if (!ride) return;
    return {
      kind: 'scout', key, sender, from, title: ride.destination + ' · ' + money(ride.pay) + '+',
      summary: T.newLine, body: T.scoutAsk(ride.passenger), yes: T.driveFare,
      valid: () => available() && game.car === car && passengerCar(car) && garage.choices(vehicle).some(r => r.fare),
      later: () => { this.postponed.add(key); },
      accept: () => this.drive(ride),
    };
  }

  private people() {
    const { homes, garage } = this.host;
    const staff = garage.drivers();
    // A tenant waiting on a dispute or repair has their own story at the door.
    const unavailable = new Set(staff.hires.map(h => h.home));
    for (const home of homes.mine().homes) if (homes.eventNote(home)) unavailable.add(homeKey(home));
    return homes.staffPeople().filter(p => !unavailable.has(p.home));
  }

  /** Called on a quiet street, never as part of painting every frame. */
  next(): WorkOffer | undefined {
    const { game, garage, homes, depot, ready } = this.host;
    if (!homes.atHomeTown()) return;
    const staff = garage.drivers();
    const world = game.world, run = game.run;
    const revision = this.revision;
    const local = () => this.revision === revision && game.world === world && game.run === run && homes.atHomeTown() && game.run.over &&
      !game.offersPaused && !game.held && !game.bell && (!game.guide || homes.bankReminderOnly()) && !game.special;
    if (!local()) return;
    const candidate = ready() && !this.manager() && staff.hires.find(h =>
      this.eligible(h) && !this.history.find(h)?.deferred);
    if (candidate) return this.promotion(candidate, local);
    const employee = staff.hires.find(h => h.route.fare && this.history.find(h)?.receipt && this.current(h));
    if (employee) {
      const p = this.history.find(employee)!;
      const net = p.receipt;
      const home = !this.host.closed?.() && !depot.depot().depot && homes.mine().homes.find(h => homeKey(h) === employee.home);
      return {
        kind: 'employee', key: 'paid:' + p.id,
        sender: employee.name, summary: T.shiftPaid + ' · +' + money(net),
        from: employee.name + ' · ' + garage.routeName(employee.route), title: T.shiftPaid + ' · +' + money(net),
        body: T.droppedOff + (p.taxi === 1 && !this.manager() && !this.host.closed?.() ? ' ' + T.shiftGoal(MANAGER_TRIPS - 1) : '') +
          (home ? '\n' + T.depotLead(homes.nameOf(home, 'acc')) : ''),
        yes: home ? T.depotMake : T.gotIt,
        valid: () => local() && p.receipt === net && this.current(employee) &&
          (!home || (!depot.depot().depot && homes.mine().homes.includes(home))),
        later: () => {
          // A player can keep running taxis without ever choosing a depot.
          p.receipt = 0;
          this.history.save();
        },
        accept: () => {
          p.receipt = 0;
          this.history.save();
          if (home) depot.introduce(home);
        },
      };
    }

    const first = !staff.hired;
    const free = this.people();
    const passenger = first && free.find(p => this.history.find(p)?.lift);
    const person = passenger || free[0];
    const who = person && { ...person };
    const available = () => this.people().some(p => personId(p) === personId(who));
    if (who && ready()) {
      // Only a personal, completed local fare can start the first shift. A second
      // tenant may cover a proven business line in a van, once, after that.
      const routes = garage.routes();
      const original = passenger && routes.find(r => r.fare && r.at === this.history.find(passenger)?.fareAt);
      const route = original || routes.find(r => first ? !!r.fare : !!r.line && !r.stock);
      const car = route && garage.kept().find(c => garage.choices(c).includes(route));
      if (route && car && (first || !staff.hires.some(h => h.route.line))) {
        const keep = tripPay(route);
        const vehicle = T.garageCar(car.special ?? car.kind) + ' #' + car.id;
        return {
          kind: 'driver', key: 'hire:' + (first ? 'taxi' : 'van') + ':' + personId(who),
          sender: who.name, summary: first ? T.staffAsk : T.vanAsk,
          from: who.from, title: garage.routeName(route),
          body: (original ? T.thanksLift : first ? T.staffAsk : T.vanAsk) + '\n' + T.shiftTerms(vehicle),
          terms: [route.pay, route.pay - keep, keep], yes: T.handKeys,
          valid: () => local() && ready() && (garage.drivers().hired === 0) === first && available() &&
            garage.kept().includes(car) && garage.choices(car).includes(route),
          accept: () => garage.hireOn(car, who, route),
        };
      }
      const manager = this.manager();
      const proposal = manager && this.dispatch(manager, who, local);
      if (proposal) return proposal;
    }

    // a lift for a tenant is the way to the first driver: with the company closed it would lead nowhere
    if (first && this.host.closed?.()) return;
    if (first) {
      // Let the player meet the future driver before chapter 11 as well, once
      // the first repair is behind them. No fare is proven until drop-off.
      const reno = homes.mine().reno;
      if (!who || (!ready() && !reno?.fixed && reno?.stage !== 'done') ||
          !passengerCar(game.car) || garage.routes().some(r => r.fare)) return;
      const fare = fareAt(game.world, game.pos(), game.delivered);
      if (!fare) return;
      const car = game.car;
      return {
        kind: 'tenant', key: 'lift:' + personId(who), sender: who.name,
        summary: T.taxi + ' → ' + fare.destination, from: who.from,
        title: fare.destination + ' · ' + money(fare.pay) + '+', body: T.tenantLift,
        yes: T.driveFare, valid: () => local() && game.car === car && passengerCar(car) &&
          !garage.drivers().hired && available(),
        accept: () => this.drive({ ...fare, passenger: who.name, tenant: personId(who) }),
      };
    }

    const request = depot.request();
    if (!request) return;
    const { order, goods } = request;
    const from = T.places[order.from.kind].name;
    const to = T.places[order.to.kind].name;
    const client = this.history.customer(order.to);
    return {
      // One full introduction per board day. Subsequent orders stay available at a stop.
      kind: 'partner', key: 'order:' + depot.depot().day, sender: client.name + ' · ' + to,
      summary: goods + ' · ' + money(order.pay), from: client.name + ' · ' + to,
      title: from + ' → ' + to,
      body: (client.orders ? T.repeatOrder(client.orders) : T.shopRequest) + '\n' + goods + ' · ' + metres(order.km * 1000) + ' · ' + money(order.pay),
      yes: T.takeOrder, valid: () => local() && depot.request()?.order === order,
      accept: request.accept,
    };
  }
}
