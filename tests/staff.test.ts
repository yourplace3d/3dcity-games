import { describe, expect, it } from 'vitest';
import { canDrive, DAY_MAX, leftToday, tripDone, driverDay, driverOf, hire, none, noteRoute, payDay, readStaff, release, ROUTES_MAX, routeKm, routesNear, tripPay, tripsOf, WAGE, type Route, type Staff } from '../src/game/staff';
import { buyGarage, FEE, feeDue, park, type Garage, none as noGarage } from '../src/game/garage';
import { JOB_MAX } from '../src/game/services';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';

// Nuremberg: a fuel station and a bakery about 1 km apart; Munich, far away
const NUE = { lat: 49.4521, lon: 11.0767 };
const route = (o: Partial<Route> = {}): Route => ({ from: NUE, to: { lat: 49.4601, lon: 11.0817 }, kind: 'supply', pay: 230, at: 1, ...o });
const MUC = { lat: 48.1372, lon: 11.5755 };
const D1 = '2026-12-03';
const D2 = '2026-12-04';

/** Hired on D1: a sedan (car 1) from one home, a van (car 2) from another. */
function twoDrivers(): Staff {
  let s = hire(none(), { id: 1, kind: 'sedan' }, 'home-a', 'Lena', route(), D1)!;
  s = hire(s, { id: 2, kind: 'van' }, 'home-b', 'Max', route({ pay: 260 }), D1)!;
  return s;
}

describe('staff: routes the player drove', () => {
  it('keeps the last ten, one per route, the newest last, and the pay never above a job\'s most', () => {
    let s = none();
    for (let i = 0; i < ROUTES_MAX + 3; i++) s = noteRoute(s, route({ to: { lat: 49.44 + i * 0.002, lon: 11.07 }, at: i }));
    expect(s.routes).toHaveLength(ROUTES_MAX);
    expect(s.routes.at(-1)!.at).toBe(ROUTES_MAX + 2);
    // the same route driven again replaces the one before
    const again = noteRoute(s, route({ to: s.routes[0].to, at: 99 }));
    expect(again.routes).toHaveLength(ROUTES_MAX);
    expect(again.routes.at(-1)!.at).toBe(99);
    expect(noteRoute(none(), route({ pay: 5000 })).routes[0].pay).toBe(JOB_MAX);
  });

  it('gives those in the home town, newest first', () => {
    let s = noteRoute(none(), route({ at: 1 }));
    s = noteRoute(s, route({ from: MUC, to: { lat: 48.14, lon: 11.58 }, at: 2 }));
    s = noteRoute(s, route({ to: { lat: 49.45, lon: 11.09 }, at: 3 }));
    expect(routesNear(s, NUE, 25).map((r) => r.at)).toEqual([3, 1]);
    expect(routeKm(route())).toBeGreaterThan(0.5);
    expect(routeKm(route())).toBeLessThan(2);
  });
});

