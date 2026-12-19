import { describe, expect, it, vi } from 'vitest';
import { WorkContacts } from '../src/workContacts';
import { homeKey } from '../src/game/events';
import { none, type Route } from '../src/game/staff';
import { en } from '../src/lang/en';

function setup() {
  const home = { id: 'flats', lat: 49.45, lon: 11.07 };
  const tenant = { home: homeKey(home), name: 'Lina', from: 'Lina · your flat' };
  const car = { id: 1, kind: 'sedan' };
  const ride: Route = { from: home, to: { ...home, lat: 49.46 }, at: 1, kind: 'plain', fare: 'Market', pay: 180 };
  const staff = none();
  staff.routes.push(ride);
  const state = { here: true, ready: true, parked: true, dispute: false, bankHint: false };
  const game = { world: {}, run: { over: true }, offersPaused: false, guide: null as object | null };
  const host = {
    game, ready: () => state.ready,
    homes: {
      atHomeTown: () => state.here,
      bankReminderOnly: () => state.bankHint,
      mine: () => ({ homes: [home] }),
      staffPeople: () => [tenant],
      nameOf: () => 'your flat',
      eventNote: () => state.dispute ? 'repair' : '',
    },
    garage: {
      drivers: () => staff, routes: () => staff.routes, kept: () => state.parked ? [car] : [],
      choices: () => staff.routes, routeName: () => 'Taxi → Market', hireOn: vi.fn(),
    },
    depot: { depot: () => ({ depot: null }), request: () => undefined, introduce: vi.fn() },
  };
  const contacts = new WorkContacts(host as unknown as ConstructorParameters<typeof WorkContacts>[0], vi.fn());
  return { contacts, game, host, tenant, car, home, ride, staff, state };
}

describe('Street introductions', () => {
  it('only offers a first shift for a free local tenant, a parked vehicle and a proven fare in chapter 11', () => {
    const { contacts, state, staff, game, ride, host, tenant, car } = setup();
    for (const key of ['ready', 'here', 'parked', 'dispute'] as const) {
      state[key] = !state[key];
      expect(contacts.next()).toBeUndefined();
      state[key] = !state[key];
    }
    staff.routes = [{ ...ride, fare: undefined, kind: 'rush' }];
    expect(contacts.next()).toBeUndefined();
    staff.routes = [ride];
    const shift = contacts.next()!;
    expect(shift.terms).toEqual([180, 72, 108]);
    expect(host.garage.hireOn).not.toHaveBeenCalled();
    game.offersPaused = true;
    expect(shift.valid()).toBe(false);
    expect(contacts.next()).toBeUndefined();
    game.offersPaused = false;
    state.parked = false;
    expect(shift.valid()).toBe(false);
    state.parked = true;
    tenant.name = 'Mia';
    expect(shift.valid()).toBe(false);
    tenant.name = 'Lina';
    expect(shift.valid()).toBe(true);
    shift.accept();
    expect(host.garage.hireOn).toHaveBeenCalledWith(car, tenant, ride);
  });

  it('holds a real, capped receipt behind active work, reports it once and keeps the address optional', () => {
    const { contacts, game, host, tenant, car, home, ride, staff } = setup();
    staff.hired = 1;
    staff.hires.push({ ...tenant, route: ride, car: car.id, since: '2026-12-19' });
    game.offersPaused = true;
    contacts.paid(ride, 7);
    expect(contacts.next()).toBeUndefined();
    game.offersPaused = false;
    const message = contacts.next()!;
    expect(message.sender).toBe('Lina');
    expect(message.title).toContain(en.shiftPaid);
    expect(message.title).toContain('7');
    expect(host.depot.introduce).not.toHaveBeenCalled();
    message.accept();
    expect(host.depot.introduce).toHaveBeenCalledWith(home);
    contacts.paid(ride, 108);
    expect(contacts.next()).toBeUndefined();
  });

  it('drops a queued report when the driver is recalled', () => {
    const { contacts, tenant, car, ride, staff } = setup();
    staff.hired = 1;
    staff.hires.push({ ...tenant, route: ride, car: car.id, since: '2026-12-19' });
    contacts.paid(ride, 108);
    const report = contacts.next()!;
    staff.hires = [];
    expect(report.valid()).toBe(false);
    expect(contacts.next()).toBeUndefined();
  });

  it('lets a receipt coexist with the automatic bank reminder, but waits behind a chosen destination', () => {
    const { contacts, game, state, staff, tenant, car, ride } = setup();
    staff.hired = 1;
    staff.hires.push({ ...tenant, route: ride, car: car.id, since: '2026-12-19' });
    contacts.paid(ride, 108);
    game.guide = { x: 100, y: 200 };
    expect(contacts.next()).toBeUndefined();
    state.bankHint = true;
    const receipt = contacts.next();
    expect(receipt?.kind).toBe('employee');
    state.bankHint = false;
    expect(receipt?.valid()).toBe(false);
    expect(game.guide).toEqual({ x: 100, y: 200 });
  });
});
