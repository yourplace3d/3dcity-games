import { describe, expect, it, vi } from 'vitest';
import { TeamDrive } from '../src/game/teamDrive';
import { liftWalk } from '../src/game/liftWalk';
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
    free: (_x: number, _y: number) => true,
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
  it('counts the diversion to a bridge and falls back conservatively if no walk is found', () => {
    const bank = (_x: number, y: number) => y < 25 || y > 45;
    const bridge = (x: number, y: number) => bank(x, y) || (x >= 75 && x <= 85);
    expect(liftWalk({ free: bridge }, [0, 0])([0, 80])).toBeGreaterThan(150);
    expect(liftWalk({ free: bank }, [0, 0])([0, 80])).toBe(80);
  });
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
  it('offers the arrow around a block, but leaves it out when there is a walking shortcut', () => {
    const { game, driver, drive } = fixture();
    Object.assign(game, { car: null });
    game.world.roads = new RoadNet(
      [
        {
          kind: 'minor',
          pts: [
            [0, 0],
            [90, 0],
            [90, 100],
            [0, 100],
          ],
          widthM: 6,
          bridge: false,
        },
      ],
      750,
    );
    game.navigationPoint = () => [0, 100];
    const block = (x: number, y: number) => Math.abs(x) >= 80 || y < 8 || y > 92;
    game.world.free = block;
    const stop = drive.destinations(driver)[0];
    expect(stop).toMatchObject({ name: T.teamGoal, metres: 280 });
    expect(stop.walk).toBeGreaterThan(stop.wait + stop.seconds);
    expect(stop.walk).toBeLessThan(280 / 6.2);
    game.world.free = (x, y) => block(x, y) || Math.abs(x) < 2;
    expect(drive.destinations(driver).some((s) => s.name === T.teamGoal)).toBe(false);
  });
  it('includes the driver approach and declines even a fast ride if the taxi is too far away', () => {
    const { game, drive, driver, partner, crew } = fixture();
    Object.assign(game, { car: null });
    const offer = drive.destinations(driver)[0];
    partner.x = -500;
    expect(drive.destinations(driver).some((s) => s.name === T.teamGoal)).toBe(false);
    expect(drive.start(driver, 'lift', offer)).toBe(false);
    expect(crew.divert).not.toHaveBeenCalled();
  });
  it('looks beyond a cluster of short detours for a useful lift', () => {
    const { game, drive, driver } = fixture();
    Object.assign(game, { car: null, navigationPoint: () => null });
    game.world.places = Array.from({ length: 28 }, (_, i) => ({
      kind: 'restaurant',
      x: 80 + i * 13,
      y: 100,
    }));
    game.world.places.push({ kind: 'restaurant', x: 480, y: 0 });
    expect(drive.destinations(driver).some((s) => s.point[0] === 480)).toBe(true);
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
  it('releases the driver at handoff and pays only once at delivery', () => {
    const { drive, driver, game, meet, tick, crew, history, stop } = fixture();
    expect(drive.start(driver, 'relay')).toBe(true);
    const drop = drive.active!.drop.point;
    meet();
    expect(crew.resume).toHaveBeenCalledOnce();
    expect(game.cash).toBe(80);
    expect(drive.active?.trip.phase).toBe('finish');
    stop(drop);
    tick();
    tick();
    expect(game.cash).toBe(200);
    expect(history.shared).toHaveBeenCalledExactlyOnceWith(driver, 'relay');
    expect(game.onSave).toHaveBeenCalledOnce();
    expect(crew.resume).toHaveBeenCalledOnce();
    expect(game.teamTarget).toBeNull();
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
