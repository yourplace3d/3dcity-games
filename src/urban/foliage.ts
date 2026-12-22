import {
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Frustum,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  OctahedronGeometry,
  Sphere,
  Vector3,
  type PerspectiveCamera,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { TreeGroup } from '../game/treeImpostor';

// Opaque vertex-painted clumps. No per-leaf alpha layers or downloaded textures.
export function painted() {
  const parts: BufferGeometry[] = [];
  const color = new Color();
  function add(source: BufferGeometry, x: number, y: number, z: number, paint: string | number) {
    const g = source.index ? source.toNonIndexed() : source;
    g.deleteAttribute('uv');
    const p = g.attributes.position;
    const rgb = new Float32Array(p.count * 3);
    if (typeof paint === 'string') color.set(paint);
    else color.setScalar(paint);
    for (let i = 0; i < p.count; i++) color.toArray(rgb, i * 3);
    g.setAttribute('color', new BufferAttribute(rgb, 3));
    parts.push(g.translate(x, y, z));
  }
  return { add, finish: () => mergeGeometries(parts) };
}
export function canopy(fir: boolean) {
  const { add, finish } = painted();
  if (fir) {
    for (let i = 0; i < 5; i++) {
      const r = 1 - i * 0.15;
      add(new ConeGeometry(r, 0.42 - i * 0.02, 9).rotateY(i * 1.7), 0, 0.19 + 0.17 * i, 0, 0.68 + i * 0.22);
    }
  } else {
    add(new DodecahedronGeometry(0.81), 0, 0, 0, 0.76);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        r = i < 8 ? 0.63 : 0.36,
        y = i < 8 ? -0.12 : 0.45;
      const s = 0.36 + 0.065 * (i % 3);
      add(
        new IcosahedronGeometry(s).rotateY(i).scale(1, 1.18, 1),
        Math.sin(a) * r,
        y + 0.12 * Math.sin(7 * i),
        Math.cos(a) * r,
        (i < 8 ? 0.72 : 1.26) + 0.14 * (i % 4),
      );
    }
    add(new IcosahedronGeometry(0.43), 0, 0.68, 0, 1.6);
  }
  return finish();
}
export function understory() {
  const { add, finish } = painted();
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4;
    add(
      new IcosahedronGeometry(0.34 + (j % 3) * 0.09).scale(1.3, 1, 1),
      0.69 * Math.sin(a),
      0.31,
      0.69 * Math.cos(a),
      ['#456635', '#779632', '#608e37'][j % 3],
    );
  }
  for (let j = 0; j < 36; j++) {
    const a = j * 2.4,
      d = 1.08 + 1.16 * Math.sin(j * 13) ** 2;
    const x = d * Math.sin(a),
      z = d * Math.cos(a);
    add(new ConeGeometry(0.09, 0.55, 3).rotateZ(0.45 * Math.cos(a)), x, 0.22, z, '#93b440');
    if (j % 2 === 0) add(new OctahedronGeometry(0.144), x, 0.5, z, ['#ffe689', '#fff6c4', '#e99baf'][(j % 5) % 3]);
  }
  return finish();
}
export function treeLevel(px: number, old: number) {
  if (px > (old === 2 ? 78 : 94)) return 2;
  return px > (old === 1 || old === 2 ? 19 : 24) ? 1 : 0;
}
export function grove(trees: TreeGroup) {
  const group = new Group(),
    material = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.96 });
  const owned: BufferGeometry[] = [];
  const m = new Matrix4(),
    c = new Color(),
    sphere = new Sphere(),
    view = new Frustum(),
    projection = new Matrix4();
  const point = new Vector3();
  const sources = trees.children.filter((o): o is InstancedMesh => o instanceof InstancedMesh);
  const trunks = sources.filter((o) => o.geometry.type === 'CylinderGeometry');
  const total = trunks.reduce((n, o) => n + o.count, 0);
  const buffers: InstancedMesh[] = [];
  function pool(geo: BufferGeometry, capacity: number, mat = material, own = false) {
    if (own) owned.push(geo);
    const dst = new InstancedMesh(geo, mat, capacity);
    dst.frustumCulled = false;
    dst.count = 0;
    group.add(dst);
    buffers.push(dst);
    return dst;
  }
  const clusters = [false, true].map((fir) => {
    const list = sources.filter((o) => o.geometry.type === (fir ? 'ConeGeometry' : 'DodecahedronGeometry'));
    if (!list.length) return;
    const n = list.reduce((n, o) => n + o.count, 0);
    const full = pool(list[0].geometry, n, list[0].material as MeshStandardMaterial);
    const low = pool(
      fir ? new ConeGeometry(1, 1, 5, 1, true).translate(0, 0.5, 0) : new IcosahedronGeometry(1),
      n,
      list[0].material as MeshStandardMaterial,
      true,
    );
    const rich = pool(canopy(fir), n, material, true);
    return { list, full, low, rich, levels: new Uint8Array(n), fir };
  });
  const brush = pool(understory(), total, material, true);
  const stems = pool(
    new CylinderGeometry(0.7, 1, 1, 5, 1, true).translate(0, 0.5, 0),
    total,
    trunks[0]?.material as MeshStandardMaterial,
    true,
  );
  // The original shades have their own offset, so retain their actual matrices.
  const shadows = sources.filter((o) => o.geometry.type === 'CircleGeometry');
  const shade = shadows.length ? pool(shadows[0].geometry, total, shadows[0].material as MeshStandardMaterial) : null;
  if (shade) shade.renderOrder = 1;
  function projected(src: InstancedMesh, i: number, camera: PerspectiveCamera, focal: number) {
    src.getMatrixAt(i, m);
    sphere.center.setFromMatrixPosition(m);
    sphere.radius = m.getMaxScaleOnAxis() * 1.35;
    if (!view.intersectsSphere(sphere)) return 0;
    const depth = -point.copy(sphere.center).applyMatrix4(camera.matrixWorldInverse).z;
    return (6 * focal) / Math.max(1, depth);
  }
  function update(camera: PerspectiveCamera, focal: number, enhance: boolean) {
    for (const dst of buffers) dst.count = 0;
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const set of clusters) {
      if (!set) continue;
      let j = 0;
      for (const src of set.list) {
        if (!view.intersectsObject(src)) {
          j += src.count;
          continue;
        }
        for (let i = 0; i < src.count; i++, j++) {
          const px = projected(src, i, camera, focal);
          if (!px) continue;
          const level = (set.levels[j] = treeLevel(px, set.levels[j]));
          const detail = enhance && level === 2;
          const dst = detail ? set.rich : level ? set.full : set.low;
          src.getColorAt(i, c);
          if (detail) c.offsetHSL(0.024 * Math.sin(m.elements[12]), 0.15, -0.03);
          dst.setMatrixAt(dst.count, m);
          dst.setColorAt(dst.count++, c);
        }
      }
    }
    for (const src of trunks)
      if (view.intersectsObject(src))
        for (let i = 0; i < src.count; i++) {
          const px = projected(src, i, camera, focal);
          if (!px) continue;
          stems.setMatrixAt(stems.count++, m);
          if (enhance && px > 58) {
            const { x, y, z } = sphere.center;
            const scale = 0.93 + 0.32 * Math.sin(x * 3.1 + z);
            m.makeScale(scale, scale, scale).setPosition(x, y + 0.18, z);
            brush.setMatrixAt(brush.count++, m);
          }
        }
    if (shade)
      for (const src of shadows)
        if (view.intersectsObject(src))
          for (let i = 0; i < src.count; i++) {
            if (projected(src, i, camera, focal)) shade.setMatrixAt(shade.count++, m);
          }
    for (const dst of buffers) {
      dst.visible = dst.count > 0;
      dst.instanceMatrix.needsUpdate = true;
      if (dst.instanceColor) dst.instanceColor.needsUpdate = true;
    }
  }
  return {
    group,
    total,
    update,
    reset() {
      for (const set of clusters) set?.levels.fill(0);
    },
    dispose() {
      for (const mesh of buffers) mesh.dispose();
      for (const geo of owned) geo.dispose();
      material.dispose();
    },
  };
}
