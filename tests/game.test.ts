import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { Game } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { RoadNet } from '../src/game/roads';
import { World } from '../src/game/world';
import { readSkill, SkillTracker } from '../src/game/skill';

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>();
  return {
    ...actual,
    WebGLRenderer: class {
      shadowMap = {};
      setPixelRatio() {}
      setSize() {}
      getContext() { return { MAX_TEXTURE_SIZE: 0, getParameter: () => 4096 }; }
    },
  };
});

interface Internals {
  mine: Car | null;
  blowT: number;
  blown: Car | null;
  frozen: number;
  routePts: Array<[number, number]> | null;
  dry: [number, number];
  sinking: { car: Car; t: number; shore: [number, number] } | null;
  parkCars: () => void;
  maybeLoadNext: () => void;
  swap: (world: World) => void;
}

const inside = (game: Game): Internals => game as unknown as Internals;

function world(offset = 0): World {
  return {
    half: 750,
    model: { group: new Group() },
    roads: new RoadNet([{ kind: 'minor', pts: [[-300, 0], [300, 0]], widthM: 6, bridge: false }], 750),
    proj: {
      toLocal: (lon: number, lat: number): [number, number] => [lon - offset, lat],
      toLngLat: (x: number, y: number) => ({ lon: x + offset, lat: y }),
    },
    free: () => true,
    groundY: () => 0,
    needsRecentre: () => ({ lon: 1, lat: 0 }),
    dispose: vi.fn(),
  } as unknown as World;
}

function game(): Game {
  const g = new Game({ clientWidth: 800, clientHeight: 600 } as HTMLCanvasElement, false);
  inside(g).parkCars = vi.fn();
  return g;
}

