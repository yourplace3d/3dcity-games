import type { Game } from './game/game';
import type { HomesUi } from './homesUi';
import type { GarageUi } from './garageUi';
import type { DepotUi } from './depotUi';
import type { CrewUi } from './crewUi';
import { T, money, metres } from './i18n';
import { fareAt, type Fare } from './game/taxi';
import { WorkContacts } from './workContacts';
import { dayOf } from './game/homes';
import { homeKey } from './game/events';
import { teamLimit, WAGE, driverOf, leftToday, tripPay, type Hire } from './game/staff';
import { teamEnabled, crewTrial } from './companyTrial';
import { TeamUi, face } from './teamUi';
import { MANAGER_TRIPS, personId } from './game/relationships';
import {
  markStage,
  goodsAt,
  type Stage,
  DAILY_BONUS,
  TARGET,
  loadBook,
  saveBook,
  recordFare,
  localHour,
  propertyTeam,
  wages,
  minHomes,
} from './game/company';
import { kmBetween } from './game/bank';
import { FEE, CITY_KM, type KeptCar } from './game/garage';

interface Host {
  game: Game;
  homes: HomesUi;
  garage: GarageUi;
  crew: CrewUi;
  depot: DepotUi;
  city: () => string;
  travel: (at: { lat: number; lon: number }, name?: string) => void;
  ready: () => boolean;
  /** nobody new is taken on (`companyGone`, `game/returning.ts`): what is there already can be looked at and ended */
  closed?: () => boolean;
  pickMap: (chosen: (at: [number,number]) => void) => void;
  available: () => boolean;
  leave: () => void;
  changed: () => void;
  record: (text: string) => void;
  toast: (t: string, k?: 'info' | 'good' | 'bad') => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function button(label: string, action: () => void, cls = '') {
  const b = el('button', label, cls);
  b.type = 'button';
  b.onclick = action;
  return b;
}
const row = (label: string, value: string) => {
  const div = el('div', '', 'biz-row');
  div.append(el('span', label), el('strong', value));
  return div;
};
const today = () => dayOf(Date.now());

export class CompanyUi {
  book = loadBook();
  readonly contacts: WorkContacts;
  readonly team?: TeamUi;
  private view: 'home' | 'depot' | 'staff' = 'home';
  private active = 0;
  private refresh = 0;

  constructor(private host: Host) {
    const { game } = host;
    this.contacts = new WorkContacts(host, ride => this.drive(ride));
    if (teamEnabled()) this.team = new TeamUi({...host, history: this.contacts.history, places: () => {
      const homes = host.homes;
      const stops = homes.mine().homes.flatMap(home => {
        const spot = homes.spotOf(home);
        return spot ? [{point:[spot.x,spot.y] as [number,number],name:T.mapHome}] : [];
      });
      for (const b of homes.bankSpots()) stops.push({point:[b.rx,b.ry],name:T.teamBank});
      return stops;
    }});
    game.events.push((e) => {
      if (e.kind !== 'delivered') return;
      if (e.tenant && e.fare) this.contacts.lifted(e.tenant, e.fare);
      if (e.order && !e.stock) {
        const order = host.depot.depot().orders.find(o => o.id === e.order);
        if (order) this.contacts.history.delivered(order.to);
      }
      if (e.order === 'freight' && this.book.freight) {
        delete this.book.freight;
        markStage(this.book, 'freight');
        this.store();
      }
      if (!e.fare || !e.route) return;
      markStage(this.book, 'fare');
      this.checkDay();
      const bonus = recordFare(this.book, host.city(), e.route.pay);
      if (bonus) {
        game.cash += bonus;
        host.toast(T.dailyGoal + ' · +' + money(bonus), 'good');
      }
      this.store();
    });
    game.ticks.push((dt) => {
      if (game.job?.order === 'ride' && markStage(this.book, 'pickup')) this.store();
      this.refresh -= dt;
      if (this.refresh <= 0) {
        this.refresh = 3;
        this.checkDay();
        host.garage.reconcile();
        this.observe();
        this.lighting();
      }
    });
  }

