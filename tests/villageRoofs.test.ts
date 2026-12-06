// Houses in a village read as a village: a low house with nothing recorded gets a red tiled roof
// where roofs are tiled, in a place of low houses, and the same one from every square.
import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import type { Polygon, Pt } from '../src/geo/polygon';
import { makeProjector, type LngLat } from '../src/geo/projection';
import { localColours, tiledRoofs } from '../src/game/localColours';
import { localHeights } from '../src/game/localHeights';
import { applyBuildingStyle, buildBuildings, roofRidge, SUN_SIDE, tintBuildings } from '../src/scene/buildingsMesh';

// Altenmarkt an der Alz
const VILLAGE: LngLat = { lat: 48.0006, lon: 12.5378 };
/** A house as a rectangle of w × d metres, its corner `de`, `dn` metres from the village's middle, in a square's metres. */
function house(centre: LngLat, de: number, dn: number, w: number, d: number): Polygon {
  const v = makeProjector(VILLAGE);
  const sq = makeProjector(centre);
  const at = (e: number, n: number): Pt => {
    const ll = v.toLngLat(de + e, dn + n);
    return sq.toLocal(ll.lon, ll.lat);
  };
  return { outer: [at(0, 0), at(w, 0), at(w, d), at(0, d)], holes: [] };
}
const middle = (p: Polygon): [number, number] => {
  const xs = p.outer.map((q) => q[0]);
  const ys = p.outer.map((q) => q[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};
const hex = (c: Color | undefined) => c?.getHexString();

describe('village roofs', () => {
  it('gives a low house with nothing recorded a red roof over light walls', () => {
    const colours = localColours([], makeProjector(VILLAGE));
    const poly = house(VILLAGE, 20, 30, 12, 9);
    const got = colours.house(...middle(poly), { id: '1', tile: '', height: 6, poly });
    expect(got).not.toBeNull();
    const hsl = { h: 0, s: 0, l: 0 };
    got!.roof.getHSL(hsl);
    // red to terracotta
    expect(hsl.h * 360).toBeLessThan(25);
    expect(hsl.s).toBeGreaterThan(0.4);
    got!.walls.getHSL(hsl);
    expect(hsl.l).toBeGreaterThan(0.75);
    expect(got!.pitched).toBe(true);
    expect(colours.counts.houses).toBe(1);
  });

  it('gives houses under one number shades of their own', () => {
    const colours = localColours([], makeProjector(VILLAGE));
    // the tiles give all houses with nothing recorded one number
    const roofs = new Set<string>();
    for (let k = 0; k < 24; k++) {
      const poly = house(VILLAGE, k * 25, 0, 9 + (k % 5), 8 + (k % 3));
      roofs.add(hex(colours.house(...middle(poly), { id: '20347710', tile: '', height: 5, poly })?.roof)!);
    }
    expect(roofs.size).toBeGreaterThan(3);
  });

  it('gives a house the same roof and walls from every square', () => {
    const north = { lat: VILLAGE.lat + 750 / 111250, lon: VILLAGE.lon };
    for (let k = 0; k < 20; k++) {
      const seen = [VILLAGE, north].map((centre) => {
        const colours = localColours([], makeProjector(centre));
        const poly = house(centre, -200 + k * 21, 300 - k * 13, 8 + (k % 7) * 1.3, 7 + (k % 4) * 2.1);
        const got = colours.house(...middle(poly), { id: '5', tile: '14/8762/5695', height: 7, poly });
        return [hex(got?.walls), hex(got?.roof)];
      });
      expect(seen[1], `house ${k}`).toEqual(seen[0]);
    }
  });

  it('leaves alone what is no low house of a village', () => {
    const colours = localColours([{ x: 300, y: -250, colour: '#6b8e9b', height: 6, id: 'recorded' }], makeProjector(VILLAGE), (tile) => tile !== 'city');
    const poly = house(VILLAGE, 4, 5, 12, 10);
    const at = middle(poly);
    // the right house, for comparison
    expect(colours.house(...at, { id: 'a', height: 6, poly })).not.toBeNull();
    // too tall for an old town's four floors
    expect(colours.house(...at, { id: 'a', height: 18, poly })).toBeNull();
    // an old town's house of four floors is one
    expect(colours.house(...at, { id: 'a', height: 14, poly })).not.toBeNull();
    // a hall, and a garden shed
    const hall = house(VILLAGE, 4, 5, 60, 30);
    expect(colours.house(...middle(hall), { id: 'a', height: 6, poly: hall })).toBeNull();
    const shed = house(VILLAGE, 4, 5, 4, 3);
    expect(colours.house(...middle(shed), { id: 'a', height: 3, poly: shed })).toBeNull();
    // its colour is recorded
    expect(colours.house(...at, { id: 'recorded', height: 6, poly })).toBeNull();
    // in a city's centre
    expect(colours.house(...at, { id: 'a', tile: 'city', height: 6, poly })).toBeNull();
    // in New York, and in London
    for (const elsewhere of [{ lat: 40.7484, lon: -73.9857 }, { lat: 51.463, lon: -0.115 }]) {
      const there = localColours([], makeProjector(elsewhere));
      const p: Polygon = { outer: [[0, 0], [10, 0], [10, 9], [0, 9]], holes: [] };
      expect(there.house(...middle(p), { id: 'a', height: 6, poly: p })).toBeNull();
    }
    expect(tiledRoofs(47.38, 13.42)).toBe(true);
    expect(tiledRoofs(38.72, -9.14)).toBe(true);
  });

  it('paints the roof red and the walls apart', () => {
    const poly = house(VILLAGE, 0, 0, 12, 9);
    const build = buildBuildings([{ poly, height: 6, minHeight: 0, estimated: false }], () => 0, 0, 1);
    const roof = new Color('#a9432e');
    const walls = new Color('#efe8da');
    tintBuildings(build, [{ poly, height: 6, minHeight: 0, estimated: false }], () => ({ walls, roof }));
    const col = build.geometry.getAttribute('color');
    const nrm = build.geometry.getAttribute('normal');
    let up = 0;
    let side = 0;
    for (let v = build.starts[0]; v < build.starts[1]; v++) {
      const c = new Color(col.getX(v), col.getY(v), col.getZ(v)).getHexString();
      if (nrm.getY(v) > 0.5) {
        up++;
        expect(c).toBe(roof.getHexString());
      } else {
        side++;
        expect(c).toBe(walls.getHexString());
      }
    }
    expect(up).toBeGreaterThan(0);
    expect(side).toBeGreaterThan(0);
  });

  it('lays the ridge along the long side, the lighter slope towards the sun', () => {
    // 20 m east-west, 8 m north-south: the ridge runs east-west through the middle
    const r = roofRidge([[0, 0], [20, 0], [20, 8], [0, 8]]);
    expect(r.x).toBeCloseTo(10);
    expect(r.y).toBeCloseTo(4);
    expect(Math.abs(r.ax)).toBeCloseTo(0);
    // across it, to the north: the side the sun is on (north-west)
    expect(r.ay).toBeCloseTo(1);
    // turned by 30°, with an extra corner on one long side: still along its length
    const t = Math.PI / 6;
    const turn = ([x, y]: Pt): Pt => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
    const q = roofRidge(([[0, 0], [10, 0], [20, 0], [20, 8], [0, 8]] as Pt[]).map(turn));
    // across the ridge is across the length: at right angles to (cos t, sin t)
    expect(q.ax * Math.cos(t) + q.ay * Math.sin(t)).toBeCloseTo(0);
    expect(q.ax * SUN_SIDE[0] + q.ay * SUN_SIDE[1]).toBeGreaterThan(0);
  });

  it('pitches only a house’s roof, and a plain style flattens it again', () => {
    const poly = house(VILLAGE, 0, 0, 12, 9);
    const spec = { poly, height: 6, minHeight: 0, estimated: false };
    const build = buildBuildings([spec], () => 0, 0, 1);
    const ridge = build.geometry.getAttribute('aRidge');
    const nrm = build.geometry.getAttribute('normal');
    tintBuildings(build, [spec], () => ({ walls: new Color('#efe8da'), roof: new Color('#a9432e'), pitched: true }));
    for (let v = build.starts[0]; v < build.starts[1]; v++) {
      const on = Math.hypot(ridge.getX(v), ridge.getY(v)) > 0.5;
      expect(on, `vertex ${v}`).toBe(nrm.getY(v) > 0.5);
    }
    applyBuildingStyle(build, 'ramp');
    expect([...(ridge.array as Float32Array)].every((x) => x === 0)).toBe(true);
  });

  it('gives a village’s houses two floors where nothing is recorded around, the same from every square', () => {
    const north = { lat: VILLAGE.lat + 750 / 111250, lon: VILLAGE.lon };
    const village = () => true;
    const heights = [VILLAGE, north].map((centre) => {
      const proj = makeProjector(centre);
      const houses = Array.from({ length: 12 }, (_, k) => ({ poly: house(centre, k * 30, 40, 9 + (k % 4), 8 + (k % 3)), height: 5, heightKnown: false, tile: '14/8762/5695' }));
      const counts = localHeights(houses, [], proj, village);
      expect(counts.village).toBe(12);
      return houses.map((h) => h.height);
    });
    for (const h of heights[0]) {
      expect(h).toBeGreaterThanOrEqual(6);
      expect(h).toBeLessThanOrEqual(8.5);
    }
    expect(new Set(heights[0]).size).toBeGreaterThan(3);
    expect(heights[1]).toEqual(heights[0]);
  });

  it('leaves the 5 m where it is no village house, or the neighbours tell', () => {
    const proj = makeProjector(VILLAGE);
    const at = (de: number, dn: number, w: number, d: number) => ({ poly: house(VILLAGE, de, dn, w, d), height: 5, heightKnown: false, tile: '' });
    // a garden shed and a hall
    const shed = at(0, 0, 5, 4);
    const hall = at(100, 0, 40, 30);
    localHeights([shed, hall], [], proj, () => true);
    expect([shed.height, hall.height]).toEqual([5, 5]);
    // not a village (a city's centre, or no tiled roofs)
    const town = at(0, 100, 10, 9);
    localHeights([town], [], proj, () => false);
    expect(town.height).toBe(5);
    // recorded neighbours of 12 m around: their height, not the village's two floors
    const near = at(0, 200, 10, 9);
    const [cx, cy] = middle(near.poly);
    const recorded = Array.from({ length: 6 }, (_, k) => ({ x: cx + 20 + k * 8, y: cy, height: 12, area: 120, tile: '' }));
    const counts = localHeights([near], recorded, proj, () => true);
    expect(counts.neighbours).toBe(1);
    expect(near.height).toBeGreaterThan(10);
  });
});