beforeEach(() => {
  vi.stubGlobal('navigator', { webdriver: true });
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('ResizeObserver', class { observe() {} });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('city changes', () => {
  it('leaves an old wreck, car marker, movement and route behind when starting another city', async () => {
    vi.spyOn(World, 'load').mockResolvedValueOnce(world()).mockResolvedValueOnce(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const oldCar = g.cars[0];
    g.me.vx = 8;
    g.me.vy = -4;
    Object.assign(inside(g), { mine: oldCar, blown: oldCar, blowT: 0.5, frozen: 0.8, routePts: [[10, 20]], dry: [20, 30] });

    await g.start({ lon: 0, lat: 0 });

    const { mine, blown, blowT, frozen, routePts } = inside(g);
    expect({ hasMine: !!mine, hasWreck: !!blown, blowT, frozen, routePts }).toEqual({ hasMine: false, hasWreck: false, blowT: 0, frozen: 0, routePts: null });
    expect([g.me.vx, g.me.vy]).toEqual([0, 0]);
    expect(g.cars).not.toContain(oldCar);
  });

  it('disposes a neighbouring square that finishes after the player changes city', async () => {
    let finish!: (w: World) => void;
    const pending = new Promise<World>((resolve) => { finish = resolve; });
    const nextCity = world();
    const neighbour = world();
    vi.spyOn(World, 'load').mockResolvedValueOnce(world()).mockReturnValueOnce(pending).mockResolvedValueOnce(nextCity);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const square = vi.fn();
    g.onSquare = square;
    inside(g).maybeLoadNext();
    await g.start({ lon: 10, lat: 0 });
    expect(square.mock.calls).toEqual([['loading'], ['ready']]);
    finish(neighbour);

    await vi.waitFor(() => expect(neighbour.dispose).toHaveBeenCalledOnce());
    expect(g.world).toBe(nextCity);
    expect(nextCity.dispose).not.toHaveBeenCalled();
    expect(square.mock.calls).toEqual([['loading'], ['ready']]);
  });

  it('builds the square the drive points at before it is needed, and changes to it without a wait', async () => {
    const first = world();
    const next = world(750);
    // needed past 450 m from the middle, as in the game
    first.needsRecentre = (x: number, y: number) => (Math.hypot(x, y) > 450 ? { lon: 750, lat: 0 } : null);
    next.needsRecentre = () => null;
    const load = vi.spyOn(World, 'load').mockResolvedValueOnce(first).mockResolvedValueOnce(next);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const square = vi.fn();
    g.onSquare = square;
    // on foot, 200 m out and walking on: not within reach yet
    g.me.x = 200;
    g.me.y = 0;
    g.me.vx = 2;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(1);
    // 350 m out: the next square is 100 m off, and is built behind the scenes
    g.me.x = 350;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(2);
    await Promise.resolve();
    await Promise.resolve();
    expect(g.world).toBe(first);
    // where it is needed it is there
    g.me.x = 460;
    inside(g).maybeLoadNext();
    expect(g.world).toBe(next);
    expect(first.dispose).toHaveBeenCalledOnce();
    expect(square).not.toHaveBeenCalled();
  });

  it('lets a square built ahead go after a minute of standing, and takes a jump for no drive', async () => {
    const first = world();
    const next = world(750);
    first.needsRecentre = (x: number, y: number) => (Math.hypot(x, y) > 450 ? { lon: 750, lat: 0 } : null);
    const load = vi.spyOn(World, 'load').mockResolvedValueOnce(first).mockResolvedValue(next);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    // a ride on the underground: 300 m in a moment
    const clock = g as unknown as { clock: number };
    inside(g).maybeLoadNext();
    clock.clock += 0.25;
    g.me.x = 300;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(1);
    // walking on from there
    clock.clock += 0.25;
    g.me.x = 301.5;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(2);
    await Promise.resolve();
    await Promise.resolve();
    // (it has been looked at once already, when it was done)
    for (let i = 0; i < 238; i++) inside(g).maybeLoadNext();
    expect(next.dispose).not.toHaveBeenCalled();
    inside(g).maybeLoadNext();
    expect(next.dispose).toHaveBeenCalledOnce();
    expect(g.world).toBe(first);
  });

  it('reaches further ahead the faster the drive goes', async () => {
    const first = world();
    first.needsRecentre = (x: number, y: number) => (Math.hypot(x, y) > 450 ? { lon: 750, lat: 0 } : null);
    const load = vi.spyOn(World, 'load').mockResolvedValueOnce(first).mockReturnValue(new Promise<World>(() => undefined));
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.me.x = 100;
    g.me.vx = 30;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(1);
    g.me.vx = 45;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('gives a square built ahead up for another only when the turn holds, and at once when the other is needed', async () => {
    const first = world();
    const east = world(750);
    const north = world();
    // east of the middle the square to the east, north of it the one to the north
    first.needsRecentre = (x: number, y: number) => (Math.hypot(x, y) <= 450 ? null : Math.abs(x) > Math.abs(y) ? { lon: 750, lat: 0 } : { lon: 0, lat: 750 });
    const stops: Array<() => boolean> = [];
    const load = vi.spyOn(World, 'load').mockImplementation(async (c, _px, dropped) => {
      if (dropped) stops.push(dropped);
      return load.mock.calls.length === 1 ? first : c.lon ? east : north;
    });
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const square = vi.fn();
    g.onSquare = square;
    g.me.x = 300;
    g.me.y = 300;
    g.me.vx = 20;
    inside(g).maybeLoadNext();
    await Promise.resolve();
    await Promise.resolve();
    expect(load).toHaveBeenCalledTimes(2);
    // a bend to the north: the square to the east is kept for a moment
    g.me.vx = 0;
    g.me.vy = 20;
    for (let i = 0; i < 5; i++) inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(2);
    expect(east.dispose).not.toHaveBeenCalled();
    // the turn holds: now the one to the north is built, and the other let go
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(3);
    expect(east.dispose).toHaveBeenCalledOnce();
    expect(stops[0]()).toBe(true);
    await Promise.resolve();
    await Promise.resolve();
    // and back east, to where that square is needed: no waiting a moment for that
    g.me.x = 470;
    g.me.y = 0;
    inside(g).maybeLoadNext();
    expect(load).toHaveBeenCalledTimes(4);
    expect(north.dispose).toHaveBeenCalledOnce();
    expect(square.mock.calls).toEqual([['loading']]);
  });

  it('keeps the same geographic shore when a new square arrives while a car sinks', async () => {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    inside(g).dry = [500, 10];
    inside(g).sinking = { car, t: 0.4, shore: [500, 10] };

    inside(g).swap(world(750));

    expect(inside(g).dry).toEqual([-250, 10]);
    expect(inside(g).sinking?.shore).toEqual([-250, 10]);
  });
});

describe('leaving a car', () => {
  it('stays in the car if every exit is blocked instead of placing the player in a wall or water', async () => {
    const w = world();
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    w.free = () => false;
    const toast = vi.fn();
    g.onToast = toast;

    g.action();

    expect(g.car === car).toBe(true);
    expect(car.driver).toBe('player');
    expect(toast).toHaveBeenCalledWith('No room to get out here', 'info');
  });

  it('uses a clear exit when the usual side is blocked', async () => {
    const w = world();
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    w.free = (_x, y) => y < car.y;

    g.action();

    expect(g.car).toBeNull();
    expect(g.me.y).toBeLessThan(car.y);
    expect(car.driver).toBe('none');
  });
});

describe('a mission package', () => {
  it('goes to the street when the lane at the building is a yard no road leads to', async () => {
    const w = world();
    // the street, and beside the building a yard's lane that joins nothing (Mühlendamm, Berlin)
    Object.assign(w, {
      roads: new RoadNet([
        { kind: 'minor', pts: [[-300, 0], [300, 0]], widthM: 6, bridge: false },
        { kind: 'service', pts: [[90, 40], [110, 40]], widthM: 3, bridge: false },
      ], 750),
      sights: [],
      services: [],
    });
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.openPlay();
    g.car = null;
    g.me.x = 0;
    g.me.y = 0;
    const say = { plain: 'to your building', supply: 'to your building', rush: 'to your building', clean: 'to your building' };
    g.special = { at: { lon: 100, lat: 45 }, say };
    const taken = vi.fn();
    g.onSpecialTaken = taken;
    // a fuel station's package, where the player stands
    const { pickups, jobs } = g as unknown as { pickups: Array<{ at: { lon: number; lat: number }; mesh: Group; kind?: string }>; jobs: (dt: number) => void };
    pickups.push({ at: { lon: 0, lat: 0 }, mesh: new Group(), kind: 'supply' });

    jobs.call(g, 0.016);

    expect(g.job?.special).toBe(true);
    expect(taken).toHaveBeenCalledWith('supply');
    // dropped on the street in front of the building, not somewhere at random
    const [x, y] = w.proj.toLocal(g.job!.to.at.lon, g.job!.to.at.lat);
    expect(Math.hypot(x - 100, y)).toBeLessThan(2);
  });
});

describe("a station's job on a card", () => {
  type Pickup = { at: { lon: number; lat: number }; mesh: Group; kind?: string };
  async function atStation() {
    const w = world();
    Object.assign(w, { sights: [], services: [] });
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.openPlay();
    g.car = null;
    g.me.x = 0;
    g.me.y = 0;
    const { pickups, jobs } = g as unknown as { pickups: Pickup[]; jobs: (dt: number) => void };
    pickups.splice(0);
    pickups.push({ at: { lon: 0, lat: 0 }, mesh: new Group(), kind: 'rush' });
    const answers: Array<(yes: boolean) => void> = [];
    const offer = vi.fn((_kind: string, _special: string | null, answer: (yes: boolean) => void, _pay?: number, _endsRun?: boolean) => void answers.push(answer));
    g.onOffer = offer;
    // the player has got going since the start
    (g as unknown as { moved: boolean }).moved = true;
    return { g, offer, answers, jobs: () => jobs.call(g, 0.016) };
  }

  it('asks first, and takes the job on yes', async () => {
    const { g, offer, answers, jobs } = await atStation();
    jobs();
    expect(offer).toHaveBeenCalledOnce();
    expect(offer.mock.calls[0][0]).toBe('rush');
    expect(g.job).toBeNull();
    answers[0](true);
    expect(g.job?.kind).toBe('rush');
  });

  it('"Not now" holds while the player stays, and asks again once they drive off and come back', async () => {
    const { g, offer, answers, jobs } = await atStation();
    jobs();
    answers[0](false);
    jobs();
    jobs();
    expect(offer).toHaveBeenCalledOnce();
    g.me.x = 120;
    jobs();
    g.me.x = 0;
    jobs();
    expect(offer).toHaveBeenCalledTimes(2);
    expect(g.job).toBeNull();
  });

  it('"Not now" holds for every station here: two side by side do not take turns asking', async () => {
    const { g, offer, answers, jobs } = await atStation();
    (g as unknown as { pickups: Pickup[] }).pickups.push({ at: { lon: 5, lat: 0 }, mesh: new Group(), kind: 'clean' });
    jobs();
    answers[0](false);
    jobs();
    jobs();
    expect(offer).toHaveBeenCalledOnce();
  });

  it('no card over another card, and none while driving fast', async () => {
    const { g, offer, jobs } = await atStation();
    g.held = true;
    jobs();
    g.held = false;
    g.me.vx = 12;
    jobs();
    expect(offer).not.toHaveBeenCalled();
  });

  it('no card at the very start, standing where the game put the player', async () => {
    const { g, offer, jobs } = await atStation();
    (g as unknown as { moved: boolean }).moved = false;
    jobs();
    expect(offer).not.toHaveBeenCalled();
    expect(g.job).toBeNull();
  });

  it('the autopilot takes it by driving onto it, as before', async () => {
    const { g, offer, jobs } = await atStation();
    g.auto = true;
    jobs();
    expect(offer).not.toHaveBeenCalled();
    expect(g.job?.kind).toBe('rush');
  });

  /** on a run of three, with the station's ring put back after the run cleared the packages */
  function onRun(g: Game) {
    g.newRun();
    const { pickups } = g as unknown as { pickups: Pickup[] };
    pickups.push({ at: { lon: 0, lat: 0 }, mesh: new Group(), kind: 'rush' });
    (g as unknown as { moved: boolean }).moved = true;
  }

  it("on a run of three, a home waiting for a station's package is asked for there, and taking it ends the run", async () => {
    // the owner, 1 December 2026: on a run the tenants' part had no ring to go to
    const { g, offer, answers, jobs } = await atStation();
    onRun(g);
    g.special = { at: { lon: 0, lat: 0 }, say: { plain: '', supply: '', rush: 'The part for the boiler', clean: '' }, kinds: ['rush'] };
    jobs();
    expect(offer).toHaveBeenCalledOnce();
    expect(offer.mock.calls[0][4]).toBe(true);
    expect(g.run.over).toBe(false);
    answers[0](true);
    expect(g.run.over).toBe(true);
    expect(g.job?.kind).toBe('rush');
  });

  it('"Not now" on a run keeps the run', async () => {
    const { g, answers, jobs } = await atStation();
    onRun(g);
    g.special = { at: { lon: 0, lat: 0 }, say: { plain: '', supply: '', rush: 'The part', clean: '' }, kinds: ['rush'] };
    jobs();
    answers[0](false);
    expect(g.run.over).toBe(false);
    expect(g.job).toBeNull();
  });

  it("while a home waits for a station's package, the way leads to its ring, not to a nearer one", async () => {
    // the owner, 2 December 2026: the arrow kept to another package after the tenants' task was taken
    const { g } = await atStation();
    const { pickups } = g as unknown as { pickups: Pickup[] };
    pickups.splice(0);
    pickups.push({ at: { lon: 0.0005, lat: 0 }, mesh: new Group(), kind: 'supply' }, { at: { lon: 0.003, lat: 0 }, mesh: new Group(), kind: 'rush' });
    const goal = () => (g as unknown as { goal: () => Pickup | null }).goal.call(g)?.kind;
    expect(goal()).toBe('supply');
    g.special = { at: { lon: 0, lat: 0 }, say: { plain: '', supply: '', rush: 'The part', clean: '' }, kinds: ['rush'] };
    expect(goal()).toBe('rush');
    expect(g.hud().target?.metres).toBeGreaterThan(0.002);
  });

  it('on a run of three with no home waiting, a station has no job and no ring', async () => {
    const { g, offer, jobs } = await atStation();
    onRun(g);
    jobs();
    expect(offer).not.toHaveBeenCalled();
    expect((g as unknown as { pickups: Pickup[] }).pickups.some((m) => m.kind)).toBe(false);
  });
});

describe('a slide on a touch screen', () => {
  const stick = (x: number, y: number, brake: boolean) => ({ moveX: x, moveY: y, stick: true, throttle: 0, steer: 0, brake, handbrake: false });
  type Steer = { steerMine: (c: Car, input: ReturnType<typeof stick>, dt: number) => void };

  it('holding the brake in a hard turn at speed pulls the handbrake instead of stopping', async () => {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    car.th = 0;
    car.vx = 15;
    car.vy = 0;
    // the stick points north, the car goes east: a hard left
    (g as unknown as Steer).steerMine(car, stick(0, 1, true), 0.02);
    expect(car.controls).toMatchObject({ handbrake: true, steer: 1, throttle: 1 });
  });

  it('holding on, with the stick pointed back the way you came, swings the car round: a 180', async () => {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    Object.assign(car, { th: 0, vx: 18, vy: 0 });
    const flat = { half: 5000, groundY: () => 0, inWater: () => false, solids: { push: () => null } } as unknown as World;
    const moves: string[] = [];
    const skill = new SkillTracker(readSkill(null));
    let most = 0;
    for (let i = 0; i < 100; i++) {
      // the stick back west, a touch to the south
      (g as unknown as Steer).steerMine(car, stick(-1, -0.1, true), 0.02);
      car.step(0.02, flat);
      skill.step(0.02, car, [], (e) => e.kind === 'move' && moves.push(e.move));
      most = Math.max(most, Math.abs(Math.atan2(Math.sin(car.th), Math.cos(car.th))));
    }
    expect(most).toBeGreaterThan((150 * Math.PI) / 180);
    expect(moves).toContain('spin');
  });

  it('brakes as before going straight, or slowly', async () => {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    car.th = 0;
    car.vx = 15;
    (g as unknown as Steer).steerMine(car, stick(1, 0.1, true), 0.02);
    expect(car.controls).toMatchObject({ handbrake: false, throttle: -1 });
    car.vx = 5;
    (g as unknown as Steer).steerMine(car, stick(0, 1, true), 0.02);
    expect(car.controls).toMatchObject({ handbrake: false, throttle: -1 });
  });
});
