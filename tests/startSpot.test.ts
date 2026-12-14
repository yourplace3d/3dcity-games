import { describe, expect, it } from 'vitest';
import { RoadNet, type PathState } from '../src/game/roads';
import { ALONG_MAX, BESIDE_M, KERB_OUT, besideCar, carFits, startSpot, type Free } from '../src/game/startSpot';

type Pt = [number, number];
/** a house, as the box it stands in: from `x0`, `y0` to `x1`, `y1` */
type Box = [number, number, number, number];

/** one street 200 m long from west to east along y = 0, 6 m wide by the map */
const street = () => new RoadNet([{ kind: 'minor' as const, pts: [[-100, 0], [100, 0]] as Pt[], widthM: 6, bridge: false }], 750);
/** clear of every house by `r` at the least */
const clearOf = (houses: Box[]): Free => (x, y, r) =>
  houses.every(([x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)) >= r);
/** the middle of the street, going east: the kerb is to the south of it, where y is less than nothing */
const east = (s = 100): PathState => ({ line: 0, s, dir: 1 });
const west = (s = 100): PathState => ({ line: 0, s, dir: -1 });
const KERB = 6 / 2 + KERB_OUT;

describe('whether a car fits at a place', () => {
  const roads = street();
  it('with nothing near: yes', () => {
    expect(carFits(roads, clearOf([]), east(), KERB)).toBe(true);
  });
  it('its middle in a house: no', () => {
    expect(carFits(roads, clearOf([[-10, -30, 10, -3.5]]), east(), KERB)).toBe(false);
  });
  it('its middle clear and one end in a house: no, either end', () => {
    // a house that begins 1 m past the car's front end, and one that ends 1 m behind its back end
    expect(carFits(roads, clearOf([[2.6, -30, 30, -3.5]]), east(), KERB)).toBe(false);
    expect(carFits(roads, clearOf([[-30, -30, -2.6, -3.5]]), east(), KERB)).toBe(false);
    // and with room for both ends: yes
    expect(carFits(roads, clearOf([[3, -30, 30, -3.5], [-30, -30, -3, -3.5]]), east(), KERB)).toBe(true);
  });
});

