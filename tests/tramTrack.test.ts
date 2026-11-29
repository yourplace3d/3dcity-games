import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import type { Car } from '../src/game/cars';
import { Game } from '../src/game/game';
import type { LineFeature } from '../src/geo/osm';
import { RoadNet } from '../src/game/roads';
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
    },
  };
});

const track = (pts: LineFeature['pts'], railDir?: 1 | -1): LineFeature => ({ kind: 'rail', pts, widthM: 1.6, bridge: false, ...(railDir ? { railDir } : {}) });
const street: LineFeature = { kind: 'minor', pts: [[-300, -150], [300, -150]], widthM: 6, bridge: false };
// two tracks 3 m apart, both drawn from west to east: the south one (line 0) and the north one (line 1)
const double = (): LineFeature[] => [track([[-300, -1.5], [300, -1.5]]), track([[-300, 1.5], [300, 1.5]])];
const ways = (net: RoadNet, line: number): number[] => [...new Set(net.lines[line].railWay)];

describe('the way trams run on double track', () => {
  it('keeps them to the right-hand track where traffic keeps right', () => {
    const net = new RoadNet(double(), 750);
    // going east the other track is on the left of the south one: that is the track for east
    expect(ways(net, 0)).toEqual([1]);
    expect(ways(net, 1)).toEqual([-1]);
    expect(net.railWay(0, 100)).toBe(1);
    expect(net.railMay({ line: 0, s: 100, dir: 1 })).toBe(true);
    expect(net.railMay({ line: 0, s: 100, dir: -1 })).toBe(false);
  });

  it('keeps them to the left-hand track where traffic keeps left', () => {
    const net = new RoadNet(double(), 750, true);
    expect(ways(net, 0)).toEqual([-1]);
    expect(ways(net, 1)).toEqual([1]);
  });

  it('does not depend on which way the map drew a track', () => {
    const net = new RoadNet([track([[-300, -1.5], [300, -1.5]]), track([[300, 1.5], [-300, 1.5]])], 750);
    // both run with their points: east on the south one, west on the north one
    expect(ways(net, 0)).toEqual([1]);
    expect(ways(net, 1)).toEqual([1]);
  });

  it('leaves single track to both ways, and a track that only crosses or is far off tells nothing', () => {
    const net = new RoadNet([track([[-300, 0], [300, 0]]), track([[0, -200], [0, 200]]), track([[-300, 20], [300, 20]]), street], 750);
    for (const line of [0, 1, 2]) expect(ways(net, line)).toEqual([0]);
    expect(net.lines[3].railWay).toBeNull();
    expect(net.railMay({ line: 0, s: 100, dir: -1 })).toBe(true);
  });

  it('does not take a branch that leaves at points for the other track', () => {
    const net = new RoadNet([track([[-300, 0], [300, 0]]), track([[0, 0], [200, 30]])], 750);
    expect(ways(net, 0)).toEqual([0]);
    expect(ways(net, 1)).toEqual([0]);
  });

  it('takes the way the map says where it says one', () => {
    const net = new RoadNet([track([[-300, 0], [300, 0]], -1)], 750);
    expect(ways(net, 0)).toEqual([-1]);
  });

  it('is told only where there are two tracks: double track that becomes single', () => {
    // the north track ends half way; from there on the south one is single track
    const net = new RoadNet([track([[-300, -1.5], [300, -1.5]]), track([[-300, 1.5], [0, 1.5]])], 750);
    expect(net.railWay(0, 100)).toBe(1);
    expect(net.railWay(0, 500)).toBe(0);
  });

  it('holds on a turning loop, where one line comes back beside itself', () => {
    const pts: LineFeature['pts'] = [[-300, -1.5], [200, -1.5]];
    for (let k = 1; k < 16; k++) pts.push([200 + 30 * Math.sin((k / 16) * Math.PI) , -1.5 + 1.5 * (1 - Math.cos((k / 16) * Math.PI))]);
    pts.push([200, 1.5], [-300, 1.5]);
    const net = new RoadNet([track(pts)], 750);
    // out along the south side, round, and back along the north side: with the points all the way
    expect(net.railWay(0, 100)).toBe(1);
    expect(net.railWay(0, net.lines[0].len - 100)).toBe(1);
    expect(ways(net, 0)).not.toContain(-1);
  });

  it('knows the other track beside a place', () => {
    const net = new RoadNet(double(), 750);
    const other = net.otherTrack(0, 100)!;
    expect(other.line).toBe(1);
    expect(other.dir).toBe(-1);
    expect(other.s).toBeCloseTo(100);
    expect(new RoadNet([track([[-300, 0], [300, 0]])], 750).otherTrack(0, 100)).toBeNull();
  });
});

