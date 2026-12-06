import { describe, expect, it } from 'vitest';
import { ARROW_R, arrowBox, edgeBox, hidden, inFromEdge, OVER, overRing, payClear } from '../src/arrowClear';
import type { Box } from '../src/clearOf';

const box = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });

// a phone held upright (390 × 844) as the game lays it out for touch: the cash box top left, the house button,
// sound and menu top right, the speed under them and the little map under that
const W = 390;
const H = 844;
const cash = box(12, 12, 202, 160);
const house = box(236, 12, 280, 54);
const phone = [cash, house, box(290, 12, 328, 54), box(336, 12, 378, 54), box(312, 60, 378, 100), box(275, 105, 378, 207)];

describe('the arrow over a ring in the picture', () => {
  it('sits above a ring in the open, pointing down, as before', () => {
    expect(overRing(195, 500, phone, W, H)).toEqual({ x: 195, y: 500 - OVER, rot: 180, side: 0 });
  });

  it('goes below a ring near the top, pointing up, where the spot above is under the house button', () => {
    // the picture of 5 December: the ring just under the house button, the arrow half under it
    expect(hidden(arrowBox(233, 79 - OVER), phone, W, H)).toBeGreaterThan(0);
    const s = overRing(233, 79, phone, W, H);
    expect(s).toEqual({ x: 233, y: 79 + OVER, rot: 0, side: 1 });
    expect(hidden(arrowBox(s.x, s.y), phone, W, H)).toBe(0);
  });

  it('goes below where the spot above is off the top of the screen', () => {
    expect(overRing(195, 30, [], W, H).side).toBe(1);
  });

  it('goes beside the ring, pointing at it, where above and below are both taken', () => {
    const bars = [box(0, 0, 400, 60), box(0, 150, 400, 200)];
    expect(overRing(200, 100, bars, 400, 800)).toEqual({ x: 200 - OVER, y: 100, rot: 90, side: 2 });
  });

  it('stays below at the edge of a box, and goes back above only with room to spare', () => {
    const bar = [box(0, 0, 400, 60)];
    // above, it would clear the bar by 5 px
    const by5 = 60 + ARROW_R + OVER + 5;
    expect(overRing(200, by5, bar, 400, 800, 0).side).toBe(0);
    expect(overRing(200, by5, bar, 400, 800, 1).side).toBe(1);
    // by 25 px: back above
    expect(overRing(200, by5 + 20, bar, 400, 800, 1).side).toBe(0);
  });

  it('takes the least hidden side where none is clear', () => {
    const all = [box(0, 0, 400, 800)];
    expect(overRing(200, 400, all, 400, 800).side).toBe(0);
  });
});

describe('the arrow at the edge of the screen', () => {
  it('stays at the edge where nothing is there', () => {
    expect(inFromEdge(46, 422, phone, W, H)).toEqual({ x: 46, y: 422 });
    expect(inFromEdge(300, 798, phone, W, H)).toEqual({ x: 300, y: 798 });
  });

  it('pointing straight up on a phone, comes down below the cash box, which fills the top middle', () => {
    const p = inFromEdge(W / 2, 46, phone, W, H);
    expect(p.x).toBeCloseTo(W / 2);
    expect(p.y).toBeGreaterThanOrEqual(cash.bottom + ARROW_R);
    expect(hidden(edgeBox(p.x, p.y, H), phone, W, H)).toBe(0);
  });

  it('comes in along its own line until it and its distance are below the cash box', () => {
    const p = inFromEdge(100, 46, phone, W, H);
    expect(hidden(edgeBox(p.x, p.y, H), phone, W, H)).toBe(0);
    expect(p.y).toBeGreaterThanOrEqual(cash.bottom + ARROW_R);
    // on the line from where the edge put it to the middle of the screen: it still points the same way
    expect((p.x - 100) * (H / 2 - 46) - (p.y - 46) * (W / 2 - 100)).toBeCloseTo(0, 6);
    // and no further in than it has to (it comes in 4 px at a time)
    expect(p.y).toBeLessThan(cash.bottom + ARROW_R + 4);
  });

  it('comes in under the house button and the little map in the top right corner', () => {
    const p = inFromEdge(W - 46, 46, phone, W, H);
    expect(hidden(edgeBox(p.x, p.y, H), phone, W, H)).toBe(0);
  });
});

describe('the pay over a ring', () => {
  it('is shown in the open', () => {
    expect(payClear(195, 400, 58, 27, phone)).toBe(true);
  });

  it('is not shown where it would lie over the cash box or the little map', () => {
    // seen on 5 December: "$300" over the cash box, and another over the little map
    expect(payClear(160, 94, 58, 27, phone)).toBe(false);
    expect(payClear(344, 170, 58, 27, phone)).toBe(false);
  });
});
