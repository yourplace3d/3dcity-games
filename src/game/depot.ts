/**
 * The depot and its orders board (the owner, 6 December 2026, after Kaynak; the plan "Plan: hired drivers and
 * house staff", section "Next: from drivers to a transport company"). This file holds the rules alone, with no
 * screen: `depotUi.ts` shows them in the panel of the home that is the depot.
 *
 * The owner's choices:
 * - "Start with vans maybe building up bigger slowly": orders are van orders. A truck can move two crates at a level-three depot.
 * - A depot is one of the player's own homes (the owner asked "aren't they the same?"): the player names one
 *   home in the home town as the depot. It has one owner then, as every home has since PR 87.
 * - Businesses on the map (the places `cargo.ts` reads: bakeries, cafés, shops ...) post orders at the depot:
 *   carry this from one place to another. The pay goes by distance, never more than `JOB_MAX`.
 * - "Drive it first yourself one time": an order the player has driven becomes a line, which a driver from
 *   one of their homes can work with a van from the garage (`staff.ts`, a route with a `line`).
 * - Separate stock legs connect a supplier and customer through the depot. Each
 *   order records already whether it brings goods in from a supplier or takes them out to a shop (`flow`), while direct orders leave inventory alone.
 *
 * Kept in the browser under `3da-depot`, so saving online carries it along.
 */

import { kmBetween } from './bank';
import { PLACE_KINDS, type PlaceKind } from './cargo';
import { JOB_MAX } from './services';

const STORE = '3da-depot';

/** orders a depot's board has on a day */
export const ORDERS_DAY = 4;
/** the shortest and longest order, as the crow flies (km): one that a driver's van can drive in the part of town loaded */
export const ORDER_MIN_KM = 0.3;
export const ORDER_MAX_KM = 1.2;
/** the pay of an order: a start, and so much for each km as the crow flies, in tens, never more than `JOB_MAX` */
const PAY_START = 60;
const PAY_KM = 160;

/** The places that make goods or send them on: an order from one brings goods in (`flow`). */
const SUPPLIERS: readonly PlaceKind[] = ['bakery', 'butcher', 'hardware', 'florist', 'post', 'books', 'bikes'];

/** Reserve one place or one crate for the player's current job. A cancelled job releases it. */
export function moveStock(d: Depot, flow: 'in' | 'out', reserved?: 'in' | 'out', units = 1): Depot | null {
  const crates = (d.crates ?? 0) + (flow === 'in' ? units : -units);
  if (
    !Number.isInteger(units) ||
    units < 1 ||
    crates < (reserved === 'out' ? 1 : 0) ||
    crates > d.level * 4 - (reserved === 'in' ? 1 : 0)
  )
    return null;
  return { ...d, crates };
}

/** A business on the map, on the earth. */
export interface Business {
  kind: PlaceKind;
  lat: number;
  lon: number;
}

/** One of the board's orders: goods from one business to another, for so much. */
export interface Order {
  /** the day and its number on the board: "2026-12-06/2" */
  id: string;
  from: Business;
  to: Business;
  /** as the crow flies */
  km: number;
  pay: number;
  /**
   * suggested direction: 'in' where it comes from a supplier (goods come into the depot's town),
   * 'out' where it goes to a shop.
   */
  flow: 'in' | 'out';
}

/** The player's depot: one of their homes, by `homeKey`, and where it stands. */
export interface Depot {
  home: string;
  lat: number;
  lon: number;
  /** four spaces per level, up to three levels */
  level: number;
  crates?: number;
  /** the day it was named */
  since: string;
}

export interface DepotState {
  depot: Depot | null;
  /** the day the board's orders are for (YYYY-MM-DD), '' before the first */
  day: string;
  orders: Order[];
  /** the orders of that day already driven */
  done: string[];
  /** orders driven in all: for the story */
  driven: number;
}

export const none = (): DepotState => ({ depot: null, day: '', orders: [], done: [], driven: 0 });

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

function readBusiness(v: unknown): Business | null {
  const b = v as Partial<Business> | null;
  return b &&
    PLACE_KINDS.includes(b.kind as PlaceKind) &&
    num(b.lat) &&
    num(b.lon) &&
    Math.abs(b.lat) <= 90 &&
    Math.abs(b.lon) <= 180
    ? { kind: b.kind as PlaceKind, lat: b.lat, lon: b.lon }
    : null;
}

function readOrder(v: unknown): Order | null {
  const o = v as Partial<Order> | null;
  if (!o || typeof o.id !== 'string' || !o.id || o.id.length > 40) return null;
  const from = readBusiness(o.from);
  const to = readBusiness(o.to);
  if (!from || !to || !num(o.pay) || o.pay < 0) return null;
  return {
    id: o.id,
    from,
    to,
    km: kmOf(from, to),
    pay: Math.min(JOB_MAX, Math.round(o.pay)),
    flow: o.flow === 'in' ? 'in' : 'out',
  };
}

