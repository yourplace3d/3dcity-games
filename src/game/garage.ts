/**
 * The garage: where cars are kept (the owner, 28 and 29 November 2026; `docs/brainstorm-story.md`, sections
 * 19 to 23). This file holds the rules alone, with no screen; `garageUi.ts` shows it.
 *
 * The owner's rules:
 * - "The saving of cars I would do only in the garage": a car is kept by driving it to a garage and
 *   parking it there.
 * - "Any car you can get hold of can be parked there": a car, a sports car, a van, a police car, a bus,
 *   however it was come by. A tram or a train cannot leave its rails, so it never gets there.
 * - "Instead of it being gone if it's not being parked there after a run": a car once parked stays the
 *   player's. Taken out and left anywhere, or wrecked, it is at the garage again.
 * - "And you can sell it if your spots is full": a kept car can be sold, which frees its spot.
 * - "Police cars don't sell, buses can but need new paint": a police car is kept and driven like any other,
 *   and can only be given up, for nothing; a bus is sold once it has been painted at the garage, which
 *   costs `PAINT_COST`.
 *
 * Since 29 November a garage is bought, and is one place:
 * - "I would make the garage one place per city": the player owns one garage in a city, the one they
 *   bought, and their cars of that city are there and nowhere else. A city is what lies within `CITY_KM`
 *   of that garage. Three spots in it (`SPOTS`).
 * - "I'd say 5000": what it costs (`GARAGE_PRICE`). "It comes with an automatic repair and paint shop that
 *   makes it so expensive that it needs missions to be done and maybe can't be bought immediately."
 * - "A rent per car you park there ... per day like 100": `FEE` for each car kept, for each day the player
 *   comes to that city, as rent is paid for each day they come back; nothing for days away. A car costs
 *   nothing on the day it is parked.
 * - Short of cash (said to the owner, who answered "exactly this"): the cars stay the player's, and stay in
 *   the garage until that day's fee is paid.
 * - "If you load another city and you own a garage there. There's no car in it if you didn't put one
 *   actively": garages are local.
 *
 * Kept in the browser under `3da-garage`, so saving online carries it along.
 */

import { kmBetween } from './bank';
import type { CarKind } from './cars';
import { isTrafficLook, trafficKind, type TrafficLook } from './carBody';
import { dayOf } from './homes';
import { isGem, isSpecial, resale, special, type GemId, type SpecialId } from './specials';

const STORE = '3da-garage';
/** cars a garage keeps, for now */
export const SPOTS = 3;
/** what lies this near a garage of the player's is its city (km): as wide as a home town */
export const CITY_KM = 25;
/** what a garage costs (the owner, 29 November: "I'd say 5000") */
export const GARAGE_PRICE = 5000;
/** Daily parking fee. Cars out on a shift are exempt. */
export const FEE = 100;
/** the most garages owned, and cars kept, in all: far more cities than anyone plays */
const OWNED_MAX = 100;
const CARS_MAX = OWNED_MAX * SPOTS;

/** The kinds of car a garage keeps: all but those on rails. */
export type KeptKind = Exclude<CarKind, 'tram' | 'train'>;
const KINDS: KeptKind[] = ['sedan', 'sport', 'van', 'police', 'bus'];
export const canKeep = (kind: CarKind): kind is KeptKind => (KINDS as CarKind[]).includes(kind);

/** A car as a garage keeps it: its kind and paint, and what makes it a make of its own. */
export interface Make {
  kind: KeptKind;
  /** its paint (#rrggbb) */
  colour: string;
  /** a top speed (m/s) and a pull (m/s²) of its own, where it is no ordinary car of its kind */
  top?: number;
  acc?: number;
  /** how much of a knock becomes damage, where it is not 1 */
  dent?: number;
  /** a bus given new paint at a garage: it shows `colour`, and can be sold */
  painted?: boolean;
  /** a special car (`specials.ts`): its looks and its numbers are that car's, whatever else is kept here */
  special?: SpecialId;
  /** a car of traffic with a body of its own (`carRegions.ts`): a taxi, a pickup, a scooter… kept as it was */
  look?: TrafficLook;
}