  private observe() {
    const { homes, garage, depot } = this.host;
    const { homes: all, reno } = homes.mine();
    const seen: Partial<Record<Stage, boolean>> = {
      firstHome: all.length > 0,
      secondHome: all.length > 1,
      fixed: !!reno?.fixed || homes.renovatedOnce(),
      rent: homes.hasCollectedRent(),
      garage: garage.owned().length > 0,
      van: garage.kept().some((c) => c.kind === 'van'),
      depot: !!depot.depot().depot,
      branch: !!this.book.branch,
    };
    let changed = false;
    for (const key of Object.keys(seen) as Stage[]) if (seen[key] && markStage(this.book, key)) changed = true;
    if (changed) this.store();
  }

  private checkDay() {
    if (this.book.day !== today()) this.book = loadBook();
  }
  private store() {
    saveBook(this.book);
    this.host.changed();
  }
  private lighting() {
    const game = this.host.game;
    if (game.world) game.lightAt(this.book.localLight ? localHour(game.world.centre.lon, new Date()) : null);
  }

  report(event: 'hire' | 'recall' | 'trip', hire: Hire, amount = 0, units = 1) {
    const r = hire.route;
    this.checkDay();
    if (event === 'hire' && r.fare) markStage(this.book, 'taxiHire');
    if (event === 'recall') markStage(this.book, 'recall');
    if (event === 'trip' && r.fare) markStage(this.book, 'taxiShift');
    if (event === 'hire') {
      this.contacts.history.hired(hire);
      this.book.hires++;
    }
    if (event === 'recall') {
      this.contacts.recalled(hire);
      this.book.recalls++;
    }
    if (event === 'trip') {
      if (amount > 0) this.contacts.paid(hire, amount);
      this.book.trips++;
      this.book.last = { base: r.pay * units, wage: Math.round(r.pay * units * WAGE), net: amount };
    }
    this.host.crew.refresh();
    this.store();
  }

  private busy() {
    const { game: g } = this.host;
    return !!(g.teamTarget || g.find || g.bell || g.party || g.job || g.order || g.retryFare || g.recovering || g.heat || g.held);
  }

  /** A fare begins; false, with the reason said, when none can (something else is on, or no passenger is to be found). */
  drive(quoted?: Fare): boolean {
    const { game, leave, toast } = this.host;
    if (this.busy() || !game.run.over) {
      toast(T.rideBusy);
      return false;
    }
    const ride = quoted ?? fareAt(game.world, game.pos(), game.delivered);
    leave();
    if (!ride) {
      toast(T.emptyTown);
      return false;
    }
    const { passenger, destination, pick, drop, pay } = ride;
    game.startOrder({ id: 'ride', fare: { passenger, destination, tenant: ride.tenant }, pick, drop, pay, say: passenger + ' · ' + destination });
    return true;
  }

  /** Whether the menu leads to the company: once it is closed, only while the player still has something of it. */
  private shown(): boolean {
    const { garage, depot } = this.host;
    const staff = garage.drivers();
    if (!this.host.closed?.()) return this.host.ready() || !!staff.hired;
    return !!staff.hires.length || !!depot.depot().depot || !!this.book.team;
  }

