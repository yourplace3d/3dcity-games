import { describe, expect, it } from 'vitest';
import { CHAINS, ERRANDS, errandDue, errandPay, FIRST_S, EVERY_S, inventPick, nextErrand, PER_DAY, pickSpot, readAreaSpots, readErrands, type Spot } from '../src/game/errands';
import type { AreaFeature, LineFeature } from '../src/geo/osm';
import { makeProjector } from '../src/geo/projection';
import { T } from '../src/i18n';

const square = (cx: number, cy: number, side: number): Array<[number, number]> => [
  [cx - side / 2, cy - side / 2],
  [cx + side / 2, cy - side / 2],
  [cx + side / 2, cy + side / 2],
  [cx - side / 2, cy + side / 2],
];
const water = (cls: string, cx: number, cy: number, side: number): AreaFeature => ({ kind: 'water', cls, polys: [{ outer: square(cx, cy, side), holes: [] }] });
const anywhere = (x: number, y: number): [number, number] => [x, y + 5];

describe('places for errands, from the map', () => {
  it('counts a pool only from the size of a public one, and reads rivers, lakes and parks along their edges', () => {
    const areas: AreaFeature[] = [
      water('swimming_pool', 100, 0, 8), // a garden's pool: 64 m²
      water('swimming_pool', 300, 0, 25), // 625 m²
      water('lake', -300, 0, 120),
      water('pond', -300, 300, 20), // too small for a swim
      { kind: 'green', cls: 'park', polys: [{ outer: square(0, 400, 100), holes: [] }] },
    ];
    const lines: LineFeature[] = [{ kind: 'river', widthM: 22, pts: [[-500, -400], [500, -400]], bridge: false }];
    const spots = readAreaSpots(areas, lines, 700);
    const pools = spots.filter((s) => s.kind === 'pool');
    expect(pools).toHaveLength(1);
    expect(pools[0].x).toBeCloseTo(300);
    expect(spots.filter((s) => s.kind === 'river').length).toBeGreaterThan(15);
    expect(spots.filter((s) => s.kind === 'lake').length).toBeGreaterThan(5);
    expect(spots.some((s) => s.kind === 'lake' && s.y > 200)).toBe(false);
    expect(spots.filter((s) => s.kind === 'park').length).toBeGreaterThan(5);
  });
});

describe('the chain of places', () => {
  const spots: Spot[] = [
    { kind: 'river', x: 400, y: 0 },
    { kind: 'lake', x: 200, y: 0 },
    { kind: 'pool', x: 60, y: 0 }, // too near to drive to
    { kind: 'cafe', x: 500, y: 0 },
  ];
  it('a swim: the pool first, else the river before the lake, even where the lake is nearer', () => {
    expect(pickSpot('swim', spots, 0, 0, anywhere)).toMatchObject({ kind: 'river', x: 400 });
    expect(pickSpot('swim', [...spots, { kind: 'pool', x: 800, y: 0 }], 0, 0, anywhere)).toMatchObject({ kind: 'pool', x: 800 });
  });
  it('a spot whose ring finds no street gives way to the next one, then to the next kind', () => {
    const noRiver = (x: number, y: number): [number, number] | null => (x === 400 ? null : [x, y]);
    expect(pickSpot('swim', spots, 0, 0, noRiver)).toMatchObject({ kind: 'lake' });
  });
  it('bread: a café where there is no bakery; nothing at all where the chain has nothing', () => {
    expect(pickSpot('bread', spots, 0, 0, anywhere)).toMatchObject({ kind: 'cafe', rx: 500, ry: 5 });
    expect(pickSpot('pharmacy', spots, 0, 0, anywhere)).toBeNull();
  });
  it('every errand has a chain, and none goes to a hospital', () => {
    for (const k of ERRANDS) expect(CHAINS[k].length).toBeGreaterThan(1);
    expect(Object.values(CHAINS).flat()).not.toContain('hospital');
  });
});

describe('a place made up', () => {
  const proj = makeProjector({ lon: 11.08, lat: 49.45 });
  const buildings = Array.from({ length: 400 }, (_, i) => ({ x: ((i % 20) - 10) * 80, y: (Math.floor(i / 20) - 10) * 80, area: 200 + ((i * 37) % 500) }));
  it('stands on a big building, the same wherever the player starts from', () => {
    const a = inventPick('swim', 0, 0, proj, buildings, anywhere);
    expect(a).not.toBeNull();
    expect(a!.kind).toBeNull();
    expect(buildings.find((b) => b.x === a!.x && b.y === a!.y)!.area).toBeGreaterThanOrEqual(350);
    // from a few metres on, the same cells and the same place
    expect(inventPick('swim', 10, 5, proj, buildings, anywhere)).toEqual(a);
    // another errand has its own place
    expect(inventPick('bread', 0, 0, proj, buildings, anywhere)).not.toEqual(a);
  });
  it('none without big buildings', () => {
    expect(inventPick('swim', 0, 0, proj, buildings.map((b) => ({ ...b, area: 100 })), anywhere)).toBeNull();
  });
});

describe('when an errand comes', () => {
  const s = readErrands(null);
  const o = { today: '2026-12-06', playedS: FIRST_S, sinceS: EVERY_S, home: true, free: true };
  it('after a while of free play, with a home, and nothing else on', () => {
    expect(errandDue(s, o)).toBe(true);
    expect(errandDue(s, { ...o, playedS: FIRST_S - 1 })).toBe(false);
    expect(errandDue(s, { ...o, sinceS: EVERY_S - 1 })).toBe(false);
    expect(errandDue(s, { ...o, home: false })).toBe(false);
    expect(errandDue(s, { ...o, free: false })).toBe(false);
  });
  it('a few a day', () => {
    expect(errandDue({ ...s, day: o.today, n: PER_DAY }, o)).toBe(false);
    expect(errandDue({ ...s, day: '2026-12-05', n: PER_DAY }, o)).toBe(true);
  });
  it('never the same twice running', () => {
    for (let r = 0; r < 1; r += 0.05) expect(nextErrand('swim', r)).not.toBe('swim');
  });
  it('pays a little, a favour more than a swim', () => {
    expect(errandPay('bread', 500)).toBeGreaterThan(errandPay('swim', 500));
    expect(errandPay('groceries', 5000)).toBe(150);
  });
  it('reads a broken save as a new one', () => {
    expect(readErrands('{"day":3,"n":-1,"last":"dance"}')).toEqual({ day: '', n: 0, last: null, done: 0 });
  });
});

describe('texts', () => {
  it('ask, line and done for every errand and every place of its chain, and one made up', () => {
    for (const k of ERRANDS)
      for (const s of [...CHAINS[k], null]) {
        expect(T.errandAsk(k, s).length).toBeGreaterThan(10);
        expect(T.errandLine(k, s, ' · 400 m')).toContain('400 m');
        expect(T.errandDone(k, s).length).toBeGreaterThan(5);
      }
  });
});
