import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { Game, type Job } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { FIRST_DROP_WAY, FIRST_RING_ON, FIRST_RING_WAY, setsOffAhead, streetAt } from '../src/game/firstDelivery';
import { OWN_ASKS, OWN_RING_BEFORE, OWN_RING_TRIES, OWN_START, OWN_WAY, OWN_WAY_WIDE, facing, placeAway, ringOnWay, startForDoor } from '../src/game/ownDoor';
import { mayGo, RoadNet, type PathState } from '../src/game/roads';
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

type Pt = [number, number];

/** thirteen streets each way, 100 m apart */
const AT = Array.from({ length: 13 }, (_, i) => -600 + i * 100);
/**
 * The streets of a town of blocks 100 m square (as in `firstDelivery.test.ts`). `oneWay`: every street driven one
 * way only, by turns: the one through the middle from east to west, the next one north from west to east, and so on.
 */
function streets(oneWay = false) {
  const road = (pts: Pt[], i: number) => ({ kind: 'primary' as const, pts, widthM: 12, bridge: false, ...(oneWay ? { oneway: (i % 2 ? 1 : -1) as 1 | -1 } : {}) });
  return [...AT.map((y, i) => road(AT.map((x): Pt => [x, y]), i)), ...AT.map((x, i) => road(AT.map((y): Pt => [x, y]), i))];
}

