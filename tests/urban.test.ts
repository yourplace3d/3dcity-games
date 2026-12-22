import { describe, it, expect } from 'vitest';
import { BufferGeometry, Frustum, Mesh, MeshBasicMaterial, PerspectiveCamera, Matrix4, Group } from 'three';
import { buildBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';
import { cityBatch, partitions } from '../src/urban/batches';
import { gateRelief, parliament, television, levelFor, findModels } from '../src/urban/landmarks';
import type { World } from '../src/game/world';

function fixture() {
  const parts: BuildingSpec[] = [0, 200].map((x) => ({
    poly: {
      outer: [
        [x, 0],
        [x + 10, 0],
        [x + 10, 10],
        [x, 10],
      ],
      holes: [],
    },
    height: 12,
    minHeight: 0,
    estimated: false,
  }));
  return buildBuildings(parts, () => 0, 0, 1);
}
function camera(x: number) {
  const c = new PerspectiveCamera(50, 1, 1, 100);
  c.position.set(x + 5, 6, 40);
  c.updateMatrixWorld();
  return c;
}
describe('Berlin architecture comparison', () => {
  it('keeps independent camera and shadow ranges and shares original positions', () => {
    const b = fixture(),
      m = new MeshBasicMaterial(),
      batch = cityBatch(b, m, []),
      g = batch.mesh.geometry;
    const sun = camera(200),
      shadow = new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse),
      );
    const empty = new Set<number>(),
      n = b.triangles / 2;
    expect(batch.prepare(camera(0), shadow, false, empty)).toEqual({ camera: n, shadow: n });
    expect(g.attributes.position).toBe(b.geometry.attributes.position);
    expect(batch.mesh.material).toBe(m);
    expect([...g.index!.array]).toEqual([...b.geometry.index!.array]);
    const v = g.index!.version;
    batch.prepare(camera(0), shadow, false, empty);
    expect(g.index!.version).toBe(v);
    expect(batch.prepare(camera(200), shadow, false, empty)).toEqual({ camera: n, shadow: n });
    expect(batch.prepare(camera(200), shadow, false, new Set([1]))).toEqual({ camera: 0, shadow: 0 });
    expect(batch.mesh.visible).toBe(false);
    let disposed = false;
    g.addEventListener('dispose', () => (disposed = true));
    batch.dispose();
    expect(disposed).toBe(true);
    expect(b.geometry.attributes.position.count).toBeGreaterThan(0);
  });
  it('follows roof replacement and restoration without duplicate base parts', () => {
    const b = fixture(),
      cell = new Mesh(new BufferGeometry()),
      idx = [...b.geometry.index!.array];
    cell.geometry.setIndex(idx);
    cell.geometry.setDrawRange(0, idx.length);
    const batch = cityBatch(b, new MeshBasicMaterial(), [cell]);
    const shadow = new Frustum(),
      exclude = new Set<number>();
    const count = () => batch.prepare(camera(200), shadow, true, exclude).camera;
    expect(count()).toBe(b.triangles / 2);
    cell.geometry.setDrawRange(0, partitions(b).ranges[1]);
    cell.geometry.index!.needsUpdate = true;
    expect(count()).toBe(0);
    cell.geometry.setDrawRange(0, idx.length);
    cell.geometry.index!.needsUpdate = true;
    expect(count()).toBe(b.triangles / 2);
  });
  it('keeps mapped geometry on missing matches and stabilizes transitions', () => {
    expect(
      findModels(
        { model: { group: new Group() }, sights: [{ name: 'Reichstag', x: 0, y: 0 }] } as unknown as World,
        fixture(),
      ),
    ).toEqual([]);
    expect([180, 160, 130, 160, 22, 17, 21, 25].reduce<number[]>((a, x) => [...a, levelFor(x, a.at(-1))], [])).toEqual([
      0, 0, 1, 1, 1, 2, 2, 1,
    ]);
  });
  for (const make of [gateRelief, parliament, television])
    it(make.name + ' has two valid coloured levels with matching heights', () => {
      const [hi, mid] = [make(true), make(false)].map((m) => m.geometry);
      expect(mid.index!.count).toBeLessThan(hi.index!.count);
      for (const g of [hi, mid]) {
        expect(g.attributes.position.array.every(Number.isFinite)).toBe(true);
        expect(g.attributes.color.count).toBe(g.attributes.position.count);
        expect(g.index!.array.every((i) => i < g.attributes.position.count)).toBe(true);
        g.computeBoundingBox();
      }
      expect(Math.abs(mid.boundingBox!.max.y - hi.boundingBox!.max.y)).toBeLessThan(1);
    });
});
