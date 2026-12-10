// What a car looks like, for the tests: its body is one mesh with its colours in its corners (`carBody.ts`).
import { Color, type Mesh } from 'three';
import type { Car } from '../src/game/cars';

const body = (c: Car): Mesh => c.mesh.children[0] as Mesh;

/** Whether some of the car's body is in `hex`: its paint, or the town's yellow on a bus. */
export function shows(c: Car, hex: string): boolean {
  const want = new Color(hex);
  const col = body(c).geometry.getAttribute('color');
  for (let i = 0; i < col.count; i++) {
    if (Math.abs(col.getX(i) - want.r) < 0.004 && Math.abs(col.getY(i) - want.g) < 0.004 && Math.abs(col.getZ(i) - want.b) < 0.004) return true;
  }
  return false;
}

/** Whether two cars have the same shape, whatever their colours. */
export function sameShape(a: Car, b: Car): boolean {
  const p = body(a).geometry.getAttribute('position').array;
  const q = body(b).geometry.getAttribute('position').array;
  return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < 1e-6);
}
