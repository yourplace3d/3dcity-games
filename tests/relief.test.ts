import { describe, expect, it } from 'vitest';
import { ragged, reliefPixels, snowLine } from '../src/scene/relief';
import type { HeightGrid } from '../src/geo/terrain';

const COLOURS = { slope: '#808080', cliff: '#404040', snow: '#ffffff' };

/** A square 1,500 m across, its heights from a function of (column, row), row 0 at the south. */
function grid(f: (i: number, j: number) => number, n = 33): HeightGrid {
  const elev = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) elev[j * n + i] = f(i, j);
  return { n, sizeM: 1500, elev, min: Math.min(...elev), max: Math.max(...elev), zoom: 14 };
}
const alpha = (data: Uint8ClampedArray, n: number, i: number, row: number) => data[(row * n + i) * 4 + 3];

describe('relief', () => {
  it('leaves flat low ground and gentle hills untouched', () => {
    const step = 1500 / 32;
    const r = reliefPixels(grid((i) => 40 + i * step * Math.tan((15 * Math.PI) / 180)), 52, COLOURS);
    expect(r.stats).toEqual({ bare: 0, cliff: 0, snow: 0 });
    expect(r.data.every((v, k) => k % 4 !== 3 || v === 0)).toBe(true);
  });

  it('shows a steep slope bare and a cliff darker', () => {
    const step = 1500 / 32;
    // west half at 45°, east half at 60°
    const r = reliefPixels(grid((i) => (i < 16 ? i * step : 16 * step + (i - 16) * step * Math.tan(Math.PI / 3))), 52, COLOURS);
    expect(r.stats.bare).toBe(1);
    expect(r.stats.cliff).toBeGreaterThan(0.4);
    expect(alpha(r.data, 33, 30, 10)).toBeGreaterThan(180);
    // the cliff is darker than the slope beside it
    expect(r.data[(10 * 33 + 30) * 4]).toBeLessThan(r.data[(10 * 33 + 5) * 4]);
  });

  it('puts snow on high ground only, and the snow line falls towards the poles', () => {
    expect(snowLine(0)).toBe(4800);
    expect(snowLine(-46)).toBe(2900);
    expect(snowLine(70)).toBeLessThan(snowLine(60));
    // flat ground at 3,500 m: snow in the Alps, none in the tropics
    expect(reliefPixels(grid(() => 3500), 46.5, COLOURS).stats.snow).toBe(1);
    expect(reliefPixels(grid(() => 3500), 5, COLOURS).stats.snow).toBe(0);
  });

  it('draws the picture with the north at the top', () => {
    // steep only in the northern rows
    const step = 1500 / 32;
    const r = reliefPixels(grid((_, j) => (j > 28 ? (j - 28) * step * 2 : 0)), 52, COLOURS);
    expect(alpha(r.data, 33, 16, 1)).toBeGreaterThan(0);
    expect(alpha(r.data, 33, 16, 31)).toBe(0);
  });

  it('gives the snow a ragged edge, not a band along the contour lines', () => {
    // a gentle slope rising to the north through the Alps' snow line (2,900 m): 2,500 m to 3,300 m
    const r = reliefPixels(grid((_, j) => 2500 + j * 25), 46.5, COLOURS, 7.9);
    // the row where each column first turns white, counted from the south
    const edges = new Set<number>();
    for (let i = 0; i < 33; i++) {
      for (let j = 0; j < 33; j++) if (alpha(r.data, 33, i, 32 - j) > 128) {
        edges.add(j);
        break;
      }
    }
    expect(edges.size).toBeGreaterThan(2);
  });

  it('moves the edges by a noise that is the same every time and stays within its bounds', () => {
    const values = Array.from({ length: 400 }, (_, k) => ragged((k % 20) * 37, Math.floor(k / 20) * 41));
    expect(Math.min(...values)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...values)).toBeLessThanOrEqual(1);
    expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(0.8);
    expect(ragged(1234.5, -987.6)).toBe(ragged(1234.5, -987.6));
  });
});
