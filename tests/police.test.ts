import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { Game, rammedPolice, type Job } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { RoadNet } from '../src/game/roads';
import { Solids } from '../src/game/solids';
import { World } from '../src/game/world';
import { T } from '../src/i18n';

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();
  return {
    ...actual,
    WebGLRenderer: class {
      shadowMap = {};
      setPixelRatio() {}
      setSize() {}
      getContext() { return { MAX_TEXTURE_SIZE: 0, getParameter: () => 4096 }; }
      render() {}
    },
  };
});

/** One wide street from west to east through an empty square, for the whole game to be stepped on. */
function street(): World {
  const w = Object.assign(Object.create(World.prototype), {
    half: 750,
    centre: { lat: 50, lon: 10 },
    model: { group: new Group(), overlay: { snow: false }, repaint() {}, dispose() {} },
    roads: new RoadNet([{ kind: 'primary', pts: [[-700, 0], [700, 0]], widthM: 12, bridge: false }], 750),
    solids: new Solids([]),
    proj: { toLocal: (lon: number, lat: number): [number, number] => [lon, lat], toLngLat: (x: number, y: number) => ({ lon: x, lat: y }) },
    water: { at: () => false },
    streams: { at: () => false },
    roofs: { over: () => false, overNear: () => false },
    tunnels: { any: false, step() {} },
    stops: [], services: [], sights: [], places: [], banks: [], garages: [], food: [], buildings: [], lots: [], reserved: [], streetNames: [], marks: [],
  }) as World;
  Object.assign(w, { groundY: () => 0, needsRecentre: () => null, dispose: () => undefined });
  return w;
}

interface Inside {
  parkCars: () => void;
  spawnTraffic: () => null;
  spawnPerson: () => void;
  descent: number;
  heat: number;
  addCar: (kind: string, x: number, y: number, th: number) => Car;
}
const inside = (g: Game): Inside => g as unknown as Inside;

async function onFoot(x: number, y: number): Promise<Game> {
  vi.spyOn(World, 'load').mockResolvedValue(street());
  const g = new Game({ clientWidth: 1280, clientHeight: 800 } as HTMLCanvasElement, false);
  inside(g).parkCars = () => undefined;
  g.render = false;
  await g.start({ lon: x, lat: y });
  Object.assign(inside(g), { spawnTraffic: () => null, spawnPerson: () => undefined, descent: 0 });
  return g;
}

/** The game on that street with nobody else about: the player in a car at (x, y) heading east at `v` m/s. */
async function driving(x: number, y: number, v: number): Promise<{ g: Game; car: Car; said: string[] }> {
  const g = await onFoot(x, y);
  for (const c of g.cars.splice(0)) c.gone = true;
  const said: string[] = [];
  g.onToast = (t) => said.push(t);
  const car = inside(g).addCar('sedan', x, y, 0);
  g.seat(car);
  car.vx = v;
  return { g, car, said };
}

const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
const run = (g: Game, seconds: number, input = idle): void => {
  for (let i = 0; i < seconds * 60; i++) g.update(1 / 60, input);
};

beforeEach(() => {
  vi.stubGlobal('navigator', { webdriver: true });
  vi.stubGlobal('location', { search: '?try=nosnow' });
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('ResizeObserver', class { observe() {} });
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the starting car', () => {
  it('keeps offers away through the walk back and Get in, then releases them once', async () => {
    const g = await onFoot(0, 0);
    g.markStart = true;
    const start = g.pos();
    const parked = g.cars[0];
    expect(g.atArrival).toBe(true);
    expect(g.atRecovery).toBe(false);
    g.me.x += 11;
    run(g, .3);
    expect(g.atArrival).toBe(true);
    [g.me.x, g.me.y] = start;
    const closer = inside(g).addCar('police', ...start, 0);
    closer.driver = 'cop';
    g.action();
    expect(g.car).toBe(parked);
    expect(g.heat).toBe(0);
    g.markStart = false;
    g.remove(closer);
    run(g, 1);
    expect(g.atArrival).toBe(true);
    run(g, 3, { ...idle, throttle: 1 });
    expect(g.atArrival).toBe(false);
    [parked.x, parked.y] = start;
    run(g, .1);
    expect(g.atArrival).toBe(false);
  });

  it('follows a relocated starting car and lets an unguided player walk away', async () => {
    const g = await onFoot(0, 0);
    g.moveStart({ line: 0, s: 910, dir: 1 });
    run(g, .3);
    expect(g.atArrival).toBe(true);
    run(g, 3, { ...idle, moveX: 1 });
    expect(g.atArrival).toBe(false);
  });
});

