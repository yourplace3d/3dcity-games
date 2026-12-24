import { describe, expect, it, vi } from 'vitest';
import { WorkContacts } from '../src/workContacts';
import { homeKey } from '../src/game/events';
import { none, type Route } from '../src/game/staff';
import { personId } from '../src/game/relationships';
import { en } from '../src/lang/en';

function setup() {
  const home = { id: 'flats', lat: 49.45, lon: 11.07 };
  const tenant = { home: homeKey(home), name: 'Lina', from: 'Lina · your flat' };
  const car = { id: 1, kind: 'sedan' };
  const ride: Route = { from: home, to: { ...home, lat: 49.46 }, at: 1, kind: 'plain', fare: 'Market', pay: 180 };
  const staff = none();
  staff.routes.push(ride);
  const state = { here: true, ready: true, parked: true, dispute: false, bankHint: false, closed: false };
  const game = { world: {}, run: { over: true }, offersPaused: false, guide: null as object | null };
  const host = {
    game, ready: () => state.ready, closed: () => state.closed,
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
      choices: () => staff.routes, routeName: (r: Route) => 'Taxi → ' + r.fare, hireOn: vi.fn(),
    },
    depot: { depot: () => ({ depot: null }), request: () => undefined, introduce: vi.fn() },
  };
  const contacts = new WorkContacts(host as unknown as ConstructorParameters<typeof WorkContacts>[0], vi.fn());
  return { contacts, game, host, tenant, car, home, ride, staff, state };
}

