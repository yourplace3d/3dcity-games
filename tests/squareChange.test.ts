// A house must look the same in every square it is drawn in: when the next square loads, its
// colour and height must not change (tools/square-change-test.mjs measures it on real tiles).
import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import type { LineFeature } from '../src/geo/osm';
import { ringBounds, type Pt } from '../src/geo/polygon';
import { makeProjector } from '../src/geo/projection';
import { parseTiles, type LoadedTile } from '../src/geo/tiles';
import { localColours } from '../src/game/localColours';
import { localHeights } from '../src/game/localHeights';
import { carvePassages } from '../src/game/passages';
import { buildBuildings, roofTops, tintBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';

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

  it('the same colours read in another order give the same shades', () => {
    const proj = makeProjector({ lat: 40.75, lon: -73.99 });
    // colours that differ by a hair (one key) and others, the way a quarter's are recorded
    const palette = ['#734832', '#7a4f3c', '#70483a', '#7f4c3f', '#d8cbb0', '#dcc4b8', '#a0a4a8', '#a9a2ae', '#c26a50'];
    const mapped = Array.from({ length: 60 }, (_, k) => ({
      x: ((k * 37) % 11) * 45 - 250,
      y: Math.floor(k / 11) * 50 - 150,
      colour: palette[(k * 7) % palette.length],
      height: 12 + (k % 4) * 6,
      id: `r${k}`,
    }));
    // the order the tiles were read in: another square reads them in another
    const reread = [...mapped.slice(31).reverse(), ...mapped.slice(0, 31)];
    const a = localColours(mapped, proj);
    const b = localColours(reread, proj);
    // recorded buildings, by their number, and buildings with nothing recorded: by a number of their
    // own, by where they stand, near the recorded ones and far off
    const asked: Array<[number, number, string | undefined]> = [
      ...mapped.map((m): [number, number, string] => [m.x + 3, m.y - 2, m.id]),
      ...Array.from({ length: 40 }, (_, k): [number, number, string | undefined] => [((k * 53) % 600) - 300, ((k * 29) % 400) - 200, k % 2 ? `g${k}` : undefined]),
      [2500, 1800, 'far'],
      [-2600, 900, undefined],
    ];
    for (const [e, n, id] of asked) expect(b.at(e, n, id).getHexString(), `${id ?? 'no number'} at ${e}, ${n}`).toBe(a.at(e, n, id).getHexString());
    expect(a.counts.neighbours).toBeGreaterThan(10);
    // a recorded colour is shown as it is: two of one key are not one shade
    expect(a.at(0, 0, 'r0').getHexString()).not.toBe(a.at(0, 0, 'r1').getHexString());
  });
});

/** A made-up vector tile with buildings only: outlines in the tile's pixels (0 to 4096, y down). */
interface FakeHouse {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  height?: number;
  colour?: string;
}
function fakeTile(z: number, x: number, y: number, houses: FakeHouse[]): LoadedTile {
  const features = houses.map((b) => ({
    type: 3,
    id: b.id,
    properties: { ...(b.height ? { render_height: b.height } : {}), ...(b.colour ? { colour: b.colour } : {}) },
    loadGeometry: () => [[{ x: b.x, y: b.y }, { x: b.x + b.w, y: b.y }, { x: b.x + b.w, y: b.y + b.h }, { x: b.x, y: b.y + b.h }, { x: b.x, y: b.y }]],
  }));
  const building = { extent: 4096, length: features.length, feature: (i: number) => features[i] };
  return { z, x, y, tile: { layers: { building } } } as unknown as LoadedTile;
}