describe('who rammed whom', () => {
  it('not in a chase: driving into a patrol car is ramming it, as it always was', () => {
    expect(rammedPolice(20, 0, false)).toBe(true);
    // head on with one on its round, in its own lane
    expect(rammedPolice(15, 12, false)).toBe(true);
    // rolling into it at a walking pace is not
    expect(rammedPolice(3, 0, false)).toBe(false);
  });

  it('in a chase: a patrol car that drives into the player is its own doing', () => {
    // head on, both at speed (as measured: the player at 90 km/h, the patrol car at 97)
    expect(rammedPolice(25, 27, true)).toBe(false);
    expect(rammedPolice(20, 12, true)).toBe(false);
    // one that stands across the road, crosses, creeps or drives away is rammed
    expect(rammedPolice(20, 0, true)).toBe(true);
    expect(rammedPolice(25, 5, true)).toBe(true);
    expect(rammedPolice(15, -8, true)).toBe(true);
  });
});

describe('a crash with a patrol car, the whole game stepped', () => {
  it('chased with two badges, keeping to the lane: a patrol car that comes head on adds no badge', async () => {
    const { g, car, said } = await driving(-150, -1.5, 20);
    const cop = inside(g).addCar('police', 50, 1.5, Math.PI);
    cop.driver = 'cop';
    cop.vx = -15;
    Object.assign(g, { copT: 1e6 }); // the test's patrol car is the only one
    inside(g).heat = 2;
    let hit = false;
    for (let i = 0; i < 8 * 60 && !hit; i++) {
      g.update(1 / 60, { ...idle, throttle: 1 });
      hit = car.knock > 2.5;
    }
    // they did meet, hard
    expect(hit).toBe(true);
    expect(car.hp).toBeLessThan(90);
    expect(said).not.toContain(T.rammedPolice);
    expect(g.hud().heat).toBe(2);
  });

  it('driving into the back of a patrol car on its round is ramming it: a badge', async () => {
    const { g, said } = await driving(-80, -1.5, 20);
    const cop = inside(g).addCar('police', 0, -1.5, 0);
    cop.driver = 'cop';
    cop.vx = 3;
    // it drives on along the street, as traffic does: caught up with at full speed
    run(g, 12, { ...idle, throttle: 1 });
    expect(said).toContain(T.rammedPolice);
    expect(g.hud().heat).toBeGreaterThanOrEqual(1);
  });
});

