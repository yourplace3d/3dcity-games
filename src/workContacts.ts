import type { Game } from './game/game';
import type { HomesUi } from './homesUi';
import type { GarageUi } from './garageUi';
import type { DepotUi } from './depotUi';
import { homeKey } from './game/events';
import { fareAt, passengerCar, type Fare } from './game/taxi';
import { type Hire, type Route, tripPay } from './game/staff';
import { T, metres, money } from './i18n';

interface Host {
  game: Game;
  homes: HomesUi;
  garage: GarageUi;
  depot: DepotUi;
  ready: () => boolean;
}

export interface WorkOffer {
  kind: 'tenant' | 'driver' | 'employee' | 'partner';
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
}

/** Only proposals live here. The garage, homes and depot remain authoritative. */
export class WorkContacts {
  private receipt?: { employee: Hire; net: number };
  private reported = new WeakSet<Hire>();

  constructor(private host: Host, private drive: (ride: Fare) => void) {}

  paid(route: Route, net: number) {
    const employee = this.host.garage.drivers().hires.find(h => h.route === route);
    if (!employee || this.reported.has(employee) || this.receipt) return;
    this.reported.add(employee);
    this.receipt = { employee, net };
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
    const local = () => game.world === world && game.run === run && homes.atHomeTown() && game.run.over &&
      !game.offersPaused && !game.held && !game.bell && (!game.guide || homes.bankReminderOnly()) && !game.special;
    if (!local()) return;
    const receipt = this.receipt;
    if (receipt && !staff.hires.includes(receipt.employee)) this.receipt = undefined;
    else if (receipt) {
      const { employee, net } = receipt;
      const home = !depot.depot().depot && homes.mine().homes.find(h => homeKey(h) === employee.home);
      return {
        kind: 'employee', key: 'paid:' + employee.car + ':' + employee.home,
        sender: employee.name, summary: T.shiftPaid + ' · +' + money(net),
        from: employee.name + ' · ' + garage.routeName(employee.route), title: T.shiftPaid + ' · +' + money(net),
        body: T.droppedOff + (home ? ' ' + T.depotLead(homes.nameOf(home, 'acc')) : ''),
        yes: home ? T.depotMake : T.gotIt,
        valid: () => local() && this.receipt === receipt && garage.drivers().hires.includes(employee) &&
          (!home || (!depot.depot().depot && homes.mine().homes.includes(home))),
        accept: () => {
          this.receipt = undefined;
          if (home) depot.introduce(home);
        },
      };
    }

    const first = !staff.hired;
    const candidate = this.people()[0];
    const who = candidate && { ...candidate };
    const available = () => this.people().some(p => p.home === who.home && p.name === who.name);
    if (who && ready()) {
      // Only a personal, completed local fare can start the first shift. A second
      // tenant may cover a proven business line in a van, once, after that.
      const route = garage.routes().find(r => first ? !!r.fare : !!r.line && !r.stock);
      const car = route && garage.kept().find(c => garage.choices(c).includes(route));
      if (route && car && (first || !staff.hires.some(h => h.route.line))) {
        const keep = tripPay(route);
        const vehicle = T.garageCar(car.special ?? car.kind) + ' #' + car.id;
        return {
          kind: 'driver', key: 'hire:' + (first ? 'taxi' : 'van') + ':' + who.home,
          sender: who.name, summary: first ? T.staffAsk : T.vanAsk,
          from: who.from, title: garage.routeName(route),
          body: (first ? T.staffAsk : T.vanAsk) + '\n' + T.shiftTerms(vehicle),
          terms: [route.pay, route.pay - keep, keep], yes: T.handKeys,
          valid: () => local() && ready() && (garage.drivers().hired === 0) === first && available() &&
            garage.kept().includes(car) && garage.choices(car).includes(route),
          accept: () => garage.hireOn(car, who, route),
        };
      }
    }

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
        kind: 'tenant', key: 'lift:' + who.home, sender: who.name,
        summary: T.taxi + ' → ' + fare.destination, from: who.from,
        title: fare.destination + ' · ' + money(fare.pay) + '+', body: T.tenantLift,
        yes: T.driveFare, valid: () => local() && game.car === car && passengerCar(car) &&
          !garage.drivers().hired && available(),
        accept: () => this.drive({ ...fare, passenger: who.name }),
      };
    }

    const request = depot.request();
    if (!request) return;
    const { order, goods } = request;
    const from = T.places[order.from.kind].name;
    const to = T.places[order.to.kind].name;
    return {
      // One full introduction per board day. Subsequent orders stay available at a stop.
      kind: 'partner', key: 'order:' + depot.depot().day, sender: to,
      summary: goods + ' · ' + money(order.pay), from: T.mapDepot + ' · ' + to,
      title: from + ' → ' + to,
      body: T.shopRequest + '\n' + goods + ' · ' + metres(order.km * 1000) + ' · ' + money(order.pay),
      yes: T.takeOrder, valid: () => local() && depot.request()?.order === order,
      accept: request.accept,
    };
  }
}
