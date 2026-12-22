import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { World } from '../game/world';
import type { BuildingsBuild } from '../scene/buildingsMesh';

const light = '#f3e5c4',
  stone = '#d1b890',
  dark = '#89745e',
  copper = '#38716b',
  gold = '#ecb14a',
  steel = '#8baab1';
const tau = 2 * Math.PI;

// Each landmark level is one opaque mesh. The simulated glazing avoids a
// second transparent roof pass on mobile GPUs.
function kit() {
  const parts: BufferGeometry[] = [];
  const color = new Color();
  function add(g: BufferGeometry, x: number, y: number, z: number, paint: string) {
    g.deleteAttribute('uv');
    const rgb = new Float32Array(g.attributes.position.count * 3);
    color.set(paint);
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i);
    g.setAttribute('color', new BufferAttribute(rgb, 3));
    parts.push(g.translate(x, y, z));
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, c = stone, angle = 0) {
    add(new BoxGeometry(w, h, d).rotateZ(angle), x, y, z, c);
  }
  function tube(x: number, y: number, z: number, top: number, bottom: number, h: number, c: string, n = 16) {
    add(new CylinderGeometry(top, bottom, h, n), x, y, z, c);
  }
  function ring(y: number, r: number, size: number, c: string, n = 32) {
    add(new TorusGeometry(r, size, 4, n).rotateX(Math.PI / 2), 0, y, 0, c);
  }
  function finish() {
    const geometry = mergeGeometries(parts);
    const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.1 }));
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  return { box, tube, add, ring, finish };
}

export function gateRelief(fine: boolean) {
  const { box, tube, add, finish } = kit();
  for (const s of [-1, 1]) {
    for (const x of [-15.6, -9.85, -3.72, 3.72, 9.85, 15.6]) {
      tube(x, 1, s * 4.12, 1.08, 1.2, 0.35, stone);
      tube(x, 12.19, s * 4.12, 1.13, 0.91, 0.38, stone);
      if (fine)
        for (const y of [1.32, 11.86]) tube(x, y, s * 4.12, y < 2 ? 1.12 : 0.9, y < 2 ? 1.14 : 0.93, 0.13, dark);
    }
    box(0, 14.24, s * 6.28, 33.8, 0.18, 0.38, dark);
    box(0, 15.92, s * 6.37, 34.2, 0.22, 0.52, stone);
    box(0, 16.75, s * 6.27, 34.4, 0.22, 0.74, dark);
    if (fine) {
      for (let i = -16; i <= 16; i++) box(i, 15.71, s * 6.41, 0.46, 0.24, 0.42, light);
      for (let j = -8; j <= 8; j++)
        for (const k of [-0.25, 0, 0.25]) box(j * 1.94 + k, 15, s * 6.34, 0.12, 1.12, 0.13, copper);
      for (let i = -3; i <= 3; i++) box(i * 1.73, 17.7, s * 5.13, 1.54, 1.03, 0.22, dark);
    }
    box(s * 25.4, 10.8, -4.7, 16, 0.48, 2.1, light);
    box(s * 25.4, 11.23, -4.7, 16.3, 0.28, 2.5, dark);
    if (fine) {
      add(new TorusGeometry(0.85, 0.11, 5, 16).rotateY(Math.PI / 2), s * 1.05, 20.54, -1.34, copper);
      box(s * 0.87, 21.5, 0.9, 0.085, 0.09, 4.35, copper);
    }
  }
  add(new TorusGeometry(0.75, 0.12, 6, 16), -1.36, 24.97, -1.6, gold);
  box(-1.36, 24.98, -1.6, 1.02, 0.16, 0.18, gold);
  box(-1.36, 24.98, -1.6, 0.16, 1.07, 0.18, gold);
  return finish();
}

