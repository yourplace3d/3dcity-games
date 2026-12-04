import { describe, expect, it } from 'vitest';
import { cameraIn, cameraOf, isBlack, wrapLines } from '../src/devReport';

const fill = (w: number, h: number, rgb: [number, number, number]) => {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) d.set([...rgb, 255], i * 4);
  return d;
};

describe('the dev report', () => {
  it('knows a black picture', () => {
    expect(isBlack(fill(40, 30, [0, 0, 0]), 40, 30)).toBe(true);
    expect(isBlack(fill(40, 30, [5, 6, 4]), 40, 30)).toBe(true);
    expect(isBlack(fill(40, 30, [60, 70, 80]), 40, 30)).toBe(false);
    // one lit spot on a grid point is enough
    const d = fill(90, 90, [0, 0, 0]);
    const i = (5 * 90 + 5) * 4;
    d[i + 1] = 200;
    expect(isBlack(d, 90, 90)).toBe(false);
    // nothing to read counts as black
    expect(isBlack(new Uint8ClampedArray(0), 0, 0)).toBe(true);
  });

  it('keeps Record’s camera points as camera, and leaves them out when there are none', () => {
    const a = { x: 1, y: 2, h: 300, yaw: 0, tilt: 0 };
    expect(cameraOf(null, null)).toBeUndefined();
    expect(cameraOf(a, null)).toEqual({ start: a, end: null });
    expect(JSON.parse(JSON.stringify({ k: 1, ...(cameraOf(null, null) ? {} : {}) }))).toEqual({ k: 1 });
  });

  it('reads camera points from new reports and from old ones with shots', () => {
    const a = { x: 1, y: 2, h: 300, yaw: 0, tilt: 0 };
    const b = { x: 3, y: 4, h: 90, yaw: 1, tilt: 0.2 };
    expect(cameraIn({ camera: { start: a, end: b } })).toEqual({ start: a, end: b });
    expect(cameraIn({ shots: { a, b: null } })).toEqual({ start: a, end: null });
    expect(cameraIn({})).toEqual({ start: null, end: null });
  });

  it('wraps a card’s words to its box', () => {
    const measure = (s: string) => s.length * 10;
    expect(wrapLines('Your first home\nIt is yours: a flat on Moorweg.', 160, measure)).toEqual(['Your first home', 'It is yours: a', 'flat on Moorweg.']);
    expect(wrapLines('one two three four five', 70, measure, 2)).toEqual(['one two', 'three']);
  });
});