export interface KeptCar extends Make {
  /** its number in the garage: never given twice */
  id: number;
  /** its garage: where the garage of the player's stands in which it is kept */
  lat: number;
  lon: number;
  /** when it was parked (ms) */
  at: number;
}

/** A garage of the player's: one for a city. */
export interface Own {
  /** where it stands */
  lat: number;
  lon: number;
  /** when it was bought (ms) */
  at: number;
  /** the calendar day (on this device, YYYY-MM-DD) its fee was last paid for; '' before the first */
  paid: string;
}

export interface Garage {
  /** the garages bought: no two in one city */
  owned: Own[];
  cars: KeptCar[];
  /** the next car's number */
  next: number;
  /** car deliveries done well, in all: the level of the garage's job goes by it (`specials.ts`) */
  done: number;
  /** the special cars delivered without a dent: for sale at the garages from then on */
  shown: SpecialId[];
  /**
   * the hidden gems whose mission has been passed (`specials.ts`): each is won once. One that was not parked
   * after that is gone ("lost is lost for now"), so its mission is not offered again.
   */
  won: GemId[];
}

export const none = (): Garage => ({ owned: [], cars: [], next: 1, done: 0, shown: [], won: [] });

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const place = (lat: unknown, lon: unknown): boolean => num(lat) && num(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

export function readGarage(raw: string | null): Garage {
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<Garage> | null;
    if (!k || typeof k !== 'object' || !Array.isArray(k.cars)) return none();
    const cars: KeptCar[] = [];
    for (const c of k.cars as Array<Partial<KeptCar> | null>) {
      if (!c || !num(c.id) || c.id < 1 || !canKeep(c.kind as CarKind) || typeof c.colour !== 'string' || !/^#[0-9a-f]{6}$/i.test(c.colour)) continue;
      if (!place(c.lat, c.lon) || cars.some((o) => o.id === c.id)) continue;
      cars.push({
        id: Math.floor(c.id),
        kind: c.kind as KeptKind,
        colour: c.colour.toLowerCase(),
        ...(num(c.top) && c.top > 0 && c.top < 100 ? { top: c.top } : {}),
        ...(num(c.acc) && c.acc > 0 && c.acc < 50 ? { acc: c.acc } : {}),
        ...(num(c.dent) && c.dent > 0 && c.dent < 10 ? { dent: c.dent } : {}),
        ...(c.painted === true && c.kind === 'bus' ? { painted: true } : {}),
        ...(isSpecial(c.special) && special(c.special).kind === c.kind ? { special: c.special } : {}),
        ...(isTrafficLook(c.look) && trafficKind(c.look) === c.kind ? { look: c.look } : {}),
        lat: c.lat as number,
        lon: c.lon as number,
        at: num(c.at) ? c.at : 0,
      });
    }
    const kept = cars.slice(-CARS_MAX);
    // the garages bought: no two in one city
    const owned: Own[] = [];
    for (const o of (Array.isArray(k.owned) ? k.owned : []) as Array<Partial<Own> | null>) {
      if (!o || !place(o.lat, o.lon) || owned.length >= OWNED_MAX || owned.some((x) => kmBetween(x.lat, x.lon, o.lat!, o.lon!) <= CITY_KM)) continue;
      owned.push({ lat: o.lat!, lon: o.lon!, at: num(o.at) ? o.at : 0, paid: typeof o.paid === 'string' && /^\d{4}-\d\d-\d\d$/.test(o.paid) ? o.paid : '' });
    }
    // cars kept before garages were bought (the preview of 28 November): the garage they stand in is the
    // player's, for nothing, so that no car is lost
    for (const c of kept) {
      if (!owned.some((o) => o.lat === c.lat && o.lon === c.lon)) owned.push({ lat: c.lat, lon: c.lon, at: c.at, paid: '' });
    }
    const next = Math.max(num(k.next) ? Math.floor(k.next) : 1, ...kept.map((c) => c.id + 1), 1);
    const done = num(k.done) && k.done > 0 ? Math.min(100000, Math.floor(k.done)) : 0;
    // a gem is never for sale: it is won
    const shown = Array.isArray(k.shown) ? [...new Set(k.shown.filter(isSpecial))].filter((id) => !isGem(id)) : [];
    // a gem kept is a gem won, whatever the list says
    const won = [...new Set([...(Array.isArray(k.won) ? k.won.filter(isGem) : []), ...kept.map((c) => c.special).filter(isGem)])];
    return { owned, cars: kept, next, done, shown, won };
  } catch {
    return none();
  }
}

export function loadGarage(): Garage {
  try {
    return readGarage(localStorage.getItem(STORE));
  } catch {
    return none();
  }
}

export function storeGarage(g: Garage): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: 2, ...g }));
  } catch {
    /* private window: for this visit only */
  }
}

