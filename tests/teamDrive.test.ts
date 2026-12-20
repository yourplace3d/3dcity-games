import { describe, expect, it, vi } from 'vitest';
import { TeamDrive } from '../src/game/teamDrive';
import { RoadNet } from '../src/game/roads';
import { makeProjector } from '../src/geo/projection';
import { T } from '../src/i18n';
import type { Pt } from '../src/geo/polygon';

function fixture() {
  const centre = { lat: 49.45, lon: 11.07 };
  const proj = makeProjector(centre);
  const road = (pts: Pt[]) => ({ kind: 'minor' as const, pts, widthM: 6, bridge: false });
  // The spur brings a corner 100 m away by air almost a kilometre away by road.
  const roads = new RoadNet(
    [
      road([
        [-600, 0],
        [0, 0],
        [500, 0],
        [500, 100],
        [0, 100],
      ]),
    ],
    750,
  );
  const world = {
    proj,
    roads,
    half: 750,
    places: [{ kind: 'restaurant', x: 340, y: 0 }],
    sights: [],
    services: [],
    stops: [],
    banks: [],
    free: () => true,
    inWater: () => false,
    needsRecentre: () => false,
  };
  const driver = {
    car: 1,
    home: 'flat',
    since: '2026-12-20',
    name: 'Anna',
    route: {
      kind: 'plain' as const,
      pay: 120,
      at: 1,
      from: proj.toLngLat(-500, 0),
      to: proj.toLngLat(0, 100),
      fare: 'Long way',
    },
  };
  const partner = { x: 10, y: 0, th: 0, vx: 0, vy: 0, under: false, hp: 100 };
  const garage = { drivers: () => ({ hires: [driver] }), owned: () => [] };
  const crew = {
    vehicle: vi.fn(() => partner),
    waiting: vi.fn(() => false),
    divert: vi.fn((_h: unknown, _at: Pt, _mode?: string) => true),
    resume: vi.fn(),
  };
  const pos: Pt = [0, 0];
  const game = {
    world,
    landed: true,
    held: false,
    heat: 0,
    run: { over: true },
    delivered: 0,
    cash: 80,
    pos: () => pos,
    speed: () => 0,
    car: { hp: 100, kind: 'sedan' },
    me: {},
    teamTarget: null,
    passengerIn: null,
    navigationPoint: () => [260, 0] as Pt,
    ring: () => ({ remove: vi.fn() }),
    ticks: [] as ((dt: number) => void)[],
    actions: [],
    onSound: vi.fn(),
    onSave: vi.fn(),
  };
  const history = { shared: vi.fn() };
  const host = { game, garage, crew, history, record: vi.fn(), toast: vi.fn(), available: () => true };
  const drive = new TeamDrive(host as unknown as ConstructorParameters<typeof TeamDrive>[0]);
  const tick = (dt = 0.05) => game.ticks[0](dt);
  const stop = (p: Pt) => {
    pos[0] = p[0];
    pos[1] = p[1];
  };
  const meet = () => {
    stop(drive.active!.pick);
    crew.waiting.mockReturnValue(true);
    tick();
  };
  return { game, crew, garage, drive, history, driver, partner, tick, stop, meet };
}

