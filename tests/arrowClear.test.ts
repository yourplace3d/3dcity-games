import { describe, expect, it } from 'vitest';
import { ARROW_R, arrowBox, edgeBox, hidden, inFromEdge, nameAtEdge, nameOver, OVER, overRing } from '../src/arrowClear';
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

describe('the name of a sight', () => {
  // the job's line under the cash box, as on the phone of 13 December: two lines of text, 250 px wide
  const job = box(12, 166, 262, 216);
  const withJob = [...phone, job];
  const lw = 150;
  const lh = 28;
  const at = (p: { left: number; top: number }): Box => box(p.left, p.top, p.left + lw, p.top + lh);

  it('sits over a sight in the open, its bottom middle on the spot', () => {
    expect(nameOver(195, 500, lw, lh, withJob, W)).toEqual({ left: 195 - lw / 2, top: 500 - lh, side: 0 });
  });

  it('near the side of the screen it is pushed in, so that all of it can be read', () => {
    // "★ Brandenburg Gate" ran off the right edge
    const p = nameOver(370, 590, 170, lh, withJob, W)!;
    expect(p.left + 170).toBeLessThanOrEqual(W - 6);
    expect(p.top).toBe(590 - lh);
    expect(nameOver(20, 590, 170, lh, withJob, W)!.left).toBe(6);
  });

  it('goes under the sight where over it is the line of the job, and is not shown where both are taken', () => {
    // a sight whose name would lie across the job's line
    const p = nameOver(140, 226, lw, lh, withJob, W)!;
    expect(p.side).toBe(1);
    expect(hidden(at(p), withJob, W, H)).toBe(0);
    // between the cash box and the job's line there is no room over it or under it
    expect(nameOver(140, 164, lw, lh, withJob, W)).toBeNull();
  });

  it('keeps its side at the edge of a box, and changes only with room to spare', () => {
    // 4 px clear of the job's line: it stays over the sight where it was, but does not come back there from under it
    const y = 216 + 4 + lh;
    expect(nameOver(140, y, lw, lh, withJob, W, 0)!.side).toBe(0);
    expect(nameOver(140, y, lw, lh, withJob, W, 1)!.side).toBe(1);
    expect(nameOver(140, y + 10, lw, lh, withJob, W, 1)!.side).toBe(0);
    // and one that was not shown comes back only with room to spare too
    expect(nameOver(140, y, lw, lh, [...withJob, box(0, y + 20, 390, y + 80)], W, -1)).toBeNull();
  });

  it('out of the picture: from the edge it comes in along its line until it is clear of the job and on the screen', () => {
    // "★ Reichstag · 240 m" lay across the job's line, up to the left
    const from = { x: 95, y: 180 };
    expect(hidden(box(from.x - lw / 2, from.y - lh / 2, from.x + lw / 2, from.y + lh / 2), withJob, W, H)).toBeGreaterThan(0);
    const p = nameAtEdge(from.x, from.y, lw, lh, withJob, W, H)!;
    expect(hidden(at(p), withJob, W, H)).toBe(0);
    // with a little room between them
    expect(p.top).toBeGreaterThanOrEqual(job.bottom + 4);
    // still on its line toward the middle of the screen
    const cx = p.left + lw / 2;
    const cy = p.top + lh / 2;
    expect((cx - from.x) * (H / 2 - from.y) - (cy - from.y) * (W / 2 - from.x)).toBeCloseTo(0, 6);
    expect(cy).toBeGreaterThan(from.y);
  });

  it('out of the picture: where it is clear it stays at the edge, and off the side of the screen it comes in', () => {
    expect(nameAtEdge(195, 760, lw, lh, withJob, W, H)).toEqual({ left: 195 - lw / 2, top: 760 - lh / 2 });
    const p = nameAtEdge(360, 500, lw, lh, withJob, W, H)!;
    expect(p.left + lw).toBeLessThanOrEqual(W - 4);
  });

  it('out of the picture: not shown where a box fills the way in', () => {
    expect(nameAtEdge(95, 180, lw, lh, [...withJob, box(0, 150, 390, 700)], W, H)).toBeNull();
  });
});