  menu(root: HTMLElement, demo: boolean) {
    this.checkDay();
    const { game } = this.host;
    root.replaceChildren();
    if (demo) root.append(el('small', crewTrial() ? T.crewSave : T.trialHint));
    if (this.team?.drive.active) {
      root.append(button(T.teamStop, () => { this.team?.drive.cancel(); this.host.leave(); },'cancel-shift'));
    } else if (game.retryFare?.fare && game.canAnswerFare) {
      const ride = game.retryFare;
      const answer = (retry: boolean) => {
        game.answerFare(retry);
        this.host.leave();
      };
      root.append(
        row(T.taxi, ride.say),
        button(T.retryFare, () => answer(true), 'fare-restart'),
        button(T.dismissFare, () => answer(false), 'cancel-shift'),
      );
    } else if (game.order) {
      // Only the two disposable preview starts can shorten a clock. Let the
      // normal simulation interrupt the fare and reserve the actual passenger.
      if (import.meta.env.VITE_PREVIEW && demo && !crewTrial() && game.order.fare && game.job?.order === 'ride') {
        const ride = game.job;
        const timeout = button(T.testTimeout, () => {
          if (game.job === ride) ride.left = 0;
          this.host.leave();
        });
        timeout.id = 'trial-timeout';
        root.append(timeout);
      }
      root.append(
        button(
          game.order.fare ? T.endRide : T.orderOff,
          () => {
            game.endOrder();
            this.host.leave();
          },
          'cancel-shift',
        ),
      );
    } else {
      const ride = button(T.driveFare, () => this.drive(), 'fare-start');
      ride.disabled = this.busy() || !game.run.over;
      root.append(ride);
      if (ride.disabled) root.append(el('small', !game.run.over ? T.finishRoute : T.rideBusy));
    }
    const daily = row(
      T.dailyGoal + ' · ' + T.rides,
      Math.min(TARGET, this.book.fares) + ' / ' + TARGET + '  ·  +' + money(DAILY_BONUS),
    );
    root.append(daily);
    const city = this.book.cities.find((c) => c.name === this.host.city());
    if (city) root.append(row(T.bestCity + ' · ' + city.name, money(city.best)));
    if (this.shown()) {
      root.append(
        button(
          T.company + '   →',
          () => {
            this.view = 'home';
            this.active = 0;
            this.draw(root);
          },
          'biz-open',
        ),
      );
    }
    if (game.car && !game.heat && game.speed() <= 1.5)
      root.append(
        button(T.straighten, () => {
          const moved = game.straighten();
          this.host.leave();
          if (!moved) this.host.toast(T.noRoom, 'info');
        }),
      );
    root.append(
      button(
        this.book.localLight ? '☀  ' + T.dayLight : '☾  ' + T.localTime,
        () => {
          this.book.lightChoice = true;
          this.book.localLight = !this.book.localLight;
          this.lighting();
          this.store();
          this.menu(root, demo);
        },
        'biz-light',
      ),
    );
  }

