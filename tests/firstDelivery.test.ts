import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { Game, type Course, type Job } from '../src/game/game';
import type { Car } from '../src/game/cars';
import { FIRST_DROP_WAY, FIRST_RING_OFF, FIRST_RING_ON, FIRST_RING_WAY, FIRST_TREE_FAR, FIRST_TREE_ON, FIRST_TREE_ON_SHORT, FIRST_TREE_WAY, FIRST_TRIES, comingAlong, firstFamily, homesAhead, homesAt, onAlong, placesAhead, setsOffAhead, streetAt, wayToFace } from '../src/game/firstDelivery';
import { mayGo, RoadNet, type PathState } from '../src/game/roads';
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

type Pt = [number, number];

describe('a way that sets off the way the car faces', () => {
  const east: Pt[] = [[0, 0], [200, 0]];
  it('ahead, and behind', () => {
    expect(setsOffAhead(east, 0)).toBe(true);
    expect(setsOffAhead(east, Math.PI)).toBe(false);
    // across the car's nose counts as neither way round: not ahead
    expect(setsOffAhead(east, Math.PI / 2 + 0.2)).toBe(false);
    expect(setsOffAhead(east, Math.PI / 2 - 0.2)).toBe(true);
  });
  it('read a little way along, past the first corner: a few metres back to the junction, then on, is ahead', () => {
    const round: Pt[] = [[0, 0], [-5, 0], [-5, 200]];
    expect(setsOffAhead(round, Math.PI / 2)).toBe(true);
    // but a way that leads back down the street is behind, whatever its first step
    const back: Pt[] = [[0, 0], [3, 0], [3, 2], [-200, 2]];
    expect(setsOffAhead(back, 0)).toBe(false);
  });
  it('no way to speak of is no reason to pass a ring over', () => {
    expect(setsOffAhead([], 0)).toBe(true);
    expect(setsOffAhead([[5, 5]], 0)).toBe(true);
    expect(setsOffAhead([[5, 5], [5.2, 5]], Math.PI)).toBe(true);
  });
});

/** thirteen streets each way, 100 m apart */
const AT = Array.from({ length: 13 }, (_, i) => -600 + i * 100);
/**
 * The streets of a town of blocks 100 m square. `oneWay`: every street driven one way only, by turns: the one
 * through the middle from east to west (against the way it is drawn), the next from west to east, and so on;
 * the one through the middle from north to south, the next from south to north.
 */
function streets(oneWay = false) {
  const road = (pts: Pt[], i: number) => ({ kind: 'primary' as const, pts, widthM: 12, bridge: false, ...(oneWay ? { oneway: (i % 2 ? 1 : -1) as 1 | -1 } : {}) });
  return [...AT.map((y, i) => road(AT.map((x): Pt => [x, y]), i)), ...AT.map((x, i) => road(AT.map((y): Pt => [x, y]), i))];
}

