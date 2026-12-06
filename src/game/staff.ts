/**
 * Staff: people from the player's homes who work for them (the owner, 3 December 2026: "these hired people
 * could also be staff of the houses you own"; the plan "Plan: hired drivers and house staff"). This file holds
 * the rules alone, with no screen: `garageUi.ts` hires and shows them, `homesUi.ts` pays what they bring.
 *
 * Step 1, drivers:
 * - "Drive it first yourself one time" (the owner's favourite part): a driver works a route the player has
 *   delivered. The last `ROUTES_MAX` deliveries in the home town are kept as routes: where the package came
 *   from, where it went, and the job's own pay (the time left and the driving level's bonus are the player's).
 * - A driver takes a car kept at the player's garage and works one route with it. The car is out on the route
 *   and cannot be taken meanwhile (the owner: "start with no"), and costs no garage fee (the owner: "guess so").
 *   A police car stays the player's alone.
 * - The drivers are the tenants of the player's homes: one from each home, the first name of its tenants.
 * - What they bring (the owner chose "both", 3 December 2026): each trip the route's pay less the driver's
 *   wage. While one plays in the home town, their cars drive their routes, and each trip done pays at once
 *   (`tripDone`). On a day one comes back, a day's trips come with the rent, a van or a bus two (`payDay`),
 *   for a driver hired before that day. All the drivers together bring at most `DAY_MAX` a day, both ways.
 * - Home town only, for now (the owner: "start with home town but long run anywhere").
 *
 * Kept in the browser under `3da-staff`, so saving online carries it along.
 */

import { kmBetween } from './bank';
import type { KeptKind } from './garage';
import { JOB_MAX, type JobKind } from './services';
import { PLACE_KINDS, type PlaceKind } from './cargo';

const STORE = '3da-staff';

/** routes kept: the last deliveries made in the home town */
export const ROUTES_MAX = 10;
/** what a driver keeps of a trip's pay */
export const WAGE = 0.4;
/** what all the drivers bring in a day, at most (an estimate: well under a day of the player's own jobs) */
export const DAY_MAX = 600;
/** two drop-offs this near each other (km) are one place: a route driven again replaces the one before */
const SAME_KM = 0.03;
/** the most drivers there can be: far more than a garage's spots */
const HIRES_MAX = 50;

/** A place on the earth. */
export interface At {
  lat: number;
  lon: number;
}

/** A delivery the player made: a driver can work it. */
export interface Route {
  from: At;
  to: At;
  kind: JobKind;
  /** the job's own pay ($), never more than `JOB_MAX` */
  pay: number;
  /** when it was delivered (ms) */
  at: number;
  /**
   * an order from the depot's board (`depot.ts`), driven once: a line, from one kind of business to another.
   * Only a van works a line (the owner, 6 December 2026: "start with vans").
   */
  line?: [PlaceKind, PlaceKind];
}

/** A driver at work: who, from which home, with which kept car, on which route. */
export interface Hire {
  /** the kept car's number in the garage */
  car: number;
  /** the home they live in, as `homeKey` names it */
  home: string;
  name: string;
  route: Route;
  /** the day they were hired (YYYY-MM-DD): they bring from the day after */
  since: string;
}

export interface Staff {
  routes: Route[];
  hires: Hire[];
  /** the last day (YYYY-MM-DD) the drivers' pay came in; '' before the first */
  paid: string;
  /** drivers ever hired: for the story */
  hired: number;
  /** what the drivers have brought on a day (YYYY-MM-DD), against `DAY_MAX` */
  earned: { day: string; amount: number };
}

export const none = (): Staff => ({ routes: [], hires: [], paid: '', hired: 0, earned: { day: '', amount: 0 } });

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const KINDS: JobKind[] = ['plain', 'supply', 'rush', 'clean'];

function readAt(v: unknown): At | null {
  const a = v as Partial<At> | null;
  return a && num(a.lat) && num(a.lon) && Math.abs(a.lat) <= 90 && Math.abs(a.lon) <= 180 ? { lat: a.lat, lon: a.lon } : null;
}

function readRoute(v: unknown): Route | null {
  const r = v as Partial<Route> | null;
  if (!r || typeof r !== 'object') return null;
  const from = readAt(r.from);
  const to = readAt(r.to);
  if (!from || !to || !KINDS.includes(r.kind as JobKind) || !num(r.pay) || r.pay < 0) return null;
  const line = Array.isArray(r.line) && r.line.length === 2 && r.line.every((k) => PLACE_KINDS.includes(k)) ? { line: [r.line[0], r.line[1]] as [PlaceKind, PlaceKind] } : {};
  return { from, to, kind: r.kind as JobKind, pay: Math.min(JOB_MAX, Math.round(r.pay)), at: num(r.at) ? r.at : 0, ...line };
}

export function readStaff(raw: string | null): Staff {
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<Staff> | null;
    if (!k || typeof k !== 'object') return none();
    const routes = (Array.isArray(k.routes) ? k.routes : []).flatMap((r) => readRoute(r) ?? []).slice(-ROUTES_MAX);
    const hires: Hire[] = [];
    for (const h of (Array.isArray(k.hires) ? k.hires : []) as Array<Partial<Hire> | null>) {
      const route = readRoute(h?.route);
      if (!h || !route || !num(h.car) || h.car < 1 || typeof h.home !== 'string' || !h.home || typeof h.name !== 'string' || !h.name || !isDay(h.since)) continue;
      // one driver for a car, and one from a home
      if (hires.some((o) => o.car === h.car || o.home === h.home) || hires.length >= HIRES_MAX) continue;
      hires.push({ car: Math.floor(h.car), home: h.home.slice(0, 120), name: h.name.slice(0, 40), route, since: h.since });
    }
    const hired = num(k.hired) && k.hired >= 0 ? Math.max(Math.floor(k.hired), hires.length) : hires.length;
    const e = (k.earned ?? {}) as Partial<Staff['earned']>;
    const earned = isDay(e.day) && num(e.amount) && e.amount >= 0 ? { day: e.day, amount: Math.min(DAY_MAX, Math.round(e.amount)) } : { day: '', amount: 0 };
    return { routes, hires, paid: isDay(k.paid) ? k.paid : '', hired, earned };
  } catch {
    return none();
  }
}

