import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group, type PerspectiveCamera } from 'three';
import { Game, type Job } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { RoadNet } from '../src/game/roads';
import { Solids } from '../src/game/solids';
import { World } from '../src/game/world';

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

/**
 * A town cut in two by a river: one street along each bank, 100 m apart, and a single bridge at the east end.
 * From the middle of the south bank, the spot straight across is 100 m off in a straight line and 1,300 m by road.
 */
function twoBanks(): World {
  const w = Object.assign(Object.create(World.prototype), {
    half: 750,
    centre: { lat: 50, lon: 10 },
    model: { group: new Group(), overlay: { snow: false }, repaint() {}, dispose() {} },
    roads: new RoadNet(
      [
        { kind: 'primary', pts: [[-700, 0], [600, 0]], widthM: 12, bridge: false },
        { kind: 'primary', pts: [[-700, 100], [600, 100]], widthM: 12, bridge: false },
        { kind: 'primary', pts: [[600, 0], [600, 100]], widthM: 12, bridge: false },
      ],
      750,
    ),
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

/** a ring on the map: a package, or the door a job goes to */
type Marker = Job['to'];

interface Inside {
  parkCars: () => void;
  jobs: () => void;
  goal: () => Marker | null;
  pickups: Marker[];
  addCar: (kind: string, x: number, y: number, th: number) => Car;
}
const inside = (g: Game): Inside => g as unknown as Inside;
const ring = (x: number, y: number): Marker => ({ at: { lon: x, lat: y }, mesh: new Group(), colour: '#ffd400' }) as Marker;

/** The game in that town with nobody else about and no packages of its own: the player in a standing car at (x, 0). */
async function town(x: number): Promise<{ g: Game; car: Car }> {
  vi.spyOn(World, 'load').mockResolvedValue(twoBanks());
  const g = new Game({ clientWidth: 1280, clientHeight: 800 } as HTMLCanvasElement, false);
  inside(g).parkCars = () => undefined;
  g.render = false;
  await g.start({ lon: x, lat: -1.5 });
  for (const c of g.cars.splice(0)) c.gone = true;
  // the rings and the job are the test's own
  Object.assign(inside(g), { spawnTraffic: () => null, spawnPerson: () => undefined, descent: 0, jobs: () => undefined });
  for (const m of inside(g).pickups.splice(0)) m.mesh.removeFromParent();
  const car = inside(g).addCar('sedan', x, -1.5, 0);
  g.seat(car);
  return { g, car };
}

const idle = { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false };
const run = (g: Game, seconds: number): void => {
  for (let i = 0; i < seconds * 60; i++) g.update(1 / 60, idle);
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

describe('arriving on a slow device', () => {
  it('lands after about four real seconds without fast-forwarding gameplay or jumping after a stall', async () => {
    const { g } = await town(0);
    Object.assign(g, { descent: 4.3 });
    let played = 0;
    g.ticks.push(dt => { played += dt; });
    g.update(35, idle);
    expect(g.landed).toBe(false);
    for (let i = 0; i < 32; i++) g.update(0.1, idle);
    expect(g.landed).toBe(false);
    g.update(0.2, idle);
    expect(g.landed).toBe(true);
    expect(played).toBeCloseTo(34 * 0.05);
  });
});

describe('the arrow leads by road', () => {
  it('to the package nearest by road, not to the one straight across the river', async () => {
    const { g } = await town(0);
    const across = ring(0, 100);
    const along = ring(-400, 0);
    inside(g).pickups.push(across, along);
    run(g, 1);
    // 100 m off in a straight line, but 1,300 m to drive; the other is 400 m either way
    expect(inside(g).goal()).toBe(along);
    const t = g.hud().target!;
    expect(t.kind).toBe('job');
    expect(t.metres).toBeCloseTo(400, -1);
    expect(t.road).toBeCloseTo(400, -1);
  });

  it('says how far it is by road while driving, and a straight line on foot', async () => {
    const { g } = await town(0);
    const door = ring(0, 100);
    g.job = { to: door, metres: 101.5, left: 600, pay: 100, kind: 'plain', hp0: 100 } as Job;
    run(g, 1);
    const h = g.hud();
    // to the bridge, over it and back along the other bank
    expect(h.job!.metres).toBeCloseTo(101.5, 0);
    expect(h.job!.road).toBeGreaterThan(1250);
    expect(h.job!.road).toBeLessThan(1350);
    expect(h.target!.kind).toBe('drop');
    expect(h.target!.road).toBe(h.job!.road);
    // out of the car: a walk does not follow the streets
    g.action();
    expect(g.car).toBeNull();
    run(g, 1);
    expect(g.hud().job!.road).toBeNull();
    expect(g.hud().target!.road).toBeNull();
  });

  it('never says less than the straight line: the last metres to a ring beside the road count down', async () => {
    const { g } = await town(0);
    // a ring 60 m off the street, which the way along the street ends beside
    g.job = { to: ring(40, -60), metres: 71, left: 600, pay: 100, kind: 'plain', hp0: 100 } as Job;
    run(g, 1);
    const road = g.hud().job!.road;
    if (road !== null) expect(road).toBeGreaterThanOrEqual(71);
  });

  it('keeps to the package it chose until another is clearly nearer, so the arrow does not swing', async () => {
    const { g, car } = await town(0);
    const west = ring(-400, 0);
    const east = ring(420, 0);
    inside(g).pickups.push(west, east);
    run(g, 1);
    expect(inside(g).goal()).toBe(west);
    // 30 m on: the east one is now 40 m nearer (390 against 430), not clearly
    car.x = 30;
    run(g, 1);
    expect(inside(g).goal()).toBe(west);
    // 60 m on: 360 against 460
    car.x = 60;
    run(g, 1);
    expect(inside(g).goal()).toBe(east);
    // and back a little: it stays with the east one
    car.x = 30;
    run(g, 1);
    expect(inside(g).goal()).toBe(east);
  });

  it('when the package it led to is gone, it leads to the nearest of the rest at once', async () => {
    const { g } = await town(0);
    const west = ring(-400, 0);
    const east = ring(420, 0);
    inside(g).pickups.push(west, east);
    run(g, 1);
    expect(inside(g).goal()).toBe(west);
    inside(g).pickups.splice(0, 1);
    expect(inside(g).goal()).toBe(east);
  });
});

describe('after the haulage opening only what was picked leads', () => {
  it('packages lie out, with no arrow and no way to any; a way picked on the map leads, and so does a job on board', async () => {
    const { g } = await town(0);
    inside(g).pickups.push(ring(200, 0));
    expect(inside(g).goal()).toBe(inside(g).pickups[0]);
    expect(g.hud().target).toMatchObject({ kind: 'job' });
    g.chosenOnly = true;
    expect(g.run.over).toBe(false);
    expect(inside(g).goal()).toBe(inside(g).pickups[0]);
    g.run.over = true;
    expect(inside(g).goal()).toBeNull();
    expect(g.navigationPoint()).toBeNull();
    expect(g.hud().target).toBeNull();
    expect(inside(g).pickups).toHaveLength(1);
    g.guide = { x: 300, y: 0 };
    expect(g.navigationPoint()).toEqual([300, 0]);
    expect(g.hud().target).toMatchObject({ kind: 'guide' });
    g.guide = null;
    g.job = { to: ring(400, 0), metres: 400, left: 60, clock0: 60, pay: 100, kind: 'rush', hp0: 100, car0: null } as unknown as Job;
    expect(g.navigationPoint()).toEqual([400, 0]);
  });

  it('a train is heard as it comes into the picture, once; one out of the picture, however near, is not', async () => {
    const { g } = await town(0);
    const { camera } = g as unknown as { camera: PerspectiveCamera };
    camera.position.set(0, 60, 0);
    camera.up.set(0, 0, -1);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const train = inside(g).addCar('train', 5, 5, 0);
    Object.defineProperty(train, 'speed', { value: 10 });
    expect(g.ears().horn).toBeGreaterThan(0);
    for (let i = 0; i < 50; i++) expect(g.ears().horn).toBe(0);
    const far = inside(g).addCar('train', 95, 0, 0);
    Object.defineProperty(far, 'speed', { value: 10 });
    const { inPicture } = g as unknown as { inPicture: (x: number, y: number) => boolean };
    expect(inPicture.call(g, 5, 5)).toBe(true);
    expect(inPicture.call(g, 95, 0)).toBe(false);
    expect(g.ears().horn).toBe(0);
  });
});