describe('on along the streets from a car', () => {
  const east = 0;
  const west = Math.PI;
  /** which way a place on a street goes, as whole numbers: [1, 0] is east */
  const goes = (roads: RoadNet, p: PathState): Pt => roads.heading(p).map((v) => Math.round(v) + 0) as Pt;

  it('the car’s place on its street, going the way it faces', () => {
    const roads = new RoadNet(streets(), 750);
    const a = streetAt(roads, 30, -7, east)!;
    expect(roads.point(a.line, a.s)).toEqual([30, 0]);
    expect(goes(roads, a)).toEqual([1, 0]);
    expect(goes(roads, streetAt(roads, 30, -7, west)!)).toEqual([-1, 0]);
    // facing a little off the street's line: still the way along it that it faces more
    expect(goes(roads, streetAt(roads, 30, -7, 1.2)!)).toEqual([1, 0]);
    // in the middle of a block, 50 m from any street: none
    expect(streetAt(roads, 50, 50, east)).toBeNull();
  });

  it('on a one-way street, the way the street goes, whichever way the car faces', () => {
    const roads = new RoadNet(streets(true), 750);
    // the street through the middle goes west
    for (const th of [east, west]) expect(goes(roads, streetAt(roads, 30, -7, th)!)).toEqual([-1, 0]);
    // the next one north goes east
    for (const th of [east, west]) expect(goes(roads, streetAt(roads, 30, 93, th)!)).toEqual([1, 0]);
  });

  it('as far on as asked, by road: straight on mostly, a turn now and then', () => {
    const roads = new RoadNet(streets(), 750);
    const from = streetAt(roads, 30, -7, east)!;
    // before the first corner, 70 m on: straight on, east
    for (let k = 0; k < 20; k++) {
      const metres = 10 + Math.random() * 55;
      const p = onAlong(roads, from, metres)!;
      const [x, y] = roads.point(p.line, p.s);
      expect(x).toBeCloseTo(30 + metres, 3);
      expect(y).toBeCloseTo(0, 3);
    }
    let turned = 0;
    for (let k = 0; k < 300; k++) {
      // past one corner, and not as far as the second
      const metres = 80 + Math.random() * 85;
      const p = onAlong(roads, from, metres)!;
      const [x, y] = roads.point(p.line, p.s);
      // never further by road than it went
      expect(roads.route(roads.field(x, y)!, 30, 0)!.metres).toBeLessThanOrEqual(metres + 10);
      // (a turn takes up what was left of the step it was taken in: up to 5 m)
      if (Math.abs(x - 100) < 0.01) turned++;
      else expect(x).toBeCloseTo(30 + metres, 3);
    }
    // at that corner two streets cross: a turn in about one of four
    expect(turned).toBeGreaterThan(300 * 0.12);
    expect(turned).toBeLessThan(300 * 0.4);
  });

  it('never against a one-way street', () => {
    const roads = new RoadNet(streets(true), 750);
    for (const th of [east, west]) {
      const from = streetAt(roads, 30, -7, th)!;
      let found = 0;
      for (let k = 0; k < 200; k++) {
        const metres = 45 + Math.random() * 300;
        // where it has got to on the way there, every 45 m (the same chance again each time, so the same way)
        for (let m = 5; m <= metres; m += 45) {
          const p = onAlong(roads, from, m, seeded(k));
          if (p) expect(mayGo(roads.lines[p.line], p.dir)).toBe(true);
        }
        const p = onAlong(roads, from, metres, seeded(k));
        // (none where the way led round the block and back)
        if (!p) continue;
        found++;
        const [x, y] = roads.point(p.line, p.s);
        // the way there by road is no longer than it went: so no stretch of it is driven against the arrow,
        // which would make the way round count
        expect(roads.route(roads.field(x, y)!, 30, 0)!.metres).toBeLessThanOrEqual(metres + 10);
        // it set off west: nothing east of the car is that near by road (the next street going east is a block off)
        if (metres < 130) expect(x).toBeLessThan(30 + 1);
      }
      expect(found).toBeGreaterThan(150);
    }
  });

  it('on, not round and back: never to a place near where it set off', () => {
    // round the blocks of a town of one-way streets
    const grid = new RoadNet(streets(true), 750);
    const from = streetAt(grid, 30, -7, west)!;
    for (let k = 0; k < 300; k++) {
      const metres = 150 + Math.random() * 300;
      const p = onAlong(grid, from, metres);
      if (!p) continue;
      const [x, y] = grid.point(p.line, p.s);
      expect(Math.hypot(x - 30, y)).toBeGreaterThanOrEqual(metres * 0.6 - 0.01);
    }
    // a street drawn as two carriageways 12 m apart, one going east and one going west, that end at a street
    // crossing them: on from the one going east, never back down the other
    const road = (pts: Pt[], oneway?: 1 | -1) => ({ kind: 'primary' as const, pts, widthM: 8, bridge: false, ...(oneway ? { oneway } : {}) });
    const two = new RoadNet([road([[0, 0], [300, 0]], 1), road([[0, 12], [300, 12]], -1), road([[300, -300], [300, 300]])], 750);
    const car = streetAt(two, 250, -5, east)!;
    expect(two.lines[car.line].oneway).toBe(1);
    let on = 0;
    for (let k = 0; k < 300; k++) {
      const p = onAlong(two, car, 150);
      if (!p) continue;
      on++;
      // on along the crossing street, north or south
      expect(two.point(p.line, p.s)[0]).toBeCloseTo(300, 3);
    }
    expect(on).toBeGreaterThan(200);
  });

  it('none where the street ends, or leads only into a car park', () => {
    const road = (kind: 'primary' | 'service', pts: Pt[]) => ({ kind, pts, widthM: 8, bridge: false });
    // a street 200 m long that ends; a car park's lane goes on from its end
    const roads = new RoadNet([road('primary', [[0, 0], [200, 0]]), road('service', [[200, 0], [200, 150]])], 750);
    const from: PathState = { line: 0, s: 20, dir: 1 };
    expect(onAlong(roads, from, 100)).toBeTruthy();
    for (let k = 0; k < 20; k++) expect(onAlong(roads, from, 230)).toBeNull();
    // and from a car in the car park: out onto the street, where that is as far as asked
    const lane = streetAt(roads, 205, 100, -Math.PI / 2)!;
    expect(roads.lines[lane.line].kind).toBe('service');
    const out = onAlong(roads, lane, 150)!;
    expect(roads.lines[out.line].kind).toBe('primary');
    expect(onAlong(roads, lane, 60)).toBeNull();
  });
});

