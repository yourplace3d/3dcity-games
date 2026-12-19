/**
 * The depot on screen (`game/depot.ts`; the owner, 6 December 2026: "Build the depot as you recommended"): in
 * the panel of a home of the player's in the home town, "Make this your depot"; in the depot's own panel, the
 * day's orders from the businesses around it, each with "Drive it". An order driven becomes a line that a
 * driver can work with a van from the garage (`garageUi.ts`, `staff.ts`).
 */

import { kmBetween } from './game/bank';
import { CITY_KM } from './game/garage';
import type { Game } from './game/game';
import { homeKey } from './game/events';
import type { Home } from './game/homes';
import { dayOf } from './game/homes';
import {
  drove,
  loadDepot,
  nameDepot,
  open,
  postOrders,
  storeDepot,
  type Business,
  type DepotState,
  type Order,
} from './game/depot';
import type { PlaceKind } from './game/cargo';
import { teamLimit } from './game/staff';
import { moveStock, orderPay } from './game/depot';
import type { Route } from './game/staff';
import type { World } from './game/world';
import { metres, money, T } from './i18n';

/** a business lies this far inside the part of town at least (m), for its order to be posted: a driver can drive it there */
const INSIDE_M = 60;
/** how often the board looks whether a new day has come (s) */
const LOOK_S = 5;

export interface DepotHost {
  game: Game;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a city being guessed, the tour, a friend's run: no orders meanwhile */
  quiet?: () => boolean;
  /** the home town: the first home's place; the depot is there, for now */
  homeTown: () => { lat: number; lon: number } | null;
  /** what is kept changed: for saving online */
  stored?: () => void;
  ready?: () => boolean;
  canMove?: () => boolean;
  owned?: () => Home[];
  resume?: () => void;
  spend?: (price: number) => boolean;
}

export class DepotUi {
  private state: DepotState = loadDepot();
  private world: World | null = null;
  private lookT = 0;

  constructor(private readonly host: DepotHost) {
    host.game.ticks.push((dt) => this.tick(dt));
    host.game.events.push((e) => {
      if (e.kind === 'delivered' && e.stock) this.ship(e.stock);
      else if (e.kind === 'delivered' && e.order) this.done(e.order);
    });
  }

  /** What is kept, for tests and add-ons. */
  depot(): DepotState {
    return this.state;
  }

  /** A driver can introduce a local depot. Never move an existing one from a message. */
  introduce(home: Home): void {
    if (!this.state.depot && this.host.ready?.() && this.host.owned?.().includes(home) && this.inTown(home)) {
      this.name(home);
    }
  }

  /** Quote an actual open line, using the same two businesses and goods as the board. */
  request() {
    const d = this.state.depot;
    if (!d || !this.host.ready?.() || !this.inside(d, 0) || this.state.day !== dayOf(Date.now())) return;
    const order = open(this.state).find(o => this.inside(o.from, 0) && this.inside(o.to, 0));
    if (!order) return;
    return {
      order,
      goods: this.goods(order),
      accept: () => {
        if (this.request()?.order === order) this.drive(order);
      },
    };
  }

  /** What the panel shows depends on this: drawn again when it changes. */
  tag(): string {
    const o = this.host.game.order;
    return `${this.state.depot?.level} ${this.state.depot?.crates} ${this.state.depot?.home ?? ''} ${this.state.day} ${this.state.orders.length} ${this.state.done.join(',')} ${o?.id ?? ''}`;
  }

  /** An order of the board, by its id: the kinds of business it goes between (for its line). */
  lineOf(id: string): [PlaceKind, PlaceKind] | null {
    const o = this.state.orders.find((x) => x.id === id);
    return o ? [o.from.kind, o.to.kind] : null;
  }

  private keep(s: DepotState): void {
    this.state = s;
    storeDepot(s);
    this.host.stored?.();
  }

  private tick(dt: number): void {
    const world = this.host.game.world;
    if (world !== this.world) {
      this.world = world;
      this.lookT = 0;
    }
    this.lookT -= dt;
    if (this.lookT > 0) return;
    this.lookT = LOOK_S;
    const d = this.state.depot;
    if (d && this.host.owned && !this.host.owned().some((h) => homeKey(h) === d.home)) {
      if (this.host.game.order?.stock) this.host.game.endOrder();
      this.keep({ ...this.state, depot: null, orders: [], done: [], day: '' });
    }
    this.post();
  }

  /** Whether a place on the earth lies well inside the part of town being played. */
  private inside(at: { lat: number; lon: number }, margin: number): boolean {
    const w = this.host.game.world;
    if (!w) return false;
    const [x, y] = w.proj.toLocal(at.lon, at.lat);
    return Math.abs(x) < w.half - margin && Math.abs(y) < w.half - margin;
  }

