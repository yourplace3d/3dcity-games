// A house must look the same in every square it is drawn in: when the next square loads, its
// colour and height must not change (tools/square-change-test.mjs measures it on real tiles).
import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import type { LineFeature } from '../src/geo/osm';
import type { Pt } from '../src/geo/polygon';
import { makeProjector } from '../src/geo/projection';
import { localColours } from '../src/game/localColours';
import { carvePassages } from '../src/game/passages';
import { buildBuildings, tintBuildings } from '../src/scene/buildingsMesh';

const box = (id: string, x0: number, y0: number, x1: number, y1: number, height = 15) => ({
  poly: { outer: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as Pt[], holes: [] as Pt[][] },
  height,
  minHeight: 0,
  estimated: false,
  id,
});
const street = (pts: Pt[]): LineFeature => ({ kind: 'service', widthM: 3.5, pts, bridge: false });

describe('a house keeps its colour', () => {
  it('a building cut by a passage before others does not change the others’ colours', () => {
    const proj = makeProjector({ lat: 51.05, lon: 13.74 });
    const buildings = [box('a', -60, -6, -40, 6), box('b', 0, -6, 20, 6), box('c', 40, -6, 60, 6)];
    const colours = localColours(
      [
        { x: -50, y: 0, colour: '#b03a2e', height: 15, id: 'a' },
        { x: 10, y: 0, colour: '#e8dcc0', height: 15, id: 'b' },
        { x: 50, y: 0, colour: '#8a8f96', height: 15, id: 'c' },
      ],
      proj,
    );
    const own = Object.fromEntries(['a', 'b', 'c'].map((id) => [id, colours.at(0, 0, id).getHexString()]));
    expect(new Set(Object.values(own)).size).toBe(3);
    // a street through the first building: it is drawn as several pieces, so from it on the list
    // drawn no longer lines up with the list of buildings
    const { shapes } = carvePassages(buildings, [street([[-50, -20], [-50, 20]])]);
    expect(shapes.length).toBeGreaterThan(buildings.length);
    expect(shapes[0].id).toBe('a');
    const build = buildBuildings(shapes, () => 0, 0, 1);
    tintBuildings(build, shapes, (e, n, b) => colours.at(e, n, b.id));
    const col = build.geometry.getAttribute('color');
    const drawn = shapes.map((_, i) => {
      const v = build.starts[i];
      return new Color(col.getX(v), col.getY(v), col.getZ(v)).getHexString();
    });
    expect(drawn).toEqual(shapes.map((s) => own[s.id]));
  });
});