describe('where the car stands for a player who starts at a place', () => {
  const roads = street();

  it('at the kerb there, as always, where a car fits', () => {
    const at = startSpot(roads, clearOf([]), east());
    expect(at).toEqual({ place: east(), side: KERB });
    expect(roads.lanePoint(at.place, at.side)).toEqual([0, -KERB]);
    // the other way along the street: the other kerb
    const back = startSpot(roads, clearOf([]), west());
    expect(back).toEqual({ place: west(), side: KERB });
    expect(roads.lanePoint(back.place, back.side)[1]).toBeCloseTo(KERB, 6);
  });

  it('a house where the kerb should be: the nearest place along the street where a car fits', () => {
    // a house 20 m long, its wall half a metre into the street as the map has it
    const at = startSpot(roads, clearOf([[-10, -30, 10, -3.5]]), east());
    // 12 m on the car's back end would still touch the corner of the house: 16 m on
    expect(at).toEqual({ place: east(116), side: KERB });
    expect(carFits(roads, clearOf([[-10, -30, 10, -3.5]]), at.place, at.side)).toBe(true);
  });

  it('back along the street where that is nearer', () => {
    const houses: Box[] = [[-10, -30, 40, -3.5]];
    expect(startSpot(roads, clearOf(houses), east())).toEqual({ place: east(84), side: KERB });
  });

  it('a house on the other side of the street is no reason to move', () => {
    expect(startSpot(roads, clearOf([[-10, 3.5, 10, 30]]), east())).toEqual({ place: east(), side: KERB });
    // but it is, for a car that faces the other way and so stands at that kerb
    expect(startSpot(roads, clearOf([[-10, 3.5, 10, 30]]), west())).toEqual({ place: west(116), side: KERB });
  });

  it('never past the end of the street', () => {
    // 10 m before the east end of the street, and houses along its last 20 m
    const houses: Box[] = [[80, -30, 100, -3.5]];
    const at = startSpot(roads, clearOf(houses), east(190));
    expect(at).toEqual({ place: east(174), side: KERB });
    // and where the whole of the rest is built up too: back, not on
    const more: Box[] = [[40, -30, 100, -3.5]];
    const back = startSpot(roads, clearOf(more), east(60 + 100));
    expect(back.place.s).toBeLessThan(160);
    expect(back.place.s).toBeGreaterThanOrEqual(160 - ALONG_MAX);
  });

  it('a lane with houses close on both sides: in the road, as near its side as they leave room for', () => {
    // 5 m between the walls, the whole street long, where the map says 6 m and a kerb beyond
    const lane: Box[] = [[-200, -30, 200, -2.5], [-200, 2.5, 200, 30]];
    const free = clearOf(lane);
    const at = startSpot(roads, free, east());
    expect(at.place).toEqual(east());
    expect(at.side).toBeCloseTo(1, 6);
    expect(carFits(roads, free, at.place, at.side)).toBe(true);
    // and no nearer the wall than a car fits
    expect(carFits(roads, free, at.place, at.side + 0.5)).toBe(false);
  });

  it('where not even that fits: in the middle of the road, rather than in a wall', () => {
    const lane: Box[] = [[-200, -30, 200, -1.2], [-200, 1.2, 200, 30]];
    expect(startSpot(roads, clearOf(lane), east())).toEqual({ place: east(), side: 0 });
    // and where nothing at all is clear
    expect(startSpot(roads, () => false, east(37))).toEqual({ place: east(37), side: 0 });
  });

  it('a car put there is clear of the houses, wherever along a built-up street the player starts', () => {
    // houses of all lengths along the south side, a gap between them now and then, and a narrow stretch
    const houses: Box[] = [[-100, -30, -62, -3.2], [-55, -30, -20, -3.8], [-12, -30, 31, -3], [36, -30, 60, -3.6], [60, -30, 100, -2.2], [55, 2.4, 100, 30]];
    const free = clearOf(houses);
    for (let s = 2; s <= 198; s += 1.7) {
      for (const p of [east(s), west(s)]) {
        const at = startSpot(roads, free, p);
        expect(at.place.s).toBeGreaterThan(0);
        expect(at.place.s).toBeLessThan(200);
        expect(Math.abs(at.place.s - s)).toBeLessThanOrEqual(ALONG_MAX);
        const [x, y] = roads.lanePoint(at.place, at.side);
        // in no house, whatever else
        expect(houses.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)).toBe(false);
        if (at.side > 0) expect(carFits(roads, free, at.place, at.side)).toBe(true);
      }
    }
  });
});

describe('where the player stands beside that car', () => {
  const roads = street();

  it('on its pavement side', () => {
    expect(besideCar(roads, clearOf([]), east(), KERB)).toEqual([0, -(KERB + BESIDE_M)]);
  });

  it('on its road side where a wall is in the way', () => {
    // a wall 1.5 m behind the car, which itself still fits
    const free = clearOf([[-200, -30, 200, -5.5]]);
    expect(carFits(roads, free, east(), KERB)).toBe(true);
    const [x, y] = besideCar(roads, free, east(), KERB);
    expect(x).toBe(0);
    expect(y).toBeCloseTo(-(KERB - BESIDE_M), 6);
  });

  it('in a lane, beside a car that stands in the road: on the side there is room', () => {
    const free = clearOf([[-200, -30, 200, -2.5], [-200, 2.5, 200, 30]]);
    const at = startSpot(roads, free, east());
    const [x, y] = besideCar(roads, free, at.place, at.side);
    expect(x).toBe(0);
    expect(y).toBeCloseTo(BESIDE_M - at.side, 6);
    expect(free(x, y, 0.5)).toBe(true);
  });

  it('behind the car where there is room on neither side, or before it', () => {
    const free = clearOf([[-200, -30, 200, -1.2], [-200, 1.2, 200, 30]]);
    expect(besideCar(roads, free, east(), 0)).toEqual([-3.6, 0]);
    // a wall across the lane behind it: before it
    const shut = clearOf([[-200, -30, 200, -1.2], [-200, 1.2, 200, 30], [-6, -2, -3, 2]]);
    expect(besideCar(roads, shut, east(), 0)).toEqual([3.6, 0]);
  });

  it('on its road side all the same where nothing is clear', () => {
    const [x, y] = besideCar(roads, () => false, east(), KERB);
    expect(x).toBe(0);
    expect(y).toBeCloseTo(-(KERB - BESIDE_M), 6);
  });
});
