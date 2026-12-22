import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type PerspectiveCamera,
  type BufferGeometry,
} from 'three';
import { Crowd, randomLook, stepAlong } from '../game/figures';
import { tailored } from './tailored';
import { painted } from './foliage';

export function outfits(count: number) {
  let state = 296;
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: count }, () => randomLook(undefined, false, random));
}
// Scripted walking lanes through the plaza. Time is absolute for exact scrubbing.
export function walk(i: number, t: number) {
  const lane = i % 6,
    dir = lane % 2 ? 1 : -1;
  const s =
    ((((Math.floor(i / 6) * 5.5 + dir * t * 1.45 + lane * 1.3 + 4 + 1.5 * Math.sin(i * 9.24)) % 44) + 44) % 44) - 22;
  const offset = (lane - 2.5) * 2.65 + 0.54 * Math.cos(i * 13.72);
  const pose = { phase: i * 2.17, swing: 0.445 };
  stepAlong(pose, Math.abs(t) * 1.45, 1.45);
  if (t < 0) pose.phase = 2 * i * 2.17 - pose.phase;
  return { x: -46 + s + offset * 0.19, z: 105 - s * 0.19 + offset, heading: 0.188 + (dir > 0 ? 0 : Math.PI), pose };
}
function accessories(face: boolean, style = 0, studio = false) {
  const { add, finish } = painted();
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, angle = 0) {
    add(new BoxGeometry(w, h, d).rotateX(angle), x, y, z, color);
  }
  if (face) {
    if (studio) add(new SphereGeometry(0.027, 6, 4).scale(1, 0.97, 0.78), 0.167, 0.17, 0, '#99624d');

    for (const sign of [-1, 1]) {
      add(new SphereGeometry(0.021, 7, 5).scale(0.7, 1.28, 1), 0.153, 0.203, 0.063 * sign, '#30242a');
      box(0.149, 0.247, 0.062 * sign, 0.017, 0.012, 0.059, '#49362e', 0.13 * sign);
    }
    box(0.151, 0.128, 0, 0.016, 0.009, 0.054, '#973f39');
    for (const sign of [-1, 1]) box(0.148, 0.134, 0.034 * sign, 0.012, 0.009, 0.023, '#973f39', -sign * 0.56);
  } else if (style === 1) {
    for (const s of [-1, 1]) {
      box(0.115, 0.36, 0.15 * s, 0.047, 0.55, 0.045, '#423934', s * 0.14);
      box(-0.142, 0.36, 0.15 * s, 0.04, 0.55, 0.043, '#423934', s * 0.14);
    }
    box(0.154, 0.44, 0, 0.015, 0.04, 0.245, '#fff6db');
  } else if (style === 2) {
    for (const s of [-1, 1]) {
      box(0.122, 0.37, s * 0.1, 0.04, 0.055, 0.2, '#fff6db', s * 0.42);
      box(0.128, 0.25, s * 0.1, 0.035, 0.038, 0.2, '#273b51', s * 0.42);
    }
    box(-0.125, 0.36, 0, 0.042, 0.052, 0.32, '#fff6db');
  } else {
    for (const sign of [-1, 1]) {
      box(0.137, 0.535, sign * 0.066, 0.041, 0.154, 0.064, '#f4edd6', sign * 0.82);
      box(0.14, 0.37, 0.186 * sign, 0.03, 0.063, 0.078, '#253e50');
    }
    box(0.139, 0.26, 0, 0.025, 0.46, 0.017, '#eee4c9');
    box(0.145, 0.36, 0, 0.029, 0.052, 0.025, '#e1a237');
    box(0, 0.034, 0, 0.245, 0.045, 0.434, '#253445');
  }
  return finish();
}
export function walkers(surface: (x: number, y: number) => number, studio = false) {
  const n = 48,
    crowd = new Crowd(n);
  const looks = outfits(n);
  for (const look of looks) crowd.add(look);
  const batches = wardrobe(crowd, studio);
  return {
    group: batches.group,
    original: crowd.group,
    count: n,
    reset: batches.reset,
    dispose() {
      batches.dispose();
      crowd.dispose();
    },
    update(time: number, camera: PerspectiveCamera, focal: number, mode: number) {
      for (let i = 0; i < n; i++) {
        const { x, z, heading, pose } = walk(i, time);
        crowd.place(i, x, surface(x, -z), z, heading, pose, false);
      }
      batches.update(camera, focal, mode);
    },
  };
}
export function wardrobe(crowd: Crowd, studio = true) {
  const group = new Group(),
    n = crowd.max;
  const original = crowd.group.children as InstancedMesh[];
  const shapes = studio ? tailored() : undefined;
  const own: BufferGeometry[] = [];
  const plain = new MeshStandardMaterial();
  const trim = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  const pools = new Map<BufferGeometry, InstancedMesh>();
  function pool(g: BufferGeometry, mat = trim, owned = true) {
    const saved = pools.get(g);
    if (saved) return saved;
    const dst = new InstancedMesh(g, mat, n * 2);
    dst.frustumCulled = false;
    dst.count = 0;
    group.add(dst);
    pools.set(g, dst);
    if (owned) own.push(g);
    return dst;
  }
  const face = pool(accessories(true, 0, studio)),
    jackets = (studio ? [] : [0, 1, 2]).map((k) => pool(accessories(false, k)));
  const simple: Record<string, BufferGeometry> = {
    head: new BoxGeometry(0.29, 0.32, 0.29).translate(0, 0.18, 0),
    torso: new BoxGeometry(0.27, 0.61, 0.49).translate(0, 0.3, 0),
    arm: new BoxGeometry(0.13, 0.53, 0.13).translate(0, -0.265, 0),
    leg: new BoxGeometry(0.17, 0.84, 0.15).translate(0, -0.42, 0),
  };
  const hair = pool(new BoxGeometry(0.31, 0.15, 0.31).translate(-0.02, 0.29, 0), plain);
  const destinations = original.map((src) => {
    const shape = shapes?.get(src.name);
    const full = pool(shape ?? src.geometry, src.material as MeshStandardMaterial, !!shape);
    full.renderOrder = src.renderOrder;
    full.castShadow = src.castShadow;
    const proxy = simple[src.name] ? pool(simple[src.name], plain) : null;
    if (proxy) proxy.castShadow = true;
    return { src, full, proxy, shape };
  });
  const matrix = new Matrix4(),
    color = new Color(),
    point = new Vector3();
  const lod = new Uint8Array(n);
  const body = original.find((m) => m.name === 'torso')!;
  const bag = original.find((m) => m.name === 'rucksack')!;
  function update(camera: PerspectiveCamera, focal: number, mode: number) {
    group.visible = !!mode;
    crowd.group.visible = !mode;
    if (!mode) return;
    for (const { src, full, shape } of destinations) full.geometry = mode === 2 && shape ? shape : src.geometry;
    for (const pool of pools.values()) pool.count = 0;
    for (let i = 0; i < body.count; i++) {
      body.getMatrixAt(i, matrix);
      if (!matrix.getMaxScaleOnAxis()) continue;
      const depth = -point.setFromMatrixPosition(matrix).applyMatrix4(camera.matrixWorldInverse).z;
      const px = (3 * focal) / Math.max(1, depth);
      const far = px < (lod[i] === 1 ? 32 : 26);
      lod[i] = far ? 1 : 2;
      for (const { src, full, proxy } of destinations) {
        src.getMatrixAt(i, matrix);
        // Crowd uses zero-scale slots for unworn parts. Never submit those.
        if (!matrix.elements[15] || (matrix.elements[0] === 0 && matrix.elements[1] === 0 && matrix.elements[2] === 0))
          continue;
        if (far && !proxy) {
          if (['long', 'short', 'bun', 'cap', 'beanie'].includes(src.name)) {
            src.getColorAt(i, color);
            hair.setMatrixAt(hair.count, matrix);
            hair.setColorAt(hair.count++, color);
          }
          continue;
        }
        const dst = far ? proxy! : full;
        src.getColorAt(i, color);
        dst.setMatrixAt(dst.count, matrix);
        dst.setColorAt(dst.count++, color);
        if (mode === 2 && px > 72) {
          if (src.name === 'head') face.setMatrixAt(face.count++, matrix);
          if (src.name === 'torso' && !studio) {
            const jacket = jackets[bag.instanceMatrix.array[i * 16 + 5] !== 0 ? 1 : i % 3 === 0 ? 0 : 2];
            jacket.setMatrixAt(jacket.count++, matrix);
          }
        }
      }
    }
    for (const mesh of pools.values()) {
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    group.visible = !!mode;
    crowd.group.visible = !mode;
  }
  return {
    group,
    original: crowd.group,
    update,
    count: n,
    reset() {
      lod.fill(0);
    },
    dispose() {
      for (const mesh of pools.values()) mesh.dispose();
      for (const g of own) g.dispose();
      plain.dispose();
      trim.dispose();
    },
  };
}
