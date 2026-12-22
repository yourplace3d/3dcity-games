import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Frustum,
  Matrix4,
  Mesh,
  Vector3,
  type PerspectiveCamera,
  type Material,
} from 'three';
import { buildingOfVertex, type BuildingsBuild } from '../scene/buildingsMesh';

interface Patch {
  box: Box3;
  ids: number[];
  mask: number;
}

// Keep whole parts in the same 64 m neighbourhood, with conservative bounds
// over every actual vertex. No cutting, snapping or welding of roof seams.
export function partitions(build: BuildingsBuild) {
  const patches = new Map<string, Patch>(),
    point = new Vector3();
  const positions = build.geometry.attributes.position;
  const ranges = new Uint32Array(build.count + 1);
  const source = build.geometry.index!.array;
  let end = 0;
  for (let i = 0; i < build.count; i++) {
    const a = build.bounds,
      k = i * 4;
    const key = Math.floor((a[k] + a[k + 2]) / 128) + ',' + Math.floor((a[k + 1] + a[k + 3]) / 128);
    let patch = patches.get(key);
    if (!patch) {
      patch = { box: new Box3(), ids: [], mask: 0 };
      patches.set(key, patch);
    }
    patch.ids.push(i);
    for (let j = build.starts[i]; j < build.starts[i + 1]; j++)
      patch.box.expandByPoint(point.fromBufferAttribute(positions, j));
    while (end < source.length && source[end] < build.starts[i + 1]) end += 3;
    ranges[i + 1] = end;
  }
  return { patches: [...patches.values()], ranges };
}

// One reusable draw list per map square. Store camera-only, shared and
// shadow-only ranges consecutively so both passes reuse the middle indices.
export function cityBatch(build: BuildingsBuild, material: Material, cells: Mesh[]) {
  const { patches, ranges } = partitions(build);
  const source = build.geometry.index!.array;
  const geometry = new BufferGeometry();
  for (const [name, a] of Object.entries(build.geometry.attributes)) geometry.setAttribute(name, a);
  const array = new Uint32Array(source.length);
  const index = new BufferAttribute(array, 1).setUsage(DynamicDrawUsage);
  geometry.setIndex(index);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  const active = new Uint8Array(build.count),
    versions = cells.map(() => -1);
  const view = new Frustum(),
    matrix = new Matrix4();
  let near: boolean | undefined, skip: Set<number> | undefined;
  let mainCount = 0,
    shadowStart = 0,
    total = 0;
  mesh.onBeforeShadow = () => geometry.setDrawRange(shadowStart, total - shadowStart);
  mesh.onBeforeRender = () => geometry.setDrawRange(0, mainCount);
  function prepare(camera: PerspectiveCamera, shadow: Frustum, batched: boolean, exclude: Set<number>) {
    let changed = near !== batched || skip !== exclude;
    near = batched;
    skip = exclude;
    if (near)
      for (let i = 0; i < cells.length; i++) {
        const v = cells[i].geometry.index!.version;
        if (v !== versions[i]) {
          changed = true;
          versions[i] = v;
        }
      }
    if (changed) {
      active.fill(near ? 0 : 1);
      // The production roof scheduler removes exactly these base parts when
      // their pitched versions are ready. Keep its independent detail meshes.
      if (near)
        for (const cell of cells) {
          const g = cell.geometry,
            idx = g.index!.array;
          for (let at = 0; at < g.drawRange.count;) {
            const id = buildingOfVertex(build, idx[at]);
            active[id] = 1;
            at += Math.max(3, ranges[id + 1] - ranges[id]);
          }
        }
      for (const i of exclude) active[i] = 0;
    }
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const p of patches) {
      const mask = (view.intersectsBox(p.box) ? 1 : 0) | (shadow.intersectsBox(p.box) ? 2 : 0);
      if (mask !== p.mask) {
        changed = true;
        p.mask = mask;
      }
    }
    if (changed) {
      total = 0;
      for (const mask of [1, 3, 2]) {
        for (const patch of patches)
          if (patch.mask === mask) {
            for (const i of patch.ids)
              if (active[i]) {
                for (let j = ranges[i]; j < ranges[i + 1]; j++) array[total++] = source[j];
              }
          }
        if (mask === 1) shadowStart = total;
        if (mask === 3) mainCount = total;
      }
      index.clearUpdateRanges();
      if (total) {
        index.addUpdateRange(0, total);
        index.needsUpdate = true;
      }
    }
    mesh.visible = total > 0;
    return { camera: mainCount / 3, shadow: (total - shadowStart) / 3 };
  }
  return {
    mesh,
    prepare,
    bytes: array.byteLength + ranges.byteLength + active.byteLength,
    dispose() {
      geometry.attributes = {};
      geometry.dispose();
    },
  };
}