describe('which way the car one starts beside faces', () => {
  const road = (pts: Pt[], oneway?: 1 | -1) => ({ kind: 'primary' as const, pts, widthM: 8, bridge: false, ...(oneway ? { oneway } : {}) });

  it('on a street that leads on both ways: the way it is drawn, as it always did', () => {
    const roads = new RoadNet(streets(), 750);
    for (let k = 0; k < 20; k++) expect(wayToFace(roads, 6, 630)).toBe(1);
  });

  it('on a one-way street: the way the street goes', () => {
    const roads = new RoadNet(streets(true), 750);
    // the street through the middle goes west, against the way it is drawn; the next one north goes east
    expect(roads.lines[6].oneway).toBe(-1);
    expect(wayToFace(roads, 6, 630)).toBe(-1);
    expect(roads.lines[7].oneway).toBe(1);
    expect(wayToFace(roads, 7, 630)).toBe(1);
  });

  it('not towards a dead end, where the other way leads on', () => {
    // a side street 60 m long, drawn from the long street it leaves towards its end; and one drawn the other way round
    const roads = new RoadNet([road([[0, -300], [0, 300]]), road([[0, 0], [60, 0]]), road([[-60, 100], [0, 100]])], 750);
    for (let k = 0; k < 20; k++) {
      expect(wayToFace(roads, 1, 20)).toBe(-1);
      expect(wayToFace(roads, 2, 20)).toBe(1);
    }
  });

  it('where it ends both ways, the way it is drawn', () => {
    const roads = new RoadNet([road([[0, 0], [100, 0]])], 750);
    expect(wayToFace(roads, 0, 50)).toBe(1);
  });
});

describe('the way a way by road comes to a place on a street', () => {
  const roads = new RoadNet(streets(), 750);
  // a place 69 m up the street that runs north through x = 100
  const n = roads.nearest(100, 69, 1, 'traffic')!;
  const at = (dir: 1 | -1): PathState => ({ line: n.line, s: n.s, dir });
  const goes = (p: PathState): Pt => roads.heading(p).map((v) => Math.round(v) + 0) as Pt;

  it('from the south it goes on north, from the north on south, whatever it said before', () => {
    const fromSouth: Pt[] = [[30, 0], [100, 0], [100, 69]];
    const fromNorth: Pt[] = [[30, 100], [100, 100], [100, 69]];
    for (const dir of [1, -1] as const) {
      expect(goes(comingAlong(roads, at(dir), fromSouth))).toEqual([0, 1]);
      expect(goes(comingAlong(roads, at(dir), fromNorth))).toEqual([0, -1]);
    }
  });

  it('read over its last few metres: a step of a metre at the end does not turn it', () => {
    const stepped: Pt[] = [[100, 0], [100, 68], [100.4, 68.5], [100, 69]];
    expect(goes(comingAlong(roads, at(-1), stepped))).toEqual([0, 1]);
  });

  it('as it was where the way cannot tell: none, or one that comes in across the street', () => {
    for (const dir of [1, -1] as const) {
      expect(comingAlong(roads, at(dir), [])).toEqual(at(dir));
      expect(comingAlong(roads, at(dir), [[100, 69]])).toEqual(at(dir));
      expect(comingAlong(roads, at(dir), [[100, 69], [100.2, 69]])).toEqual(at(dir));
      expect(comingAlong(roads, at(dir), [[30, 69], [100, 69]])).toEqual(at(dir));
    }
  });
});

