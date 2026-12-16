import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { deskRotation, offAxis } from '../src/corner/view';

describe('Table chase camera', () => {
  const seat = new Vector3(0, 0.187, 0.3);
  const anchor = new Vector3(0, 0.005, 0.0373);
  const tilt = Math.atan2(seat.y - anchor.y, seat.z - anchor.z) - Math.PI / 15;
  for (const yaw of [0, Math.PI / 2, -Math.PI / 2, Math.PI - 0.001]) {
    it('looks forward at 12 degrees and keeps the seam joined at heading ' + yaw, () => {
      const rotation = deskRotation(tilt, yaw);
      const project = (v: Vector3) => v.clone().sub(anchor).multiplyScalar(25 / 0.1448).applyMatrix4(rotation);
      const eye = project(seat);
      const forward = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      expect(Math.asin(eye.y / eye.length())).toBeCloseTo(Math.PI / 15, 6);
      expect(-eye.dot(forward)).toBeCloseTo(54, 0);
      expect(eye.y).toBeCloseTo(11.5, 0);
      const camera = (a: Vector3, b: Vector3, c: Vector3) => {
        const cam = new PerspectiveCamera();
        expect(offAxis(cam, project(a), project(b), project(c), eye, 320, false)).toBe(true);
        return cam;
      };
      // Ideal glasses without bezels, with their long edges touching.
      const left = new Vector3(-0.072, 0, 0);
      const right = new Vector3(0.072, 0, 0);
      const floor = camera(new Vector3(-0.072, 0, 0.066), new Vector3(0.072, 0, 0.066), left);
      const back = camera(left, right, new Vector3(-0.072, 0.065, -0.011));
      const car = new Vector3().project(floor);
      expect(Math.abs(car.x)).toBeLessThan(0.01);
      expect(Math.abs(car.y)).toBeLessThan(0.4);
      for (const x of [-0.05, 0, 0.05]) {
        const ray = eye.clone().lerp(project(new Vector3(x, 0, 0)), 1.6);
        const a = ray.clone().project(floor);
        const b = ray.clone().project(back);
        expect(a.y).toBeCloseTo(1, 6);
        expect(b.y).toBeCloseTo(-1, 6);
        expect(a.x).toBeCloseTo(b.x, 6);
      }
    });
  }
});
