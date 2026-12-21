import type { Business } from './depot';
import type { Hire, Route } from './staff';
import { PLACE_KINDS } from './cargo';
import { tenantNames } from './names';
import { kmBetween } from './bank';

export const MANAGER_TRIPS = 3;
const KEY = '3da-relationships';
const MAX_PEOPLE = 128;
const MAX_SHOPS = 32;

export type Resident = Pick<Hire, 'home' | 'name' | 'tenancy'>;
export const personId = (p: Resident) => JSON.stringify([p.home, p.tenancy ?? '', p.name]);
export const businessId = (b: Business) => [b.kind, b.lat.toFixed(5), b.lon.toFixed(5)].join('/');
export const sameLine = (a: Pick<Route, 'from' | 'to'>, b: Pick<Route, 'from' | 'to'>) =>
  kmBetween(a.from.lat, a.from.lon, b.from.lat, b.from.lon) < 0.03 &&
  kmBetween(a.to.lat, a.to.lon, b.to.lat, b.to.lon) < 0.03;

export interface Person {
  id: string;
  name: string;
  lift: string;
  fareAt: number;
  hired: number;
  taxi: number;
  deliveries: number;
  net: number;
  // First payment left to read, never money still to credit.
  receipt: number;
  deferred: boolean;
  referrals: number;
  lifts: number;
  relays: number;
  weddings: number;
}

export interface Customer {
  id: string;
  name: string;
  kind: Business['kind'];
  orders: number;
}

const count = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? n : 0;
const text = (s: unknown, limit = 48) => typeof s === 'string' ? s.slice(0, limit) : '';

/** Career totals span days and jobs. Payroll and assignments stay in the garage. */
export class Relationships {
  people: Person[] = [];
  customers: Customer[] = [];
  manager = '';

  constructor(raw: string | null, private changed?: () => void) {
    try {
      const data = JSON.parse(raw ?? 'null');
      if (data?.v !== 1) return;
      if (Array.isArray(data.people)) for (const p of data.people.slice(0, MAX_PEOPLE)) {
        const id = text(p?.id, 300), name = text(p?.name);
        if (!id || !name || this.people.some(x => x.id === id)) continue;
        this.people.push({ id, name, lift: text(p.lift, 64), fareAt: count(p.fareAt), hired: count(p.hired),
          taxi: count(p.taxi), deliveries: count(p.deliveries), net: count(p.net), receipt: count(p.receipt),
          deferred: p.deferred === true, referrals: count(p.referrals),
          lifts: count(p.lifts), relays: count(p.relays), weddings: count(p.weddings) });
      }
      if (this.people.some(p => p.id === data.manager && p.taxi >= MANAGER_TRIPS)) this.manager = data.manager;
      if (Array.isArray(data.customers)) for (const c of data.customers.slice(0, MAX_SHOPS)) {
        if (text(c?.id) && text(c?.name) && PLACE_KINDS.includes(c.kind) && count(c.orders))
          this.customers.push({ id: text(c.id, 100), name: text(c.name), kind: c.kind, orders: count(c.orders) });
      }
    } catch { /* Older and damaged history leaves the actual fleet intact. */ }
  }

  static load(changed?: () => void) {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch { /* unavailable */ }
    return new Relationships(raw, changed);
  }

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, people: this.people, manager: this.manager, customers: this.customers }));
    } catch { /* In memory for this visit. */ }
    this.changed?.();
  }

  find(who: Resident) {
    const id = personId(who);
    return this.people.find(p => p.id === id);
  }

  private remember(who: Resident): Person {
    const old = this.find(who);
    if (old) this.people.splice(this.people.indexOf(old), 1);
    const p = old ?? { id: personId(who), name: who.name, lift: '', fareAt: 0, hired: 0, taxi: 0,
      deliveries: 0, net: 0, receipt: 0, deferred: false, referrals: 0, lifts: 0, relays: 0, weddings: 0 };
    this.people.unshift(p);
    if (this.people.length > MAX_PEOPLE) this.people.splice(this.people.at(-1)?.id === this.manager ? -2 : -1, 1);
    return p;
  }

  lifted(who: Resident, route: Route) {
    if (!route.fare) return;
    const p = this.remember(who);
    p.lift = route.fare;
    p.fareAt = route.at;
    this.save();
  }

  hired(who: Resident) {
    this.remember(who).hired++;
    this.save();
  }

  paid(who: Hire, net: number) {
    if (!count(net)) return;
    const p = this.remember(who);
    p.hired ||= 1; // A driver hired before career records began.
    if (who.route.fare) {
      if (++p.taxi === 1) p.receipt = net;
    } else p.deliveries++;
    p.net += net;
    this.save();
  }

  shared(h: Hire, assignment: 'lift' | 'relay' | 'wedding') {
    const p = this.remember(h);
    p.hired ||= 1;
    if (assignment === 'lift') p.lifts++;
    else if (assignment === 'relay') p.relays++;
    else p.weddings++;
    this.save();
  }

  customer(b: Business): Customer {
    const id = businessId(b);
    return this.customers.find(c => c.id === id) ??
      { id, kind: b.kind, name: tenantNames(b.lat, b.lon, id, 1)[0], orders: 0 };
  }

  delivered(b: Business) {
    const client = this.customer(b);
    client.orders++;
    this.customers = [client, ...this.customers.filter(c => c.id !== client.id)].slice(0, MAX_SHOPS);
    this.save();
  }
}
