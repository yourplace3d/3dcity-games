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
import { drove, loadDepot, nameDepot, open, postOrders, storeDepot, type Business, type DepotState, type Order } from './game/depot';
import type { PlaceKind } from './game/cargo';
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
}

export class DepotUi {
  private state: DepotState = loadDepot();
  private world: World | null = null;
  private lookT = 0;

  constructor(private readonly host: DepotHost) {
    host.game.ticks.push((dt) => this.tick(dt));
    host.game.events.push((e) => {
      if (e.kind === 'delivered' && e.order) this.done(e.order);
    });
  }

  /** What is kept, for tests and add-ons. */
  depot(): DepotState {
    return this.state;
  }

  /** What the panel shows depends on this: drawn again when it changes. */
  tag(): string {
    const o = this.host.game.order;
    return `${this.state.depot?.home ?? ''} ${this.state.day} ${this.state.orders.length} ${this.state.done.join(',')} ${o?.id ?? ''}`;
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
    this.post();
  }

  /** Whether a place on the earth lies well inside the part of town being played. */
  private inside(at: { lat: number; lon: number }, margin: number): boolean {
    const w = this.world;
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
    if (this.state.day === today) return;
    const places: Business[] = [];
    for (const p of w.places ?? []) {
      if (Math.abs(p.x) > w.half - INSIDE_M || Math.abs(p.y) > w.half - INSIDE_M) continue;
      const at = w.proj.toLngLat(p.x, p.y);
      places.push({ kind: p.kind, lat: at.lat, lon: at.lon });
    }
    const next = postOrders(this.state, places, today);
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
    if (this.host.quiet?.() || !this.inTown(home)) return;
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
      button(d ? T.depotMove : T.depotMake, 'depot', () => this.name(home));
      return;
    }
    const head = document.createElement('b');
    head.className = 'depot-head';
    head.textContent = T.depotTitle;
    panel.append(head);
    const on = this.host.game.order;
    if (on) {
      const o = this.state.orders.find((x) => x.id === on.id);
      if (o) line(T.orderOn(T.places[o.from.kind].name), 'small depot-on');
      button(T.orderOff, 'depot off', () => this.host.game.endOrder());
      return;
    }
    if (this.state.day !== dayOf(Date.now()) || !this.state.orders.length) {
      line(T.orderNone);
      return;
    }
    for (const o of this.state.orders) {
      const text = T.orderRow(this.goods(o), T.places[o.from.kind].name, T.places[o.to.kind].name, metres(o.km * 1000), money(o.pay));
      if (this.state.done.includes(o.id)) line(`${text} · ${T.orderDriven}`, 'small depot-done');
      else button(text, 'depot order', () => this.drive(o));
    }
    if (!open(this.state).length) line(T.orderAllDone);
    else line(T.orderHow);
  }

  /** This home is the depot from now: the board is posted here. */
  private name(home: Home): void {
    const had = !!this.state.depot;
    this.keep(nameDepot(this.state, homeKey(home), { lat: home.lat, lon: home.lon }, dayOf(Date.now())));
    this.lookT = 0;
    this.post();
    this.host.toast(had ? T.depotMoved : T.depotNamed, 'good', 7000);
  }

  /** An order is begun: its goods wait at the first business. */
  private drive(o: Order): void {
    const { game } = this.host;
    if (game.job || game.party || game.find || game.order) return;
    const say = T.flashCargo(T.cargoLine(this.goods(o), T.places[o.to.kind].to));
    game.startOrder({ id: o.id, pick: { lat: o.from.lat, lon: o.from.lon }, drop: { lat: o.to.lat, lon: o.to.lon }, pay: o.pay, say });
    this.host.toast(T.orderStarted(T.places[o.from.kind].name), 'info', 6000);
  }

  /** An order delivered: off the board, and a line from now. */
  private done(id: string): void {
    if (!this.state.orders.some((o) => o.id === id)) return;
    this.keep(drove(this.state, id));
    this.host.toast(T.orderLine, 'good', 7000);
  }
}