/**
 * The player's garage for this place: the one of theirs within `CITY_KM`, the nearest where two cities of
 * theirs lie 25 to 50 km apart. Null where they own none: another city's garage is never this one's (the
 * owner, 29 November: "keep the garages local").
 */
export function ownAt(g: Garage, lat: number, lon: number): Own | null {
  let best: Own | null = null;
  let bestKm = Infinity;
  for (const o of g.owned) {
    const km = kmBetween(o.lat, o.lon, lat, lon);
    if (km <= CITY_KM && km < bestKm) [best, bestKm] = [o, km];
  }
  return best;
}

/**
 * Buy the garage at this place: the player's one garage for its city from now on. Null where they own one
 * in this city already. What it costs is `GARAGE_PRICE`. Its first day is paid for.
 */
export function buyGarage(g: Garage, lat: number, lon: number, now: number): { garage: Garage; own: Own } | null {
  if (ownAt(g, lat, lon) || g.owned.length >= OWNED_MAX) return null;
  const own: Own = { lat, lon, at: now, paid: dayOf(now) };
  return { garage: { ...g, owned: [...g.owned, own] }, own };
}

/** The cars kept in a garage of the player's, in the order they were parked. */
export const carsOf = (g: Garage, own: Own): KeptCar[] => g.cars.filter((c) => c.lat === own.lat && c.lon === own.lon);

/** The cars kept in the player's garage for this place; none where they own no garage there. */
export function carsAt(g: Garage, lat: number, lon: number): KeptCar[] {
  const own = ownAt(g, lat, lon);
  return own ? carsOf(g, own) : [];
}

/** Spots still free in the player's garage for this place; none where they own no garage there. */
export const freeSpots = (g: Garage, lat: number, lon: number): number => (ownAt(g, lat, lon) ? Math.max(0, SPOTS - carsAt(g, lat, lon).length) : 0);

/** Park a car in the player's garage for this place: kept from now on. Null where they own none, or its spots are full. */
export function park(g: Garage, make: Make, lat: number, lon: number, now: number): { garage: Garage; car: KeptCar } | null {
  const own = ownAt(g, lat, lon);
  if (!own || !freeSpots(g, lat, lon) || g.cars.length >= CARS_MAX) return null;
  const car: KeptCar = {
    id: g.next,
    kind: make.kind,
    colour: make.colour.toLowerCase(),
    ...(make.top ? { top: make.top } : {}),
    ...(make.acc ? { acc: make.acc } : {}),
    ...(make.dent && make.dent !== 1 ? { dent: make.dent } : {}),
    ...(make.painted && make.kind === 'bus' ? { painted: true } : {}),
    ...(make.special ? { special: make.special } : {}),
    ...(make.look ? { look: make.look } : {}),
    lat: own.lat,
    lon: own.lon,
    at: now,
  };
  return { garage: { ...g, cars: [...g.cars, car], next: g.next + 1 }, car };
}

/**
 * The fee a garage is owed for today: `FEE` for each car kept there since before today, once for a day the
 * player is in its city. Nothing where today's is paid, nothing for a car parked today, and nothing for
 * days away: like rent, it is counted by the days one comes back. `working`: a car out on a route with a
 * driver, which costs nothing. `fee`: for each car, `FEE` unless given.
 */
export function feeDue(g: Garage, own: Own, now: number, working: (id: number) => boolean = () => false, fee = FEE): number {
  const today = dayOf(now);
  if (own.paid === today) return 0;
  // a car out on a route with a driver costs no fee (`staff.ts`; the owner, 3 December 2026)
  return carsOf(g, own).filter((c) => dayOf(c.at) !== today && !working(c.id)).length * fee;
}

