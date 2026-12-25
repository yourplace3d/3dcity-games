/**
 * The garage on screen (the owner, 28 and 29 November 2026; the rules are in `game/garage.ts`): its symbol on
 * the roofs and the maps, and the panel when the player stops beside one.
 *
 * A garage is bought (the owner, 29 November). Until the player owns one in a city, every garage there is
 * shown and is for sale: its panel says what it is and what it costs, and nothing can be parked. It is
 * offered on a card when the car found for the pump is handed over at it (`Game.planFind` puts the ring
 * there), and "Not now" says that its jobs cannot be taken; the same card comes the next time. Once the
 * player owns one, it is the one garage of that city for them: the others are no longer shown.
 *
 * In their own garage a car driven up can be parked, which keeps it; a kept car can be taken out, or sold
 * to free its spot. Each car kept costs a fee for a day the player is in that city, taken when they arrive
 * or stop there; while it is not paid, the cars stay in. The car driven up is repaired, for nothing.
 *
 * The panel comes up during a run of three too, as long as no package is on board (the owner stopped at a
 * garage on a run, 29 November, and nothing opened: "Should a mission open there?"). A run is what a visit
 * begins with unless "Do jobs" was chosen, so a garage shut during it is one most players never see open.
 * One of the garage's jobs taken then ends the run, and the panel says so beforehand.
 *
 * A kept car taken out stands in the world like any car. It is not watched: left anywhere, wrecked or gone
 * with a part of town, it can be taken out again at any garage of its city, and the one that stood about
 * is taken away then. So there is nothing to park back and no way to lose a car.
 *
 * The panel is the one of a building for sale (`#forsale`), which the homes otherwise draw: beside a garage
 * they leave it alone (`HomesHost.garage`).
 *
 * The garage also hands out its own job, the car delivery (`game/specials.ts`): a special car stands by the
 * garage with the player in it, and goes to its owner without a new dent. A car so delivered is for sale in
 * the panel from then on. A customer's car that was not handed over stays on the street, and cannot be kept.
 */

import { Color } from 'three';
import { isTrafficLook } from './game/carBody';
import { SPECS, type Car } from './game/cars';
import { MAX_CASH, type Game } from './game/game';
import { buy, buyGarage, canKeep, CITY_KM, carsOf, delivered, wonGem, FEE, feeDue, GARAGE_PRICE, giveUp, loadGarage, ownAt, PAINT_COST, park, payFee, priceOf, repaint, sell, sellable, SPOTS, storeGarage, type Garage, type KeptCar, type Make, type Own } from './game/garage';
import type { LngLat } from './geo/projection';
import { dayOf } from './game/homes';
import { serviceIcon, type JobKind } from './game/services';
import { careCar, careLevel, carePay, careWay, gem, GEMS, gemOpen, isGem, isSpecial, special, type GemId, type SpecialId } from './game/specials';
import type { PlaceKind } from './game/cargo';
import { passengerCar, type Fare } from './game/taxi';
import { teamTrial } from './companyTrial';
import { canDrive, fits, teamLimit, tripPay, driverOf, hire, loadStaff, noteRoute, release, tripDone, routeKm, routesNear, storeStaff, type At, type Hire, type Route, type Staff } from './game/staff';
import type { Resident } from './game/relationships';
import type { World } from './game/world';
import { metres, money, T } from './i18n';
import { kmBetween } from './game/bank';
import { isPreview } from './preview';
import { makeWhole } from './game/repair';

/**
 * A link to try one hidden gem at once (the owner, 30 November 2026: "Give me a playable link for each car"):
 * `?try=round`, `?try=truck`, `?try=roadster`. Only in a preview of a pull request and on a developer's
 * machine, never in the live game: there, a gem is opened by driving skill alone. Read once, as the page
 * opens, before the address is tidied.
 */
const TRY: GemId | null = ((): GemId | null => {
  try {
    if (!isPreview() && !import.meta.env.DEV) return null;
    const asked = (new URLSearchParams(location.search).get('try') ?? '').split(',');
    return GEMS.find((g) => asked.includes(g.id))?.id ?? null;
  } catch {
    return null;
  }
})();

/** the day's fee for each car, in words: '' while there is none (`FEE`) */
const feeText = (): string => (FEE > 0 ? money(FEE) : '');
/** how near its spot on the road, or its symbol, one has to stop for a garage's panel (m): as at a bank */
const ROAD_M = 9;
const NEAR_M = 14;
/** a car taken out is stood this far along the street at most (m) */
const STAND_REACH_M = 48;
/** the car found for the pump was handed over this near a garage's spot on the road (m): the garage is offered */
const OFFER_M = 30;
/** seconds after the hand-over before the offer's card, so the pay is read first */
const OFFER_AFTER_S = 2.5;
/** a garage of the player's and a garage of the map this near each other are the same place (m) */
const SAME_M = 40;

export interface GarageHost {
  game: Game;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a city being guessed, the tour, a friend's run or party: no garage meanwhile */
  quiet?: () => boolean;
  /** what is kept changed: for saving online */
  stored?: () => void;
  /** a card with two answers: the offer to buy a garage */
  card?: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /** another card, a menu or a map is up: the offer waits */
  blocked?: () => boolean;
  /** what can be spent here: the cash carried, and in the home town the savings too */
  budget?: () => number;
  /** pay a bill from that; false where it does not reach, and then nothing is taken */
  spend?: (amount: number) => boolean;
  /** the pump's car to find has been brought back once: garages are for sale from then on */
  met?: () => boolean;
  /** the level of driving skill, as the player reads it (from 1): it opens the hidden gems */
  skillLevel?: () => number;
  /**
   * how near (m) the player has stopped to a home of theirs, null where to none: where that is nearer than
   * the garage, the panel is the home's, so a home beside a garage can still be opened
   */
  home?: () => number | null;
  /**
   * the car to find, begun at a garage (the owner, 29 November: "the job would also start from there not only
   * from a pump"): `open`, whether it can be begun now; `start`, begin it, the car to come back to the garage
   * at `at`
   */
  job?: { open: () => boolean; start: (at: LngLat) => boolean };
  /** the home town: the first home's place; drivers work there, for now (`staff.ts`) */
  homeTown?: () => At | null;
  /** who can be hired: one person from each home of the player's in the home town, by `homeKey` */
  people?: () => Resident[];
  /** a driver was hired: for the story */
  hired?: () => void;
  chapterReady?: () => boolean;
  depotLevel?: () => number;
  canShip?: (route: Route, amount: number, units:number) => boolean;
  depotId?: () => string | undefined;
  report?: (event: 'hire'|'recall'|'trip', driver: Hire, amount?: number, units?: number) => void;
  /** an order from the depot's board, by its id: the kinds of business it went between, for its line (`depot.ts`) */
  lineOf?: (order: string) => [PlaceKind, PlaceKind] | null;
}