export function parliament(fine: boolean) {
  const { box, tube, ring, add, finish } = kit();
  // Origin at the roof below the mapped circular drum. The Reichstag's west
  // entrance faces negative x. Its east and west courtyards stay open.
  const n = fine ? 40 : 18;
  tube(0, 1.2, 0, 19.1, 19.9, 2.4, stone, n);
  const dome = new SphereGeometry(18.8, n, fine ? 14 : 7, 0, tau, 0.125, Math.PI / 2 - 0.125).scale(1, 0.82, 1);
  add(dome, 0, 2.3, 0, '#468191');
  const bands = fine ? 10 : 4;
  for (let j = 0; j < bands; j++) {
    const a = (j * 1.39) / bands;
    ring(2.3 + 15.42 * Math.sin(a), 18.84 * Math.cos(a), fine ? 0.135 : 0.21, steel, n);
  }
  if (fine)
    for (let j = 0; j < 24; j++) {
      const arc = new TorusGeometry(18.87, 0.11, 3, 14, 1.46).scale(1, 0.82, 1).rotateY((j * tau) / 24);
      add(arc, 0, 2.3, 0, '#d7e4dc');
    }
  tube(0, 17.7, 0, 2.48, 2.5, 0.45, dark, n);
  ring(17.94, 2.47, 0.17, light, n);
  for (const side of [-1, 1]) {
    for (const x of [-35, 35]) {
      const z = side * 57;
      box(x, 4.25, z, 14.9, 2.42, 15, light);
      box(x, 5.71, z, 13.8, 0.56, 13.9, dark);
      add(new CylinderGeometry(4.4, 9.7, 3.6, 4).rotateY(Math.PI / 4), x, 7.78, z, copper);
      box(x, 9.62, z, 6.65, 0.42, 6.65, steel);

      tube(x, 14, z, 0.09, 0.13, 9, light, fine ? 8 : 4);
      for (let j = 0; j < 3; j++) box(x + 1.85, 18 - j * 0.72, z, 3.7, 0.74, 0.1, ['#201d1c', '#c9231d', '#ffbf24'][j]);
    }
  }
  const front = -53.9;
  for (let j = -3; j <= 3; j++) {
    tube(front, -10, 5 * j, 0.91, 1.08, 16.5, light, fine ? 14 : 7);
    if (fine) {
      box(front, -2.16, 5 * j, 2.65, 1.07, 2.65, stone);
      box(front, -17.9, 5 * j, 2.6, 0.96, 2.6, stone);
    }
  }
  box(front, -0.92, 0, 5, 1.85, 34, light);
  box(front, 0.24, 0, 5.6, 0.46, 35, dark);
  const pediment = new CylinderGeometry(1, 1, 4, 3)
    .rotateY(Math.PI / 2)
    .scale(1, 1, 20)
    .rotateZ(Math.PI / 2);
  add(pediment.scale(1, 3.8, 1), front, 2.35, 0, stone);
  for (const s of [-1, 1]) add(new BoxGeometry(4.6, 0.7, 18.3).rotateX(s * 0.32), front - 1, 3.42, s * 8.6, light);
  if (fine) {
    for (const s of [-1, 1])
      for (let j = 0; j < 6; j++) {
        const z = s * (22 + j * 4.7);
        box(-43.8, -9.7, z, 1.33, 16.4, 0.92, light);
        box(-44, -1.4, z, 1.58, 0.75, 1.5, stone);
      }
    for (const s of [-1, 1]) {
      box(-43.1, -0.55, 33 * s, 2.1, 0.94, 34, light);
      box(-43, -14.85, 33 * s, 1.84, 0.77, 34, stone);
    }
  }
  return finish();
}
export function television(fine: boolean) {
  const { tube, ring, add, finish } = kit(),
    n = fine ? 36 : 14;
  tube(0, 39, 0, 3.1, 5.7, 78, '#bdbcb6', n);
  tube(0, 65.8, 0, 3.9, 3.9, 1.4, dark, n);
  add(new SphereGeometry(15, n, fine ? 18 : 8).scale(1, 0.8, 1), 0, 76, 0, '#abbec3');
  tube(0, 75, 0, 15.1, 15, 3.6, '#163344', n);
  for (const y of [73.28, 75.2, 76.8]) ring(y, 15.1, 0.23, light, n);
  if (fine) {
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n;
      tube(15.09 * Math.cos(a), 75, 15.09 * Math.sin(a), 0.105, 0.105, 3.6, steel, 4);
    }
    for (let j = -5; j <= 5; j++)
      if (Math.abs(j) > 1) ring(76 + j * 2, 15 * Math.sqrt(1 - (j / 6) ** 2), 0.097, steel, n);
  }
  tube(0, 88.4, 0, 3.8, 4.8, 2.4, steel, n);
  for (let i = 0; i < 8; i++) {
    const r = 1.96 - i * 0.207;
    tube(0, 90.59 + i * 2, 0, r - 0.19, r, 2.03, i % 2 ? '#e82f23' : '#fff8e8', 10);
  }
  return finish();
}

