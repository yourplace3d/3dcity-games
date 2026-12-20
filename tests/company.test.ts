import { describe, expect, it } from 'vitest';
import {
  goodsAt,
  markStage,
  readBook,
  recordFare,
  managedShare,
  propertyTeam,
  localHour,
  DAILY_BONUS,
  wages,
} from '../src/game/company';
import { moveStock, readDepot, type Depot } from '../src/game/depot';
import { fareAt, passengerCar } from '../src/game/taxi';
import { teamLimit, tripDone, hire, fits, none, noteRoute, readStaff, tripPay, type Route } from '../src/game/staff';
import { RoadNet } from '../src/game/roads';
import { makeProjector } from '../src/geo/projection';
import type { World } from '../src/game/world';
import { dayOf } from '../src/game/homes';

const day = dayOf(Date.now());
const home = { lat: 52.52, lon: 13.41 };
const to = { lat: 52.525, lon: 13.414 };
const ride: Route = { from: home, to, at: 1, kind: 'plain', fare: 'Market', pay: 150 };
const depot: Depot = { ...home, home: 'one', level: 1, since: day };

describe('the first employee', () => {
  it('keeps fares when ten parcels and a different return trip have been delivered', () => {
    let s = noteRoute(none(), ride);
    for (let i = 0; i < 13; i++) s = noteRoute(s, { ...ride, to: { ...to, lon: to.lon + i * 0.002 }, fare: undefined });
    s = noteRoute(s, { ...ride, from: to, to: home });
    const back = readStaff(JSON.stringify(s));
    expect(back.routes.filter((r) => r.fare)).toHaveLength(2);
    expect(back.routes.filter((r) => !r.fare)).toHaveLength(10);
    expect(back.routes.at(-1)?.from).toEqual(to);
    expect(fits('sedan', ride)).toBe(true);
    expect(fits('van', ride)).toBe(true);
    expect(passengerCar({ kind: 'van' })).toBe(true);
    expect(passengerCar({ kind: 'van', look: 'boxvan' })).toBe(true);
    expect(passengerCar({ kind: 'van', special: 'truck' })).toBe(false);
    for (const look of ['fire', 'ambulance', 'truck']) expect(passengerCar({kind:'van',look})).toBe(false);
    for (const kind of ['police', 'bus'] as const) expect(fits(kind, ride)).toBe(false);
    expect(passengerCar({ kind: 'sedan', look: 'scooter' })).toBe(false);
    expect(passengerCar(null)).toBe(false);
    expect(hire(none(), {id: 1, kind: 'van'}, 'one', 'Lu', ride, day)?.hired).toBe(1);
    expect(hire(none(), {id: 1, kind: 'sedan', look: 'scooter'}, 'one', 'Lu', ride, day)).toBeNull();
  });
  it('gives a village a connected fare, refuses an empty road graph and skips narrow lanes', () => {
    function town(widthM: number) {
      return {
        half: 750,
        proj: makeProjector(home),
        places: [],
        sights: [],
        free: () => true,
        roads: new RoadNet(
          widthM
            ? [
                {
                  kind: 'minor',
                  pts: [
                    [-600, 0],
                    [600, 0],
                  ],
                  widthM,
                  bridge: false,
                },
              ]
            : [],
          750,
        ),
      } as unknown as World;
    }
    const route = fareAt(town(6), [0, 0], 0);
    expect(route?.metres).toBeGreaterThan(70);
    expect(route?.passenger).toBeTruthy();
    expect(fareAt(town(2), [0, 0], 0)).toBeNull();
    expect(fareAt(town(0), [0, 0], 0)).toBeNull();

    // A dense map can have a whole tile of faraway businesses before the first local one.
    const dense = town(6);
    dense.places.push(...Array.from({length:42}, () => ({kind:'school' as const,x:540,y:0})),
      {kind:'bakery',x:200,y:0}, {kind:'restaurant',x:260,y:0});
    const far = (_: typeof home, p: typeof home) => dense.proj.toLocal(p.lon,p.lat)[0] > 420;
    const shared = fareAt(dense, [0,0], 0, far, 'wedding');
    expect(shared?.metres).toBeCloseTo(228);
  });
  it('expands the fleet limit without erasing today’s earnings or doubling a truck payment', () => {
    expect([1, 2, 3].map(teamLimit)).toEqual([600, 900, 1200]);
    const delivery: Route = { ...ride, stock: 'out', depot: 'one', fare: undefined };
    const s = hire(none(), { id: 1, kind: 'van' }, 'one', 'Lu', delivery, day)!;
    s.earned = { amount: 600, day };
    expect(tripDone(s, 1, day, 1000, teamLimit(1)).amount).toBe(0);
    const trip = tripDone(s, 1, day, 1000, teamLimit(3), 2);
    expect(trip.amount).toBe(180);
    const restored = readStaff(JSON.stringify(trip.staff));
    expect(restored.earned.amount).toBe(780);
    expect(tripDone(restored, 1, day, 25, teamLimit(3), 2).amount).toBe(25);
    expect(tripDone(restored, 1, day, 1000, teamLimit(2), 2).amount).toBe(120);
  });
  it('settles a crate only on the sale and respects a live reservation', () => {
    const full = { ...depot, crates: 4 };
    expect(moveStock(full, 'in')).toBeNull();
    expect(moveStock(depot, 'out')).toBeNull();
    expect(moveStock({ ...full, crates: 3 }, 'in', 'in')).toBeNull();
    const stocked = moveStock(depot, 'in')!;
    expect(moveStock(stocked, 'out', 'out')).toBeNull();
    expect(moveStock(stocked, 'out')?.crates).toBe(0);
    expect(tripPay({ ...ride, fare: undefined, stock: 'in' })).toBe(0);
    expect(tripPay({ ...ride, fare: undefined, stock: 'out' })).toBe(90);
    expect(readDepot(JSON.stringify({ depot: { ...full, level: 2, crates: 1000 } })).depot?.crates).toBe(8);
    expect(readStaff(JSON.stringify({ routes: [{ ...ride, stock: 'in' }] })).routes).toHaveLength(0);
  });
  it('keeps one local observation per milestone and sources goods at the origin', () => {
    const b = readBook(null, day);
    expect(markStage(b, 'pickup', 10)).toBe(true);
    expect(markStage(b, 'pickup', 11)).toBe(false);
    expect(readBook(JSON.stringify(b), '2030-01-03').milestones).toEqual({ pickup: 10 });
    expect(goodsAt(home)).toBe(5);
    expect(goodsAt({ lat: 35.68, lon: 139.69 })).toBe(2);
    expect(goodsAt({ lat: -23.55, lon: -46.63 })).toBe(1);
  });
  it('keeps only records across days with no catch-up wages or bonus', () => {
    const b = readBook('{', day);
    expect([1, 2, 3, 4].map(() => recordFare(b, 'Berlin', 100))).toEqual([0, 0, DAILY_BONUS, 0]);
    recordFare(b, 'Tokyo', 150);
    expect(b.cities).toEqual([
      { name: 'Tokyo', best: 150 },
      { name: 'Berlin', best: 100 },
    ]);
    const next = readBook(JSON.stringify(b), '2030-01-03');
    expect(next.fares).toBe(0);
    expect(next.best).toBe(150);
    expect(next.trips).toBe(0);
    expect(propertyTeam(3, 4)).toBe(0);
    expect(propertyTeam(3, 5)).toBe(1);
    expect(managedShare(0.5, 2)).toBe(0.75);
    expect(wages[1]).toBe(25);
    expect(localHour(150, new Date('2026-12-01T22:00Z'))).toBe(8);
  });
});