/** Today's fee is paid at a garage: its cars can be taken out again. */
export function payFee(g: Garage, own: Own, now: number): Garage {
  return { ...g, owned: g.owned.map((o) => (o === own ? { ...o, paid: dayOf(now) } : o)) };
}

/**
 * What a kept car sells for (estimates, to tune from play). Little on purpose: no job pays more than $300
 * (`JOB_MAX`; the owner: "with rents there's already too much money involved"), and taking a car to sell
 * it must never be the better job. A police car is not sold at all. A bus sells for $150, which after its
 * paint leaves what an ordinary car brings, so that taking one from its driver earns nothing extra.
 */
const PRICE: Record<KeptKind, number> = { sedan: 100, van: 120, sport: 200, police: 0, bus: 150 };
export const priceOf = (c: Make): number => (c.special ? resale(c.special) : PRICE[c.kind]);

/** A special car as the garage keeps it. */
export function makeOf(id: SpecialId): Make {
  const s = special(id);
  return { kind: s.kind, colour: s.colour, special: id };
}

/** A gem's mission was passed: the car is the player's to park, and the mission is not offered again. */
export function wonGem(g: Garage, id: GemId): Garage {
  return g.won.includes(id) ? g : { ...g, won: [...g.won, id] };
}

/** A car delivery was done well: one more for the job's level, and that car is for sale from now on. */
export function delivered(g: Garage, id: SpecialId): Garage {
  return { ...g, done: g.done + 1, shown: g.shown.includes(id) ? g.shown : [...g.shown, id] };
}

/**
 * Buy a special car that has been delivered: kept in the player's garage for this place, like a car parked
 * there. Null where it is not for sale yet, they own no garage there, or its spots are full. What it costs
 * is `special(id).price`.
 */
export function buy(g: Garage, id: SpecialId, lat: number, lon: number, now: number): { garage: Garage; car: KeptCar } | null {
  return g.shown.includes(id) ? park(g, makeOf(id), lat, lon, now) : null;
}
/** what new paint for a bus costs (an estimate) */
export const PAINT_COST = 50;
/** The paints a bus can get: none of them the yellow of the town's buses. */
export const BUS_PAINTS = ['#c8362e', '#2f6fb5', '#3f8f5a', '#7a3f8f', '#d9703a', '#5fa8b8', '#e8e6df'];

/**
 * Whether a kept car can be sold: `yes`; `paint`, a bus that needs new paint first; `no`, a police car,
 * which can only be given up.
 */
export function sellable(c: Make): 'yes' | 'paint' | 'no' {
  // a hidden gem is not sold (the owner, 29 November: "No it can t be sold"): given up, like a police car
  if (c.kind === 'police' || isGem(c.special)) return 'no';
  return c.kind === 'bus' && !c.painted ? 'paint' : 'yes';
}

/** New paint for a kept bus: one of the bus paints, never the one it has. Null where it is no bus of the garage's. */
export function repaint(g: Garage, id: number, rand = Math.random): { garage: Garage; car: KeptCar } | null {
  const car = g.cars.find((c) => c.id === id);
  if (!car || car.kind !== 'bus') return null;
  const others = BUS_PAINTS.filter((p) => !car.painted || p !== car.colour);
  const next: KeptCar = { ...car, colour: others[Math.min(others.length - 1, Math.floor(rand() * others.length))], painted: true };
  return { garage: { ...g, cars: g.cars.map((c) => (c === car ? next : c)) }, car: next };
}

/** Give a kept car up, for nothing: its spot is free again. Null where there is no such car. */
export function giveUp(g: Garage, id: number): Garage | null {
  return g.cars.some((c) => c.id === id) ? { ...g, cars: g.cars.filter((c) => c.id !== id) } : null;
}

/** Sell a kept car: its spot is free again. Null where there is no such car, or it cannot be sold as it is. */
export function sell(g: Garage, id: number): { garage: Garage; price: number } | null {
  const car = g.cars.find((c) => c.id === id);
  if (!car || sellable(car) !== 'yes') return null;
  return { garage: { ...g, cars: g.cars.filter((c) => c !== car) }, price: priceOf(car) };
}
