import { describe, expect, it } from 'vitest';
import { isFloorCount } from '../src/geo/heights';
import { roofFrame } from '../src/geo/roof';
import { buildBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';
import type { Polygon } from '../src/geo/polygon';

const villa: Polygon = { outer: [[0, 0], [12, 0], [12, 10], [0, 10]], holes: [] };

function heights(floors: boolean) {
  const roof = roofFrame(villa, 'gabled', 8)!;
  const spec: BuildingSpec = { poly: villa, height: 8, minHeight: 0, estimated: false, roof, floors: floors || undefined };
  const b = buildBuildings([spec], () => 0, 0, 1);
  const ridge = b.geometry.getAttribute('aRidge');
  return { top: Math.max(...b.hag), eaves: ridge.getW(0), rise: roof.rise, max: b.maxHeight };
}

describe('a pitched roof on a floor count', () => {
  it('knows the tiles’ floor counts', () => {
    // ⌈levels × 3.66⌉: 4, 8, 11, 15 … for one to four floors
    expect([4, 8, 11, 15, 19, 22].every(isFloorCount)).toBe(true);
    expect([5, 6, 7, 9, 10, 7.5, 12.3].some(isFloorCount)).toBe(false);
  });

  it('keeps the two floors under the roof, where a measured height has the roof within it', () => {
    const onFloors = heights(true);
    expect(onFloors.eaves).toBe(8);
    expect(onFloors.top).toBeCloseTo(8 + onFloors.rise, 5);
    expect(onFloors.max).toBeCloseTo(8 + onFloors.rise, 5);
    const measured = heights(false);
    expect(measured.top).toBeCloseTo(8, 5);
    expect(measured.eaves).toBeCloseTo(8 - measured.rise, 5);
    // a two-floor villa 10 m deep with its roof inside: walls of 5 m, which read as one floor
    expect(measured.eaves).toBeCloseTo(5, 5);
  });
});
