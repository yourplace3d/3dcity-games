import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  type BufferGeometry,
} from 'three';
import { drawnAfterRoads } from '../game/roadMesh';
import type { World } from '../game/world';
import { drivePath, routes } from '../benchmark/metrics';

// Art direction for this preview only. Positions are decorative, never written to the map.
export function avenue(world: World, lite: boolean) {
  let seed = 134;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const group = new Group();
  const transform = new Object3D();
  function batch(g: BufferGeometry, capacity: number, glow = false) {
    const mat = new MeshStandardMaterial({
      roughness: 0.88,
      flatShading: true,
      emissive: glow ? '#ffcd81' : '#000000',
      emissiveIntensity: glow ? 1.7 : 0,
    });
    const mesh = new InstancedMesh(g, mat, capacity);
    mesh.count = 0;
    mesh.castShadow = !glow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return (x: number, y: number, z: number, w: number, h: number, d: number, color: string, yaw = 0, tilt = 0) => {
      if (mesh.count >= capacity) return;
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.set(0, yaw, tilt, 'YXZ');
      transform.updateMatrix();
      mesh.setColorAt(mesh.count, new Color(color));
      mesh.setMatrixAt(mesh.count++, transform.matrix);
    };
  }
  const leaves = batch(new DodecahedronGeometry(1), lite ? 1700 : 2700);
  const pole = batch(new CylinderGeometry(0.4, 0.55, 1, 7), 440);
  const box = batch(new BoxGeometry(), 480);
  const lamp = batch(new CylinderGeometry(0.44, 0.3, 1, 6), 100, true);
  const path = drivePath(routes[0].points);
  const points: number[][] = [];
  function free(x: number, y: number, r: number) {
    if (world.water.at(x, y) || world.solids.inside(x, y) || points.some(([a, b]) => Math.hypot(x - a, y - b) < r))
      return false;
    const near = world.roads.nearest(x, y, 20, 'drive');
    return !near || near.d > world.roads.lines[near.line].w / 2 + 0.5;
  }
  const greens = ['#527138', '#779439', '#9ca63c', '#4f782f', '#74962b', '#aaa333', '#9e5a1f', '#366442'];
  for (let side of [-1, 1]) {
    for (let m = side === 1 ? 2 : 6; m < 360; m += 6) {
      const p = path((m / 360) * 24000),
        n = world.roads.nearest(p.x, p.y, 8, 'drive');
      if (!n) continue;
      const angle = p.th + (side * Math.PI) / 2,
        dx = Math.cos(angle),
        dz = -Math.sin(angle);
      const edge = world.roads.lines[n.line].w / 2;
      const at = (d: number) => ({ x: n.x + dx * (edge + d), z: -n.y + dz * (edge + d) });
      const isLamp = m % 24 === (side === 1 ? 2 : 6);
      const { x, z } = at(isLamp ? 1.05 : 2.1 + random() * 1.7);
      if (!free(x, -z, 3.8)) continue;
      const y = world.groundY(x, -z);
      points.push([x, -z]);
      if (isLamp) {
        const iron = '#263639';
        pole(x, y + 2.25, z, 0.13, 4.6, 0.13, iron);
        pole(x, y + 0.43, z, 0.28, 0.96, 0.28, iron);
        pole(x, y + 4.42, z, 0.52, 0.11, 0.52, iron);
        lamp(x, y + 4.74, z, 0.52, 0.56, 0.52, '#ffdea4');
        pole(x, y + 5.09, z, 0.7, 0.21, 0.7, iron);
        pole(x, y + 5.26, z, 0.11, 0.2, 0.11, iron);
        box(x - dx * 0.4, y + 3.99, z - dz * 0.4, 1, 0.05, 0.06, iron, angle);
        box(x - dx * 0.46, y + 3.22, z - dz * 0.46, 0.68, 1.43, 0.04, side === 1 ? '#00676c' : '#bb3b21', angle);
        for (let i = 0; i < 3; i++)
          box(x - dx * 0.46, y + 2.68 + i * 0.105, z - dz * 0.46, 0.68, 0.04, 0.05, '#fff0bb', angle);
        continue;
      }
      const h = 5 + random() * 3.5;
      pole(x, y + h * 0.34, z, 0.38, h * 0.72, 0.38, '#55432f');
      const family = random() > 0.91 ? 5 : Math.floor(random() * 4);
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + m;
        pole(x + Math.cos(a) * 0.62, y + h * 0.53, z - Math.sin(a) * 0.62, 0.17, h * 0.32, 0.17, '#59422b', a, -0.62);
      }
      const lobes = lite ? 5 : 10;
      for (let i = 0; i < lobes; i++) {
        const a = i * 2.4 + m,
          k = i / lobes;
        const r = (0.9 + random() * 0.45) * h * 0.235;
        const reach = k * h * 0.32;
        leaves(
          x + Math.cos(a) * reach,
          y + h * (1 - k * 0.38),
          z + Math.sin(a) * reach,
          r,
          r * (1.15 - k * 0.4),
          r,
          greens[family + (i % 2)],
          a,
          random(),
        );
      }
      for (let i = 0; i < 4; i++) {
        const q = at(2.4 + random() * 0.8),
          u = random() * 3 - 1.5;
        const a = q.x + u * dz,
          b = q.z - u * dx;
        const near = world.roads.nearest(a, -b, 15, 'drive');
        if (near && near.d < world.roads.lines[near.line].w / 2 + 1) continue;
        const rise = 0.39 + random() * 0.42;
        leaves(a, y + 0.31, b, 0.67, rise, 0.61, greens[i % 3], m + i);
        for (let j = 0; j < 3; j++)
          leaves(
            a + random() * 0.5 - 0.25,
            y + 0.24 + rise,
            b + random() * 0.5 - 0.25,
            0.105,
            0.09,
            0.11,
            ['#fff1c8', '#f56d43', '#efc550'][i % 3],
            j,
          );
      }
    }
  }
  drawnAfterRoads(group);
  return {
    group,
    dispose() {
      for (const child of group.children) {
        const mesh = child as InstancedMesh<BufferGeometry, MeshStandardMaterial>;
        mesh.geometry.dispose();
        mesh.material.dispose();
        mesh.dispose();
      }
    },
  };
}
