import { describe, expect, it } from 'vitest';
import { Mesh, type Object3D } from 'three';
import { Car } from '../src/game/cars';
import { Crowd } from '../src/game/figures';
import { buildRoadMeshes, OVER_ROADS } from '../src/game/roadMesh';
import { RoadNet } from '../src/game/roads';

const orders = (o: Object3D): number[] => {
  const out: number[] = [];
  o.traverse((x) => {
    if (x instanceof Mesh) out.push(x.renderOrder);
  });
  return out;
};

// Roads keep no depth and are drawn as if a little nearer the camera than they are: a road drawn
// after a car painted over the lower half of its wheels.
describe('what stands on a road is drawn after it', () => {
  it('draws every road ribbon before cars and people', async () => {
    const net = new RoadNet(
      [
        { kind: 'primary', pts: [[-200, 0], [200, 0]], widthM: 12, bridge: false },
        { kind: 'rail', pts: [[-200, 40], [200, 40]], widthM: 4, bridge: false },
        { kind: 'path', pts: [[0, -200], [0, 200]], widthM: 3, bridge: false },
      ],
      750,
    );
    const roads = await buildRoadMeshes(net, () => 0, async () => {});
    const layers = orders(roads);
    expect(layers.length).toBeGreaterThan(0);
    expect(Math.max(...layers)).toBeLessThan(OVER_ROADS);
  });

  it('draws a car, every part of it, after the roads', () => {
    for (const kind of ['sedan', 'van', 'bus', 'police', 'tram'] as const) {
      const parts = orders(new Car(kind).mesh);
      expect(parts.length).toBeGreaterThan(0);
      expect(parts.every((o) => o === OVER_ROADS)).toBe(true);
    }
  });

  it('draws the people on the pavements after the roads', () => {
    expect(orders(new Crowd(4).group).every((o) => o === OVER_ROADS)).toBe(true);
  });
});
