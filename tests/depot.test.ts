import { describe, expect, it } from 'vitest';
import {
  drove,
  nameDepot,
  none,
  open,
  ORDER_MAX_KM,
  ORDER_MIN_KM,
  ORDERS_DAY,
  orderPay,
  postOrders,
  readDepot,
  type Business,
} from '../src/game/depot';
import { JOB_MAX } from '../src/game/services';
import { fits, hire, none as noStaff, readStaff, type Route } from '../src/game/staff';
import { kmBetween } from '../src/game/bank';

const AT = { lat: 52.52, lon: 13.4 };
/** a business so many metres east and north of AT */
const biz = (kind: Business['kind'], e: number, n: number): Business => ({
  kind,
  lat: AT.lat + n / 111_320,
  lon: AT.lon + e / (111_320 * Math.cos((AT.lat * Math.PI) / 180)),
});
const TOWN: Business[] = [
  biz('bakery', 0, 0),
  biz('cafe', 600, 0),
  biz('butcher', -500, 300),
  biz('supermarket', 200, -600),
  biz('pharmacy', -300, -500),
  biz('florist', 650, 500),
  biz('school', -650, -100),
  biz('bar', 100, 650),
];
const DAY = '2026-12-06';

describe('the depot', () => {
  it('is one of the homes, and naming another moves it and clears its board', () => {
    let s = nameDepot(none(), 'h1', AT, DAY);
    expect(s.depot).toMatchObject({ home: 'h1', level: 1, since: DAY });
    s = postOrders(s, TOWN, DAY);
    expect(s.orders.length).toBeGreaterThan(0);
    expect(nameDepot(s, 'h1', AT, DAY)).toBe(s);
    const moved = nameDepot(s, 'h2', AT, DAY);
    expect(moved.depot?.home).toBe('h2');
    expect(moved.orders).toEqual([]);
    expect(moved.day).toBe('');
  });

  it('posts up to four orders a day, between two kinds of business at a fitting distance, none twice', () => {
    const s = postOrders(nameDepot(none(), 'h1', AT, DAY), TOWN, DAY);
    expect(s.day).toBe(DAY);
    expect(s.orders.length).toBeLessThanOrEqual(ORDERS_DAY);
    expect(s.orders.length).toBeGreaterThanOrEqual(2);
    const seen = new Set<Business>();
    for (const o of s.orders) {
      expect(o.from.kind).not.toBe(o.to.kind);
      const km = kmBetween(o.from.lat, o.from.lon, o.to.lat, o.to.lon);
      expect(km).toBeGreaterThanOrEqual(ORDER_MIN_KM);
      expect(km).toBeLessThanOrEqual(ORDER_MAX_KM);
      expect(o.pay).toBe(orderPay(o.km));
      expect(o.pay).toBeLessThanOrEqual(JOB_MAX);
      expect(seen.has(o.from) || seen.has(o.to)).toBe(false);
      seen.add(o.from).add(o.to);
    }
  });

  it('gives the same board for the same day, keeps it through the day, and a new one the next', () => {
    const named = nameDepot(none(), 'h1', AT, DAY);
    const a = postOrders(named, TOWN, DAY);
    expect(postOrders(named, TOWN, DAY).orders).toEqual(a.orders);
    expect(postOrders(a, TOWN.slice(0, 2), DAY)).toBe(a);
    const b = postOrders(a, TOWN, '2026-12-07');
    expect(b.day).toBe('2026-12-07');
    expect(b.orders.every((o) => o.id.startsWith('2026-12-07/'))).toBe(true);
  });

  it('posts nothing without a depot, or without businesses to post', () => {
    expect(postOrders(none(), TOWN, DAY)).toEqual(none());
    const named = nameDepot(none(), 'h1', AT, DAY);
    expect(postOrders(named, [TOWN[0]], DAY)).toBe(named);
  });

  it('pays by distance, in tens, never more than a job', () => {
    expect(orderPay(0.3)).toBe(110);
    expect(orderPay(1)).toBe(220);
    expect(orderPay(3)).toBe(JOB_MAX);
    expect(orderPay(0.5)).toBeGreaterThan(orderPay(0.4));
  });

  it('records for the stock later whether an order comes from a supplier', () => {
    const s = postOrders(nameDepot(none(), 'h1', AT, DAY), TOWN, DAY);
    for (const o of s.orders)
      expect(o.flow).toBe(
        ['bakery', 'butcher', 'hardware', 'florist', 'post', 'books', 'bikes'].includes(o.from.kind) ? 'in' : 'out',
      );
  });

  it('takes an order driven off the board, once', () => {
    const s = postOrders(nameDepot(none(), 'h1', AT, DAY), TOWN, DAY);
    const id = s.orders[0].id;
    const d = drove(s, id);
    expect(d.done).toEqual([id]);
    expect(d.driven).toBe(1);
    expect(open(d).map((o) => o.id)).not.toContain(id);
    expect(drove(d, id)).toBe(d);
    expect(drove(d, 'nope')).toBe(d);
  });

  it('reads back what it kept, and nothing broken', () => {
    const s = drove(postOrders(nameDepot(none(), 'h1', AT, DAY), TOWN, DAY), `${DAY}/1`);
    expect(readDepot(JSON.stringify(s))).toEqual(s);
    expect(readDepot('nonsense')).toEqual(none());
    expect(
      readDepot(
        JSON.stringify({
          depot: { home: 'h', lat: 99, lon: 0 },
          orders: [{ id: 'x', from: { kind: 'castle', lat: 0, lon: 0 } }],
        }),
      ),
    ).toEqual(none());
  });
});

describe('a line', () => {
  const line: Route = {
    from: AT,
    to: { lat: AT.lat + 0.005, lon: AT.lon },
    kind: 'supply',
    pay: 200,
    at: 1,
    line: ['bakery', 'cafe'],
  };
  it('is worked with a van only', () => {
    expect(fits('van', line)).toBe(true);
    expect(fits('sedan', line)).toBe(false);
    expect(fits('bus', line)).toBe(false);
    expect(fits('sedan', { ...line, line: undefined })).toBe(true);
    expect(hire(noStaff(), { id: 1, kind: 'sedan' }, 'h1', 'Julia', line, DAY)).toBeNull();
    expect(hire(noStaff(), { id: 1, kind: 'van' }, 'h1', 'Julia', line, DAY)?.hires[0].route.line).toEqual(['bakery', 'cafe']);
  });
  it('keeps its kinds of business when kept and read back', () => {
    const s = { ...noStaff(), routes: [line] };
    expect(readStaff(JSON.stringify(s)).routes[0].line).toEqual(['bakery', 'cafe']);
    expect(readStaff(JSON.stringify({ ...s, routes: [{ ...line, line: ['bakery', 'castle'] }] })).routes[0].line).toBeUndefined();
  });
});
