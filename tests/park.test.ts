import { expect, it } from 'vitest';
import { PerspectiveCamera, InstancedMesh, Matrix4, Color } from 'three';
import { walk, walkers, outfits } from '../src/urban/walkers';
import { canopy, grove, treeLevel, understory } from '../src/urban/foliage';
import { treeMesh } from '../src/game/trees';

it('replays the same identities and poses independently of sampling order', () => {
  const first = walk(7, 3);
  walk(7, 23);
  expect(walk(7, 3)).toEqual(first);
  expect(outfits(48)).toEqual(outfits(48));
  expect(walk(1, -0.01).pose.phase).toBeCloseTo(walk(1, 0.01).pose.phase, 0);
});
it('keeps projected detail stable around both tree boundaries', () => {
  expect([100, 90, 75, 22, 18, 21, 28].reduce<number[]>((a, x) => [...a, treeLevel(x, a.at(-1) ?? 0)], [])).toEqual([
    2, 2, 1, 1, 0, 0, 1,
  ]);
  for (const g of [canopy(true), canopy(false), understory()]) {
    expect(g.attributes.position.count).toBe(g.attributes.color.count);
    expect(g.attributes.position.array.every(Number.isFinite)).toBe(true);
  }
});
it('retains the original crowd matrices, shirt colours and animated limbs when batching', () => {
  const w = walkers(() => 0),
    cam = new PerspectiveCamera();
  cam.position.set(-46, 4, 125);
  cam.updateMatrixWorld();
  w.update(1, cam, 850, 0);
  const shirt = w.original.children.find((o) => o.name === 'torso') as InstancedMesh;
  const before = new Matrix4(),
    after = new Matrix4(),
    c = new Color(),
    d = new Color();
  shirt.getMatrixAt(0, before);
  shirt.getColorAt(0, c);
  w.update(1, cam, 850, 2);
  const copy = w.group.children.find((o) => (o as InstancedMesh).geometry === shirt.geometry) as InstancedMesh;
  copy.getMatrixAt(0, after);
  copy.getColorAt(0, d);
  expect(before).toEqual(after);
  expect(d).toEqual(c);
  expect(copy.count).toBe(48);
  w.update(1, cam, 5, 2);
  expect(copy.count).toBe(0);
  w.dispose();
});
it('keeps original tree buffers intact when changing detail and disposing', () => {
  const trees = treeMesh([{ x: 0, y: 0, r1: 0.5, r2: 0.5, fir: false, shade: 7 }], () => 0)!;
  const root = trees.children[0] as InstancedMesh;
  const geo = root.geometry,
    matrices = root.instanceMatrix.array.slice();
  const g = grove(trees),
    cam = new PerspectiveCamera(45, 1, 1, 400);
  cam.position.set(0, 4, 30);
  cam.updateMatrixWorld();
  g.update(cam, 800, true);
  expect(g.group.children.some((m) => m.visible)).toBe(true);
  cam.position.x = 300;
  cam.updateMatrixWorld();
  g.update(cam, 800, false);
  expect(g.group.children.every((m) => !m.visible)).toBe(true);
  g.dispose();
  expect(root.geometry).toBe(geo);
  expect(root.instanceMatrix.array).toEqual(matrices);
});