  /** The day's orders, once the depot is in the part of town being played: from the businesses there. */
  private post(): void {
    const w = this.world;
    const d = this.state.depot;
    if (!w || !d || this.host.quiet?.() || !this.inside(d, 0)) return;
    const today = dayOf(Date.now());
    if (this.state.day === today || this.host.game.order) return;
    const [x, y] = w.proj.toLocal(d.lon, d.lat);
    const gate = w.roads.nearest(x, y, 180, 'drive');
    if (!gate) return;
    const field = w.roads.field(gate.x, gate.y);
    if (!field) return;
    const usable = (a: number, b: number) => {
      const dist = Math.hypot(a - gate.x, b - gate.y);
      if (dist < 60 || !w.free(a, b, 1.15)) return false;
      const back = w.roads.route(field, a, b);
      return !!back && !back.against;
    };
    const places: Business[] = [];
    for (const p of w.places ?? []) {
      if (Math.abs(p.x) > w.half - INSIDE_M || Math.abs(p.y) > w.half - INSIDE_M) continue;
      const point = w.roads.nearest(p.x, p.y, 50, 'drive');
      if (!point || w.roads.lines[point.line].w < 3 || !usable(point.x, point.y)) continue;
      const at = w.proj.toLngLat(point.x, point.y);
      places.push({ kind: p.kind, lat: at.lat, lon: at.lon });
      if (places.length >= 64) break;
    }
    // Sparse towns still get two reachable street stops, using local shop categories.
    let next = postOrders(this.state, places, today);
    if (next === this.state) {
      const corners: Business[] = [];
      for (const [i, line] of w.roads.lines.entries()) {
        if (!line.drive || line.tunnel || line.passage || line.w < 3) continue;
        for (const t of [0.18, 0.82, 0.5]) {
          const [a, b] = w.roads.point(i, line.len * t);
          if (Math.max(Math.abs(a), Math.abs(b)) > w.half - INSIDE_M || Math.hypot(a - x, b - y) < 175 || !usable(a, b)) continue;
          corners.push({ kind: corners.length % 2 ? 'cafe' : 'bakery', ...w.proj.toLngLat(a, b) });
        }
        if (corners.length >= 24) break;
      }
      next = postOrders(this.state, [...places, ...corners], today);
    }
    if (next !== this.state) this.keep(next);
  }

  /** Whether a home lies in the home town: the depot is there, for now. */
  private inTown(h: Home): boolean {
    const town = this.host.homeTown();
    return !!town && kmBetween(h.lat, h.lon, town.lat, town.lon) <= CITY_KM;
  }

  /** What an order carries: one of the goods its drop-off waits for, the same for the same order. */
  private goods(o: Order): string {
    const words = T.places[o.to.kind].cargo;
    const n = Number(o.id.split('/')[1] ?? 0);
    return words[(n + Math.round(o.km * 10)) % words.length];
  }

