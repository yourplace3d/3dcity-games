import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Sprite,
  SpriteMaterial,
  Color,
} from 'three';
import { drawnAfterRoads } from '../game/roadMesh';
import type { Car } from '../game/cars';

// One radial mask for the headlamps and light bars, with ordinary depth testing.
export function trim(cars: Car[]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d')!,
    g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [n, alpha] of [
    [0, 1],
    [0.14, 0.55],
    [0.42, 0.15],
    [1, 0],
  ])
    g.addColorStop(n, 'rgba(255,255,255,' + alpha + ')');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const map = new CanvasTexture(canvas);
  function glow(color: string) {
    return new SpriteMaterial({ map, color, blending: AdditiveBlending, transparent: true, depthWrite: false });
  }
  const white = glow('#ffe397'),
    red = glow('#ff1427'),
    blue = glow('#167cff');
  const shape = new BoxGeometry(),
    finish = new MeshStandardMaterial({ roughness: 0.36, metalness: 0.28 });
  const temp = new Object3D();
  const groups = cars.slice(0, 3).map((car, i) => {
    const group = new Group();
    const half = car.spec.len / 2;
    const strips = new InstancedMesh(shape, finish, 40);
    strips.count = 0;
    function bar(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
      temp.position.set(x, y, z);
      temp.scale.set(w, h, d);
      temp.updateMatrix();
      strips.setColorAt(strips.count, new Color(color));
      strips.setMatrixAt(strips.count++, temp.matrix);
    }
    function flare(x: number, y: number, z: number, mat: SpriteMaterial, r: number) {
      const s = new Sprite(mat);
      s.scale.set(r, r * 0.73, 1);
      s.position.set(x, y, z);
      group.add(s);
    }
    for (const side of [-1, 1]) {
      flare(half + 0.056, i ? 0.71 : 0.63, side * 0.54, white, 1.06);
      bar(half + 0.02, i ? 0.45 : 0.365, side * 0.53, 0.033, 0.078, 0.28, '#171c24');
      bar(half + 0.04, i ? 0.46 : 0.38, side * 0.53, 0.012, 0.013, 0.25, '#9bafbf');
    }
    for (let j = 0; j < 4; j++) bar(half + 0.024, (i ? 0.64 : 0.545) + j * 0.021, 0, 0.03, 0.01, 0.58, '#262f3c');
    bar(half + 0.025, i ? 0.49 : 0.31, 0, 0.026, 0.06, 0.61, '#191a21');
    bar(half + 0.03, i ? 0.514 : 0.45, -0.215, 0.01, 0.094, 0.048, '#1d4ab1');
    for (let j = 0; j < 7; j++) bar(half + 0.03, i ? 0.514 : 0.45, -0.148 + j * 0.053, 0.012, 0.057, 0.024, '#232934');
    car.lights.forEach((light, k) =>
      flare(light.position.x, light.position.y + 0.07, light.position.z, k ? blue : red, 1.9),
    );
    group.add(strips);
    drawnAfterRoads(group);
    car.mesh.add(group);
    return { group, strips };
  });
  return {
    set(on: boolean) {
      for (const { group } of groups) group.visible = on;
    },
    frame(t: number) {
      red.opacity = Math.floor(t * 6) % 2 === 0 ? 1 : 0;
      blue.opacity = 1 - red.opacity;
      white.opacity = 0.58;
    },
    dispose() {
      for (const { strips } of groups) strips.dispose();
      for (const m of [white, red, blue, shape, finish, map]) m.dispose();
    },
  };
}