interface Spot {
  x: number;
  y: number;
  /** its spot on the road, and where along which street that is (-1: no street near) */
  rx: number;
  ry: number;
  line: number;
  s: number;
  lat: number;
  lon: number;
  /** its symbol on the roof and the maps */
  mark: { remove: () => void };
}

export class GarageUi {
  private readonly panel = document.getElementById('forsale')!;
  private garage: Garage = loadGarage();
  /** the drivers, and the routes the player has driven (`staff.ts`) */
  private staff: Staff = loadStaff();
  /** the kept car whose "Driver" has been pressed: the routes to pick from are shown under it */
  private picking = 0;
  private world: World | null = null;
  private spots: Spot[] = [];
  /** kept cars taken out on this page, each with the car that stands for it in the world */
  private readonly out = new Map<number, Car>();
  /** what the panel shows, so it is drawn again only when that changes */
  private shown = '';
  /** the garage's panel is up: it goes when the player leaves, whatever `shown` says by then */
  private up = false;
  /** the car whose "Sell" has been pressed once: the second press sells */
  private sure = 0;
  /** the special car of the delivery that is on */
  private caring: SpecialId | null = null;
  /** customers' cars that were not handed over: they stay on the street, and are not for keeping */
  private readonly customers = new WeakSet<Car>();
  /**
   * the garage to offer on a card, once the pay for the car found has been read: kept as a place on the
   * earth, so a new part of town loaded in between does not lose it, and timed by the clock (ms), not by the
   * game's steps, so a slow device does not wait longer
   */
  private offer: { lat: number; lon: number } | null = null;
  private offerAt = 0;
  /** seconds until the day's fee is looked at again on the way through town */
  private feeT = 3;
  /** the day the player was told that the fee is not paid */
  private short = '';

  constructor(private readonly host: GarageHost) {
    host.game.ticks.push((dt) => this.tick(dt));
    host.game.onCare = (e, car, cash) => this.careOver(e, car, cash);
    // the car found for the pump is handed over at a garage: one that is not the player's is offered there
    host.game.events.push((e) => {
      if (e.kind === 'found') this.foundHere();
      // a delivery in the home town: a route a driver can work
      if (e.kind === 'delivered' && e.route && e.order !== 'freight' && !host.quiet?.()) this.noteRoute(e.route, e.job, e.order ? host.lineOf?.(e.order) ?? null : null, e.fare, e.stock);
    });
  }

  /** Whether the player has stopped beside a garage, with the game free for it: its panel is up. */
  here(): boolean {
    return this.spotHere() !== null;
  }

  /** Whether a car is a customer's that was not handed over: it is not repaired, here or at a pump (`pumpUi.ts`). */
  customerCar(car: Car): boolean {
    return this.customers.has(car);
  }

  /** The cars kept, for tests and add-ons. */
  kept(): readonly KeptCar[] {
    return this.garage.cars;
  }

  /** The garages bought, for tests and add-ons. */
  owned(): readonly Own[] {
    return this.garage.owned;
  }