  /** In the panel of a home of the player's: the depot's part. */
  draw(home: Home, panel: HTMLElement): void {
    if (!this.host.ready?.() || this.host.quiet?.() || !this.inTown(home)) return;
    const key = homeKey(home);
    const d = this.state.depot;
    const line = (text: string, cls = 'small') => {
      const p = document.createElement('p');
      p.className = cls;
      p.textContent = text;
      panel.append(p);
      return p;
    };
    const button = (text: string, cls: string, click: () => void) => {
      const b = document.createElement('button');
      b.className = cls;
      b.textContent = text;
      b.addEventListener('click', click);
      panel.append(b);
      return b;
    };
    if (d?.home !== key) {
      line(T.depotWhat);
      if (d && (d.crates || !this.host.canMove?.() || this.host.game.order)) line(T.depBusy);
      else button(d ? T.depotMove : T.depotMake, 'depot', () => this.name(home));
      return;
    }
    const head = document.createElement('b');
    head.className = 'depot-head';
    head.textContent = T.depotTitle;
    panel.append(head);
    if (this.host.game.retryFare) {
      line(T.rideBusy);
      return;
    }
    const on = this.host.game.order;
    if (on) {
      const o = this.state.orders.find((x) => x.id === on.id);
      if (o) line(T.orderOn(T.places[o.from.kind].name), 'small depot-on');
      button(T.orderOff, 'depot off', () => this.host.game.endOrder());
      return;
    }
    line(`${T.inventory} · ${d.crates ?? 0} / ${4 * d.level}`);
    if (d.level < 3) {
      const cost = d.level * 800;
      button(
        `${T.upDepot} · ${money(cost)} → ${(d.level + 1) * 4} ${T.inventory} · ${T.teamLimit} ${money(teamLimit(d.level + 1))}`,
        'depot',
        () => {
          if (this.state.depot !== d || !this.host.spend?.(cost)) return;
          this.keep({ ...this.state, depot: { ...d, level: d.level + 1 } });
          this.host.resume?.();
        },
      );
    }
    if (!this.inside(d, INSIDE_M)) {
      line(T.depReach);
      return;
    }
    if (this.state.day !== dayOf(Date.now()) || !this.state.orders.length) {
      line(T.orderNone);
      return;
    }
    const sample = this.state.orders[0];
    const game = this.host.game;
    const busy = !game.run.over || !!(game.job || game.bell || game.party || game.find || game.heat);
    if (busy) {
      line(!game.run.over ? T.finishRoute : T.rideBusy);
      return;
    }
    if (sample) {
      line(T.stockHint);
      for (const flow of ['in', 'out'] as const) {
        const label = flow === 'in' ? T.supplyLeg : T.sellLeg;
        const stop = flow === 'in' ? sample.from : sample.to;
        const pay = flow === 'in' ? 0 : orderPay(sample.km);
        const b = button(label + ' · ' + T.places[stop.kind].name + (pay ? ' · ' + money(pay) : ''), 'depot stock', () =>
          this.stockJob(flow, stop, pay),
        );
        b.disabled = !moveStock(d, flow);
      }
    }
    for (const o of this.state.orders) {
      const text = T.orderRow(
        this.goods(o),
        T.places[o.from.kind].name,
        T.places[o.to.kind].name,
        metres(o.km * 1000),
        money(o.pay),
      );
      if (this.state.done.includes(o.id)) line(`${text} · ${T.orderDriven}`, 'small depot-done');
      else button(text, 'depot order', () => this.drive(o));
    }
    if (!open(this.state).length) line(T.orderAllDone);
    else line(T.orderHow);
  }

  /** The goods physically pass through the nearest street at the depot. */
  private stockJob(flow: 'in' | 'out', stop: Business, pay: number): void {
    const d = this.state.depot;
    const { game } = this.host;
    if (!d || game.retryFare || game.order || !moveStock(d, flow)) return;
    const w = game.world;
    const road = w.roads.nearest(...w.proj.toLocal(d.lon, d.lat), 180, 'drive');
    if (!road) {
      this.host.toast(T.depReach, 'info');
      return;
    }
    const gate = w.proj.toLngLat(road.x, road.y);
    const [pick, drop] = flow === 'in' ? [stop, gate] : [gate, stop];
    game.startOrder({
      id: 'stock-' + flow,
      stock: flow,
      pick,
      drop,
      pay,
      say: flow === 'in' ? T.mapDepot : T.places[stop.kind].name,
    });
    this.host.resume?.();
  }

  ship(flow: 'in' | 'out', units = 1): boolean {
    const depot = this.state.depot;
    if (!depot) return false;
    const changed = moveStock(depot, flow, this.host.game.order?.stock, units);
    if (!changed) return false;
    this.keep({ ...this.state, depot: changed });
    return true;
  }

  crewShip(route: Route, amount: number, units = 1): boolean {
    if (!route.stock || route.depot !== this.state.depot?.home || (route.stock === 'out' && amount < 1)) return false;
    return this.ship(route.stock, units);
  }

  /** This home is the depot from now: the board is posted here. */
  private name(home: Home): void {
    const had = !!this.state.depot;
    this.keep(nameDepot(this.state, homeKey(home), { lat: home.lat, lon: home.lon }, dayOf(Date.now())));
    this.lookT = 0;
    this.post();
    this.host.resume?.();
    this.host.toast(had ? T.depotMoved : T.depotNamed, 'good', 7000);
  }

  /** An order is begun: its goods wait at the first business. */
  private drive(o: Order): void {
    const { game } = this.host;
    if (game.job || game.party || game.find || game.order || game.retryFare) return;
    const say = T.flashCargo(T.cargoLine(this.goods(o), T.places[o.to.kind].to));
    game.startOrder({
      id: o.id,
      pick: { lat: o.from.lat, lon: o.from.lon },
      drop: { lat: o.to.lat, lon: o.to.lon },
      pay: o.pay,
      say,
    });
    this.host.resume?.();
    this.host.toast(T.orderStarted(T.places[o.from.kind].name), 'info', 6000);
  }

  /** An order delivered: off the board, and a line from now. */
  private done(id: string): void {
    if (!this.state.orders.some((o) => o.id === id)) return;
    this.keep(drove(this.state, id));
    this.host.toast(T.orderLine, 'good', 7000);
  }
}