export function loadStaff(): Staff {
  try {
    return readStaff(localStorage.getItem(STORE));
  } catch {
    return none();
  }
}

export function storeStaff(s: Staff): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: 1, ...s }));
  } catch {
    /* private window: for this visit only */
  }
}

/** How long a route is, as the crow flies (km). */
export const routeKm = (r: Route): number => kmBetween(r.from.lat, r.from.lon, r.to.lat, r.to.lon);

/**
 * A delivery was made: kept as a route. One to the same drop-off from the same place replaces the one before,
 * so the list is of different routes, the newest last.
 */
export function noteRoute(s: Staff, r: Route): Staff {
  const route: Route = { ...r, pay: Math.min(JOB_MAX, Math.max(0, Math.round(r.pay))) };
  const same = (o: Route) => kmBetween(o.from.lat, o.from.lon, route.from.lat, route.from.lon) < SAME_KM && kmBetween(o.to.lat, o.to.lon, route.to.lat, route.to.lon) < SAME_KM;
  return { ...s, routes: [...s.routes.filter((o) => !same(o)), route].slice(-ROUTES_MAX) };
}

/** The routes kept within `km` of a place (the home town), newest first. */
export function routesNear(s: Staff, at: At, km: number): Route[] {
  return s.routes.filter((r) => kmBetween(r.from.lat, r.from.lon, at.lat, at.lon) <= km && kmBetween(r.to.lat, r.to.lon, at.lat, at.lon) <= km).reverse();
}

/** Whether a kind of kept car can be given to a driver: all but a police car. */
export const canDrive = (kind: KeptKind): boolean => kind !== 'police';

/** Whether a kept car of this kind can work this route: a line only with a van. */
export const fits = (kind: KeptKind, r: Route): boolean => canDrive(kind) && (!r.line || kind === 'van');

/** Trips a car makes on its route in a day: a van or a bus carries more, so it goes twice. */
export const tripsOf = (kind: KeptKind): number => (kind === 'van' || kind === 'bus' ? 2 : 1);

/** What one trip brings the player: the route's pay less the driver's wage, in tens. */
export const tripPay = (r: Route): number => Math.round((Math.min(JOB_MAX, r.pay) * (1 - WAGE)) / 10) * 10;

/** What a driver brings in a day with a car of this kind, before the day's cap. */
export const driverDay = (h: Hire, kind: KeptKind): number => tripPay(h.route) * tripsOf(kind);

/** The driver of a kept car, if it is out on a route. */
export const driverOf = (s: Staff, car: number): Hire | null => s.hires.find((h) => h.car === car) ?? null;

/**
 * A driver is hired: from `home`, with the kept car `car`, on `route`. Null where that car or that home has a
 * driver already, or the car is one a driver cannot take.
 */
export function hire(s: Staff, car: { id: number; kind: KeptKind }, home: string, name: string, route: Route, today: string): Staff | null {
  if (!fits(car.kind, route) || driverOf(s, car.id) || s.hires.some((h) => h.home === home) || s.hires.length >= HIRES_MAX) return null;
  return { ...s, hires: [...s.hires, { car: car.id, home, name, route, since: today }], hired: s.hired + 1 };
}

/** A driver is taken off their route: the car is back in its spot. */
export function release(s: Staff, car: number): Staff {
  return driverOf(s, car) ? { ...s, hires: s.hires.filter((h) => h.car !== car) } : s;
}

/** What the drivers may still bring today, under `DAY_MAX`. */
export const leftToday = (s: Staff, today: string): number => DAY_MAX - (s.earned.day === today ? s.earned.amount : 0);

/** `amount` more brought today, as far as the day's most allows: what is kept, and what was brought. */
function bring(s: Staff, amount: number, today: string): { staff: Staff; amount: number } {
  const got = Math.max(0, Math.min(amount, leftToday(s, today)));
  const before = s.earned.day === today ? s.earned.amount : 0;
  return { staff: { ...s, earned: { day: today, amount: before + got } }, amount: got };
}

/**
 * A driver has done a trip on their route while the player plays: its pay, at once, as far as the day's most
 * allows. Nothing for a car with no driver.
 */
export function tripDone(s: Staff, car: number, today: string): { staff: Staff; amount: number } {
  const h = driverOf(s, car);
  return h ? bring(s, tripPay(h.route), today) : { staff: s, amount: 0 };
}

/**
 * The drivers' pay for a day one comes back, once: a day's trips for each driver hired before today, with a car
 * that is still kept (`kindOf` names it, or null where it was sold or given up: that driver is let go), at most
 * what is left of `DAY_MAX`. Nothing where today's has come already.
 */
export function payDay(s: Staff, kindOf: (car: number) => KeptKind | null, today: string): { staff: Staff; amount: number; drivers: number } {
  if (s.paid === today) return { staff: s, amount: 0, drivers: 0 };
  const hires = s.hires.filter((h) => kindOf(h.car) !== null);
  let sum = 0;
  let drivers = 0;
  for (const h of hires) {
    if (h.since >= today) continue;
    sum += driverDay(h, kindOf(h.car)!);
    drivers++;
  }
  const r = bring({ ...s, hires, paid: today }, sum, today);
  return { staff: r.staff, amount: r.amount, drivers };
}