describe('staff: drivers', () => {
  it('one driver for a car and one from a home; never a police car', () => {
    const s = twoDrivers();
    expect(s.hires.map((h) => h.name)).toEqual(['Lena', 'Max']);
    expect(s.hired).toBe(2);
    expect(hire(s, { id: 1, kind: 'sedan' }, 'home-c', 'Ana', route(), D1)).toBeNull();
    expect(hire(s, { id: 3, kind: 'sedan' }, 'home-a', 'Lena', route(), D1)).toBeNull();
    expect(hire(none(), { id: 1, kind: 'police' }, 'home-a', 'Lena', route(), D1)).toBeNull();
    expect(canDrive('police')).toBe(false);
    expect(canDrive('bus')).toBe(true);
    expect(driverOf(s, 2)?.name).toBe('Max');
    // taken off the route: the car is free again; hired counts on, for the story
    const back = release(s, 2);
    expect(driverOf(back, 2)).toBeNull();
    expect(back.hired).toBe(2);
    expect(release(back, 2)).toBe(back);
  });

  it('a trip brings the route\'s pay less the wage, in tens; a van or a bus goes twice', () => {
    expect(WAGE).toBe(0.4);
    expect(tripPay(route({ pay: 230 }))).toBe(140);
    expect(tripPay(route({ pay: 260 }))).toBe(160);
    expect(tripsOf('sedan')).toBe(1);
    expect(tripsOf('sport')).toBe(1);
    expect(tripsOf('van')).toBe(2);
    expect(tripsOf('bus')).toBe(2);
    expect(driverDay(twoDrivers().hires[1], 'van')).toBe(320);
  });

  it('pays once a day, from the day after hiring, at most $600 in all', () => {
    const kinds: Record<number, 'sedan' | 'van'> = { 1: 'sedan', 2: 'van' };
    const kindOf = (id: number) => kinds[id] ?? null;
    const s = twoDrivers();
    // hired today: nothing yet, but today counts as paid
    const today = payDay(s, kindOf, D1);
    expect(today.amount).toBe(0);
    expect(today.staff.paid).toBe(D1);
    // the next day: 140 + 2 × 160
    const next = payDay(today.staff, kindOf, D2);
    expect(next.amount).toBe(460);
    expect(next.drivers).toBe(2);
    // once a day
    expect(payDay(next.staff, kindOf, D2).amount).toBe(0);
    // three vans on good routes: the day's most
    let many = none();
    for (let i = 1; i <= 3; i++) many = hire(many, { id: i, kind: 'van' }, `home-${i}`, `P${i}`, route({ pay: 300 }), D1)!;
    expect(payDay(many, () => 'van', D2).amount).toBe(DAY_MAX);
  });

  it('a trip done while one plays pays at once, and with the day\'s pay at most $600 a day in all (the owner: "both")', () => {
    let s = twoDrivers();
    // hired today: their trips pay from now, while the day's pay waits for tomorrow
    let r = tripDone(s, 1, D1);
    expect(r.amount).toBe(140);
    s = r.staff;
    expect(s.earned).toEqual({ day: D1, amount: 140 });
    expect(tripDone(s, 9, D1).amount).toBe(0);
    for (let i = 0; i < 6; i++) s = tripDone(s, 2, D1).staff;
    // 140 + 160 × 6 would be 1,100: the day stops at 600
    expect(s.earned.amount).toBe(DAY_MAX);
    expect(leftToday(s, D1)).toBe(0);
    expect(tripDone(s, 1, D1).amount).toBe(0);
    // the next day starts again: the day's pay first (140 + 2 × 160), then trips up to 600
    const day = payDay(s, (id) => (id === 1 ? 'sedan' : 'van'), D2);
    expect(day.amount).toBe(460);
    r = tripDone(day.staff, 2, D2);
    expect(r.amount).toBe(140);
    expect(leftToday(r.staff, D2)).toBe(0);
  });

  it('lets a driver go whose car was sold or given up', () => {
    const r = payDay(twoDrivers(), (id) => (id === 1 ? 'sedan' : null), D2);
    expect(r.staff.hires.map((h) => h.name)).toEqual(['Lena']);
    expect(r.amount).toBe(140);
  });

  it('is kept in the browser, and nonsense is not', () => {
    const s = payDay(twoDrivers(), () => 'sedan', D2).staff;
    const back = readStaff(JSON.stringify({ v: 1, ...noteRoute(s, route()) }));
    expect(back.hires).toEqual(s.hires);
    expect(back.paid).toBe(D2);
    expect(back.hired).toBe(2);
    expect(back.routes).toHaveLength(1);
    expect(readStaff('nope')).toEqual(none());
    expect(readStaff(null)).toEqual(none());
    // a driver twice on one car, or with no route, is dropped
    const bad = readStaff(JSON.stringify({ hires: [s.hires[0], { ...s.hires[1], car: 1 }, { ...s.hires[1], route: null }], routes: [{ from: 1 }] }));
    expect(bad.hires).toHaveLength(1);
    expect(bad.routes).toEqual([]);
  });
});

describe('staff: the garage', () => {
  it('a car out on a route costs no fee', () => {
    const now = new Date(2026, 11, 4, 12).getTime();
    let g: Garage = buyGarage(noGarage(), NUE.lat, NUE.lon, 0)!.garage;
    g = park(g, { kind: 'sedan', colour: '#c8362e' }, NUE.lat, NUE.lon, 0)!.garage;
    g = park(g, { kind: 'van', colour: '#e8e6df' }, NUE.lat, NUE.lon, 0)!.garage;
    const own = g.owned[0];
    expect(feeDue(g, own, now, undefined, 100)).toBe(200);
    expect(FEE).toBe(0);
    expect(feeDue(g, own, now, (id) => id === g.cars[1].id, 100)).toBe(100);
  });
});

describe('staff: words', () => {
  it('says the same things in English and German', () => {
    for (const t of [en, de]) {
      expect(t.staffRoute('Supply run', '1.2 km', '$140')).toContain('1.2 km');
      expect(t.staffGive('Lena')).toContain('Lena');
      expect(t.staffPaid('$460', 2)).toContain('$460');
      expect(t.staffPaidAlone('$140', 1)).toContain('$140');
      expect(t.chapters).toHaveLength(11);
    }
    expect(en.staffPaid('$460', 2)).toBe(' Your 2 drivers brought $460.');
    expect(en.staffPaid('$140', 1)).toBe(' Your driver brought $140.');
    expect(de.chapters[10]).toBe('Dein erstes Personal');
  });
});
