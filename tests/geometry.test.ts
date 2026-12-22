import { filmDemo } from '../src/showcase/motion';
import { describe, it, expect } from 'vitest';
import { fleet, indexed, level } from '../src/geometry/lod';
import { colours, demo, kinds, readBerlin } from '../src/geometry/clip';
import { routes } from '../src/benchmark/metrics';
import recipes from '../src/geometry/recipes.json';
import { SPECS } from '../src/game/cars';
import { Float32BufferAttribute, type BufferGeometry } from 'three';
function faces(g: BufferGeometry) {
  const attrs = Object.values(g.attributes);
  const corner = (j: number) =>
    attrs.flatMap((a) => Array.from(a.array.subarray(j * a.itemSize, (j + 1) * a.itemSize))).join(',');
  const count = g.index?.count ?? g.attributes.position.count;
  return Array.from({ length: count / 3 }, (_, i) =>
    [0, 1, 2].map((n) => corner(g.index?.getX(3 * i + n) ?? 3 * i + n)).join('|'),
  ).sort();
}
describe('Berlin vehicles', () => {
  it('switches with a dead band and resets on cuts', () => {
    expect([160, 90, 54, 10].map((n) => level(n))).toEqual([0, 1, 2, 3]);
    expect(level(130, 0)).toBe(0);
    expect(level(145, 1)).toBe(1);
    expect(level(155, 1)).toBe(0);
    expect(level(29, 2)).toBe(2);
    expect(level(32, 3)).toBe(3);
    expect(level(NaN)).toBe(0);
  });
  for (const kind of ['sport', 'police'] as const)
    it(kind + ' preserves all surface attributes, dimensions and winding', () => {
      const f = fleet(kind);
      let previous = Infinity;
      f.plain.forEach((g, i) => {
        const packed = f.packed[i];
        expect(packed.index).toBeTruthy();
        expect(faces(packed)).toEqual(faces(g));
        expect(g.attributes.position.count).toBeLessThan(previous);
        previous = g.attributes.position.count;
        expect(packed.attributes.position.count).toBeLessThan(previous);
        for (const a of Object.values(packed.attributes)) expect(a.array.every(Number.isFinite)).toBe(true);
        packed.computeBoundingBox();
        const { min, max } = packed.boundingBox!;
        expect(Math.abs(max.x - min.x - SPECS[kind].len)).toBeLessThan(0.16);
        expect(Math.abs(max.z - min.z - SPECS[kind].wid)).toBeLessThan(0.35);
      });
      expect(indexed(f.plain[0])).toBe(f.plain[0]);
      let disposed = 0;
      for (const g of [...f.plain, ...f.packed]) g.addEventListener('dispose', () => disposed++);
      f.dispose();
      expect(disposed).toBe(7);
    });
  it('indexes a browser-specific police body even if triangulation differs by two faces', () => {
    const f = fleet('police');
    const g = f.plain[0].clone();
    for (const [key, a] of Object.entries(g.attributes)) {
      g.setAttribute(key, new Float32BufferAttribute(a.array.slice(6 * a.itemSize), a.itemSize));
    }
    const local = indexed(g, recipes.police[0]);
    expect(local.index?.count).toBe(g.attributes.position.count);
    expect(local.userData.indexSource).toBe('local');
    expect(faces(local)).toEqual(faces(g));
    const changed = f.plain[0].clone();
    changed.attributes.color.setX(0, 0.777);
    expect(faces(indexed(changed, recipes.police[0]))).toEqual(faces(changed));
    f.dispose();
  });
  it('replays the same time independent of seek order and holds a camera cut', () => {
    const actors = kinds.map((kind, i) => ({ kind, colour: colours[i], look: '' }));
    const frames = Array.from({ length: 301 }, (_, i) => ({ ...demo(i / 10), centre: routes[0].centre }));
    const take = readBerlin(JSON.stringify({ format: '3da', version: 1, actors, frames }));
    const a = take(4.95);
    take(18);
    expect(take(4.95)).toEqual(a);
    expect(a.shot.h).toBe(frames[49].shot.h);
    expect(take(5).shot.h).toBe(frames[50].shot.h);
    expect(take(30).rows).toEqual(frames[300].rows);
    expect(() => readBerlin('{}')).toThrow();
  });
});

it('cinematic cameras leave the public vehicle tracks untouched', () => {
  for (let i = 0; i <= 300; i++) {
    const t = i / 10;
    const f = filmDemo(t);
    expect(f.rows).toEqual(demo(t).rows);
    expect(f.shot.h).toBeGreaterThan(5);
    expect(Object.values(f.shot).every(Number.isFinite)).toBe(true);
  }
});