describe('the homes along the streets ahead of the car with a newcomer’s tree', () => {
  const lot = (x: number, y: number, kind: 'house' | 'flats' = 'house') => ({ x, y, kind });
  /** a house every 40 m along both sides of the street through the middle, and of the next one north */
  const row = (y: number) => Array.from({ length: 31 }, (_, i) => [lot(-600 + i * 40 + 20, y + 20), lot(-600 + i * 40 + 20, y - 20)]).flat();
  const homes = [...row(0), ...row(100)];

  /** by road from the car to the street before a home (m) */
  const wayTo = (roads: RoadNet, h: { x: number; y: number }) => {
    const n = roads.nearest(h.x, h.y, 60, 'traffic')!;
    const [x, y] = roads.point(n.line, n.s);
    return roads.route(roads.field(x, y)!, 30, 0)!.metres;
  };

  it('homes on the streets the car faces along, about as far on as the tree is to go', () => {
    const roads = new RoadNet(streets(), 750);
    let found = 0;
    for (let k = 0; k < 20; k++) {
      const got = homesAhead(roads, homes, 30, -7, 0, 750, seeded(k));
      found += got.length;
      expect(new Set(got).size).toBe(got.length);
      for (const h of got) {
        // about what was asked, give or take the house's place on its street; never one back beside the car
        const way = wayTo(roads, h);
        expect(way).toBeGreaterThan(FIRST_TREE_ON[0] / 2 - 60);
        expect(way).toBeLessThan(FIRST_TREE_ON[1] + 60);
        expect(Math.hypot(h.x - 30, h.y)).toBeGreaterThan(FIRST_TREE_ON[0] / 2 - 60);
      }
    }
    // a few each time, of six places looked at
    expect(found).toBeGreaterThan(20 * 2);
  });

  it('on a one-way street, on along the way it goes', () => {
    const roads = new RoadNet(streets(true), 750);
    let found = 0;
    for (let k = 0; k < 20; k++) {
      // the street through the middle goes west; the car faces east
      const got = homesAhead(roads, row(0), 30, -7, 0, 750, seeded(k));
      found += got.length;
      for (const h of got) {
        // west of the car, and by road (which counts the way round where a street is one-way) as far as asked
        expect(h.x).toBeLessThan(30);
        expect(wayTo(roads, h)).toBeGreaterThan(FIRST_TREE_ON[0] - 60);
        expect(wayTo(roads, h)).toBeLessThan(FIRST_TREE_ON[1] + 60);
      }
    }
    expect(found).toBeGreaterThan(20);
  });

  it('the places themselves, for where no home is near: on a street, as far on by road as the tree is to go', () => {
    const roads = new RoadNet(streets(true), 750);
    let found = 0;
    for (let k = 0; k < 20; k++) {
      const places = placesAhead(roads, 30, -7, 0, 750, seeded(k));
      found += places.length;
      for (const [x, y] of places) {
        expect(roads.nearest(x, y, 0.5, 'traffic')).toBeTruthy();
        // as far on as asked: the usual way on, or the shorter one where the streets gave fewer than two of those
        const way = roads.route(roads.field(x, y)!, 30, 0)!.metres;
        expect(way).toBeGreaterThan(FIRST_TREE_ON_SHORT[0] - 15);
        expect(way).toBeLessThan(FIRST_TREE_ON[1] + 15);
      }
      // the homes at them are the homes ahead
      expect(homesAt(row(0), placesAhead(roads, 30, -7, 0, 750, seeded(k)), 750)).toEqual(homesAhead(roads, row(0), 30, -7, 0, 750, seeded(k)));
    }
    expect(found).toBeGreaterThan(20 * 3);
    // in a part of town that ends 300 m out, none within 60 m of its edge
    for (let k = 0; k < 10; k++) for (const [x, y] of placesAhead(roads, 30, -7, 0, 300, seeded(k))) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(240);
    expect(placesAhead(roads, 50, 50, 0, 750)).toEqual([]);
  });

  it('where the street ends before the tree could go that far, places a shorter way on; where it ends before those too, none', () => {
    const street = (pts: Pt[]) => ({ kind: 'primary' as const, pts, widthM: 12, bridge: false });
    // a street that ends 210 m on from the car: nothing the usual 220 m and more on
    const roads = new RoadNet([street([[0, 0], [240, 0]])], 750);
    let found = 0;
    for (let k = 0; k < 20; k++) {
      const places = placesAhead(roads, 30, -7, 0, 750, seeded(k));
      found += places.length;
      for (const [x, y] of places) {
        expect(y).toBe(0);
        expect(x - 30).toBeGreaterThanOrEqual(FIRST_TREE_ON_SHORT[0]);
        expect(x - 30).toBeLessThanOrEqual(FIRST_TREE_ON_SHORT[1]);
        expect(x - 30).toBeLessThan(FIRST_TREE_ON[0]);
      }
    }
    // most of the six goes each time: those of up to 210 m
    expect(found).toBeGreaterThan(20 * 2);
    // where the street leads on far enough, the six goes all find a place the usual way on, and none nearer
    const long = new RoadNet([street([[0, 0], [600, 0]])], 750);
    for (let k = 0; k < 20; k++) {
      const places = placesAhead(long, 30, -7, 0, 750, seeded(k));
      expect(places.length).toBe(6);
      for (const [x] of places) {
        expect(x - 30).toBeGreaterThanOrEqual(FIRST_TREE_ON[0]);
        expect(x - 30).toBeLessThanOrEqual(FIRST_TREE_ON[1]);
      }
    }
    // a street that ends 120 m on: nowhere a Christmas delivery may go
    const short = new RoadNet([street([[0, 0], [150, 0]])], 750);
    for (let k = 0; k < 20; k++) expect(placesAhead(short, 30, -7, 0, 750, seeded(k))).toEqual([]);
  });

  it('where a dozen goes find no place, more goes until one does, and then no more', () => {
    // the street that ends 210 m on; a go asks chance once, for how far on
    const roads = new RoadNet([{ kind: 'primary' as const, pts: [[0, 0], [240, 0]] as Pt[], widthM: 12, bridge: false }], 750);
    // every go asks for the furthest (past the end of the street), but the fifteenth: 167 m on
    let goes = 0;
    const places = placesAhead(roads, 30, -7, 0, 750, () => (goes++ === 14 ? 0.1 : 0.99));
    expect(places.length).toBe(1);
    expect(places[0][0]).toBeCloseTo(30 + FIRST_TREE_ON_SHORT[0] + 0.1 * (FIRST_TREE_ON_SHORT[1] - FIRST_TREE_ON_SHORT[0]), 6);
    expect(places[0][1]).toBe(0);
    expect(goes).toBe(15);
    // none found at all: it gives up after thirty goes
    goes = 0;
    expect(placesAhead(roads, 30, -7, 0, 750, () => (goes++, 0.99))).toEqual([]);
    expect(goes).toBe(30);
  });

  it('a house before a building of flats at the same place; none outside the part of town loaded, none where the car stands by no street', () => {
    const roads = new RoadNet(streets(), 750);
    // flats right at the kerb all along the street, the houses behind them
    const flats = Array.from({ length: 31 }, (_, i) => lot(-600 + i * 40 + 20, 8, 'flats'));
    for (let k = 0; k < 10; k++) for (const h of homesAhead(roads, [...flats, ...row(0)], 30, -7, 0, 750, seeded(k))) expect(h.kind).toBe('house');
    // where there are only flats, those
    expect(homesAhead(roads, flats, 30, -7, 0, 750, seeded(1)).every((h) => h.kind === 'flats')).toBe(true);
    expect(homesAhead(roads, flats, 30, -7, 0, 750, seeded(1)).length).toBeGreaterThan(0);
    // a part of town that ends 300 m out: the homes within 60 m of its edge are left out
    for (let k = 0; k < 10; k++) for (const h of homesAhead(roads, row(0), 30, -7, 0, 300, seeded(k))) expect(Math.abs(h.x)).toBeLessThan(240);
    expect(homesAhead(roads, homes, 50, 50, 0, 750)).toEqual([]);
  });
});