type SiteKind = 'gate' | 'reichstag' | 'tower';
export interface Model {
  kind: SiteKind;
  anchor: Vector3;
  span: number;
  parts: number[];
  levels: Mesh<BufferGeometry, MeshStandardMaterial>[];
  level: number;
}
export function levelFor(pixels: number, previous = -1) {
  if (pixels > (previous === 0 ? 142 : 170)) return 0;
  if (pixels > (previous === 1 ? 18 : 24)) return 1;
  return 2;
}

export function findModels(world: World, build: BuildingsBuild) {
  const models: Model[] = [];
  function insert(
    kind: SiteKind,
    x: number,
    y: number,
    z: number,
    span: number,
    parts: number[],
    create: typeof gateRelief,
    angle = 0,
  ) {
    const levels = [create(true), create(false)];
    for (const m of levels) {
      m.position.set(x, y, z);
      m.rotation.y = angle;
    }
    models.push({ kind, anchor: new Vector3(x, y, z), span, parts, levels, level: -1 });
  }
  const gate = world.model.group.getObjectByName('gate');
  if (gate) insert('gate', gate.position.x, gate.position.y, gate.position.z, 42, [], gateRelief, gate.rotation.y);
  // Match geometry near surveyed label points instead of relying on transient tile IDs.
  for (const sight of world.sights) {
    if (!['Reichstag', 'TV Tower'].includes(sight.name)) continue;
    const tower = sight.name === 'TV Tower',
      ids: number[] = [];
    for (let i = 0; i < build.count; i++) {
      const k = i * 4,
        a = build.bounds,
        x = (a[k] + a[k + 2]) / 2,
        z = -(a[k + 1] + a[k + 3]) / 2;
      const dx = a[k + 2] - a[k],
        dz = a[k + 3] - a[k + 1],
        h = build.tops[i];
      if (tower) {
        if (Math.hypot(x - sight.x, z + sight.y) < 4 && h > 60 && dx < 34 && dz < 34) ids.push(i);
      } else if (
        Math.hypot(x - sight.x, z + sight.y) < 11 &&
        dx > 34 &&
        dx < 41 &&
        dz > 34 &&
        dz < 41 &&
        h > 24 &&
        h < 32
      ) {
        insert(
          'reichstag',
          x,
          build.buildingGround[i] - world.model.grid.min + world.model.buildingLayer!.specs[i].minHeight,
          z,
          118,
          [i],
          parliament,
        );
        break;
      }
    }
    if (tower && ids.length >= 5) {
      const shaft = ids.find(
        (i) => build.tops[i] > 60 && build.tops[i] < 80 && world.model.buildingLayer!.specs[i].minHeight === 0,
      );
      if (shaft !== undefined) {
        const k = shaft * 4,
          b = build.bounds;
        insert(
          'tower',
          (b[k] + b[k + 2]) / 2,
          build.buildingGround[shaft] - world.model.grid.min,
          -(b[k + 1] + b[k + 3]) / 2,
          106,
          ids,
          television,
        );
      }
    }
  }
  return models;
}