function seeded(n: number): () => number {
  let a = (n + 1) * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** a ring can stand anywhere along a street */
const anywhere = (_line: number, s: number): number => s;
/** a house 12 m north of the street through the middle, 230 m east of the middle of town */
const DOOR: Pt = [230, 12];

describe('a place on a street turned the way a way sets off', () => {
  const roads = new RoadNet(streets(), 750);
  const n = roads.nearest(30, 0, 1, 'traffic')!;
  const goes = (p: PathState): Pt => roads.heading(p).map((v) => Math.round(v) + 0) as Pt;

  it('east for a way east, west for a way west, whichever way the place said', () => {
    for (const dir of [1, -1] as const) {
      const at: PathState = { line: n.line, s: n.s, dir };
      expect(goes(facing(roads, at, [[30, 0], [230, 0]]))).toEqual([1, 0]);
      expect(goes(facing(roads, at, [[30, 0], [-170, 0]]))).toEqual([-1, 0]);
      // from the kerb into the street and then on: read past the first step
      expect(goes(facing(roads, at, [[30, -7], [30, 0], [-170, 0]]))).toEqual([-1, 0]);
    }
  });

  it('on a one-way street, the way the street goes', () => {
    const one = new RoadNet(streets(true), 750);
    const m = one.nearest(30, 0, 1, 'traffic')!;
    // the street through the middle goes west
    for (const dir of [1, -1] as const) {
      const got = facing(one, { line: m.line, s: m.s, dir }, [[30, 0], [230, 0]]);
      expect(mayGo(one.lines[got.line], got.dir)).toBe(true);
    }
  });
});

describe('a place to start from, a given way by road from a goal', () => {
  const ask = { near: OWN_START[0], far: OWN_START[1], wayMin: OWN_WAY[0], wayMax: OWN_WAY[1], want: 300, inside: 630, tries: 24 };

  it('its way is within the two lengths, and of a few places the one nearest the length looked for', () => {
    const roads = new RoadNet(streets(), 750);
    const f = roads.field(230, 0)!;
    for (let k = 0; k < 20; k++) {
      const got = placeAway(roads, f, [230, 0], { ...ask, rnd: seeded(k) })!;
      expect(got).toBeTruthy();
      expect(got.metres).toBeGreaterThanOrEqual(OWN_WAY[0]);
      expect(got.metres).toBeLessThanOrEqual(OWN_WAY[1]);
      // of 24 places in a town of blocks, one comes within 40 m of 300
      expect(Math.abs(got.metres - 300)).toBeLessThan(40);
      // more places looked at never give a worse one
      const few = placeAway(roads, f, [230, 0], { ...ask, tries: 2, rnd: seeded(k) });
      if (few) expect(Math.abs(got.metres - 300)).toBeLessThanOrEqual(Math.abs(few.metres - 300));
    }
  });

  it('with `legal`: never a way against a one-way street, and the place is turned the way its way sets off', () => {
    const roads = new RoadNet(streets(true), 750);
    const f = roads.field(230, 0)!;
    let found = 0;
    for (let k = 0; k < 30; k++) {
      const got = placeAway(roads, f, [230, 0], { ...ask, legal: true, rnd: seeded(k) });
      if (!got) continue;
      found++;
      const [x, y] = roads.lanePoint(got.at, roads.lines[got.at.line].w / 2 + 1);
      const way = roads.route(f, x, y)!;
      expect(way.against).toBe(false);
      expect(mayGo(roads.lines[got.at.line], got.at.dir)).toBe(true);
      const [hx, hy] = roads.heading(got.at);
      expect(setsOffAhead(way.pts, Math.atan2(hy, hx))).toBe(true);
    }
    expect(found).toBeGreaterThan(25);
  });

  it('none where no place has such a way', () => {
    const roads = new RoadNet(streets(), 750);
    const f = roads.field(230, 0)!;
    // no way of 240 m and more begins within 60 m
    expect(placeAway(roads, f, [230, 0], { ...ask, near: 20, far: 60, rnd: seeded(1) })).toBeNull();
    // nor any place at all inside a part of town 10 m across
    expect(placeAway(roads, f, [230, 0], { ...ask, inside: 5, rnd: seeded(1) })).toBeNull();
  });
});

describe('where a newcomer’s own door is on the streets, and where they start for it', () => {
  it('the door’s ring on the street before it, and a start about 300 m of road off, turned the way there', () => {
    for (const oneWay of [false, true]) {
      const roads = new RoadNet(streets(oneWay), 750);
      for (let k = 0; k < 12; k++) {
        const got = startForDoor(roads, 750, DOOR, anywhere, { rnd: seeded(k) })!;
        expect(got).toBeTruthy();
        expect(roads.point(got.to.line, got.to.s)).toEqual([230, 0]);
        expect(got.metres).toBeGreaterThanOrEqual(OWN_WAY[0]);
        expect(got.metres).toBeLessThanOrEqual(OWN_WAY[1]);
        const [sx, sy] = roads.point(got.at.line, got.at.s);
        expect(Math.hypot(sx - 230, sy)).toBeGreaterThanOrEqual(OWN_START[0]);
        expect(Math.hypot(sx - 230, sy)).toBeLessThanOrEqual(OWN_START[1]);
        expect(mayGo(roads.lines[got.at.line], got.at.dir)).toBe(true);
      }
    }
  });

  it('where the streets have no such start, one within the wider bounds of the second go', () => {
    const roads = new RoadNet(streets(), 750);
    // a first go that nothing can meet (a way of 5 to 6 m from 110 m off and more), then the usual wider one
    const asks = [{ crow: OWN_START, way: [5, 6] as const }, OWN_ASKS[1]];
    for (let k = 0; k < 12; k++) {
      const got = startForDoor(roads, 750, DOOR, anywhere, { rnd: seeded(k), asks })!;
      expect(got).toBeTruthy();
      expect(got.metres).toBeGreaterThanOrEqual(OWN_WAY_WIDE[0]);
      expect(got.metres).toBeLessThanOrEqual(OWN_WAY_WIDE[1]);
    }
    // and none where neither can be met
    expect(startForDoor(roads, 750, DOOR, anywhere, { rnd: seeded(1), asks: [asks[0], asks[0]] })).toBeNull();
    // as they are: a first delivery's way first, the wider bounds after
    expect(OWN_ASKS.map((a) => a.way)).toEqual([OWN_WAY, OWN_WAY_WIDE]);
  });

  it('a place where the next part of town is not asked for, before any other; where there is none, any', () => {
    const roads = new RoadNet(streets(), 750);
    // the next part of town is asked for east of the door's street corner (as if the part loaded ended there)
    const calm = (x: number, _y: number) => x < 250;
    for (let k = 0; k < 20; k++) {
      const got = startForDoor(roads, 750, DOOR, anywhere, { rnd: seeded(k), calm })!;
      expect(got).toBeTruthy();
      const [x, y] = roads.lanePoint(got.at, roads.lines[got.at.line].w / 2 + 1);
      expect(calm(x, y)).toBe(true);
      expect(got.metres).toBeGreaterThanOrEqual(OWN_WAY_WIDE[0]);
      expect(got.metres).toBeLessThanOrEqual(OWN_WAY_WIDE[1]);
    }
    // nowhere calm: a start all the same, a first delivery's way off
    for (let k = 0; k < 6; k++) {
      const got = startForDoor(roads, 750, DOOR, anywhere, { rnd: seeded(k), calm: () => false })!;
      expect(got).toBeTruthy();
      expect(got.metres).toBeGreaterThanOrEqual(OWN_WAY[0]);
      expect(got.metres).toBeLessThanOrEqual(OWN_WAY[1]);
    }
  });

  it('none where no street is near, where no ring can stand there, or at the edge of the part of town loaded', () => {
    const roads = new RoadNet(streets(), 750);
    expect(startForDoor(roads, 750, [2000, 2000], anywhere)).toBeNull();
    expect(startForDoor(roads, 750, DOOR, () => null)).toBeNull();
    // the same streets in a part of town that ends 250 m out: the door is within 25 m of its edge
    expect(startForDoor(new RoadNet(streets(), 250), 250, DOOR, anywhere)).toBeNull();
  });
});

describe('where on the way to the door a plain run’s ring goes', () => {
  const straight = (metres: number): Pt[] => [[0, 0], [metres, 0]];

  it('a short way on from the car, and never nearer the door than a first drop-off is from its ring', () => {
    for (let k = 0; k < 50; k++) {
      const [x, y] = ringOnWay(straight(300), 300, seeded(k))!;
      expect(y).toBe(0);
      expect(x).toBeGreaterThanOrEqual(FIRST_RING_ON[0]);
      expect(x).toBeLessThanOrEqual(FIRST_RING_ON[1]);
      const short = ringOnWay(straight(200), 200, seeded(k))!;
      expect(short[0]).toBeGreaterThanOrEqual(FIRST_RING_ON[0]);
      expect(short[0]).toBeLessThanOrEqual(200 - OWN_RING_BEFORE);
    }
  });

  it('along the way’s corners, by road', () => {
    // 30 m east, then north
    const round: Pt[] = [[0, 0], [30, 0], [30, 400]];
    for (let k = 0; k < 20; k++) {
      const [x, y] = ringOnWay(round, 430, seeded(k))!;
      expect(x).toBe(30);
      expect(30 + y).toBeGreaterThanOrEqual(FIRST_RING_ON[0]);
      expect(30 + y).toBeLessThanOrEqual(FIRST_RING_ON[1]);
    }
  });

  it('none on a way too short for a ring and a drive on from it', () => {
    expect(ringOnWay(straight(150), 150)).toBeNull();
    expect(ringOnWay(straight(FIRST_RING_ON[0] + OWN_RING_BEFORE - 1), FIRST_RING_ON[0] + OWN_RING_BEFORE - 1)).toBeNull();
    expect(ringOnWay([], 300)).toBeNull();
  });
});

// ---------------------------------------------------------------- in the game

/** a ring on the map: a package, or the door a job goes to */
type Marker = Job['to'] & { plan?: { to: Marker; metres: number; pay: number; door?: true } | null };

interface Inside {
  parkCars: () => void;
  jobs: (dt: number) => void;
  pickups: Marker[];
  ownDoor: { at: { lon: number; lat: number }; tries: number } | null;
}
const inside = (g: Game): Inside => g as unknown as Inside;

/** A town of blocks 100 m square, twelve each way (as in `firstDelivery.test.ts`). */
function blocks(oneWay = false): World {
  const w = Object.assign(Object.create(World.prototype), {
    half: 750,
    centre: { lat: 50, lon: 10 },
    model: { group: new Group(), overlay: { snow: false }, repaint() {}, dispose() {} },
    roads: new RoadNet(streets(oneWay), 750),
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

/**
 * The game begun at the door in that town, as the page begins it: the player on foot beside the car they start
 * by, nobody else about. `said`: the lines the game says. Chance is the same each time a test runs (`seed`).
 */
async function begin(delivered: number, oneWay = false, seed = 1): Promise<{ g: Game; said: string[]; lay: (frames?: number) => Marker[]; way: (from: Pt, to: Pt) => { pts: Pt[]; metres: number; against: boolean } }> {
  vi.spyOn(World, 'load').mockResolvedValue(blocks(oneWay));
  vi.spyOn(Math, 'random').mockImplementation(seeded(seed));
  const g = new Game({ clientWidth: 1280, clientHeight: 800 } as HTMLCanvasElement, false);
  inside(g).parkCars = () => undefined;
  g.render = false;
  g.delivered = delivered;
  const said: string[] = [];
  g.onToast = (text) => said.push(text);
  await g.start({ lon: DOOR[0], lat: DOOR[1] });
  Object.assign(inside(g), { spawnTraffic: () => null, spawnPerson: () => undefined, descent: 0 });
  const lay = (frames = 60) => {
    for (let k = 0; k < frames; k++) inside(g).jobs(0.016);
    return inside(g).pickups;
  };
  const way = (from: Pt, to: Pt) => g.world.roads.route(g.world.roads.field(to[0], to[1])!, from[0], from[1])!;
  return { g, said, lay, way };
}

const xy = (m: { at: { lon: number; lat: number } }): Pt => [m.at.lon, m.at.lat];
const put = (car: Car, [x, y]: Pt) => Object.assign(car, { x, y, vx: 0, vy: 0 });

describe('a newcomer’s first delivery goes to their own door (trial ?try=owndoor)', () => {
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

  it('they start about 300 m of road from it, beside the car, which faces the way there', async () => {
    for (const oneWay of [false, true]) {
      for (let n = 0; n < 12; n++) {
        const { g, way } = await begin(0, oneWay, n);
        // put down at the door, as always
        const before = g.treeCar()!;
        expect(Math.hypot(before.x - DOOR[0], before.y - DOOR[1])).toBeLessThan(40);
        expect(g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] })).toBe(true);
        const car = g.treeCar()!;
        expect(car).toBe(before);
        const [px, py] = g.pos();
        // the player stands beside it still
        expect(Math.hypot(px - car.x, py - car.y)).toBeLessThan(6);
        const home = way([car.x, car.y], [230, 0]);
        expect(home.metres).toBeGreaterThanOrEqual(OWN_WAY[0] - 15);
        expect(home.metres).toBeLessThanOrEqual(OWN_WAY[1] + 15);
        expect(home.against).toBe(false);
        expect(setsOffAhead(home.pts, car.th)).toBe(true);
        // and never against its one-way street: the way the car faces is the way its street goes (read in the
        // middle of a block, where the street nearest the car is its own and not the one crossing it)
        const midBlock = (v: number) => Math.abs((((v % 100) + 100) % 100) - 50) < 25;
        if (midBlock(car.x) || midBlock(car.y)) {
          const on = streetAt(g.world.roads, car.x, car.y, car.th)!;
          const [hx, hy] = g.world.roads.heading(on);
          expect(hx * Math.cos(car.th) + hy * Math.sin(car.th)).toBeGreaterThan(0.9);
        }
      }
    }
  });

  it('one ring on the way, a short way on, and its drop-off at the door: about 300 m in all', async () => {
    for (const oneWay of [false, true]) {
      for (let n = 0; n < 12; n++) {
        const { g, lay, way } = await begin(0, oneWay, n + 100);
        g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] });
        const car = g.treeCar()!;
        g.newRun();
        const rings = lay(OWN_RING_TRIES);
        expect(rings.length).toBe(1);
        const ring = rings[0];
        expect(ring.plan?.door).toBe(true);
        // the drop-off is the street before the door
        expect(xy(ring.plan!.to)).toEqual([230, 0]);
        const toRing = way([car.x, car.y], xy(ring));
        const home = way([car.x, car.y], [230, 0]);
        expect(toRing.metres).toBeGreaterThanOrEqual(FIRST_RING_ON[0] - 15);
        expect(toRing.metres).toBeLessThanOrEqual(FIRST_RING_WAY);
        expect(toRing.against).toBe(false);
        expect(setsOffAhead(toRing.pts, car.th)).toBe(true);
        expect(ring.plan!.metres).toBeGreaterThanOrEqual(OWN_RING_BEFORE - 30);
        expect(ring.plan!.metres).toBeLessThanOrEqual(OWN_WAY_WIDE[1]);
        // the ring is on the way, not a way round
        expect(toRing.metres + ring.plan!.metres).toBeLessThanOrEqual(home.metres + 60);
        // no more of them in the frames after
        expect(lay().length).toBe(1);
      }
    }
  });

  it('said as it comes on board and as it is delivered; its clock and pay are any delivery’s by its way; then a run’s usual rings', async () => {
    const { g, said, lay } = await begin(0);
    g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] });
    const car = g.treeCar()!;
    g.newRun();
    const [ring] = lay();
    const planned = ring.plan!;
    g.seat(car);
    put(car, xy(ring));
    inside(g).jobs(0.016);
    expect(g.job?.door).toBe(true);
    expect(xy(g.job!.to)).toEqual([230, 0]);
    expect(said).toContain(T.flashOwnDoor);
    expect(g.job!.pay).toBe(Math.max(50, Math.round((planned.metres * 0.5) / 10) * 10));
    expect(g.job!.clock0).toBeCloseTo(25 + planned.metres / 7, 1);
    put(car, xy(g.job!.to));
    inside(g).jobs(0.016);
    expect(g.delivered).toBe(1);
    expect(said.some((line) => line.startsWith(T.ownDoorDelivered(1, 3)))).toBe(true);
    const rings = lay(200);
    expect(rings.length).toBe(3);
    for (const m of rings) {
      expect(m.plan?.door).toBeUndefined();
      expect(m.plan!.metres).toBeGreaterThan(FIRST_DROP_WAY[1]);
    }
  });

  it('a first package lost to its clock: the next goes to the door again', async () => {
    const { g, lay } = await begin(0);
    g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] });
    const car = g.treeCar()!;
    g.newRun();
    const [ring] = lay();
    g.seat(car);
    put(car, xy(ring));
    inside(g).jobs(0.016);
    g.job!.left = 0.01;
    for (let k = 0; k < 5 && g.job; k++) g.update(0.016, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false } as Parameters<Game['update']>[1]);
    expect(g.job).toBeNull();
    expect(g.delivered).toBe(0);
    const rings = lay();
    expect(rings.length).toBe(1);
    expect(rings[0].plan?.door).toBe(true);
    expect(xy(rings[0].plan!.to)).toEqual([230, 0]);
  });

  it('across the edge of a part of town: the ring laid in the last one still goes to the door, and so does the next', async () => {
    const { g, said, lay } = await begin(0);
    g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] });
    const car = g.treeCar()!;
    g.newRun();
    const [ring] = lay();
    expect(ring.plan?.door).toBe(true);
    // the next part of town is loaded: the same streets, another world
    g.world = blocks();
    g.seat(car);
    put(car, xy(ring));
    inside(g).jobs(0.016);
    expect(g.job?.door).toBe(true);
    expect(xy(g.job!.to)).toEqual([230, 0]);
    expect(said).toContain(T.flashOwnDoor);
    // by its way from the ring, worked out in this part of town
    expect(g.job!.clock0).toBeGreaterThan(25 + (OWN_RING_BEFORE - 30) / 7);
    // lost to its clock: the next ring is laid in this part of town, to the door again
    g.job!.left = 0.01;
    for (let k = 0; k < 5 && g.job; k++) g.update(0.016, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false } as Parameters<Game['update']>[1]);
    expect(g.job).toBeNull();
    put(car, [car.x, car.y]);
    const rings = lay();
    expect(rings.length).toBe(1);
    expect(rings[0].plan?.door).toBe(true);
    expect(xy(rings[0].plan!.to)).toEqual([230, 0]);
  });

  it('someone who has delivered before starts where they named, as always', async () => {
    const { g, lay } = await begin(3);
    const before = { ...g.treeCar()! };
    expect(g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] })).toBe(false);
    const car = g.treeCar()!;
    expect([car.x, car.y, car.th]).toEqual([before.x, before.y, before.th]);
    g.newRun();
    const rings = lay(200);
    expect(rings.length).toBe(3);
    for (const m of rings) expect(m.plan?.door).toBeUndefined();
  });

  it('where the streets have no start for it, nothing is moved and the first delivery is today’s', async () => {
    const { g, lay } = await begin(0);
    const before = { ...g.treeCar()! };
    // no street within 200 m of the place named
    expect(g.startFromDoor({ lon: 2000, lat: 2000 })).toBe(false);
    const car = g.treeCar()!;
    expect([car.x, car.y, car.th]).toEqual([before.x, before.y, before.th]);
    g.newRun();
    const rings = lay();
    expect(rings.length).toBe(1);
    expect(rings[0].plan?.door).toBeUndefined();
    expect(rings[0].plan!.metres).toBeLessThanOrEqual(FIRST_DROP_WAY[1]);
  });

  it('where no ring fits on the way (they drove up to the door first), today’s first delivery after a moment', async () => {
    const { g, lay } = await begin(0);
    g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] });
    const car = g.treeCar()!;
    g.seat(car);
    // 100 m of road from the door: too short for a ring and a drive on from it
    put(car, [130, 0]);
    g.newRun();
    expect(lay(OWN_RING_TRIES).length).toBe(0);
    expect(inside(g).ownDoor).toBeTruthy();
    const rings = lay();
    expect(inside(g).ownDoor).toBeNull();
    expect(rings.length).toBe(1);
    expect(rings[0].plan?.door).toBeUndefined();
    expect(rings[0].plan!.metres).toBeLessThanOrEqual(FIRST_DROP_WAY[1]);
  });

  it('a run a friend sent keeps its places', async () => {
    const { g, lay } = await begin(0);
    g.startFromDoor({ lon: DOOR[0], lat: DOOR[1] });
    g.newRun({
      start: { lon: 0, lat: 0 },
      legs: [
        { from: { lon: 400, lat: 0 }, to: { lon: -400, lat: 0 }, kind: 'plain' },
        { from: { lon: 0, lat: 400 }, to: { lon: 0, lat: -400 }, kind: 'plain' },
        { from: { lon: -400, lat: 400 }, to: { lon: 400, lat: -400 }, kind: 'plain' },
      ],
    });
    const rings = lay(20);
    expect(rings.length).toBe(1);
    expect(xy(rings[0])).toEqual([400, 0]);
  });
});
