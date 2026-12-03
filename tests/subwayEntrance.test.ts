import { describe, expect, it } from 'vitest';
import { RoadNet } from '../src/game/roads';
import { entranceSpot } from '../src/game/subwaySign';

// a street 12 m wide running east along y = 0, and one 10 m wide running north along x = 0
const street = (pts: Array<[number, number]>, widthM: number) => ({ kind: 'primary' as const, pts, widthM, bridge: false });
const one = new RoadNet([street([[-300, 0], [300, 0]], 12)], 750);
const cross = new RoadNet([street([[-300, 0], [300, 0]], 12), street([[0, -300], [0, 300]], 10)], 750);

/** How far the stairwell's middle and ends keep from a street's middle, across it. */
const clearance = (net: RoadNet, s: { x: number; y: number; heading: number }) => {
  const [hx, hy] = [Math.cos(s.heading), Math.sin(s.heading)];
  return [0, -3.15, 3.15].map((t) => {
    const n = net.nearest(s.x + hx * t, s.y + hy * t, 100, 'drive')!;
    return n.d - net.lines[n.line].w / 2;
  });
};

describe('subway entrance placement', () => {
  it('moves an entrance mapped on the centre line onto the pavement, on the side traffic keeps to', () => {
    const right = entranceSpot(50, 0, one, false);
    expect(right.y).toBeLessThan(-6 - 1.7);
    expect(right.x).toBeCloseTo(50);
    expect(Math.abs(Math.cos(right.heading))).toBeCloseTo(1);
    expect(entranceSpot(50, 0, one, true).y).toBeGreaterThan(6 + 1.7);
  });

  it('moves an entrance mapped in a lane out to the pavement on that side', () => {
    expect(entranceSpot(50, 4, one, false).y).toBeGreaterThan(6 + 1.7);
    expect(entranceSpot(50, -3, one, true).y).toBeLessThan(-6 - 1.7);
  });

  it('leaves an entrance already on the pavement where it is', () => {
    const s = entranceSpot(50, 12, one, false);
    expect(s.x).toBeCloseTo(50);
    expect(s.y).toBeCloseTo(12);
  });

  it('keeps the whole stairwell off both streets at a junction', () => {
    for (const [x, y] of [[3, 1], [-2, 2], [6, -4], [1, 9], [8, 3]] as Array<[number, number]>) {
      const s = entranceSpot(x, y, cross, false);
      for (const c of clearance(cross, s)) expect(c).toBeGreaterThan(1.7);
    }
  });
});