describe('trams on double track', () => {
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

  type Inside = { cars: Car[]; viewR: number; addCar: (k: string, x: number, y: number, th: number) => Car; spawnTraffic: (k: string, a: number, b: number) => Car | null; drive: (c: Car, dt: number) => void; onRails: (c: Car, dt: number) => void; dropCar: (c: Car) => void };
  async function world(lines: LineFeature[], leftHand = false) {
    const roads = new RoadNet([...lines, street], 750, leftHand);
    const w = {
      half: 750,
      leftHand,
      model: { group: new Group() },
      roads,
      proj: { toLocal: (lon: number, lat: number): [number, number] => [lon, lat], toLngLat: (x: number, y: number) => ({ lon: x, lat: y }) },
      free: () => true,
      groundY: () => 0,
      inWater: () => false,
      inStream: () => false,
      needsRecentre: () => null,
      dispose: vi.fn(),
      sights: [],
      services: [],
      stops: [],
      solids: { push: () => null, blocked: () => false },
    } as unknown as World;
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = new Game({ clientWidth: 800, clientHeight: 600 } as HTMLCanvasElement, false);
    (g as unknown as { parkCars: () => void }).parkCars = vi.fn();
    await g.start({ lon: 0, lat: 0 });
    return { w, roads, inside: g as unknown as Inside };
  }
  const run = (inside: Inside, w: World, tram: Car, seconds: number, each?: () => void) => {
    for (let t = 0; t < seconds; t += 0.05) {
      inside.drive(tram, 0.05);
      tram.step(0.05, w);
      inside.onRails(tram, 0.05);
      each?.();
    }
  };

  it('set off on the track of their side, each time', async () => {
    for (const leftHand of [false, true]) {
      const { inside } = await world(double(), leftHand);
      let n = 0;
      for (let k = 0; k < 200 && n < 25; k++) {
        const tram = inside.spawnTraffic('tram', 40, 280);
        if (!tram) continue;
        n++;
        // east on the south track, west on the north one; the other way round where traffic keeps left
        const east = Math.cos(tram.th) > 0;
        expect(tram.y < 0).toBe(leftHand ? !east : east);
        inside.dropCar(tram);
      }
      expect(n).toBe(25);
    }
  });

  it('take the track of their side where single track becomes double', async () => {
    // single track from the west; at x = 0 it parts into a south and a north track
    const fork = [track([[-300, 0], [0, 0]]), track([[0, 0], [30, -1.5], [300, -1.5]]), track([[0, 0], [30, 1.5], [300, 1.5]])];
    for (const leftHand of [false, true]) {
      const { w, inside } = await world(fork, leftHand);
      const tram = inside.addCar('tram', -120, 0, 0);
      tram.driver = 'ai';
      run(inside, w, tram, 30);
      expect(tram.x).toBeGreaterThan(60);
      expect(tram.y).toBeCloseTo(leftHand ? 1.5 : -1.5, 0);
    }
  });

  it('at the end of double track change to the other track, in sight, and do not come back along their own', async () => {
    const { w, inside } = await world(double());
    inside.viewR = 2000;
    const tram = inside.addCar('tram', 200, -1.5, 0);
    tram.driver = 'ai';
    let wrong = 0;
    // never on the south track going west, nor on the north one going east
    run(inside, w, tram, 60, () => { if (Math.abs(tram.speed) > 0.5 && (tram.y < 0) !== (Math.cos(tram.th) > 0)) wrong++; });
    expect(wrong).toBe(0);
    expect(Math.cos(tram.th)).toBeLessThan(0);
    expect(tram.y).toBeCloseTo(1.5, 0);
    expect(tram.x).toBeLessThan(150);
  });

  it('at the end of double track go, out of sight', async () => {
    const { w, inside } = await world(double());
    inside.viewR = 50;
    const tram = inside.addCar('tram', 200, -1.5, 0);
    tram.driver = 'ai';
    run(inside, w, tram, 40);
    expect(tram.gone).toBe(true);
  });

  it('still turn round at the end of single track', async () => {
    const { w, inside } = await world([track([[-300, 0], [300, 0]])]);
    inside.viewR = 50;
    const tram = inside.addCar('tram', 200, 0, 0);
    tram.driver = 'ai';
    run(inside, w, tram, 60);
    expect(tram.gone).toBe(false);
    expect(Math.cos(tram.th)).toBeLessThan(0);
    expect(tram.x).toBeLessThan(250);
  });
});
