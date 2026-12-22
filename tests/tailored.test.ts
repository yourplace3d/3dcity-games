import { it, expect } from 'vitest';
import { tailored } from '../src/urban/tailored';
import { wardrobe, outfits } from '../src/urban/walkers';
import { Crowd } from '../src/game/figures';
import { PerspectiveCamera, InstancedMesh } from 'three';
it('builds indexed sections within the original joint and foot envelope', () => {
  const shapes = tailored();
  for (const g of shapes.values()) {
    expect(g.index!.array.every((i) => i < g.attributes.position.count)).toBe(true);
    expect(g.attributes.normal.array.every(Number.isFinite)).toBe(true);
    expect(g.attributes.color.count).toBe(g.attributes.position.count);
    g.computeBoundingBox();
  }
  expect(shapes.get('leg')!.boundingBox!.min.y).toBeCloseTo(-0.84);
  expect(shapes.get('head')!.boundingBox!.max.y).toBeCloseTo(0.343);
});
it('batches active slots only, including a fallen walker, and leaves gameplay matrices untouched', () => {
  const c = new Crowd(8),
    cam = new PerspectiveCamera();
  const renderer = wardrobe(c);
  outfits(4).forEach((look, i) => {
    c.add(look);
    c.place(i, i, 0, -12, 0, { phase: 1, swing: 0.32 }, i === 3);
  });
  c.remove(2);
  const leg = c.group.children[0] as InstancedMesh;
  const snapshot = leg.instanceMatrix.array.slice();
  renderer.update(cam, 800, 2);
  const visible = renderer.group.children.filter((o) => o.visible) as InstancedMesh[];
  expect(visible.some((m) => m.count === 6 && m.geometry !== leg.geometry)).toBe(true);
  expect(leg.instanceMatrix.array).toEqual(snapshot);
  renderer.update(cam, 800, 0);
  expect(c.group.visible).toBe(true);
  renderer.dispose();
  c.dispose();
});