describe('Street introductions', () => {
  it('remembers the passenger and the first line when the list and latest route change', () => {
    const { contacts, host, tenant, ride, staff } = setup();
    contacts.lifted(personId(tenant), ride.fare!);
    host.homes.staffPeople = () => [{...tenant, name:'Lina', home:'another'}, tenant];
    staff.routes.unshift({ ...ride, fare: 'Cinema', at: 2 });
    const job = contacts.next()!;
    expect(job.title).toContain('Market');
    expect(job.body).toContain(en.thanksLift);
    job.accept();
    expect(host.garage.hireOn).toHaveBeenCalledWith(expect.anything(), tenant, ride);
  });

  it('needs three paid taxi trips by the same driver, consent and an active taxi assignment', () => {
    const { contacts, host, tenant, ride, staff, game } = setup();
    const h = { ...tenant, route: ride, car: 1, since: '2026-12-19' };
    staff.hires.push(h);
    staff.hired++;
    contacts.paid(h, 108);
    contacts.next()!.later!();
    contacts.paid(h, 108);
    contacts.paid(h, 0);
    expect(contacts.eligible(h)).toBe(false);
    game.offersPaused = true;
    contacts.paid(h, 1);
    expect(contacts.next()).toBeUndefined();
    game.offersPaused = false;
    const job = contacts.next()!;
    expect(job.kind).toBe('manager');
    job.later!();
    expect(contacts.manager()).toBeUndefined();
    expect(contacts.next()).toBeUndefined();
    contacts.promote(h);
    expect(contacts.manager()).toBe(h);
    expect(job.valid()).toBe(false);
    expect(host.garage.hireOn).not.toHaveBeenCalled();
    staff.hires = [];
    contacts.recalled(h);
    expect(contacts.manager()).toBeUndefined();
    contacts.paid(h, 100);
    const returning = { ...h, car: 2 };
    staff.hires.push(returning);
    expect(contacts.manager()).toBe(returning);
    expect(contacts.history.find(returning)?.net).toBe(217);
    host.homes.staffPeople = () => [];
    expect(contacts.manager()).toBeUndefined();
  });

  it('rechecks the driver, vehicle and uncovered route when the player opens a referral', () => {
    const { contacts, host, tenant, ride, staff, state } = setup();
    const h = { ...tenant, route: ride, car: 3, since: '2026-12-19' };
    const recruit = {...tenant, name:'Joe', home:'other'};
    const route = { ...ride, from: {lat: 49.454, lon: 11.075}, fare: 'Old town', at: 2 };
    host.homes.staffPeople = () => [tenant, recruit];
    staff.routes.push(route);
    staff.hires.push(h);
    staff.hired++;
    for (let i=0; i<3; i++) contacts.paid(h, 108);
    contacts.next()!.accept();
    if (contacts.next()?.kind === 'employee') contacts.next()!.later!();
    const offer = contacts.next()!;
    expect(offer.kind).toBe('dispatch');
    expect(offer.title).toContain('Old town');
    expect(host.garage.hireOn).not.toHaveBeenCalled();
    expect(offer.valid()).toBe(true);
    state.parked = false;
    expect(offer.valid()).toBe(false);
    state.parked = true;
    staff.hires.push({ ...h, name: 'Sam', home: 'B', car: 4, route });
    expect(offer.valid()).toBe(false);
    staff.hires.pop();
    recruit.name = 'Ana';
    expect(offer.valid()).toBe(false);
  });

  it('distinguishes two people even when their cars have the very same route object', () => {
    const { contacts, tenant, car, ride, staff, host } = setup();
    staff.hired = 2;
    const first = { ...tenant, route: ride, car: car.id, since: '2026-12-19' };
    const second = { ...first, name: 'Joel', home: 'other', car: 2 };
    staff.hires.push(first, second);
    host.homes.staffPeople = () => [tenant, { ...second, from: 'Joel' }];
    contacts.paid(second, 90);
    expect(contacts.next()?.sender).toBe('Joel');
  });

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
    contacts.paid(staff.hires[0], 7);
    expect(contacts.next()).toBeUndefined();
    game.offersPaused = false;
    const message = contacts.next()!;
    expect(message.sender).toBe('Lina');
    expect(message.title).toContain(en.shiftPaid);
    expect(message.title).toContain('7');
    expect(host.depot.introduce).not.toHaveBeenCalled();
    message.accept();
    expect(host.depot.introduce).toHaveBeenCalledWith(home);
    contacts.paid(staff.hires[0], 108);
    expect(contacts.next()).toBeUndefined();
  });

  it('drops a queued report when the driver is recalled', () => {
    const { contacts, tenant, car, ride, staff } = setup();
    staff.hired = 1;
    staff.hires.push({ ...tenant, route: ride, car: car.id, since: '2026-12-19' });
    contacts.paid(staff.hires[0], 108);
    const report = contacts.next()!;
    staff.hires = [];
    expect(report.valid()).toBe(false);
    expect(contacts.next()).toBeUndefined();
  });

  it('lets a receipt coexist with the automatic bank reminder, but waits behind a chosen destination', () => {
    const { contacts, game, state, staff, tenant, car, ride } = setup();
    staff.hired = 1;
    staff.hires.push({ ...tenant, route: ride, car: car.id, since: '2026-12-19' });
    contacts.paid(staff.hires[0], 108);
    game.guide = { x: 100, y: 200 };
    expect(contacts.next()).toBeUndefined();
    state.bankHint = true;
    const receipt = contacts.next();
    expect(receipt?.kind).toBe('employee');
    state.bankHint = false;
    expect(receipt?.valid()).toBe(false);
    expect(game.guide).toEqual({ x: 100, y: 200 });
  });

  it('a closed company offers no lift that leads to a first driver, and no depot with the pay', () => {
    const { contacts, tenant, ride, staff, state, game, host } = setup();
    // before chapter 11, in a passenger car and with no fare driven yet: the lift is offered as long as it leads on
    state.ready = false;
    staff.routes.length = 0;
    const look = vi.spyOn(host.garage, 'routes');
    Object.assign(game, { car: { kind: 'sedan' } });
    host.homes.mine = () => ({ homes: [{ id: 'flats', lat: 49.45, lon: 11.07 }], reno: { fixed: 1 } }) as never;
    state.closed = true;
    contacts.next();
    expect(look).not.toHaveBeenCalled();
    // a driver at work still brings the pay
    staff.hires.push({ ...tenant, route: ride, car: 1, since: '2026-12-19' });
    staff.hired++;
    contacts.paid(staff.hires[0], 108);
    state.closed = false;
    expect(contacts.next()!.yes).toBe(en.depotMake);
    state.closed = true;
    const pay = contacts.next()!;
    expect([pay.yes, pay.body]).toEqual([en.gotIt, en.droppedOff]);
    pay.accept();
    expect(host.depot.introduce).not.toHaveBeenCalled();
  });
});