describe('caught by the police', () => {
  /** stopped in a chase with a patrol car right behind, $1,000 in the pocket; `load`: a package on board */
  async function caught(load: boolean): Promise<{ g: Game; said: string[]; flashed: string[] }> {
    const { g, said } = await driving(0, -1.5, 0);
    const flashed: string[] = [];
    g.onFlash = (t) => flashed.push(t);
    g.cash = 1000;
    if (load) g.job = { to: { at: { lon: 300, lat: 0 }, mesh: new Group(), colour: '#ffd400' }, metres: 300, left: 60, pay: 100, kind: 'plain', hp0: 100 } as Job;
    const cop = inside(g).addCar('police', -7, -1.5, 0);
    cop.driver = 'cop';
    // a moment before the patrol car has stood by long enough: the game's own rule then takes it from there
    Object.assign(inside(g), { heat: 1, caughtT: 1.25 });
    run(g, 0.2);
    return { g, said, flashed };
  }

  it('the fine in the middle, and under it that the load is gone and where the player is now', async () => {
    const { g, said, flashed } = await caught(true);
    expect(flashed).toEqual(['Caught!  −$250']);
    expect(g.job).toBeNull();
    expect(g.car).toBeNull();
    expect(said).toContain('Your load is gone, and you are on foot a few streets away. Take the car beside you.');
    // and a car does stand there
    expect(g.cars.some((c) => c.driver === 'none' && !c.gone && Math.hypot(c.x - g.me.x, c.y - g.me.y) < 8)).toBe(true);
  });

  it('with nothing on board it does not speak of a load', async () => {
    const { said, flashed } = await caught(false);
    expect(flashed).toEqual(['Caught!  −$250']);
    expect(said).toContain('You are on foot a few streets away. Take the car beside you.');
  });

  it('keeps the replacement visible through Get in, then restores nearby offers after driving away', async () => {
    const { g } = await caught(true);
    expect(g.atRecovery).toBe(true);
    expect(g.shot()).toMatchObject({ x: g.me.x, y: g.me.y });
    expect(g.hud().hint).not.toBe(T.hintGetIn);
    run(g, 2);
    expect(g.hud().hint).toBe(T.hintGetIn);
    const ring = (g as unknown as { startMesh: Group }).startMesh;
    expect(ring.visible).toBe(true);
    const closer = inside(g).addCar('police', g.me.x, g.me.y, 0);
    closer.driver = 'cop';
    g.action();
    expect(g.car?.kind).toBe('sedan');
    expect(g.hud().heat).toBe(0);
    g.remove(closer);
    run(g, 1);
    expect(ring.visible).toBe(false);
    expect(g.atRecovery).toBe(true);
    run(g, 3, { ...idle, throttle: 1 });
    expect(g.atRecovery).toBe(false);
  });

  it('also clears the stop on foot and does not reactivate it when walking back', async () => {
    const { g } = await caught(false);
    run(g, 2);
    const start = g.pos();
    run(g, 3, { ...idle, moveX: 1 });
    expect(g.atRecovery).toBe(false);
    [g.me.x, g.me.y] = start;
    run(g, .3);
    expect(g.atRecovery).toBe(false);
  });
});

describe('the chase dashboard', () => {
  it('uses the police sight check and keeps time already earned on a second sighting', async () => {
    const { g } = await driving(0, -1.5, 0);
    const cop = inside(g).addCar('police', -40, -1.5, 0);
    cop.driver = 'cop';
    const notice = vi.fn();
    const bonus = vi.fn();
    g.onPolice = notice;
    g.onSkill = bonus;
    Object.assign(g, { copT: 1e6 }); // the test controls the only patrol
    g.heat = 3;
    const law = (dt: number) => (g as unknown as { law(dt: number): void }).law(dt);
    law(.05);
    expect(g.hud().pursuit).toMatchObject({ phase: 'seen', level: 3, seconds: 0 });
    cop.x = -80; // out of sight, still near enough to stay on the map
    law(13.5);
    expect(g.hud().pursuit).toMatchObject({ phase: 'hidden', level: 2 });
    // what is left of the second star, then the last one, which goes in 5 s
    expect(g.hud().pursuit?.seconds).toBeCloseTo(12.5 + 5);
    const remaining = g.heat;
    cop.x = -40;
    law(.5);
    expect(g.heat).toBe(remaining);
    expect(g.hud().pursuit?.phase).toBe('seen');
    cop.x = -80;
    // one long step from two stars into one is cooled exactly
    law(17);
    expect(g.hud().pursuit).toMatchObject({ phase: 'hidden', level: 1 });
    expect(g.hud().pursuit?.seconds).toBeCloseTo(.5);
    law(.51);
    expect(g.hud().pursuit).toBeNull();
    expect(notice).toHaveBeenCalledWith('lostThem');
    expect(bonus.mock.calls[0][0]).toMatchObject({ what: 'escape', points: 90 });
  });

  it('shows the remaining stop time only while catching, then clears on the fine', async () => {
    const { g, car } = await driving(0, -1.5, 0);
    const cop = inside(g).addCar('police', -7, -1.5, 0);
    cop.driver = 'cop';
    g.heat = 1;
    g.cash = 1000;
    const law = (dt: number) => (g as unknown as { law(dt: number): void }).law(dt);
    law(.9);
    expect(g.hud().pursuit?.phase).toBe('stopping');
    expect(g.hud().pursuit?.seconds).toBeCloseTo(.4);
    car.vx = 5;
    law(.5);
    expect(g.hud().pursuit?.phase).toBe('seen');
    car.vx = 0;
    law(.1);
    expect(g.hud().pursuit?.seconds).toBeCloseTo(.8);
    law(.81);
    expect(g.hud().pursuit).toBeNull();
    expect(g.atRecovery).toBe(true);
    expect(g.cash).toBe(750);
  });
});

