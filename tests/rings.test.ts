import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group, Mesh, type MeshBasicMaterial } from 'three';
import { Game } from '../src/game/game';
import { jobCash, RING } from '../src/game/services';
import { Roofs } from '../src/game/passages';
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

const colourOf = (mesh: Group): string => `#${((mesh.children[0] as Mesh).material as MeshBasicMaterial).color.getHexString()}`;

describe('the colours of the rings', () => {
  it('each giver its own, none the yellow of a drop-off', () => {
    const all = Object.values(RING);
    expect(new Set(all).size).toBe(all.length);
    expect(all).not.toContain('#ffd400');
  });
});

describe('the rings in the game', () => {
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

  async function playing(services: Array<{ kind: 'fuel' | 'fire' | 'police'; x: number; y: number }> = [], free: (x: number, y: number) => boolean = () => true, roofs?: Roofs) {
    const w = {
      roofs,
      half: 750,
      model: { group: new Group() },
      roads: new RoadNet([{ kind: 'minor', pts: [[-600, 0], [600, 0]], widthM: 6, bridge: false }], 750),
      proj: { toLocal: (lon: number, lat: number): [number, number] => [lon, lat], toLngLat: (x: number, y: number) => ({ lon: x, lat: y }) },
      free,
      groundY: () => 0,
      needsRecentre: () => null,
      dispose: vi.fn(),
      sights: [],
      services,
    } as unknown as World;
    vi.spyOn(World, 'load').mockResolvedValue(w);
    const g = new Game({ clientWidth: 800, clientHeight: 600 } as HTMLCanvasElement, false);
    (g as unknown as { parkCars: () => void }).parkCars = vi.fn();
    await g.start({ lon: 0, lat: 0 });
    g.car = null;
    g.me.x = 0;
    g.me.y = 0;
    const inside = g as unknown as { jobs: (dt: number) => void; placeMarkers: () => void; clock: number; pickups: Array<{ mesh: Group; kind?: string }> };
    return { g, inside };
  }

  it('a run’s packages are turquoise, and so are the arrow and the little map’s dots', async () => {
    const { g, inside } = await playing();
    g.newRun();
    for (let i = 0; i < 20 && !inside.pickups.length; i++) inside.jobs(0.1);
    expect(inside.pickups.length).toBeGreaterThan(0);
    expect(colourOf(inside.pickups[0].mesh)).toBe(RING.plain);
    expect(g.hud().target?.colour).toBe(RING.plain);
    expect(g.mapView().pickups[0].colour).toBe(RING.plain);
  });

  it('a station’s package has the colour of its sign: orange at the pump, red at the flame, blue at the badge', async () => {
    const { g, inside } = await playing([
      { kind: 'fuel', x: 300, y: 8 },
      { kind: 'fire', x: -300, y: 8 },
      { kind: 'police', x: 500, y: 8 },
    ]);
    g.run.over = true;
    inside.jobs(1);
    const by = Object.fromEntries(inside.pickups.map((m) => [m.kind, colourOf(m.mesh)]));
    expect(by).toEqual({ supply: RING.supply, rush: RING.rush, clean: RING.clean });
    // the arrow points to the nearest, in its colour
    expect(['#ff8a1f', '#ff3b30']).toContain(g.hud().target?.colour);
    expect(new Set(g.mapView().pickups.map((p) => p.colour))).toEqual(new Set([RING.supply, RING.rush, RING.clean]));
  });

  it('never where a building stands across the street: not a package, not a drop-off', async () => {
    // the map has the street running into a building east of x = 100 (as North Bridge into Waverley station)
    const { g, inside } = await playing([], (x) => x < 100);
    g.newRun();
    const xs: number[] = [];
    for (let i = 0; i < 400; i++) {
      inside.jobs(0.1);
      for (const m of inside.pickups.splice(0)) xs.push((m as unknown as { at: { lon: number } }).at.lon);
    }
    expect(xs.length).toBeGreaterThan(10);
    expect(xs.every((x) => x < 100)).toBe(true);
    // and the drop-off of a job, the same
    g.run.over = true;
    const drops: number[] = [];
    for (let i = 0; i < 30; i++) {
      (g as unknown as { take: (m: unknown) => void }).take((g as unknown as { markerAt: (c: string, at: { lon: number; lat: number }) => unknown }).markerAt(RING.plain, { lon: -50, lat: 0 }));
      if (g.job) drops.push(g.job.to.at.lon);
      g.job = null;
    }
    expect(drops.length).toBeGreaterThan(10);
    expect(drops.every((x) => x < 100)).toBe(true);
  });

  it('never under a roof, where it would be hidden: not a package, not a drop-off', async () => {
    // the street runs 200 m under a building, east of x = 100 (as West 41st Street under the bus terminal in New York)
    const roof = { poly: { outer: [[100, -12], [300, -12], [300, 12], [100, 12]] as Array<[number, number]>, holes: [] }, height: 30, minHeight: 4 };
    const { g, inside } = await playing([], () => true, new Roofs([roof]));
    const hidden = (x: number) => x > 100 - 2.5 && x < 300 + 2.5;
    g.newRun();
    const xs: number[] = [];
    for (let i = 0; i < 400; i++) {
      inside.jobs(0.1);
      for (const m of inside.pickups.splice(0)) xs.push((m as unknown as { at: { lon: number } }).at.lon);
    }
    expect(xs.length).toBeGreaterThan(10);
    expect(xs.filter(hidden)).toEqual([]);
    g.run.over = true;
    const drops: number[] = [];
    for (let i = 0; i < 40; i++) {
      (g as unknown as { take: (m: unknown) => void }).take((g as unknown as { markerAt: (c: string, at: { lon: number; lat: number }) => unknown }).markerAt(RING.plain, { lon: -50, lat: 0 }));
      if (g.job) drops.push(g.job.to.at.lon);
      g.job = null;
    }
    expect(drops.length).toBeGreaterThan(10);
    expect(drops.filter(hidden)).toEqual([]);
  });

  it('a ring at the mouth of a way under a building, a step out of it into the open', async () => {
    const roof = { poly: { outer: [[100, -12], [300, -12], [300, 12], [100, 12]] as Array<[number, number]>, holes: [] }, height: 30, minHeight: 4 };
    const { g } = await playing([], () => true, new Roofs([roof]));
    const standOn = (g as unknown as { standOn: (p: { line: number; s: number; dir: number }) => { s: number } | null }).standOn.bind(g);
    // the street runs from x = -600: s = 704 is 4 m in under the roof, s = 750 far in
    const at = standOn({ line: 0, s: 704, dir: 1 });
    expect(at).not.toBeNull();
    expect(600 + 100 - at!.s).toBeGreaterThanOrEqual(2.5);
    expect(600 + 100 - at!.s).toBeLessThan(10);
    expect(standOn({ line: 0, s: 750, dir: 1 })).toBeNull();
  });

  it('a station whose own spot lies against a wall still has its package, a step along the street', async () => {
    // the kiosk's wall comes within a metre of the street at the station's spot
    const { g, inside } = await playing([{ kind: 'fuel', x: 300, y: 8 }], (x) => Math.abs(x - 300) > 3);
    g.run.over = true;
    inside.jobs(1);
    expect(inside.pickups.map((m) => m.kind)).toEqual(['supply']);
    const at = (inside.pickups[0] as unknown as { at: { lon: number } }).at.lon;
    expect(Math.abs(at - 300)).toBeGreaterThan(3);
    expect(Math.abs(at - 300)).toBeLessThan(10);
  });

  it('a party’s food is pink, as its sign', async () => {
    const { g, inside } = await playing();
    g.startParty({ pick: { lon: 400, lat: 0 }, door: { lon: -300, lat: 0 }, say: 'The pizza is on board' });
    inside.jobs(0.016);
    expect(colourOf(inside.pickups[0].mesh)).toBe(RING.party);
    expect(g.hud().target?.colour).toBe(RING.party);
  });

  it('while a home waits for a station’s package, the station’s ring is green and flashes as the one the arrow points to', async () => {
    const { g, inside } = await playing([{ kind: 'fuel', x: 300, y: 8 }]);
    g.run.over = true;
    inside.jobs(1);
    const ring = inside.pickups[0];
    g.special = { at: { lon: -300, lat: 0 }, say: { plain: '', supply: '', rush: '', clean: '' } };
    // the flash: the sine of the clock is low, and the chosen ring is white
    inside.clock = (3 * Math.PI) / 2 / 7;
    inside.placeMarkers();
    expect(ring.mesh.visible).toBe(true);
    expect(colourOf(ring.mesh)).toBe('#ffffff');
    expect(ring.mesh.scale.x).toBeGreaterThan(1.1);
    // its dot on the maps is a steady green, and the arrow is always yellow (it is drawn so, whatever this says)
    expect(g.mapView().pickups[0].colour).toBe(RING.home);
    // and back to green, the colour of homes, not its own
    inside.clock = Math.PI / 2 / 7;
    inside.placeMarkers();
    expect(colourOf(ring.mesh)).toBe(RING.home);
  });
  it('a package knows its drop-off and the cash it pays as it is laid, and taking it keeps both', async () => {
    const { g, inside } = await playing();
    g.newRun();
    for (let i = 0; i < 20 && !inside.pickups.length; i++) inside.jobs(0.1);
    const m = inside.pickups[0] as unknown as { at: { lon: number; lat: number }; plan: { to: unknown; pay: number } | null };
    expect(m.plan).toBeTruthy();
    expect(m.plan!.pay).toBeGreaterThanOrEqual(50);
    // the drop-off's ring is put up only once the package is on board
    expect(g.scene.children).not.toContain((m.plan!.to as { mesh: Group }).mesh);
    g.me.x = m.at.lon;
    g.me.y = m.at.lat;
    inside.jobs(0.1);
    expect(g.job?.to).toBe(m.plan!.to);
    expect(jobCash(g.job!.pay, g.payLevel())).toBe(m.plan!.pay);
    expect(g.scene.children).toContain(g.job!.to.mesh);
  });

  it('a package to a shop of a kind is what such a shop waits for, on its line and as it is taken', async () => {
    const { g, inside } = await playing();
    // a bakery every 40 m along the street: wherever the drop-off is, it is in front of one
    (g.world as unknown as { places: unknown[] }).places = Array.from({ length: 31 }, (_, i) => ({ kind: 'bakery', x: -600 + i * 40, y: 8 }));
    const said: string[] = [];
    g.onToast = (t: string) => void said.push(t);
    g.newRun();
    for (let i = 0; i < 20 && !inside.pickups.length; i++) inside.jobs(0.1);
    const m = inside.pickups[0] as unknown as { at: { lon: number; lat: number } };
    g.me.x = m.at.lon;
    g.me.y = m.at.lat;
    inside.jobs(0.1);
    expect(['Flour', 'Yeast', 'Butter']).toContain(g.hud().job?.cargo);
    expect(said.some((t) => / for the bakery on board/.test(t))).toBe(true);
  });
});