  private draw(root: HTMLElement) {
    const { game, garage: g, homes, crew, depot } = this.host;
    const staff = g.drivers();
    const limit = teamLimit(depot.depot().depot?.level);
    const left = leftToday(staff, today(), limit);
    const again = () => this.draw(root);
    const closed = !!this.host.closed?.();
    root.replaceChildren();
    const back = button('‹  ' + T.menu, () => document.getElementById('tab-game')!.click(), 'biz-back');
    const head = el('div', '', 'biz-title');
    head.append(back, el('b', money(game.cash)));
    root.append(head);
    const tabs = el('div', '', 'biz-nav');
    for (const [key, label] of [
      ['home', T.fleet],
      ['depot', T.mapDepot],
      ['staff', T.homesTeam],
    ] as const) {
      if (key !== 'home' && !staff.hired) continue;
      if (closed && ((key === 'depot' && !depot.depot().depot) || (key === 'staff' && !this.book.team && this.view !== 'staff'))) continue;
      const b = button(label, () => {
        this.view = key;
        this.active = 0;
        again();
      });
      b.setAttribute('aria-pressed', String(key === this.view));
      tabs.append(b);
    }
    root.append(tabs);
    if (this.view === 'depot') {
      const all = homes.mine().homes;
      const d = depot.depot().depot;
      const h = all.find((h) => homeKey(h) === d?.home) ?? all[0];
      if (h) depot.draw(h, root);
      if (d) this.freight(root);
      const clients = this.contacts.history.customers;
      if (clients.length) {
        const section = el('details', '', 'crew-history');
        section.append(el('summary', T.regulars + ' · ' + clients.length));
        for (const c of clients) section.append(row(c.name + ' · ' + T.places[c.kind].name, '× ' + c.orders));
        root.append(section);
      }
      return;
    }
    if (this.view === 'staff') {
      const count = homes.mine().homes.length;
      const team = propertyTeam(this.book.team, count);
      root.append(row(T.tabEstate, String(count)), el('p', T.serviceHint), row(T.payroll, money(wages[team])));
      for (const [i, title] of [T.caretaker, T.letting, T.manager].entries()) {
        const n = i + 1;
        const b = button(
          (team === n ? '✓  ' : '') + title + ' · ' + minHomes[n] + ' ' + T.tabEstate + ' · ' + money(wages[n]),
          () => {
            this.book.team = team === n ? 0 : n;
            this.store();
            again();
          },
        );
        b.disabled = count < minHomes[n] || (closed && team !== n);
        root.append(b);
      }
      return;
    }
    const panel = el('div', '', 'biz-ledger');
    panel.append(row(T.todayNet, money(limit - left) + ' / ' + money(limit)));
    const meter = el('progress');
    meter.value = limit - left;
    meter.max = limit;
    panel.append(meter);
    panel.append(row(T.driverTrips, String(this.book.trips)));
    if (this.book.last) {
      const l = this.book.last;
      panel.append(
        el(
          'small',
          T.revenue + ' ' + money(l.base) + '   ·   ' + T.wages + ' ' + money(l.wage) + '   ·   ' + T.profit + ' ' + money(l.net),
        ),
      );
    }
    const parking = g.kept().filter((c) => !driverOf(staff, c.id)).length * FEE;
    if (parking) panel.append(row(T.idleCars, money(parking)));
    if (!left) panel.append(el('small', T.capReached));
    root.append(panel);
    const former = this.contacts.history.people.filter(p => p.hired && !staff.hires.some(h => personId(h) === p.id));
    if (former.length) {
      const history = el('details', '', 'crew-history');
      history.append(el('summary', T.formerCrew + ' · ' + former.length));
      for (const p of former) history.append(row(p.name + ' · ' + T.crewFares + ' ' + p.taxi, money(p.net)));
      root.append(history);
    }
    if (!g.kept().length) root.append(el('p', T.parkHere));
    // (how to take someone on: not said once nobody is)
    if (closed) this.active = 0;
    else if (!staff.hired && !g.routes().some((r) => r.fare)) {
      root.append(el('p', T.hireStart));
      const b = button(T.driveFare, () => this.drive(), 'fare-start');
      b.disabled = this.busy() || !game.run.over;
      root.append(b);
    } else if (!g.free().length) root.append(el('small', T.staffNoOne));
    else if (!g.kept().some((c) => g.choices(c).length)) root.append(el('small', staff.hired ? T.depotWhat : T.goal11Car));
    else root.append(el('small', T.teamReady));
    for (const car of g.kept()) {
      const card = el('div', '', 'biz-car');
      const h = driverOf(staff, car.id);
      const carName = T.garageCar(car.special ?? car.kind) + ' #' + car.id;
      const title = row(carName, h?.name ?? T.inGarage);
      title.style.borderLeft = '5px solid ' + car.colour;
      title.style.paddingLeft = '9px';
      card.append(title);
      if (h) {
        title.prepend(face(h));
        const near = crew.onRoad().some((s) => s.car === car.id);
        if (near && this.team?.drive.free()) card.append(button(T.teamLocate + ' · ' + h.name, () => {
          this.team?.locate(h);
          this.host.leave();
        }, 'team-locate'));
        const p = this.contacts.history.find(h);
        if (p) {
          const lead = this.contacts.manager();
          const profile = el('div', '', 'crew-profile');
          if (lead === h) {
            profile.classList.add('is-lead');
            profile.append(el('strong', T.managerTitle), row(T.assignments, String(p.referrals)));
          }
          if (p.lifts || p.relays || p.weddings)
            profile.append(row(T.teamStats,p.lifts + ' · ' + (p.relays + p.weddings)));
          if (p.lift) profile.append(el('small', T.firstRideWith(p.lift)));
          if (h.route.fare || p.taxi) profile.append(row(T.crewFares, String(p.taxi)));
          if (!h.route.fare || p.deliveries) profile.append(row(T.crewDeliveries, String(p.deliveries)));
          profile.append(row(T.crewNet, money(p.net)));
          if (h.route.fare && !lead && p.taxi < MANAGER_TRIPS) {
            profile.append(row(T.promotionGoal, p.taxi + ' / ' + MANAGER_TRIPS));
            const progress = el('progress');
            progress.max = MANAGER_TRIPS;
            progress.value = p.taxi;
            progress.setAttribute('aria-label', T.promotionGoal);
            profile.append(progress);
          } else if (this.host.ready() && homes.atHomeTown() && this.contacts.eligible(h)) {
            profile.append(el('small', T.managerTerms), button(T.promote, () => {
              this.contacts.promote(h);
              again();
            }, 'crew-promote'));
          }
          card.append(profile);
        }
        card.append(
          el('small', g.routeName(h.route) + ' · ' + (near ? T.crewNear : T.crewFar)),
          button(
            T.staffBack,
            () => {
              g.bringBack(car.id);
              again();
            },
            'biz-back',
          ),
        );
      } else if (g.choices(car).length && g.free().length) {
        if (this.active === car.id) this.picker(card, car, again);
        else
          card.append(
            button(
              T.tapHire,
              () => {
                this.active = car.id;
                again();
              },
              'biz-assign',
            ),
          );
      }
      root.append(card);
    }
    const spot = g.ownSpots()[0];
    if (spot && !this.busy())
      root.append(
        button(T.garageWay, () => {
          g.showWay(spot.x, spot.y);
          this.host.leave();
        }),
      );
  }