describe('one star: almost as if nothing had happened (the owner, 19 December 2026)', () => {
  const law = (g: Game, dt: number) => (g as unknown as { law(dt: number): void }).law(dt);

  it('sends no patrol car for one star, and one for two as one star used to', async () => {
    const { g } = await driving(0, -1.5, 0);
    const sent = vi.fn(() => null);
    Object.assign(inside(g), { spawnTraffic: sent });
    g.heat = 1;
    law(g, .1);
    expect(sent).not.toHaveBeenCalled();
    g.heat = 2;
    law(g, .1);
    expect(sent).toHaveBeenCalledTimes(1);
    expect(sent.mock.calls[0]).toContain('police');
  });

  it('out of sight the star goes in 5 s: no escape bonus, no trophy, "the police let it go"', async () => {
    const { g } = await driving(0, -1.5, 0);
    const notice = vi.fn();
    const bonus = vi.fn();
    const events: string[] = [];
    g.onPolice = notice;
    g.onSkill = bonus;
    g.events.push((e) => events.push(e.kind));
    g.heat = 1;
    law(g, .05);
    expect(g.hud().pursuit).toMatchObject({ phase: 'hidden', level: 1 });
    expect(g.hud().pursuit?.seconds).toBeCloseTo(4.95);
    law(g, 4.9);
    expect(g.heat).toBeGreaterThan(0);
    law(g, .1);
    expect(g.heat).toBe(0);
    expect(notice).toHaveBeenCalledWith('letGo');
    expect(notice).not.toHaveBeenCalledWith('lostThem');
    expect(bonus).not.toHaveBeenCalled();
    expect(events).not.toContain('lost');
  });

  it('in sight they give up too, more slowly', async () => {
    const { g } = await driving(0, -1.5, 0);
    const cop = inside(g).addCar('police', -40, -1.5, 0);
    cop.driver = 'cop';
    g.heat = 1;
    law(g, 10);
    expect(g.heat).toBeCloseTo(.5);
    expect(g.hud().pursuit?.phase).toBe('seen');
    law(g, 10.1);
    expect(g.heat).toBe(0);
  });

  /** the player driving east at full throttle, a patrol car `gap` m behind going the same way, `stars` of heat */
  async function chasedFor(stars: number, gap: number): Promise<{ g: Game; car: Car; cop: Car; top: number }> {
    const { g, car } = await driving(-300, -1.5, 22);
    const cop = inside(g).addCar('police', -300 - gap, -1.5, 0);
    cop.driver = 'cop';
    cop.vx = 14;
    Object.assign(g, { copT: 1e6 });
    g.heat = stars;
    let top = 0;
    for (let i = 0; i < 4 * 60; i++) {
      g.update(1 / 60, { ...idle, throttle: 1 });
      top = Math.max(top, Math.hypot(cop.vx, cop.vy));
    }
    return { g, car, cop, top };
  }

  it('a patrol car that sees you follows no faster than town traffic, and falls behind', async () => {
    const { car, cop, top } = await chasedFor(1, 30);
    expect(top).toBeLessThan(15);
    expect(car.x - cop.x).toBeGreaterThan(40);
  });

  it('two stars is the chase one star was: it races after you', async () => {
    const { top } = await chasedFor(2, 30);
    expect(top).toBeGreaterThan(20);
  });

  it('driving at a patrol car: it slows and stands in your way instead of racing at you', async () => {
    const { g } = await driving(-60, -1.5, 15);
    const cop = inside(g).addCar('police', 0, -1.5, Math.PI);
    cop.driver = 'cop';
    cop.vx = -12;
    Object.assign(g, { copT: 1e6 });
    g.heat = 1;
    run(g, 1.2, { ...idle, throttle: .4 });
    expect(Math.hypot(cop.vx, cop.vy)).toBeLessThan(9);
    // and stopping in front of it is being stopped
    const flashed: string[] = [];
    g.onFlash = (t) => flashed.push(t);
    run(g, .6, { ...idle, brake: true });
    run(g, 5);
    expect(flashed.some((t) => t.startsWith(T.caught))).toBe(true);
  });
});
