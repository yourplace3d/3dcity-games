import { describe, expect, it } from 'vitest';
import { levelUnderPitches, pitchMesh, type Pitch } from '../src/game/pitches';
import { sampleGrid, type HeightGrid } from '../src/geo/terrain';

/** a 128 m square of ground that rises `slope` m for every metre to the east */
function slope(slopeM: number): HeightGrid {
  const n = 33;
  const sizeM = 128;
  const step = sizeM / (n - 1);
  const elev = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) elev[j * n + i] = (-sizeM / 2 + i * step) * slopeM;
  return { n, sizeM, elev, min: -64 * slopeM, max: 64 * slopeM, zoom: 14 };
}

const box = (x0: number, y0: number, x1: number, y1: number): Pitch => ({
  outer: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
  rect: { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ux: 1, uy: 0, hl: (x1 - x0) / 2, hw: (y1 - y0) / 2 },
  infill: [],
});

describe('the ground under a sports ground', () => {
  it('is level over the whole pitch, so a car on the field is not under the turf', () => {
    const g = slope(0.1);
    const p = box(-21, -11, 21, 11);
    levelUnderPitches(g, [p]);
    // the middle of the slope: the mean of the ground that was there
    expect(p.level).toBeCloseTo(0, 1);
    for (const [x, y] of [[-20, -10], [20, 10], [0, 0], [20, -10], [-20, 10], [10, 3]]) expect(sampleGrid(g, x, y)).toBeCloseTo(p.level!, 3);
  });

  it('lays the turf at that level, not at the highest ground', () => {
    const g = slope(0.1);
    const p = box(-21, -11, 21, 11);
    levelUnderPitches(g, [p]);
    const mesh = pitchMesh([p], (x, y) => sampleGrid(g, x, y))!;
    const ys = Array.from(mesh.geometry.getAttribute('position').array).filter((_, i) => i % 3 === 1);
    // turf 4 cm over the level, the chalk 22 cm over it; before, the turf lay at +2 m, the highest point
    expect(Math.min(...ys)).toBeCloseTo(p.level! + 0.04, 3);
    expect(Math.max(...ys)).toBeCloseTo(p.level! + 0.22, 3);
  });

  it('lies at the height of the ground in the scene, which is not the elevation', () => {
    const g = slope(0.1);
    const p = box(-21, -11, 21, 11);
    levelUnderPitches(g, [p]);
    // a scene that has the ground 100 m lower than its elevation
    const mesh = pitchMesh([p], (x, y) => sampleGrid(g, x, y) - 100)!;
    const ys = Array.from(mesh.geometry.getAttribute('position').array).filter((_, i) => i % 3 === 1);
    expect(Math.min(...ys)).toBeCloseTo(p.level! - 100 + 0.04, 3);
  });

  it('leaves the ground away from the pitch as it was, and slopes outside the pitch', () => {
    const g = slope(0.1);
    const before = Float32Array.from(g.elev);
    levelUnderPitches(g, [box(-21, -11, 21, 11)]);
    expect(sampleGrid(g, 50, 0)).toBeCloseTo(5, 3);
    expect(before[16 * 33 + 28]).toBeCloseTo(sampleGrid(g, 48, 0), 3);
    expect(sampleGrid(g, 0, 50)).toBeCloseTo(0, 3);
    // a grid step and a half beyond the edge is still level, the slope starts after it
    expect(sampleGrid(g, 24, 0)).toBeCloseTo(0, 3);
    expect(sampleGrid(g, 32, 0)).toBeGreaterThan(1);
  });

  it('gives pitches side by side one level, so no slope runs under the corners of their turf', () => {
    const g = slope(0.03);
    const a = box(-41, -11, -5, 11);
    const b = box(5, -11, 41, 11);
    levelUnderPitches(g, [a, b]);
    expect(a.level).toBeCloseTo(b.level!, 6);
    for (const x of [-39, -20, -7, -1, 0, 1, 7, 20, 39]) expect(sampleGrid(g, x, 0)).toBeCloseTo(a.level!, 3);
  });

  it('gives pitches far apart, or on very different ground, their own levels', () => {
    const g = slope(0.1);
    const a = box(-61, -11, -45, 11);
    const b = box(45, -11, 61, 11);
    levelUnderPitches(g, [a, b]);
    expect(b.level! - a.level!).toBeGreaterThan(8);
    // side by side but ten metres apart in height (a slope of 0.5): not one terrace
    const steep = slope(0.5);
    const c = box(-41, -11, -5, 11);
    const d = box(5, -11, 41, 11);
    levelUnderPitches(steep, [c, d]);
    expect(d.level! - c.level!).toBeGreaterThan(10);
  });

  it('gives a pitch inside another one level with it, whatever the slope', () => {
    const g = slope(0.5);
    const outer = box(-41, -21, 41, 21);
    const inner = box(-15, -8, 15, 8);
    levelUnderPitches(g, [outer, inner]);
    expect(inner.level).toBeCloseTo(outer.level!, 6);
    for (const [x, y] of [[-40, 0], [40, 0], [-14, 7], [14, -7], [0, 0]]) expect(sampleGrid(g, x, y)).toBeCloseTo(outer.level!, 3);
  });

  it('handles a pitch smaller than a grid step, and no pitch at all', () => {
    const g = slope(0.1);
    expect(levelUnderPitches(g, [])).toBe(0);
    const p = box(10, 10, 13, 13);
    levelUnderPitches(g, [p]);
    expect(p.level).toBeCloseTo(1.2, 1);
    expect(sampleGrid(g, 11.5, 11.5)).toBeCloseTo(p.level!, 1);
  });
});