describe('TeamDrive in a loaded town', () => {
  it('quotes the arrow and drops a route endpoint where walking wins', () => {
    const { game, drive, driver } = fixture();
    Object.assign(game, { car: null });
    const options = drive.destinations(driver);
    expect(options.some((s) => s.name === 'Long way')).toBe(false);
    expect(options[0]).toMatchObject({ name: T.teamGoal, metres: 260 });
    expect(options[0].seconds).toBeLessThan(260 / 6.2);
  });
  it('uses the tapped curb first, without changing the guide', () => {
    const { game, drive, driver } = fixture();
    Object.assign(game, { car: null });
    expect(drive.destinations(driver, [310, 0])[0].point[0]).toBeCloseTo(310);
    expect(game.navigationPoint()).toEqual([260, 0]);
  });
  it('boards only at the curb and returns to work without paying a lift', () => {
    const { drive, game, driver, crew, history, tick, partner } = fixture();
    Object.assign(game, { car: null });
    expect(drive.start(driver, 'lift', drive.destinations(driver)[0])).toBe(true);
    drive.board();
    expect(game.passengerIn).toBeNull();
    crew.waiting.mockReturnValue(true);
    partner.x = 0;
    tick();
    drive.board();
    expect(game.passengerIn).toBe(partner);
    partner.x = 260;
    tick();
    tick();
    expect(game.passengerIn).toBeNull();
    expect(game.cash).toBe(80);
    expect(history.shared).toHaveBeenCalledWith(driver, 'lift');
    expect(crew.resume).toHaveBeenCalledOnce();
  });
  it.each(['back on shift', 'recalled', 'in a new car'])('pays once after handoff with the driver %s', (change) => {
    const { drive, driver, game, meet, tick, crew, garage, partner, history, stop } = fixture();
    expect(drive.start(driver, 'relay')).toBe(true);
    const drop = drive.active!.drop.point;
    meet();
    expect(crew.resume).toHaveBeenCalledOnce();
    expect(game.cash).toBe(80);
    expect(drive.active?.trip.phase).toBe('finish');
    if (change === 'recalled') garage.drivers = () => ({ hires: [] });
    if (change === 'in a new car') crew.vehicle.mockReturnValue({ ...partner });
    tick();
    expect(drive.active?.trip.phase).toBe('finish');
    expect(game.cash).toBe(80);
    stop(drop);
    tick();
    tick();
    expect(game.cash).toBe(200);
    expect(history.shared).toHaveBeenCalledExactlyOnceWith(driver, 'relay');
    expect(game.onSave).toHaveBeenCalledOnce();
    expect(crew.resume).toHaveBeenCalledOnce();
    expect(game.teamTarget).toBeNull();
  });
  it('still enforces the six-minute deadline after handoff', () => {
    const { drive, driver, game, meet, tick, crew, history } = fixture();
    expect(drive.start(driver, 'relay')).toBe(true);
    meet();
    tick(360);
    expect(drive.active).toBeUndefined();
    expect(history.shared).not.toHaveBeenCalled();
    expect(game.cash).toBe(80);
    expect(crew.resume).toHaveBeenCalledOnce();
  });
  it('picks a separate curb on the approach to the reception and credits both groups once', () => {
    const { drive, driver, crew, game, stop, tick, history } = fixture();
    expect(drive.start(driver, 'wedding')).toBe(true);
    const { pick, drop } = drive.active!;
    const guests = crew.divert.mock.calls[0][1];
    expect(Math.hypot(guests[0] - drop.point[0], guests[1] - drop.point[1])).toBeLessThan(150);
    expect(Math.abs(guests[0] - pick[0])).toBeGreaterThan(19);
    stop(pick);
    tick();
    stop(drop.point);
    tick();
    expect(game.cash).toBe(80);
    crew.waiting.mockReturnValue(true);
    tick();
    expect(crew.divert).toHaveBeenLastCalledWith(driver, drop.point, 'shared');
    tick();
    tick();
    expect(game.cash).toBe(260);
    expect(history.shared).toHaveBeenCalledExactlyOnceWith(driver, 'wedding');
    expect(crew.resume).toHaveBeenCalledOnce();
  });
  it.each([
    'heat',
    'six minutes',
    'another car',
    'recall',
    'world',
    'recovery',
    'menu',
    'other job',
    'wreck',
    'driver gone',
  ])('ends without a reward on %s', (why) => {
    const { drive, driver, game, garage, crew, tick, history } = fixture();
    expect(drive.start(driver, 'relay')).toBe(true);
    switch (why) {
      case 'heat':
        game.heat = 0.1;
        break;
      case 'six minutes':
        tick(359);
        expect(drive.active).toBeDefined();
        tick(1.1);
        break;
      case 'another car':
        game.car = { ...game.car };
        break;
      case 'recall':
        garage.drivers = () => ({ hires: [] });
        break;
      case 'world':
        game.world = { ...game.world };
        break;
      case 'recovery':
        Object.assign(game, { recovering: true });
        break;
      case 'menu':
        drive.cancel();
        break;
      case 'other job':
        Object.assign(game, { order: {} });
        break;
      case 'wreck':
        game.car.hp = 0;
        break;
      case 'driver gone':
        crew.vehicle.mockImplementation(() => null!);
        break;
    }
    tick();
    tick();
    expect(drive.active).toBeUndefined();
    expect(game.teamTarget).toBeNull();
    expect(game.cash).toBe(80);
    expect(history.shared).not.toHaveBeenCalled();
    expect(crew.resume).toHaveBeenCalledTimes(why === 'world' ? 0 : 1);
  });
});
