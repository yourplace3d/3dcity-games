import { describe, expect, it } from 'vitest';
import { shownMetres } from '../src/shownMetres';

describe('how far the screen says a goal is (trial, #142)', () => {
  it('is the straight line, also where the way by road is known and much longer', () => {
    // the town cut in two by a river of tests/arrowByRoad.test.ts: 100 m across, 1,300 m by the bridge
    expect(shownMetres(100, 1300)).toBe(100);
  });
  it('is the straight line on foot and where no way is known', () => {
    expect(shownMetres(760, null)).toBe(760);
  });
});
