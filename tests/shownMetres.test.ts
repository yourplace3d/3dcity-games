import { describe, expect, it } from 'vitest';
import { arrowPoints, shownMetres } from '../src/shownMetres';

describe('how far the screen says a goal is (trial, #142)', () => {
  it('is the straight line, also where the way by road is known and much longer', () => {
    // the town cut in two by a river of tests/arrowByRoad.test.ts: 100 m across, 1,300 m by the bridge
    expect(shownMetres(100, 1300)).toBe(100);
  });
  it('is the straight line on foot and where no way is known', () => {
    expect(shownMetres(760, null)).toBe(760);
  });
});

describe('which way the arrow at the edge points (trial, #142)', () => {
  it('is straight at the goal, also where the road first goes another way', () => {
    // the goal up and to the right, the road leading left first
    expect(arrowPoints([0.9, 1.4], [-0.2, 0])).toEqual([0.9, 1.4]);
  });
  it('is straight at the goal on foot', () => {
    expect(arrowPoints([-1.2, 0.3], null)).toEqual([-1.2, 0.3]);
  });
});