  /**
   * Where a car found for the pump is handed over: the player's own garage, if it stands in this part of
   * town; where they have none in this city, the garage nearest `back` (the home town's place, where that
   * lies in this part of town) or nearest them. Only one whose spot on the road lies well inside this part
   * of town. Null where there is none: the car goes back to the pump then.
   */
  handOver(back: LngLat | null): LngLat | null {
    const world = this.world;
    if (!world || world !== this.host.game.world) return null;
    const inside = (x: number, y: number) => Math.abs(x) < world.half - 30 && Math.abs(y) < world.half - 30;
    const home = back ? world.proj.toLocal(back.lon, back.lat) : null;
    const [bx, by] = home && inside(home[0], home[1]) ? home : this.host.game.pos();
    const near = this.spots.filter((b) => b.line >= 0 && inside(b.rx, b.ry)).sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by))[0];
    return near ? world.proj.toLngLat(near.x, near.y) : null;
  }

  /** Where the player's own garages stand in this part of town, for the big map (local metres). */
  ownSpots(): Array<{ x: number; y: number }> {
    return this.spots.filter((b) => ownAt(this.garage, b.lat, b.lon)).map((b) => ({ x: b.x, y: b.y }));
  }

  /** the way asked for from the big map: to the spot on the road beside a garage of the player's, until there */
  private wayTo: { x: number; y: number } | null = null;

  /** The arrow points the way to the player's garage nearest (x, y), until they get there. False where none is in this part of town. */
  showWay(x: number, y: number): boolean {
    const b = this.spots.filter((g) => ownAt(this.garage, g.lat, g.lon)).sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y))[0];
    if (!b) return false;
    this.wayTo = { x: b.rx, y: b.ry };
    return true;
  }

  /** The way to the garage gives the arrow up (another way was asked for). */
  dropWay(): void {
    if (this.wayTo && this.host.game.guide === this.wayTo) this.host.game.guide = null;
    this.wayTo = null;
  }

  /** The arrow to the garage asked for: held while nothing else is on, gone once there. */
  private wayTick(): void {
    const { game } = this.host;
    const w = this.wayTo;
    if (!w) return;
    const [px, py] = game.pos();
    if (Math.hypot(w.x - px, w.y - py) < 30) {
      this.dropWay();
      return;
    }
    // on a job, a party, a search or an order, the arrow is theirs: the way to the garage waits
    if (!game.job && !game.party && !game.find && !game.order) game.guide = w;
    else if (game.guide === w) game.guide = null;
  }

  private tick(dt: number): void {
    const world = this.host.game.world;
    if (world && world !== this.world) {
      this.wayTo = null;
      this.enter(world);
    }
    this.wayTick();
    this.arrive(dt);
    this.offering();
    this.look();
    this.tryLink(dt);
  }

  /** the gem a try link asks for, until its mission has begun, and seconds until the next look */
  private trying: GemId | null = TRY;
  private tryT = 2;

  /**
   * A try link (`TRY`, previews only): once the game is free, the garage nearest the player is theirs for
   * nothing, where they own none in this city, and the gem's mission begins there at once, whatever their
   * driving skill, also where that gem was won before.
   */
  private tryLink(dt: number): void {
    const id = this.trying;
    if (!id) return;
    this.tryT -= dt;
    if (this.tryT > 0) return;
    this.tryT = 1;
    const { game } = this.host;
    if (!this.world || this.host.quiet?.() || this.host.blocked?.() || game.held || !game.landed || game.job || game.order || game.party || game.find) return;
    const [px, py] = game.pos();
    const nearest = () => this.spots.filter((b) => b.line >= 0).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    let spot = nearest();
    if (!spot) return;
    if (!ownAt(this.garage, spot.lat, spot.lon)) {
      const r = buyGarage(this.garage, spot.lat, spot.lon, Date.now());
      if (!r) return;
      this.keep(r.garage);
      this.place();
      spot = nearest();
      if (!spot) return;
    }
    if (this.garage.won.includes(id)) this.keep({ ...this.garage, won: this.garage.won.filter((w) => w !== id) });
    if (this.startGem(spot, id)) this.trying = null;
    // no room or no ring just now: said, and tried again a little later
    else this.tryT = 5;
  }

  /** A new part of town: the garages' symbols, on the roof (or by the street, where one is made up) and on the maps. */
  private enter(world: World): void {
    this.world = world;
    this.shown = '';
    this.spots = [];
    this.place();
  }

  /**
   * Which garages stand in this part of town for this player, with their symbols: the player's own, and,
   * where they own none in that city, every garage of the map, each for sale. One place for a city (the
   * owner, 29 November): once a garage is theirs, the city's others are not shown.
   */
  private place(): void {
    const world = this.world;
    if (!world) return;
    for (const b of this.spots) b.mark.remove();
    const spot = (x: number, y: number, lat: number, lon: number, invented: boolean): Spot => {
      const n = world.roads.nearest(x, y, 150, 'traffic');
      const [rx, ry] = n ? world.roads.point(n.line, n.s) : [x, y];
      return { x, y, rx, ry, line: n ? n.line : -1, s: n ? n.s : 0, lat, lon, mark: world.mark(serviceIcon('garage', invented), x, y) };
    };
    const spots: Spot[] = [];
    for (const o of this.garage.owned) {
      const [x, y] = world.proj.toLocal(o.lon, o.lat);
      if (Math.abs(x) >= world.half || Math.abs(y) >= world.half) continue;
      const same = world.garages.find((g) => Math.hypot(g.x - x, g.y - y) < SAME_M);
      spots.push(spot(x, y, o.lat, o.lon, !!same?.invented));
    }
    for (const g of world.garages) {
      const at = world.proj.toLngLat(g.x, g.y);
      if (!ownAt(this.garage, at.lat, at.lon)) spots.push(spot(g.x, g.y, at.lat, at.lon, !!g.invented));
    }
    this.spots = spots;
    this.shown = '';
  }

  /** What the player can spend here, and a bill paid from it. */
  private budget(): number {
    return this.host.budget?.() ?? this.host.game.cash;
  }

  private spend(amount: number): boolean {
    const { game } = this.host;
    if (this.host.spend) return this.host.spend(amount);
    if (game.cash < amount) return false;
    game.cash -= amount;
    game.onSave();
    return true;
  }

  /**
   * The day's fee at a garage of the player's: taken where they can pay it, and said. Where they cannot,
   * said once a day: the cars stay in until it is paid.
   */
  private settle(own: Own): void {
    const now = Date.now();
    const due = feeDue(this.garage, own, now, this.working);
    if (!due) return;
    if (this.budget() >= due && this.spend(due)) {
      this.keep(payFee(this.garage, own, now));
      this.host.toast(T.garageFeePaid(money(due), Math.round(due / FEE)), 'info', 7000);
    } else if (this.short !== dayOf(now)) {
      this.short = dayOf(now);
      this.host.toast(T.garageFeeShort(money(due)), 'bad', 8000);
    }
  }

  /** On the way through a city with a garage of the player's: the day's fee, as rent comes in on a new day. */
  private arrive(dt: number): void {
    const { game } = this.host;
    this.feeT -= dt;
    if (this.feeT > 0) return;
    this.feeT = 2;
    if (!this.world || !this.garage.cars.length || this.host.quiet?.() || this.host.blocked?.() || game.held || !game.landed || game.job || game.order || game.party || game.find) return;
    const [px, py] = game.pos();
    const at = this.world.proj.toLngLat(px, py);
    const own = ownAt(this.garage, at.lat, at.lon);
    if (own) this.settle(own);
  }

  /** The car found for the pump has been handed over: at a garage that is not the player's, the garage is offered. */
  private foundHere(): void {
    const [px, py] = this.host.game.pos();
    const spot = this.spots.find((b) => Math.hypot(b.rx - px, b.ry - py) < OFFER_M) ?? null;
    if (!spot || ownAt(this.garage, spot.lat, spot.lon)) return;
    this.offer = { lat: spot.lat, lon: spot.lon };
    this.offerAt = performance.now() + OFFER_AFTER_S * 1000;
  }

  private offering(): void {
    if (!this.offer || performance.now() < this.offerAt || this.host.quiet?.() || this.host.blocked?.() || this.host.game.held) return;
    const at = this.offer;
    this.offer = null;
    this.offerBuy(at);
  }

  /**
   * The offer to buy a garage, on a card: what it is, what it costs, and the fee. "Not now", or too little
   * money, says that its jobs cannot be taken, and that it will be offered again: the same card, the next
   * time a car is brought here, and from the panel beside it.
   */
  private offerBuy(spot: { lat: number; lon: number }): void {
    const card = this.host.card;
    if (!card || ownAt(this.garage, spot.lat, spot.lon)) return;
    const have = this.budget();
    const can = have >= GARAGE_PRICE;
    card(
      T.garageOfferTitle,
      T.garageOfferText(money(GARAGE_PRICE), feeText(), can ? null : money(have)),
      can ? T.garageOfferYes(money(GARAGE_PRICE)) : T.garageOfferOk,
      can ? T.notNow : '',
      (yes) => {
        if (yes && can && this.buyGarage(spot)) return;
        this.host.toast(can ? T.garageNotNow : T.garageTooDear(money(GARAGE_PRICE - have)), 'info', 9000);
      },
      T.garage,
    );
  }

  /** Buy the garage at this place: the player's one garage of this city from now on. */
  private buyGarage(spot: { lat: number; lon: number }): boolean {
    const r = buyGarage(this.garage, spot.lat, spot.lon, Date.now());
    if (!r || this.budget() < GARAGE_PRICE || !this.spend(GARAGE_PRICE)) return false;
    this.keep(r.garage);
    // the city's other garages are no longer shown
    this.place();
    this.host.toast(T.garageBought, 'good', 9000);
    return true;
  }

  /** The repair shop: the car driven up to the player's own garage is made whole, for nothing. */
  private mend(): void {
    const car = this.host.game.car;
    if (!car || !canKeep(car.kind) || this.customers.has(car) || !makeWhole(car)) return;
    this.host.toast(T.garageRepaired, 'good', 5000);
  }

  /**
   * The garage the player has stopped beside, when nothing else is on: a package on board, a party and a
   * search come first. A run of three does not: between its deliveries the garage is open.
   */
  private spotHere(): Spot | null {
    const { game } = this.host;
    if (!this.world || this.host.quiet?.() || game.held || game.atArrival || game.offersPaused || game.bell || game.speed() >= 1.2) return null;
    const [px, py] = game.pos();
    const spot = this.spots.find((b) => Math.hypot(b.rx - px, b.ry - py) < ROAD_M || Math.hypot(b.x - px, b.y - py) < NEAR_M) ?? null;
    if (!spot) return null;
    // a home of the player's that is nearer than the garage keeps the panel
    const home = this.host.home?.() ?? null;
    return home !== null && home < Math.min(Math.hypot(spot.rx - px, spot.ry - py), Math.hypot(spot.x - px, spot.y - py)) ? null : spot;
  }

  /** The kept car the player sits in, if it is one taken out on this page. */
  private mine(): number {
    const car = this.host.game.car;
    if (car) for (const [id, c] of this.out) if (c === car) return id;
    return 0;
  }

  private look(): void {
    const { game } = this.host;
    const spot = this.spotHere();
    if (!spot) {
      // left: a "Sell" pressed once is forgotten, and the panel goes, unless the homes have drawn a building
      // into it already this step (they look before the garage does)
      // (`up`, not `shown` alone: a fee paid on the way through town empties `shown` while the panel is up)
      if (this.shown || this.up) {
        this.shown = '';
        this.up = false;
        this.sure = 0;
        if (this.panel.querySelector(':scope > b[data-garage]')) {
          this.panel.hidden = true;
          this.panel.replaceChildren();
        }
      }
      return;
    }
    const own = ownAt(this.garage, spot.lat, spot.lon);
    if (!own) {
      // not the player's: for sale, once the pump's car has been brought to a garage
      const met = this.host.met?.() ?? true;
      const shown = `sale ${this.spots.indexOf(spot)} ${met} ${Math.floor(this.budget())} ${!!this.host.job?.open()} ${game.run.over}`;
      if (shown === this.shown) return;
      this.shown = shown;
      this.drawSale(spot, met);
      return;
    }
    // the player's own: the day's fee, and the car driven up made whole
    this.settle(own);
    this.mend();
    // as it is now: a fee just paid has put a new day on it
    const mine = ownAt(this.garage, spot.lat, spot.lon) ?? own;
    const cars = carsOf(this.garage, mine);
    const due = feeDue(this.garage, mine, Date.now(), this.working);
    const car = game.car;
    // what the panel says depends on: the car driven up, the cars kept, the day's fee, a press on "Sell", and whether a bus's paint can be paid
    const shown = `garage ${this.spots.indexOf(spot)} ${car ? `${car.kind}${car.colour}${car.look}` : 'foot'} ${this.mine()} ${cars.map((c) => `${c.id}${c.painted ? 'p' : ''}`).join(',')} ${due} ${this.sure} ${!!this.host.job?.open()} ${game.run.over} ${game.cash >= PAINT_COST} ${this.garage.done} ${this.garage.shown.map((id) => `${id}${game.cash >= special(id).price}`).join(',')} ${this.garage.won.join(',')} ${GEMS.map((g) => gemOpen(g.id, this.skillLevel())).join(',')} ${this.picking} ${this.staff.hires.map((h) => h.car).join(',')} ${this.staff.routes.length} ${this.free().map((f) => f.name).join(',')}`;
    if (shown === this.shown) return;
    this.shown = shown;
    this.draw(spot, cars, due);
  }

  /** The panel's first lines: its title, which marks the panel as the garage's own for when the player leaves. */
  private head(): (text: string, small?: boolean) => HTMLParagraphElement {
    const panel = this.panel;
    this.up = true;
    panel.removeAttribute('data-lot');
    panel.hidden = false;
    panel.replaceChildren();
    const title = document.createElement('b');
    title.textContent = T.garage;
    title.dataset.garage = '1';
    panel.append(title);
    return (text, small = false) => {
      const p = document.createElement('p');
      if (small) p.className = 'small';
      p.textContent = text;
      panel.append(p);
      return p;
    };
  }

  /** A garage that is not the player's: what it is and what it costs, and the way to buy it once it is for sale. */
  private drawSale(spot: Spot, met: boolean): void {
    const line = this.head();
    line(T.garageForSale(money(GARAGE_PRICE), feeText()));
    if (!met) {
      line(T.garageNotYet, true);
      if (this.host.job?.open()) this.runNote();
      this.findButton(spot);
      return;
    }
    const have = this.budget();
    const b = document.createElement('button');
    b.className = 'buy-garage';
    b.textContent = T.garageBuy(money(GARAGE_PRICE));
    b.disabled = have < GARAGE_PRICE;
    b.addEventListener('click', () => this.offerBuy(spot));
    this.panel.append(b);
    if (have < GARAGE_PRICE) line(T.garageShort(money(have), money(GARAGE_PRICE - have)), true);
    line(T.garageNoJobs, true);
    if (this.host.job?.open()) this.runNote();
    this.findButton(spot);
  }

  /**
   * "Find a customer's car", where that job can be begun now: at a garage that is for sale, where it is the
   * way to it, and at one's own, under its car delivery. The car comes back to this garage.
   */
  private findButton(spot: Spot): void {
    const job = this.host.job;
    if (!job?.open()) return;
    const b = document.createElement('button');
    b.className = 'find';
    b.textContent = T.findAtGarage;
    b.addEventListener('click', () => {
      const world = this.world;
      if (!world || this.spotHere() !== spot) return;
      const run = !this.host.game.run.over;
      if (!job.start(world.proj.toLngLat(spot.x, spot.y))) return;
      this.shown = '';
      if (run) this.host.toast(T.garageRunOff, 'info', 6000);
    });
    this.panel.append(b);
  }

  /** On a run of three: one of the garage's jobs ends it, said in the panel above the job. */
  private runNote(): void {
    if (this.host.game.run.over) return;
    const p = document.createElement('p');
    p.className = 'small run';
    p.textContent = T.garageEndsRun;
    this.panel.append(p);
  }

  private draw(spot: Spot, cars: KeptCar[], due: number): void {
    const { game } = this.host;
    const panel = this.panel;
    const line = this.head();
    line(cars.length ? T.garageCars(cars.length, SPOTS, feeText()) : T.garageEmpty(SPOTS, feeText()));
    // the day's fee is not paid: the cars stay in
    if (due) line(T.garageFeeDue(money(due), feeText()), true).classList.add('due');

    // the car driven up: park it, or, if it is a kept one, leave it here
    const car = game.car;
    const mine = this.mine();
    if (car && mine) {
      line(T.garageMine(this.nameOf(this.garage.cars.find((c) => c.id === mine)!)), true);
      const b = document.createElement('button');
      b.textContent = T.garageLeave;
      b.addEventListener('click', () => this.putBack(mine));
      panel.append(b);
    } else if (car && this.customers.has(car)) {
      line(T.garageCustomers, true);
    } else if (car && canKeep(car.kind)) {
      const b = document.createElement('button');
      const full = cars.length >= SPOTS;
      b.textContent = full ? T.garageFull : T.garagePark(isSpecial(car.look) ? car.look : car.kind);
      b.disabled = full;
      b.addEventListener('click', () => this.parkHere(spot));
      panel.append(b);
    } else if (car) {
      line(T.garageOnRails(car.kind as 'tram' | 'train'), true);
    }

    for (const c of cars) {
      if (c.id === mine) continue;
      const row = document.createElement('div');
      row.className = 'kept';
      const dot = document.createElement('i');
      dot.style.background = c.kind === 'police' ? '#f2f2ee' : c.kind === 'bus' && !c.painted ? '#e8b923' : c.colour;
      const name = document.createElement('span');
      name.textContent = T.garageCar(this.nameOf(c));
      // out on a route with a driver: only brought back
      const driver = driverOf(this.staff, c.id);
      if (driver) {
        name.textContent = T.staffWith(T.garageCar(this.nameOf(c)), driver.name);
        const back = document.createElement('button');
        back.className = 'sell';
        back.textContent = T.staffBack;
        back.addEventListener('click', () => this.bringBack(c.id));
        row.classList.add('driven');
        row.append(dot, name, back);
        panel.append(row);
        continue;
      }
      const take = document.createElement('button');
      take.textContent = T.garageTake;
      take.disabled = due > 0;
      take.addEventListener('click', () => this.take(spot, c.id));
      // what else can be done with it: sold; a bus painted first; a police car only given up
      const can = sellable(c);
      const sellB = document.createElement('button');
      sellB.className = 'sell';
      if (can === 'paint') {
        sellB.textContent = T.garagePaint(money(PAINT_COST));
        sellB.disabled = game.cash < PAINT_COST;
        sellB.addEventListener('click', () => this.paint(c.id));
      } else {
        sellB.textContent = can === 'no' ? (this.sure === c.id ? T.garageGiveUpSure : T.garageGiveUp) : this.sure === c.id ? T.garageSellSure(money(priceOf(c))) : T.garageSell(money(priceOf(c)));
        sellB.addEventListener('click', () => this.sellCar(c.id));
      }
      row.append(dot, name, take, sellB);
      panel.append(row);
      this.driverRow(c);
    }
    if (this.host.chapterReady?.()) this.staffLines(cars);
    const others = cars.filter((c) => c.id !== mine);
    if (others.some((c) => c.kind === 'police')) line(T.garagePoliceNote, true);
    if (others.some((c) => isGem(c.special))) line(T.garageGemNote, true);
    if (others.some((c) => sellable(c) === 'paint')) line(T.garageBusNote, true);
    if (cars.length) line(T.garageNeverLost, true);

    // the garage's own job: a customer's car to its owner
    const head = (text: string) => {
      const b = document.createElement('b');
      b.className = 'part';
      b.textContent = text;
      panel.append(b);
    };
    head(T.careJob);
    line(T.careText, true);
    this.runNote();
    const job = document.createElement('button');
    job.className = 'care';
    job.textContent = T.careOffer(money(carePay(careLevel(this.garage.done))));
    job.addEventListener('click', () => this.deliver(spot));
    panel.append(job);
    this.findButton(spot);

    // special cars delivered without a dent: for sale from then on
    if (this.garage.shown.length) head(T.saleHead);
    for (const id of this.garage.shown) {
      const s = special(id);
      const row = document.createElement('div');
      row.className = 'kept sale';
      const dot = document.createElement('i');
      dot.style.background = s.colour;
      const name = document.createElement('span');
      name.textContent = T.garageCar(id);
      const b = document.createElement('button');
      b.className = 'sell';
      b.textContent = T.saleBuy(money(s.price));
      b.disabled = game.cash < s.price || cars.length >= SPOTS;
      b.addEventListener('click', () => this.buyCar(spot, id));
      row.append(dot, name, b);
      panel.append(row);
    }

    // hidden gems: under a cover until driving skill opens them; then a mission of their own wins them, once
    const gems = GEMS.filter((g) => !this.garage.won.includes(g.id));
    if (gems.length) head(T.gemHead);
    for (const g of gems) {
      if (!gemOpen(g.id, this.skillLevel())) {
        line(T.gemHidden(g.level), true);
        continue;
      }
      line(T.gemText(g.id, g.task.what, g.task.n), true);
      const b = document.createElement('button');
      b.className = 'care gem';
      // won, it has to be parked here: so not while the spots are full
      const full = cars.length >= SPOTS;
      b.textContent = full ? T.gemFull : T.gemOffer;
      b.disabled = full;
      b.addEventListener('click', () => this.tryGem(spot, g.id));
      panel.append(b);
    }
  }

  private skillLevel(): number {
    return this.host.skillLevel?.() ?? 1;
  }

  /**
   * A hidden gem's mission: the gem stands by the garage with the player in it, and goes to a ring across
   * town with its near misses done and not a dent. Passed, the car is theirs to bring back and park.
   */
  private tryGem(spot: Spot, id: GemId): void {
    if (this.spotHere() !== spot || this.garage.won.includes(id) || !gemOpen(id, this.skillLevel())) return;
    this.startGem(spot, id);
  }

  /** The gem stands by this garage with the player in it, and its mission is on. False where there is no room or no ring just now. */
  private startGem(spot: Spot, id: GemId): boolean {
    const { game } = this.host;
    const g = gem(id);
    const stand = this.standFor(spot, g.len ?? SPECS[g.kind].len);
    if (!stand) {
      this.host.toast(T.garageNoRoom, 'info', 5000);
      return false;
    }
    const was = this.mine();
    const c = game.startCare({ kind: g.kind, colour: g.colour, top: g.top, acc: g.acc, dent: g.dent, len: g.len, look: g.look }, stand, g.way[0], g.way[1], 0, { ...g.task, home: this.world!.proj.toLngLat(spot.rx, spot.ry) });
    if (!c) {
      this.host.toast(T.careNone, 'info', 5000);
      return false;
    }
    if (was) this.fetch(was);
    this.caring = id;
    this.gemAt = { lat: spot.lat, lon: spot.lon };
    this.gemBack = false;
    this.customers.add(c);
    this.shown = '';
    this.sure = 0;
    this.host.toast(T.gemStart(id, g.task.what, g.task.n), 'info', 10000);
    return true;
  }

  // ------------------------------------------------------------ staff: drivers (`staff.ts`)

  /** a kept car out on a route with a driver: it costs no fee */
  private readonly working = (id: number): boolean => !!driverOf(this.staff, id);

  /** The drivers at work, for tests and add-ons. */
  drivers(): Staff {
    return this.staff;
  }

  /** The routes driven in the home town, newest first: what a driver can work. */
  routes(): Route[] {
    const town = this.host.homeTown?.();
    return town ? routesNear(this.staff, town, CITY_KM) : [];
  }

  private keepStaff(s: Staff): void {
    this.staff = s;
    storeStaff(s);
    this.host.stored?.();
    this.shown = '';
  }

  /** A delivery was made: in the home town, it is kept as a route a driver can work. */
  private noteRoute(r: { from: LngLat; to: LngLat; pay: number }, kind: JobKind, line: [PlaceKind, PlaceKind] | null, fare?: string, stock?: Route['stock']): void {
    const town = this.host.homeTown?.();
    const near = (a: LngLat) => town && kmBetween(a.lat, a.lon, town.lat, town.lon) <= CITY_KM;
    if (!fare && !stock && (!near(r.from) || !near(r.to))) return;
    this.keepStaff(noteRoute(this.staff, { from: { lat: r.from.lat, lon: r.from.lon }, to: { lat: r.to.lat, lon: r.to.lon }, kind, pay: r.pay, at: Date.now(), ...(line ? { line } : {}), ...(fare ? {fare} : {}), ...(stock ? {stock, depot:this.host.depotId?.()} : {}) }));
  }

  /** Only the isolated team preview starts with a proven route and a driver already at work. */
  sampleShift(ride: Fare) {
    if (!teamTrial() || this.staff.hired || this.staff.routes.length) return;
    const who = this.free()[0], car = this.kept()[0];
    if (!who || !car) return;
    this.noteRoute({ from: ride.pick, to: ride.drop, pay: ride.pay }, 'plain', null, ride.destination);
    const route = this.routes()[0];
    if (route) this.hireOn(car, who, route);
  }

  /** Whether a garage of the player's is in the home town: drivers work there, for now. */
  private homeTownGarage(c: KeptCar): boolean {
    const town = this.host.homeTown?.();
    return !!town && kmBetween(c.lat, c.lon, town.lat, town.lon) <= CITY_KM;
  }

  /** Who is free to drive: one from each home in the home town, not at work already. */
  free(): Resident[] {
    return (this.host.people?.() ?? []).filter((p) => !this.staff.hires.some((h) => h.home === p.home));
  }

  /** One employee per home. Check again on tap, even if a stale sheet is still open. */
  choices(c: KeptCar): Route[] {
    if (!this.host.chapterReady?.() || !this.homeTownGarage(c) || this.mine() === c.id || this.working(c.id)) return [];
    return this.routes().filter(r => fits(c.kind,r) && (r.fare ? passengerCar(c) : this.staff.hired > 0) &&
      (!r.depot || r.depot === this.host.depotId?.())).sort((a,b) => Number(!!b.fare)-Number(!!a.fare));
  }

  routeName(r: Route): string {
    if (r.fare) return T.taxi + ' → ' + r.fare;
    if (r.stock) return r.stock === 'in' ? T.supplyLeg : T.sellLeg;
    if (r.line) return T.places[r.line[0]].name+' → '+T.places[r.line[1]].name;
    return {plain:T.jobPlain,supply:T.jobSupply,rush:T.jobRush,clean:T.jobClean}[r.kind];
  }

  describe(r: Route): string {
    const pay = tripPay(r);
    return this.routeName(r)+' · '+metres(routeKm(r)*1000)+' · '+T.wages+' '+money(r.pay-pay)+' · '+T.profit+' '+money(pay);
  }

  reconcile(): void {
    if (!this.staff.hires.length) return;
    const people = this.host.people?.() ?? [];
    const hires = this.staff.hires.flatMap(h => {
      const person = people.find(p => p.home === h.home && p.name === h.name);
      if (!person || (h.tenancy && person.tenancy !== h.tenancy) ||
          !this.kept().some(c => c.id === h.car && fits(c.kind,h.route) && (!h.route.fare || passengerCar(c))) ||
          (h.route.depot && h.route.depot !== this.host.depotId?.())) return [];
      // Older drivers get their current tenancy once. Preserve identity on subsequent ticks.
      return !h.tenancy && person.tenancy ? [{ ...h, tenancy: person.tenancy }] : [h];
    });
    if (hires.length !== this.staff.hires.length || hires.some((h, i) => h !== this.staff.hires[i]))
      this.keepStaff({...this.staff,hires});
  }

  /** Under a kept car: "Give it to a driver", and once pressed, the routes to pick from. */
  private driverRow(c: KeptCar): void {
    if (!this.host.chapterReady?.() || !canDrive(c.kind) || !this.homeTownGarage(c) || this.mine() === c.id) return;
    const who = this.free()[0];
    // a line only with a van (`staff.ts`)
    const routes = this.choices(c);
    if (!who || !routes.length) return;
    const panel = this.panel;
    if (this.picking !== c.id) {
      const b = document.createElement('button');
      b.className = 'staff';
      b.textContent = T.staffGive(who.name);
      b.addEventListener('click', () => {
        this.picking = c.id;
        this.shown = '';
      });
      panel.append(b);
      return;
    }
    const p = document.createElement('p');
    p.className = 'small';
    p.textContent = T.staffPick(who.name);
    panel.append(p);
    for (const r of routes.slice(0, 5)) {
      const b = document.createElement('button');
      b.className = 'staff route';
      b.textContent = this.describe(r);
      b.addEventListener('click', () => this.hireOn(c, who, r));
      panel.append(b);
    }
  }

  /** What the panel says of drivers, under the cars: why none can be hired, or what one brings. */
  private staffLines(cars: KeptCar[]): void {
    const drivable = cars.filter((c) => canDrive(c.kind) && this.homeTownGarage(c) && !this.working(c.id));
    const anyHere = cars.some((c) => this.homeTownGarage(c));
    if (!anyHere) return;
    // before any route is driven in town, nothing: chapter 11's line says what to do (and a garage looks as it did)
    if (!this.routes().length) return;
    const p = document.createElement('p');
    p.className = 'small staff-note';
    if (drivable.length && !this.free().length) p.textContent = T.staffNoOne;
    else if (drivable.length || this.staff.hires.length) p.textContent = T.staffHow;
    else return;
    this.panel.append(p);
  }

  /** A driver is hired: the car leaves its spot for the route. */
  hireOn(c: KeptCar, who: Resident, r: Route): boolean {
    const person = this.free().find(p => p.home === who.home && p.name === who.name && p.tenancy === who.tenancy);
    if (!person || !this.kept().includes(c) || !this.choices(c).includes(r)) return false;
    const next = hire(this.staff, c, who.home, who.name, r, dayOf(Date.now()), person.tenancy);
    if (!next) return false;
    // a car of this one taken out and left about is back in the garage, then on its way
    this.fetch(c.id);
    this.picking = 0;
    this.keepStaff(next);
    this.host.toast(T.staffHired(who.name, money(tripPay(r))), 'good', 7000);
    this.host.report?.('hire', next.hires.at(-1)!);
    this.host.hired?.();
    return true;
  }

  /** A driver is taken off the route: the car is in its spot again. */
  bringBack(id: number): void {
    const h = driverOf(this.staff, id);
    if (!h) return;
    this.keepStaff(release(this.staff, id));
    this.host.report?.('recall', h);
    this.host.toast(T.staffBackSaid(h.name), 'info', 5000);
  }

  /**
   * A driver's car has got to the end of its route while the player plays (`crewUi.ts`): the trip's pay, at
   * once, as far as the day's most allows. What came in.
   */
  trip(car: number): number {
    const { game } = this.host;
    const h = driverOf(this.staff,car);
    if (!h) return 0;
    const level=this.host.depotLevel?.()??1;
    const units=h.route.stock && level>=3 && this.kept().find(c=>c.id===car)?.special==='truck' ? 2 : 1;
    const r = tripDone(this.staff, car, dayOf(Date.now()), Math.max(0,MAX_CASH-game.cash),teamLimit(level),units);
    const got = r.amount;
    if (h.route.stock && !this.host.canShip?.(h.route,got,units)) return 0;
    if (got || h.route.stock === 'in') this.host.report?.('trip', h, got, units);
    if (r.staff !== this.staff) this.keepStaff(r.staff);
    if (got >= 1) {
      game.cash += got;
      game.onSave();
    }
    return got;
  }

  private keep(g: Garage): void {
    this.garage = g;
    storeGarage(g);
    this.host.stored?.();
    this.shown = '';
    this.sure = 0;
  }

  /** How a kept car is named: by its kind, or as the special car it is. */
  private nameOf(c: Make): KeptCar['kind'] | SpecialId {
    return c.special ?? c.kind;
  }

  /** The garage's job: a special car stands by the garage with the player in it, and its owner waits across town. */
  private deliver(spot: Spot): void {
    const { game } = this.host;
    if (this.spotHere() !== spot) return;
    const level = careLevel(this.garage.done);
    const s = careCar(level, this.garage.shown);
    const stand = this.standFor(spot, s.len ?? SPECS[s.kind].len);
    if (!stand) {
      this.host.toast(T.garageNoRoom, 'info', 5000);
      return;
    }
    const [near, far] = careWay(level);
    const was = this.mine();
    const run = !game.run.over;
    const c = game.startCare({ kind: s.kind, colour: s.colour, top: s.top, acc: s.acc, dent: s.dent, len: s.len, look: s.look }, stand, near, far, carePay(level));
    if (!c) {
      this.host.toast(T.careNone, 'info', 5000);
      return;
    }
    // a kept car the player came in goes back in, as when another is taken out
    if (was) this.fetch(was);
    this.caring = s.id;
    this.customers.add(c);
    this.shown = '';
    this.sure = 0;
    this.host.toast(T.careStart(s.id), 'info', 9000);
    if (run) this.host.toast(T.garageRunOff, 'info', 6000);
  }

  /** the garage a gem's mission was begun at: won, the car is brought back there and kept */
  private gemAt: { lat: number; lon: number } | null = null;
  /** the gem of the mission that is on has been won, and is on its way home */
  private gemBack = false;

  /**
   * A car delivery is over: done well, it is one level up and that car is for sale; else nothing is lost.
   * A gem's mission has two ends. `won`, at its ring: the car is the player's, won once, and the same job leads
   * it home. `done`, stopped at the garage: it is parked there and kept. A failed mission can be tried again;
   * a car that was won and did not reach the garage is gone ("lost is lost for now").
   */
  private careOver(e: 'done' | 'dented' | 'lost' | 'late' | 'won', car: Car, cash: number): void {
    const id = this.caring;
    if (isGem(id)) {
      if (e === 'won') {
        // the car is the player's from here. It is written down as won only once it is parked, or lost on
        // the way: a page that is closed or put to sleep on the way home must not cost a gem for good
        this.customers.delete(car);
        this.gemBack = true;
        this.host.toast(T.gemWon(id), 'good', 12000);
        return;
      }
      this.caring = null;
      const at = this.gemAt;
      const back = this.gemBack;
      this.gemAt = null;
      this.gemBack = false;
      if (e === 'done') {
        const g = wonGem(this.garage, id);
        const make = this.makeOf(car);
        const r = at && make ? park(g, make, at.lat, at.lon, Date.now()) : null;
        if (r) {
          this.host.game.remove(car);
          this.keep(r.garage);
          this.host.toast(T.garageParked(id), 'good', 8000);
        } else {
          this.keep(g);
          this.host.toast(T.gemNoSpot, 'info', 9000);
        }
      } else if (back) {
        // won, and wrecked or left behind on the way home: gone for good ("lost is lost for now")
        this.keep(wonGem(this.garage, id));
        this.host.toast(T.gemGone, 'bad', 8000);
      } else this.host.toast(e === 'dented' ? T.gemDented : e === 'late' ? T.gemLate : T.gemLost, 'bad', 7000);
      return;
    }
    this.caring = null;
    if (e === 'done' && id) {
      const first = !this.garage.shown.includes(id);
      this.customers.delete(car);
      this.keep(delivered(this.garage, id));
      this.host.toast(T.careDone(money(cash), first ? id : null), 'good', 8000);
    } else this.host.toast(e === 'dented' ? T.careDented : T.careLost, 'bad', 6000);
  }

  /** Buy a special car that has been delivered: it is kept here from now on. */
  private buyCar(spot: Spot, id: SpecialId): void {
    const { game } = this.host;
    const price = special(id).price;
    if (this.spotHere() !== spot || game.cash < price) return;
    const r = buy(this.garage, id, spot.lat, spot.lon, Date.now());
    if (!r) return;
    game.cash -= price;
    // the cash is kept with the car: the garage is written at once, and the two must not part
    game.onSave();
    this.keep(r.garage);
    this.host.toast(T.saleBought(id), 'good', 7000);
  }

  /** What makes a car in the world the car it is, as the garage keeps it. */
  private makeOf(car: Car): Make | null {
    if (!canKeep(car.kind) || this.customers.has(car)) return null;
    // its paint as #rrggbb, which is how a kept car is read back: an add-on's car may have been given
    // another way of writing it ('#f00', 'red'), and would be dropped on the next visit
    const colour = /^#[0-9a-f]{6}$/i.test(car.colour) ? car.colour : `#${new Color(car.colour).getHexString()}`;
    // a special car is kept as the car it is: its looks and numbers are that car's
    if (isSpecial(car.look)) return { kind: special(car.look).kind, colour, special: car.look };
    const usual = SPECS[car.kind];
    return {
      kind: car.kind,
      colour,
      ...(car.spec.top !== usual.top ? { top: car.spec.top } : {}),
      ...(car.spec.acc !== usual.acc ? { acc: car.spec.acc } : {}),
      ...(car.dent !== 1 ? { dent: car.dent } : {}),
      ...(car.kind === 'bus' && car.painted ? { painted: true } : {}),
      ...(isTrafficLook(car.look) ? { look: car.look } : {}),
    };
  }

  /** Park the car the player sits in: it is kept, and they stand where it stood. */
  private parkHere(spot: Spot): void {
    const { game } = this.host;
    const car = game.car;
    const make = car && this.makeOf(car);
    if (!car || !make || this.spotHere() !== spot || this.mine()) return;
    const r = park(this.garage, make, spot.lat, spot.lon, Date.now());
    if (!r) return;
    game.remove(car);
    this.keep(r.garage);
    this.host.toast(T.garageParked(this.nameOf(make)), 'good', 6000);
  }

  /** A kept car taken out is left at the garage: it goes back in, and the player stands where it stood. */
  private putBack(id: number): void {
    const c = this.out.get(id);
    if (!c || c !== this.host.game.car) return;
    this.host.game.remove(c);
    this.out.delete(id);
    this.shown = '';
  }

  /** The car that stands in the world for a kept one is taken away: it is in the garage again. */
  private fetch(id: number): void {
    const c = this.out.get(id);
    if (c && !c.gone) this.host.game.remove(c);
    this.out.delete(id);
  }

  /**
   * Take a kept car out: it stands on the street by the garage, and the player sits in it. A kept car they
   * came in goes back in; any other car they came in stays where it stands.
   */
  private take(spot: Spot, id: number): void {
    const { game } = this.host;
    const kept = this.garage.cars.find((c) => c.id === id);
    const own = ownAt(this.garage, spot.lat, spot.lon);
    // the day's fee comes first: until it is paid, the cars stay in
    if (!kept || !own || this.spotHere() !== spot || feeDue(this.garage, own, Date.now(), this.working) || driverOf(this.staff, id)) return;
    // wherever it was left, it is here again
    const was = this.mine();
    if (id !== was) this.fetch(id);
    const sp = kept.special ? special(kept.special) : null;
    const stand = this.standFor(spot, sp?.len ?? SPECS[kept.kind].len);
    if (!stand) {
      this.host.toast(T.garageNoRoom, 'info', 5000);
      return;
    }
    const c = sp
      ? game.place(sp.kind, stand.x, stand.y, stand.th, { colour: sp.colour, top: sp.top, acc: sp.acc, dent: sp.dent, len: sp.len, look: sp.look })
      : game.place(kept.kind, stand.x, stand.y, stand.th, { colour: kept.colour, top: kept.top, acc: kept.acc, dent: kept.dent, look: kept.painted ? 'painted' : (kept.look ?? '') });
    game.seat(c);
    if (was) this.fetch(was);
    this.out.set(id, c);
    this.shown = '';
    this.sure = 0;
  }

  /**
   * Sell a kept car, at the second press: its spot is free, and the car that stood for it is gone. A police
   * car is not sold: it is given up the same way, for nothing.
   */
  private sellCar(id: number): void {
    if (this.working(id)) return;
    if (this.sure !== id) {
      this.sure = id;
      return;
    }
    const car = this.garage.cars.find((c) => c.id === id);
    if (!car) return;
    if (sellable(car) === 'no') {
      const g = giveUp(this.garage, id);
      if (!g) return;
      this.fetch(id);
      this.keep(g);
      this.host.toast(T.garageGivenUp, 'info', 5000);
      return;
    }
    const r = sell(this.garage, id);
    if (!r) return;
    if (this.host.game.cash + r.price > MAX_CASH) {
      this.sure = 0;
      this.shown = '';
      this.host.toast(T.garageSaleFull(money(r.price)), 'info', 6000);
      return;
    }
    this.fetch(id);
    this.host.game.cash += r.price;
    this.host.game.onSave();
    this.keep(r.garage);
    this.host.toast(T.garageSold(money(r.price)), 'good', 5000);
  }

  /** New paint for a kept bus, paid in cash: from then on it can be sold. One left about is fetched, to be painted. */
  private paint(id: number): void {
    const { game } = this.host;
    if (game.cash < PAINT_COST) return;
    const r = repaint(this.garage, id);
    if (!r) return;
    this.fetch(id);
    game.cash -= PAINT_COST;
    game.onSave();
    this.keep(r.garage);
    this.host.toast(T.garagePainted, 'good', 5000);
  }

  /**
   * Where a car of this length can stand by the garage: at the kerb or in the lane of its street, at the
   * garage's spot or a little along from it, clear of walls, water and other cars. Null where there is no room.
   */
  private standFor(spot: Spot, len: number): { x: number; y: number; th: number } | null {
    const world = this.world;
    if (!world || spot.line < 0) return null;
    const { game } = this.host;
    const road = world.roads.lines[spot.line];
    const half = len / 2;
    for (let d = 0; d <= STAND_REACH_M; d += 4) {
      for (const s of d ? [spot.s + d, spot.s - d] : [spot.s]) {
        if (s < half || s > road.len - half) continue;
        const p = { line: spot.line, s, dir: 1 as const };
        const [hx, hy] = world.roads.heading(p);
        for (const side of [road.w / 2 + 1, road.w / 4]) {
          const [x, y] = world.roads.lanePoint(p, side);
          const clear = [0, half - 0.8, -(half - 0.8)].every((t) => world.free(x + hx * t, y + hy * t, 1.2));
          const alone = game.cars.every((o) => o.gone || Math.hypot(o.x - x, o.y - y) > half + o.spec.len / 2 + 1.5);
          if (clear && alone) return { x, y, th: Math.atan2(hy, hx) };
        }
      }
    }
    return null;
  }
}
