import { describe, expect, it } from 'vitest';
import { aheadOf, wayAhead } from '../src/game/wayAhead';
import type { Pt } from '../src/geo/polygon';

// a way east along a street for 100 m, then north round the corner for 100 m
const corner: Pt[] = [[0, 0], [100, 0], [100, 100]];

describe('where the way goes next, for the arrow', () => {
  it('lies ahead along the street while the street leads there', () => {
    expect(wayAhead(corner, 20, 3, 30)).toEqual([50, 0]);
  });

  it('lies round the corner before a turn, not across the block', () => {
    const [x, y] = wayAhead(corner, 90, 0, 30)!;
    expect(x).toBeCloseTo(100);
    expect(y).toBeCloseTo(20);
  });

  it('counts from where the car is now, not from where the way was worked out', () => {
    // the route began at 0; the car is at 60 already
    expect(wayAhead(corner, 60, -2, 30)).toEqual([90, 0]);
  });

  it('stops at the end of the way', () => {
    expect(wayAhead(corner, 100, 90, 30)).toEqual([100, 100]);
  });

  it('points back for a turnaround: the way starts behind the car', () => {
    // the car is past the start of a way that leads west
    const [x] = wayAhead([[0, 0], [-100, 0]], 5, 0, 30)!;
    expect(x).toBeCloseTo(-30);
  });

  it('is nothing without a way', () => {
    expect(wayAhead(null, 0, 0, 30)).toBeNull();
    expect(wayAhead([[0, 0]], 0, 0, 30)).toBeNull();
  });

  it('looks further the faster the car goes, within limits', () => {
    expect(aheadOf(0)).toBe(25);
    expect(aheadOf(20)).toBe(49);
    expect(aheadOf(80)).toBe(70);
    expect(aheadOf(-3)).toBe(25);
  });
});