/** chance that is the same again for the same number */
function seeded(n: number): () => number {
  let a = (n + 1) * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('the home a newcomer’s Christmas tree goes to', () => {
  const [wayMin, wayMax] = FIRST_TREE_WAY;
  /** a home by its way: how long by road, and whether it sets off ahead of a car facing east */
  const home = (name: string, metres: number | null, ahead = true) => ({ name, metres, ahead });
  type Home = ReturnType<typeof home>;
  const wayOf = (asked: string[]) => (h: Home) => {
    asked.push(h.name);
    return h.metres === null ? null : { metres: h.metres, pts: (h.ahead ? [[0, 0], [100, 0]] : [[0, 0], [-100, 0]]) as Pt[] };
  };
  const lay = (not: string[] = []) => (h: Home, min: number, max: number) => (not.includes(h.name) ? null : { to: h.name, min, max });

  it('the first whose way is about 300 m and sets off the way the car faces; no way is worked out beyond it', () => {
    const asked: string[] = [];
    const got = firstFamily([home('far', 700), home('behind', 300, false), home('good', 320), home('later', 280)], wayOf(asked), 0, lay(), 150);
    expect(got?.home.name).toBe('good');
    expect(got?.laid).toEqual({ to: 'good', min: wayMin, max: wayMax });
    expect(asked).toEqual(['far', 'behind', 'good']);
  });
  it('else one that near that they have to turn round for', () => {
    const got = firstFamily([home('far', 700), home('behind', 300, false), home('none', null)], wayOf([]), 0, lay(), 150);
    expect(got?.home.name).toBe('behind');
  });
  it('else the one whose way comes nearest to it, up to twice as far, and never one at the door', () => {
    const homes = [home('far', 580), home('at the door', 100), home('nearer', 450, false), home('too far', FIRST_TREE_FAR + 50)];
    const got = firstFamily(homes, wayOf([]), 0, lay(), 150);
    expect(got?.home.name).toBe('nearer');
    expect(got?.laid).toEqual({ to: 'nearer', min: 150, max: FIRST_TREE_FAR });
    expect(firstFamily([home('at the door', 100), home('too far', FIRST_TREE_FAR + 50)], wayOf([]), 0, lay(), 150)).toBeNull();
  });
  it('a home the run cannot be laid out to is passed over for the next', () => {
    const homes = [home('no shop near', 300), home('behind', 310, false), home('second', 330)];
    expect(firstFamily(homes, wayOf([]), 0, lay(['no shop near']), 150)?.home.name).toBe('second');
    expect(firstFamily(homes, wayOf([]), 0, lay(['no shop near', 'second']), 150)?.home.name).toBe('behind');
    expect(firstFamily(homes, wayOf([]), 0, lay(['no shop near', 'second', 'behind']), 150)).toBeNull();
  });
  it('none where no home is near', () => {
    expect(firstFamily([], wayOf([]), 0, lay(), 150)).toBeNull();
  });
});

// ---------------------------------------------------------------- in the game

/** a ring on the map: a package, or the door a job goes to */
type Marker = Job['to'] & { plan?: { to: Marker; metres: number; pay: number } | null };

interface Inside {
  parkCars: () => void;
  jobs: (dt: number) => void;
  pickups: Marker[];
  firstRing: (px: number, py: number, along: boolean) => Marker | null;
  addCar: (kind: string, x: number, y: number, th: number) => Car;
}
const inside = (g: Game): Inside => g as unknown as Inside;

/** A town of blocks 100 m square, twelve each way: every street driven both ways, or each one way only (`streets`). */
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
 * The game in that town with nobody else about: the player in a standing car in the middle, facing east (or as
 * `th` says). `began`: the car they were put beside when the game began, as it stood then.
 */
async function town(delivered: number, oneWay = false, th = 0): Promise<{ g: Game; car: Car; began: { x: number; y: number; th: number }; lay: (frames?: number) => Marker[]; way: (from: Pt, to: Pt) => number }> {
  vi.spyOn(World, 'load').mockResolvedValue(blocks(oneWay));
  const g = new Game({ clientWidth: 1280, clientHeight: 800 } as HTMLCanvasElement, false);
  inside(g).parkCars = () => undefined;
  g.render = false;
  await g.start({ lon: 30, lat: -1.5 });
  const { x, y, th: faces } = g.treeCar()!;
  const began = { x, y, th: faces };
  for (const c of g.cars.splice(0)) c.gone = true;
  Object.assign(inside(g), { spawnTraffic: () => null, spawnPerson: () => undefined, descent: 0 });
  for (const m of inside(g).pickups.splice(0)) m.mesh.removeFromParent();
  const car = inside(g).addCar('sedan', 30, -1.5, th);
  g.seat(car);
  g.delivered = delivered;
  g.newRun();
  const lay = (frames = 200) => {
    for (let k = 0; k < frames; k++) inside(g).jobs(0.016);
    return inside(g).pickups;
  };
  const way = (from: Pt, to: Pt) => g.world.roads.route(g.world.roads.field(to[0], to[1])!, from[0], from[1])!.metres;
  return { g, car, began, lay, way };
}

const xy = (m: { at: { lon: number; lat: number } }): Pt => [m.at.lon, m.at.lat];
const off = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const put = (car: Car, [x, y]: Pt) => Object.assign(car, { x, y, vx: 0, vy: 0 });

describe('a player’s very first delivery is a short one', () => {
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

  it('one ring a short way on along the street, and its drop-off a short way on from there: about 300 m in all', async () => {
    for (let n = 0; n < 8; n++) {
      const { g, car, lay, way } = await town(0);
      expect(g.newcomer).toBe(true);
      // found at once, in the first frame
      const rings = lay(1);
      expect(rings.length).toBe(1);
      const ring = rings[0];
      expect(off(xy(ring), [car.x, car.y])).toBeGreaterThanOrEqual(FIRST_RING_OFF);
      const toRing = way([car.x, car.y], xy(ring));
      expect(toRing).toBeGreaterThanOrEqual(FIRST_RING_ON[0] - 2);
      expect(toRing).toBeLessThanOrEqual(FIRST_RING_ON[1] + 2);
      expect(toRing).toBeLessThanOrEqual(FIRST_RING_WAY);
      expect(ring.plan).toBeTruthy();
      expect(ring.plan!.metres).toBeGreaterThanOrEqual(FIRST_DROP_WAY[0]);
      expect(ring.plan!.metres).toBeLessThanOrEqual(FIRST_DROP_WAY[1]);
      expect(toRing + ring.plan!.metres).toBeLessThanOrEqual(FIRST_RING_WAY + FIRST_DROP_WAY[1]);
      // no more of them in the frames after
      expect(lay().length).toBe(1);
    }
  });

  it('the ring lies ahead of the car, and its drop-off on from there: neither way begins with turning round', async () => {
    for (let n = 0; n < 12; n++) {
      const { g, car, lay } = await town(0);
      const [ring] = lay();
      const roads = g.world.roads;
      const toRing = roads.route(roads.field(...xy(ring))!, car.x, car.y)!;
      expect(setsOffAhead(toRing.pts, car.th)).toBe(true);
      // the way on to the drop-off sets off the way they come to the ring: on along its street, not back
      const [a, b] = toRing.pts.slice(-2);
      const came = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const toDrop = roads.route(roads.field(...xy(ring.plan!.to))!, ...xy(ring))!;
      expect(setsOffAhead(toDrop.pts, came)).toBe(true);
    }
  });

  it('on one-way streets: the car one starts beside stands the way its street goes, and the ring is on along it', async () => {
    for (const th of [0, Math.PI]) {
      for (let n = 0; n < 6; n++) {
        const { g, car, began, lay, way } = await town(0, true, th);
        // the street through the middle goes west: the car put there faces west, at its right-hand kerb
        expect(Math.cos(began.th)).toBeCloseTo(-1, 5);
        expect(began.y).toBeGreaterThan(0);
        // the ring: found among the tries that go along the streets, whichever way this car faces
        const rings = lay(FIRST_TRIES / 2);
        expect(rings.length).toBe(1);
        const ring = rings[0];
        expect(xy(ring)[0]).toBeLessThan(car.x);
        const toRing = way([car.x, car.y], xy(ring));
        expect(toRing).toBeLessThanOrEqual(FIRST_RING_WAY);
        expect(ring.plan!.metres).toBeLessThanOrEqual(FIRST_DROP_WAY[1]);
        expect(g.world.roads.lines.every((l) => l.oneway !== 0)).toBe(true);
      }
    }
  });

  it('its clock and its pay are any delivery’s, by its way: less than a usual first delivery pays', async () => {
    const { g, car, lay } = await town(0);
    const [ring] = lay();
    const planned = ring.plan!;
    put(car, xy(ring));
    inside(g).jobs(0.016);
    expect(g.job).toBeTruthy();
    expect(g.job!.metres).toBeCloseTo(planned.metres, 0);
    expect(g.job!.pay).toBe(Math.max(50, Math.round((planned.metres * 0.5) / 10) * 10));
    expect(g.job!.pay).toBeLessThanOrEqual(140);
    // 25 s and its way at 7 m/s, as the first delivery of any run
    expect(g.job!.clock0).toBeCloseTo(25 + planned.metres / 7, 1);
  });

  it('from the second delivery on, a run’s usual three rings', async () => {
    const { g, car, lay } = await town(0);
    const [ring] = lay();
    put(car, xy(ring));
    inside(g).jobs(0.016);
    put(car, xy(g.job!.to));
    inside(g).jobs(0.016);
    expect(g.delivered).toBe(1);
    expect(g.newcomer).toBe(false);
    expect(g.run.done).toBe(1);
    const rings = lay();
    expect(rings.length).toBe(3);
    // as far as a run's second delivery goes: never a short one
    for (const m of rings) expect(m.plan!.metres).toBeGreaterThan(FIRST_DROP_WAY[1]);
  });

  it('a first package lost to its clock: the next is a short one again', async () => {
    const { g, car, lay } = await town(0);
    const [ring] = lay();
    put(car, xy(ring));
    inside(g).jobs(0.016);
    g.job!.left = 0.01;
    for (let k = 0; k < 5 && g.job; k++) g.update(0.016, { moveX: 0, moveY: 0, stick: false, throttle: 0, steer: 0, brake: false, handbrake: false } as Parameters<Game['update']>[1]);
    expect(g.job).toBeNull();
    expect(g.delivered).toBe(0);
    const rings = lay();
    expect(rings.length).toBe(1);
    expect(rings[0].plan!.metres).toBeLessThanOrEqual(FIRST_DROP_WAY[1]);
  });

  it('someone who has delivered before: three rings, as always', async () => {
    const { g, car, lay } = await town(4);
    expect(g.newcomer).toBe(false);
    const rings = lay();
    expect(rings.length).toBe(3);
    for (const m of rings) {
      const d = off(xy(m), [car.x, car.y]);
      expect(d).toBeGreaterThanOrEqual(85);
      expect(d).toBeLessThanOrEqual(525);
    }
    // not all of them a newcomer's short one (their drop-offs are 250 to 550 m off as the crow flies)
    expect(Math.max(...rings.map((m) => m.plan!.metres))).toBeGreaterThan(FIRST_DROP_WAY[1]);
  });

  it('where the streets have no such ring, the usual three after a moment', async () => {
    const { g, lay } = await town(0);
    let tried = 0;
    inside(g).firstRing = () => {
      tried++;
      return null;
    };
    const rings = lay(FIRST_TRIES);
    expect(tried).toBe(FIRST_TRIES);
    expect(rings.length).toBe(0);
    expect(lay(40).length).toBe(3);
    expect(tried).toBe(FIRST_TRIES);
  });

  it('a run a friend sent keeps its places, also for someone who has never delivered', async () => {
    const { g, lay } = await town(0);
    const sent: Course = {
      start: { lon: 0, lat: 0 },
      legs: [
        { from: { lon: 400, lat: 0 }, to: { lon: -400, lat: 0 }, kind: 'plain' },
        { from: { lon: 0, lat: 400 }, to: { lon: 0, lat: -400 }, kind: 'plain' },
        { from: { lon: -400, lat: 400 }, to: { lon: 400, lat: -400 }, kind: 'plain' },
      ],
    };
    g.newRun(sent);
    const rings = lay(20);
    expect(rings.length).toBe(1);
    expect(xy(rings[0])).toEqual([400, 0]);
  });
});
