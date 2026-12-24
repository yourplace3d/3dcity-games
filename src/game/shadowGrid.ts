import { Vector3, type DirectionalLight } from 'three';

const offset = new Vector3(-0.55, 0.7, -0.55).multiplyScalar(500);
const right = new Vector3().crossVectors(new Vector3(0, 1, 0), offset).normalize();
const up = new Vector3().crossVectors(offset, right).normalize();

/** Keep a fixed point on a roof on the same shadow texel as the car moves.
 * Snap in the light's view plane, including changes in terrain elevation.
 * Move both ends together so the direction and the actual game camera never jump. */
export function anchorSun(sun: DirectionalLight, x: number, y: number, z: number, reach: number, light = offset) {
  right.set(light.z, 0, -light.x).normalize();
  up.crossVectors(light, right).normalize();
  const centre = sun.target.position.set(x, y, z);
  const texel = (2 * reach) / sun.shadow.mapSize.x;
  const u = centre.dot(right);
  const v = centre.dot(up);
  centre.addScaledVector(right, Math.round(u / texel) * texel - u);
  centre.addScaledVector(up, Math.round(v / texel) * texel - v);
  sun.position.copy(centre).add(light);
}