export function readDepot(raw: string | null): DepotState {
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<DepotState> | null;
    if (!k || typeof k !== 'object') return none();
    const d = k.depot as Partial<Depot> | null | undefined;
    const depot =
      d && typeof d.home === 'string' && d.home && num(d.lat) && num(d.lon) && Math.abs(d.lat) <= 90 && Math.abs(d.lon) <= 180
        ? {
            home: d.home.slice(0, 120),
            lat: d.lat,
            lon: d.lon,
            level: d.level === 2 || d.level === 3 ? d.level : 1,
            ...(num(d.crates)
              ? { crates: Math.max(0, Math.min(4 * (d.level === 2 || d.level === 3 ? d.level : 1), Math.floor(d.crates))) }
              : {}),
            since: isDay(d.since) ? d.since : '',
          }
        : null;
    const orders = (Array.isArray(k.orders) ? k.orders : []).flatMap((o) => readOrder(o) ?? []).slice(0, ORDERS_DAY);
    const done = (Array.isArray(k.done) ? k.done : []).filter(
      (id): id is string => typeof id === 'string' && orders.some((o) => o.id === id),
    );
    return {
      depot,
      day: isDay(k.day) ? k.day : '',
      orders,
      done,
      driven: num(k.driven) && k.driven >= 0 ? Math.floor(k.driven) : 0,
    };
  } catch {
    return none();
  }
}

export function loadDepot(): DepotState {
  try {
    return readDepot(localStorage.getItem(STORE));
  } catch {
    return none();
  }
}

export function storeDepot(s: DepotState): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: 1, ...s }));
  } catch {
    /* private window: for this visit only */
  }
}

const kmOf = (a: Business, b: Business): number => kmBetween(a.lat, a.lon, b.lat, b.lon);

/** What an order of this length pays: a start and so much a km, in tens, never more than `JOB_MAX`. */
export const orderPay = (km: number): number => Math.min(JOB_MAX, Math.round((PAY_START + PAY_KM * Math.max(0, km)) / 10) * 10);

/** One of the player's homes is named the depot (one depot for now: naming another moves it there). */
export function nameDepot(s: DepotState, home: string, at: { lat: number; lon: number }, today: string): DepotState {
  if (s.depot?.home === home) return s;
  // the board is the new depot's: its orders are posted again
  return {
    ...s,
    depot: { home, lat: at.lat, lon: at.lon, level: s.depot?.level ?? 1, since: today },
    day: '',
    orders: [],
    done: [],
  };
}

/** A number from a text, the same each time: the board of a day is the same on every visit. */
function seedOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A row of numbers from 0 to 1, from a seed. */
function rowOf(seed: number): () => number {
  let a = seed || 1;
  return () => {
    a = (Math.imul(a ^ (a >>> 15), 1 | a) + 0x6d2b79f5) >>> 0;
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The board's orders for `today`, from the businesses in the part of town loaded around the depot: up to
 * `ORDERS_DAY`, each from one business to another of another kind, between `ORDER_MIN_KM` and `ORDER_MAX_KM`
 * apart, no business twice. The same businesses on the same day give the same orders. Where the board is
 * today's already, it stays as it is.
 */
export function postOrders(s: DepotState, places: readonly Business[], today: string): DepotState {
  if (!s.depot || s.day === today) return s;
  const next = rowOf(seedOf(`${s.depot.home}|${today}`));
  // a business once, for a kind at a spot: the map can have a place twice
  const pool = places.filter((p, i) => places.findIndex((q) => q.kind === p.kind && kmOf(p, q) < 0.03) === i);
  const used = new Set<Business>();
  const orders: Order[] = [];
  for (let tries = 0; tries < 60 && orders.length < ORDERS_DAY && pool.length >= 2; tries++) {
    const from = pool[Math.floor(next() * pool.length)];
    if (used.has(from)) continue;
    const fits = pool.filter(
      (p) => p !== from && !used.has(p) && p.kind !== from.kind && kmOf(from, p) >= ORDER_MIN_KM && kmOf(from, p) <= ORDER_MAX_KM,
    );
    if (!fits.length) {
      used.add(from);
      continue;
    }
    const to = fits[Math.floor(next() * fits.length)];
    used.add(from).add(to);
    const km = kmOf(from, to);
    orders.push({
      id: `${today}/${orders.length + 1}`,
      from,
      to,
      km,
      pay: orderPay(km),
      flow: SUPPLIERS.includes(from.kind) ? 'in' : 'out',
    });
  }
  // nothing to post in this part of town: the board stays empty, and is tried again on the next visit
  if (!orders.length) return s;
  return { ...s, day: today, orders, done: [] };
}

/** An order has been driven: it is off today's board. */
export function drove(s: DepotState, id: string): DepotState {
  if (!s.orders.some((o) => o.id === id) || s.done.includes(id)) return s;
  return { ...s, done: [...s.done, id], driven: s.driven + 1 };
}

/** The orders on the board still to be driven today. */
export const open = (s: DepotState): Order[] => s.orders.filter((o) => !s.done.includes(o.id));