  private picker(card: HTMLElement, car: KeptCar, again: () => void) {
    const g = this.host.garage;
    const people = g.free();
    const who = el('select');
    who.setAttribute('aria-label', T.tapHire);
    for (const p of people) {
      const known = this.contacts.history.find(p);
      who.append(new Option(known?.taxi ? p.name + ' · ' + T.crewFares + ' ' + known.taxi : p.name, p.home));
    }
    card.append(who);
    for (const r of g.choices(car)) {
      const b = button(
        '',
        () => {
          const person = people[who.selectedIndex];
          if (person) g.hireOn(car, person, r);
          this.active = 0;
          again();
        },
        'biz-route',
      );
      b.append(
        el('strong', g.routeName(r) + ' · ' + metres(Math.round(1000 * distance(r.from, r.to)))),
        el(
          'small',
          T.revenue +
            ' ' +
            money(r.pay) +
            ' · ' +
            T.wages +
            ' ' +
            money(r.pay - tripPay(r)) +
            ' · ' +
            T.profit +
            ' ' +
            money(tripPay(r)),
        ),
      );
      card.append(b);
    }
  }

  private freight(root: HTMLElement) {
    const { game, depot, homes, city } = this.host;
    const d = depot.depot().depot;
    if (!d || d.level < 2) return;
    const here = game.world.centre;
    const branch = this.book.branch;
    const repaint = () => {
      this.store();
      this.draw(root);
    };
    if (!branch && distance(d, here) > CITY_KM) {
      const b = button(T.newTown + ' · ' + money(1500), () => {
        if (homes.spend(1500)) {
          this.book.branch = { ...here, name: city() };
          repaint();
        }
      });
      b.className = 'biz-branch';
      b.disabled = homes.budget() < 1500 || this.busy() || !game.run.over;
      root.append(b);
    }
    if (!branch) {
      if (distance(d, here) <= CITY_KM) root.append(el('small', T.branchHint));
      return;
    }
    const trip = this.book.freight;
    root.append(row(T.intercity, branch.name));
    if (this.busy() || !game.run.over) return;
    if (trip) {
      const goods = T.regionalGoods[goodsAt(trip.from)];
      if (distance(here, trip.to) > 2) {
        root.append(
          button(T.rideToTown + ' ' + branch.name + ' · ' + goods, () => this.host.travel(branch, branch.name), 'biz-travel'),
        );
        if (distance(d, here) < 2 && (d.crates ?? 0) < 4 * d.level)
          root.append(
            button(T.withdrawFreight, () => {
              if (this.book.freight !== trip || !depot.ship('in')) return;
              delete this.book.freight;
              repaint();
            }),
          );
        return;
      }
      root.append(
        button(
          T.lastMile + ' · ' + goods + ' · ' + money(240),
          () => {
            if (this.book.freight !== trip || this.busy()) return;
            const leg = fareAt(game.world, game.pos(), game.delivered);
            if (!leg) {
              this.host.toast(T.emptyTown);
              return;
            }
            this.host.leave();
            game.startOrder({ id: 'freight', pick: leg.pick, drop: leg.drop, pay: 240, say: goods + ' → ' + leg.destination });
          },
          'biz-last',
        ),
      );
    } else if (distance(here, d) < 2) {
      const goods = T.regionalGoods[goodsAt(d)];
      const b = button(T.cityLine + ' · ' + goods + ' → ' + branch.name, () => {
        if (!depot.ship('out')) return;
        this.book.freight = { from: d, to: branch, goods };
        repaint();
      });
      b.disabled = !d.crates;
      b.className = 'biz-freight';
      root.append(b);
    } else {
      const name = homes.mine().homes.find((h) => homeKey(h) === d.home)?.place;
      root.append(button(T.rideToTown + ' ' + (name || T.mapDepot), () => this.host.travel(d, name), 'biz-travel'));
    }
  }
}

function distance(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  return kmBetween(a.lat, a.lon, b.lat, b.lon);
}