describe('a house is guessed the same from every square', () => {
  it('two overlapping squares built from the same tiles guess the same colour and height for a building in both', () => {
    // two tiles in Dresden, one north of the other (z 14: some 1,540 m a side)
    const z = 14;
    const [tx, ty] = [8817, 5481];
    const n = 2 ** z;
    const middle = { lon: ((tx + 0.5) / n) * 360 - 180, lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * (ty + 0.5)) / n))) * 180) / Math.PI };
    // houses with nothing recorded near the edge between them, in the southern tile (a pixel is some 0.38 m)
    const guessed: FakeHouse[] = Array.from({ length: 12 }, (_, k) => ({ id: 100 + k, x: 600 + k * 230, y: 150 + (k % 3) * 25, w: 40 + ((k * 7) % 30), h: 32 + ((k * 5) % 20) }));
    // recorded ones around them in the same tile: brick, 10 to 14 m
    const brick = ['#8b4a35', '#94503a', '#a0583f', '#7d4532'];
    const south: FakeHouse[] = Array.from({ length: 40 }, (_, k) => ({ id: 1000 + k, x: 500 + (k % 10) * 300, y: 330 + Math.floor(k / 10) * 110, w: 45, h: 35, height: 10 + (k % 5), colour: brick[k % brick.length] }));
    // and across the edge, in the northern tile, which only the square further north reads: pale, 20 to 24 m
    const pale = ['#d9d4c8', '#e0dcd0', '#cfcac0'];
    const north: FakeHouse[] = Array.from({ length: 40 }, (_, k) => ({ id: 2000 + k, x: 500 + (k % 10) * 300, y: 3850 + Math.floor(k / 10) * 60, w: 45, h: 35, height: 20 + (k % 5), colour: pale[k % pale.length] }));
    const tSouth = fakeTile(z, tx, ty, [...guessed, ...south]);
    const tNorth = fakeTile(z, tx, ty - 1, north);
    // a square on the southern tile, and the next one north of it (750 m), which reads both
    const squares = [
      { centre: middle, tiles: [tSouth] },
      { centre: { lat: middle.lat + 750 / 111250, lon: middle.lon }, tiles: [tSouth, tNorth] },
    ];
    const seen = squares.map(({ centre, tiles }) => {
      const proj = makeProjector(centre);
      const data = parseTiles(tiles, centre, 1500);
      const counts = localHeights(data.buildings, data.heights, proj);
      const colours = localColours(data.colours, proj);
      const out = new Map<string, { height: number; colour: string }>();
      for (const b of data.buildings) {
        if (b.heightKnown || !b.id) continue;
        // as World.load asks for the colour: the middle of the whole building, in its own tile
        const [x0, y0, x1, y1] = ringBounds((b.whole ?? b.poly).outer);
        // drawn whole in this square
        const [p0, q0, p1, q1] = ringBounds(b.poly.outer);
        if (Math.max(Math.abs(p0), Math.abs(q0), Math.abs(p1), Math.abs(q1)) >= 749.9) continue;
        out.set(b.id, { height: b.height, colour: colours.at((x0 + x1) / 2, (y0 + y1) / 2, b.id, b.tile).getHexString() });
      }
      return { out, counts, colourCounts: colours.counts };
    });
    const [a, b] = seen;
    // every made-up house with nothing recorded is drawn whole in both, and guessed from its neighbours
    expect([...a.out.keys()].sort()).toEqual(guessed.map((g) => String(g.id)).sort());
    expect([...b.out.keys()].sort()).toEqual([...a.out.keys()].sort());
    expect(a.counts.neighbours).toBe(guessed.length);
    expect(a.colourCounts.neighbours).toBe(guessed.length);
    for (const [id, x] of a.out) expect(b.out.get(id), `house ${id}`).toEqual(x);
  });
});

describe('a roof keeps its height', () => {
  it('overlapping roofs are stepped apart the same, whatever the order of the list', () => {
    const roof = (id: string, x0: number, y0: number, x1: number, y1: number, height: number, minHeight = 0): BuildingSpec => ({
      ...box(id, x0, y0, x1, y1, height),
      minHeight,
    });
    // a building and parts of it mapped over it at one height, two parts with one outline, a roof over a
    // passage, and neighbours that only touch or stand at other heights
    const specs = [
      roof('hall', 0, 0, 40, 20, 24),
      roof('wing', 10, 5, 30, 15, 24),
      roof('tower', 12, 6, 20, 14, 24),
      roof('twin-a', 50, 0, 60, 10, 12),
      roof('twin-b', 50, 0, 60, 10, 12),
      roof('over', 52, 2, 58, 8, 12, 4),
      roof('next', 60, 0, 70, 10, 12),
      roof('tall', 2, 2, 8, 8, 30),
    ];
    const tops = roofTops(specs);
    // they overlap, so they were stepped apart: the larger roof keeps its height
    expect(tops[0]).toBe(24);
    expect(new Set([...tops.slice(0, 3)].map((t) => t.toFixed(2))).size).toBe(3);
    // the next square: the list in another order, the metres scaled and moved a hair
    const order = [5, 2, 7, 0, 4, 6, 1, 3];
    const there = order.map((k) => ({ ...specs[k], poly: { outer: specs[k].poly.outer.map(([x, y]): Pt => [x * 1.0002 - 750, y * 1.0003 + 12]), holes: [] } }));
    const tops2 = roofTops(there);
    order.forEach((k, j) => expect(tops2[j], specs[k].id).toBeCloseTo(tops[k], 5));
  });

  it('a building cut at the square’s edge, or by a passage, keeps the roof it has as a whole', () => {
    const outline = (id: string, x0: number, y0: number, x1: number, y1: number) => box(id, x0, y0, x1, y1, 24).poly;
    const hallWhole = outline('hall', 0, 0, 40, 20);
    const wingWhole = outline('wing', 5, 3, 35, 17);
    // a square that draws both whole: the hall is the larger, the wing lies on it and is lifted
    const here = roofTops([
      { ...box('hall', 0, 0, 40, 20, 24), poly: hallWhole, whole: hallWhole },
      { ...box('wing', 5, 3, 35, 17, 24), poly: wingWhole, whole: wingWhole },
    ]);
    expect(here[0]).toBe(24);
    expect(here[1]).toBeCloseTo(24.15, 5);
    // the next square: its edge cuts the hall down to less than the wing, and a passage cuts the wing in two
    const there = roofTops([
      { ...box('wing', 5, 3, 18, 17, 24), whole: wingWhole },
      { ...box('hall', 0, 0, 15, 20, 24), whole: hallWhole },
      { ...box('wing', 22, 3, 35, 17, 24), whole: wingWhole },
    ]);
    expect(there[1]).toBe(here[0]);
    expect(there[0]).toBeCloseTo(here[1], 5);
    expect(there[2]).toBeCloseTo(here[1], 5);
  });
});
