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
  clock: number;
  interruptFare: (why: 'caught' | 'late' | 'dropped') => void;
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

describe('the law switched off (the haulage opening’s trial)', () => {
  const law = (g: Game) => g as unknown as { offence: (points: number, text: string) => void; fine: (title: string, share: number) => void };

  it('is on in any game: an offence brings heat and a fine takes money', async () => {
    vi.spyOn(World, 'load').mockResolvedValueOnce(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    expect(g.lawOff).toBe(false);
    g.cash = 400;
    law(g).offence(1, 'Careful');
    expect(g.heat).toBe(1);
    law(g).fine('Caught', 0.25);
    expect(g.cash).toBe(300);
  });

  it('switched off, an offence brings no heat and a fine takes nothing', async () => {
    vi.spyOn(World, 'load').mockResolvedValueOnce(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.lawOff = true;
    g.cash = 400;
    const said = vi.fn();
    g.onToast = said;
    law(g).offence(1, 'Careful');
    expect(g.heat).toBe(0);
    expect(said).not.toHaveBeenCalled();
    law(g).fine('Knocked out', 0.15);
    expect(g.cash).toBe(400);
    // and with the switch back, the law is as it was
    g.lawOff = false;
    inside(g).clock += 5;
    law(g).offence(1, 'Careful');
    expect(g.heat).toBe(1);
  });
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

describe('an order whose goods lie where the player stands (the haulage opening’s delivery, a trial)', () => {
  it('is on board at the next step with no line when it has none to say, and at the door it tells who listens which order it was', async () => {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const toasts: string[] = [];
    g.onToast = (text) => void toasts.push(text);
    const seen: Array<string | undefined> = [];
    g.events.push((e) => void (e.kind === 'delivered' && seen.push(e.order)));
    // and what it paid, for who sums it (the opening's closing card)
    const paid: Array<number | undefined> = [];
    g.events.push((e) => void (e.kind === 'delivered' && paid.push(e.cash)));
    const ended: string[] = [];
    g.onJobEnd = (o) => void ended.push(o);
    const jobs = (g as unknown as { jobs: (dt: number) => void }).jobs;
    const [px, py] = g.pos();
    const before = g.cash;
    g.startOrder({ id: 'opening', pick: { lon: px, lat: py }, drop: { lon: 200, lat: 0 }, pay: 120, say: '' });
    jobs.call(g, 0.016);
    expect(g.job).toMatchObject({ order: 'opening', kind: 'supply', pay: 120 });
    expect(toasts).toEqual([]);
    g.me.x = 200;
    g.me.y = 0;
    jobs.call(g, 0.016);
    expect(g.job).toBeNull();
    expect(g.order).toBeNull();
    expect(seen).toEqual(['opening']);
    expect(ended).toEqual(['delivered']);
    expect(g.cash).toBeGreaterThanOrEqual(before + 120);
    expect(g.delivered).toBe(1);
    expect(paid).toEqual([g.cash - before]);
  });
});

describe('a contract pays its quoted sum', () => {
  // the owner, 24 December 2026: "separate the Spedition economy from the driving bonuses"
  async function deliver(fixed: boolean, level = 1): Promise<number> {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.payLevel = () => level;
    const jobs = (g as unknown as { jobs: (dt: number) => void }).jobs;
    const [px, py] = g.pos();
    const before = g.cash;
    g.startOrder({ id: 'opening', pick: { lon: px, lat: py }, drop: { lon: 200, lat: 0 }, pay: 120, say: '', ...(fixed ? { fixed } : {}) });
    jobs.call(g, 0.016);
    g.me.x = 200;
    g.me.y = 0;
    jobs.call(g, 0.016);
    return g.cash - before;
  }
  it('with the clock nearly full, a whole car and a high level: 120, no more', async () => {
    expect(await deliver(true)).toBe(120);
    expect(await deliver(true, 5)).toBe(120);
  });
  it('an order that is no contract pays on top as before', async () => {
    expect(await deliver(false)).toBeGreaterThan(120);
  });
});

describe('fare recovery', () => {
  const ride = { id: 'ride', pick: {lon: 0, lat: 0}, drop: {lon: 2, lat: 1}, pay: 180, say: '',
    fare: { passenger: 'Ria', destination: 'Market' } };

  it('reserves the original ride before pickup and waits for recovery and police to clear', () => {
    const g = game();
    g.startOrder(ride);
    expect(g.offersPaused).toBe(true);
    inside(g).interruptFare('caught');
    expect(g.order).toBeNull();
    expect(g.retryFare).toEqual(ride);
    inside(g).frozen = 1;
    g.answerFare(true);
    expect(g.order).toBeNull();
    inside(g).frozen = 0;
    g.heat = 1;
    g.answerFare(false);
    expect(g.retryFare).toEqual(ride);
    g.heat = 0;
    g.answerFare(true);
    g.answerFare(false);
    expect(g.order).toEqual(ride);
    expect(g.job).toBeNull();
    expect(g.retryFare).toBeNull();
    expect(g.delivered).toBe(0);
  });

  it('leaves a quiet interval after dismissal and clears pending choices on mode changes', () => {
    const g = game();
    g.startOrder(ride);
    inside(g).interruptFare('dropped');
    g.answerFare(false);
    expect(g.retryFare).toBeNull();
    expect(g.offersPaused).toBe(true);
    inside(g).clock += 5;
    expect(g.offersPaused).toBe(false);
    g.startOrder(ride);
    inside(g).interruptFare('dropped');
    g.openPlay();
    expect(g.canAnswerFare).toBe(false);
    expect(g.offersPaused).toBe(false);
    g.startOrder(ride);
    g.endOrder();
    expect(g.retryFare).toBeNull();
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
    const offer = vi.fn((_kind: string, _special: string | null, answer: (yes: boolean) => void, _pay?: number) => void answers.push(answer));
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

  it('waits while something asks it to (the pump’s repair, a trial), and asks once that is done', async () => {
    const { g, offer, jobs } = await atStation();
    expect(g.offerWait).toBeNull();
    let wait = true;
    g.offerWait = () => wait;
    jobs();
    jobs();
    expect(offer).not.toHaveBeenCalled();
    wait = false;
    jobs();
    expect(offer).toHaveBeenCalledOnce();
  });

  it('tells who asks it to wait which job the card would offer (the haulage opening keeps the police’s back right after it)', async () => {
    const { g, offer, jobs } = await atStation();
    const asked: Array<string | undefined> = [];
    g.offerWait = (kind) => {
      asked.push(kind);
      return kind === 'rush';
    };
    jobs();
    expect(asked).toEqual(['rush']);
    expect(offer).not.toHaveBeenCalled();
    g.offerWait = (kind) => kind === 'clean';
    jobs();
    expect(offer).toHaveBeenCalledOnce();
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

  it("on a run of three, a home waiting for a station's package waits for the run: no ring, no card, until it is over", async () => {
    // the owner, 6 December 2026, having played it in Paris: "Only one mission a time meaning only one gps a time
    // is necessary". Until then (1 December) the home's stations had rings on a run, and taking one ended the run
    const { g, offer, answers, jobs } = await atStation();
    onRun(g);
    g.special = { at: { lon: 0, lat: 0 }, say: { plain: '', supply: '', rush: 'The part for the boiler', clean: '' }, kinds: ['rush'] };
    jobs();
    const { pickups } = g as unknown as { pickups: Pickup[] };
    expect(offer).not.toHaveBeenCalled();
    expect(pickups.filter((p) => p.kind)).toEqual([]);
    expect(g.run.over).toBe(false);
    // the run is over: the station's package is asked for there, as in open play
    g.run.over = true;
    pickups.push({ at: { lon: 0, lat: 0 }, mesh: new Group(), kind: 'rush' });
    jobs();
    expect(offer).toHaveBeenCalledOnce();
    answers[0](true);
    expect(g.job?.kind).toBe('rush');
  });

  it('on a run of three the arrow is the run’s: a way asked for (a home, a station) waits until the run is over', async () => {
    const { g, jobs } = await atStation();
    onRun(g);
    g.guide = { x: 300, y: 0 };
    jobs();
    expect(g.hud().target?.kind).not.toBe('guide');
    g.run.over = true;
    expect(g.hud().target?.kind).toBe('guide');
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

  it('recovers the same car at rest but never while driving', async () => {
    vi.spyOn(World, 'load').mockResolvedValue(world());
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    const car = g.cars[0];
    g.seat(car);
    inside(g).frozen=0;
    Object.assign(car,{x:233,y:3,th:0,vx:10,vy:0,hp:72});
    expect(g.straighten()).toBe(false);
    car.vx=0;
    expect(g.straighten()).toBe(true);
    expect(g.car).toBe(car);
    expect([car.y,car.hp]).toEqual([0,72]);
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

describe('first frames of a winter run', () => {
  it('uses the current square for clothes before the first render', () => {
    vi.stubGlobal('location', { search: '?try=snow' });
    const g = game();
    g.world = world();
    expect((g as unknown as { winter(): boolean }).winter()).toBe(true);
  });

  it('waits for movement with a preloaded tree, then counts ordinary travel', () => {
    const g = game();
    const clock = g as unknown as { tickRunClock(dt: number): void };
    Object.assign(g, { waitOn: {} });
    clock.tickRunClock(1);
    Object.assign(g, { waitOn: null, job: { wait: true } });
    vi.spyOn(g, 'speed').mockReturnValueOnce(1).mockReturnValueOnce(1.1);
    clock.tickRunClock(1);
    expect(g.run.seconds).toBe(0);
    clock.tickRunClock(1);
    g.job = null;
    clock.tickRunClock(1);
    expect(g.run.seconds).toBe(2);
  });
});

describe('first parcel recovery', () => {
  it('reuses the pickup, destination and terms once, without awarding a delivery', async () => {
    const w = world();
    Object.assign(w, { sights: [], services: [] });
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.newRun();
    g.car = null;
    g.me.x = g.me.y = 0;
    const sim = g as unknown as { pickups: unknown[]; jobs(dt: number): void };
    const to = { at: { lon: 180, lat: 0 }, mesh: new Group() };
    sim.pickups.push({ at: { lon: 0, lat: 0 }, mesh: new Group(), plan: { to, metres: 180, pay: 90, in: w } });
    sim.jobs(.01);
    const terms = [g.job!.clock0, g.job!.pay];
    g.me.x = 35;
    sim.jobs(300);
    expect(g.job).toBeNull();
    expect(sim.pickups).toHaveLength(1);
    g.me.x = 0;
    sim.jobs(.01);
    expect(g.job!.to).toBe(to);
    expect([g.job!.clock0, g.job!.pay]).toEqual(terms);
    sim.jobs(300);
    expect(sim.pickups).toHaveLength(0);
    expect(g.delivered).toBe(0);
    expect(g.run.score).toBe(0);
  });
});

describe('first home camera', () => {
  it('respects reduced motion, eases towards the flat and releases the camera on a new run', async () => {
    const w = world();
    Object.assign(w, { solids: { tallestNear: () => 10 } });
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = game();
    await g.start({ lon: 0, lat: 0 });
    g.openPlay();
    const follow = { x: 0, y: 0, yaw: 0, h: 60, tilt: 0 };
    const camera = g as unknown as { homeView(dt: number, shot: typeof follow): typeof follow };
    Object.assign(g, { descent: 0, car: null });
    g.me.x = g.me.y = 0;
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    g.revealHome(20, 0, 'test');
    expect(camera.homeView(.5,follow)).toBe(follow);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    g.revealHome(20, 0, 'test');
    const shot = camera.homeView(.75,follow);
    expect(shot.x).toBeCloseTo(10);
    expect(shot.tilt).toBeGreaterThan(0);
    g.newRun();
    expect(camera.homeView(.5,follow)).toBe(follow);
    g.revealHome(20,0,'test');
    expect(camera.homeView(.5,follow)).toBe(follow);
  });
});

describe('receipts at the cash limit', () => {
  it.each([999900, 999999, 1000000])('sells only when the full price fits at %i', async cash => {
    const { GarageUi } = await import('../src/garageUi');
    const g = game();
    g.cash = cash;
    const toast = vi.fn();
    const ui = Object.assign(Object.create(GarageUi.prototype), {
      host: { game: g, toast }, garage: { cars: [{ id: 1, kind: 'sedan' }], owned: [] }, out: new Map(), working: () => false,
    });
    ui.sellCar(1);
    expect(ui.garage.cars).toHaveLength(1);
    ui.sellCar(1);
    expect(ui.garage.cars).toHaveLength(cash === 999900 ? 0 : 1);
    expect(g.cash).toBe(cash === 999900 ? 1000000 : cash);
    expect(toast.mock.calls[0][0].includes('Sold')).toBe(cash === 999900);
  });

  it.each([0, 999999, 1000000])('preserves a forced refund with %i banked, even through reload', async saved => {
    const { HomesUi } = await import('../src/homesUi');
    const { packHomes, readHomes } = await import('../src/game/homes');
    const g = game();
    g.cash = 999999;
    const h = { id: 'lost', kind: 'house', street: 'Test', lat: 49, lon: 11, paid: 2700, at: 1 };
    const ui = Object.assign(Object.create(HomesUi.prototype), {
      host: { game: g, toast: vi.fn(), save: vi.fn() }, homes: { homes: [{ ...h, id: 'kept' }, h] },
      owned: new Map(), saved,
    });
    ui.lose([h]);
    ui.lose([h]);
    expect(ui.homes.homes).toHaveLength(1);
    expect(g.cash).toBe(1000000);
    expect(ui.saved).toBe(Math.min(1000000, saved + 2699));
    ui.homes = readHomes(packHomes(ui.homes));
    g.cash -= 3000;
    ui.collectRefund();
    ui.collectRefund();
    expect(g.cash + ui.saved).toBe(999999 + saved + 2700 - 3000);
  });

  it.each([false, true])('reports the actual credit on arrival (car handover %s)', care => {
    const g = game();
    g.cash = 999999;
    const arrived = vi.fn(), onCare = vi.fn();
    const car = { x: 0, y: 0, hp: 100, th: 0, speed: 0 };
    Object.assign(g, {
      world: { roads: { nearest: () => null } }, local: () => [0, 0], pos: () => [0, 0], arrived, onCare,
      car: care ? car : null, remove: vi.fn(), skillBonus: vi.fn(), speed: () => 0,
      job: { to: { mesh: new Group() }, kind: 'plain', pay: 180, left: 30, hp0: 100, care: care ? car : null },
    });
    g.run.over = false;
    (g as unknown as { jobs(dt: number): void }).jobs(0);
    expect(arrived.mock.calls[0][2]).toBe('+$1');
    if (care) expect(onCare).toHaveBeenCalledWith('done', car, 1);
    else expect(g.run.score).toBeGreaterThan(1);
  });
});
