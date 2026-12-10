/**
 * Ported from Your Place (`tests/roof.test.ts`, 10 December 2026). Its three tests of the 3D print (closed
 * shells, a roof cut at a print tile's edge) are tested here on the game's own mesh instead, which has no
 * floor: every edge is shared by two of its triangles, but for the walls' foot.
 */
import earcut from 'earcut';
import { describe, expect, it } from 'vitest';
import { clipPolygonToRect, signedArea, type Polygon, type Pt } from '../src/geo/polygon';
import { boundingRectangle, moveRoof, roofFrame, roofMesh, roofRise, ROOF_PITCH, type RoofChoice } from '../src/geo/roof';
import { buildBuildings, type BuildingSpec, type BuildingsBuild } from '../src/scene/buildingsMesh';

/** A rectangle w × d around (cx, cy), turned by `deg`, anticlockwise. */
function rect(cx: number, cy: number, w: number, d: number, deg = 0): Pt[] {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return ([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as Pt[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
}

const turn = (ring: Pt[], deg: number): Pt[] => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return ring.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};

const L_SHAPE: Pt[] = [[0, 0], [14, 0], [14, 6], [6, 6], [6, 12], [0, 12]];
const COURTYARD: Polygon = { outer: rect(0, 0, 30, 20), holes: [rect(1, -1, 12, 8).reverse()] };

/**
 * The game's buildings closed but for their foot: every edge used by exactly two triangles, once in each
 * direction (closed and consistently wound), but the edges along the walls' foot, which stand in the ground.
 * Points are compared to a hundredth of a millimetre. Also: the volume the mesh holds above its foot.
 */
function closedAboveFoot(b: BuildingsBuild, foot = -1.5): { closed: boolean; volume: number } {
  const pos = b.geometry.getAttribute('position');
  const index = b.geometry.getIndex()!.array as Uint32Array;
  const key = (v: number) => `${Math.round(pos.getX(v) * 1e5)},${Math.round(pos.getY(v) * 1e5)},${Math.round(pos.getZ(v) * 1e5)}`;
  const seen = new Map<string, number>();
  let volume = 0;
  for (let k = 0; k < index.length; k += 3) {
    const v = [index[k], index[k + 1], index[k + 2]];
    const keys = v.map(key);
    // a triangle with two corners on one point covers nothing (a cut along the ridge that meets a corner)
    if (keys[0] === keys[1] || keys[1] === keys[2] || keys[0] === keys[2]) continue;
    for (let e = 0; e < 3; e++) {
      const dir = `${keys[e]}>${keys[(e + 1) % 3]}`;
      seen.set(dir, (seen.get(dir) ?? 0) + 1);
    }
    const [a, c, d] = v.map((i) => [pos.getX(i), pos.getY(i) - foot, pos.getZ(i)]);
    volume += a[0] * (c[1] * d[2] - c[2] * d[1]) - a[1] * (c[0] * d[2] - c[2] * d[0]) + a[2] * (c[0] * d[1] - c[1] * d[0]);
  }
  const atFoot = (k: string) => Number(k.split(',')[1]) === Math.round(foot * 1e5);
  for (const [dir, count] of seen) {
    const [a, c] = dir.split('>');
    if (atFoot(a) && atFoot(c)) continue;
    if (count !== 1 || seen.get(`${c}>${a}`) !== 1) return { closed: false, volume: volume / 6 };
  }
  return { closed: true, volume: volume / 6 };
}

const flatGround = () => 0;
const spec = (poly: Polygon, height: number, roof?: ReturnType<typeof roofFrame>): BuildingSpec => ({ poly, height, minHeight: 0, estimated: false, roof: roof ?? undefined });

/** The roof of the outline's rectangle, also where a courtyard would keep the building flat. */
const frameOf = (poly: Polygon, choice: RoofChoice, room: number) => roofFrame({ outer: poly.outer, holes: [] }, choice, room);

function meshOf(poly: Polygon, choice: RoofChoice, room = 9) {
  const frame = frameOf(poly, choice, room)!;
  const rings = [poly.outer, ...poly.holes];
  const tris = earcut(rings.flat().flat(), poly.holes.length ? [poly.outer.length] : undefined, 2);
  return { frame, mesh: roofMesh(rings, tris, frame) };
}

const area = (p: Polygon) => Math.abs(signedArea(p.outer)) - p.holes.reduce((a, h) => a + Math.abs(signedArea(h)), 0);

describe('roofs', () => {
  it('finds a house’s rectangle whichever way it is turned, long side first', () => {
    for (const deg of [0, 17, 45, 90, 133]) {
      const r = boundingRectangle(rect(30, -12, 12, 8, deg))!;
      expect(r.halfL).toBeCloseTo(6, 6);
      expect(r.halfW).toBeCloseTo(4, 6);
      expect(r.cx).toBeCloseTo(30, 6);
      expect(r.cy).toBeCloseTo(-12, 6);
      // the ridge runs along the long walls
      const along = Math.abs(r.ux * Math.cos((deg * Math.PI) / 180) + r.uy * Math.sin((deg * Math.PI) / 180));
      expect(along).toBeCloseTo(1, 6);
    }
    expect(boundingRectangle([[0, 0], [1, 1]])).toBeNull();
  });

  it('gives a roof about 31° steep, and never more than half the building', () => {
    const house: Polygon = { outer: rect(0, 0, 12, 8), holes: [] };
    expect(roofFrame(house, 'gabled', 9)!.rise).toBeCloseTo(4 * ROOF_PITCH, 6);
    expect(roofFrame(house, 'gabled', 3)!.rise).toBeCloseTo(1.5, 6);
    // across, the ridge spans the short side and the slopes run the long way
    const across = roofFrame(house, 'gabled-across', 30)!;
    expect(across.halfW).toBeCloseTo(6, 6);
    expect(across.rise).toBeCloseTo(6 * ROOF_PITCH, 6);
    expect(roofFrame(house, 'flat', 9)).toBeNull();
    // a wall 1 m thick, or a hut 0.4 m high: no roof worth having
    expect(roofFrame({ outer: rect(0, 0, 20, 1), holes: [] }, 'gabled', 9)).toBeNull();
    expect(roofFrame(house, 'hipped', 0.4)).toBeNull();
  });

  it('keeps one roof for outlines it suits: a wing is fine, a courtyard or a U stays flat', () => {
    expect(roofFrame({ outer: turn(L_SHAPE, 31), holes: [] }, 'gabled', 9)).not.toBeNull();
    expect(roofFrame(COURTYARD, 'gabled', 9)).toBeNull();
    const u: Pt[] = [[0, 0], [30, 0], [30, 30], [24, 30], [24, 6], [6, 6], [6, 30], [0, 30]];
    expect(roofFrame({ outer: u, holes: [] }, 'hipped', 9)).toBeNull();
  });

  it('is highest at the ridge and level with the walls at the eaves', () => {
    const house: Polygon = { outer: rect(0, 0, 12, 8), holes: [] };
    const g = roofFrame(house, 'gabled', 9)!;
    expect(roofRise(g, 0, 0)).toBeCloseTo(g.rise, 6);
    expect(roofRise(g, 6, 0)).toBeCloseTo(g.rise, 6); // a gable: the ridge reaches the end wall
    expect(roofRise(g, 3, 4)).toBeCloseTo(0, 6);
    expect(roofRise(g, 3, 2)).toBeCloseTo(g.rise / 2, 6);
    const h = roofFrame(house, 'hipped', 9)!;
    expect(roofRise(h, 0, 0)).toBeCloseTo(h.rise, 6);
    expect(roofRise(h, 2, 0)).toBeCloseTo(h.rise, 6); // the ridge is 4 m long
    expect(roofRise(h, 6, 0)).toBeCloseTo(0, 6); // and slopes down to the end wall
    expect(roofRise(h, 4, 0)).toBeCloseTo(h.rise / 2, 6);
    const p = roofFrame(house, 'pyramidal', 9)!;
    expect(roofRise(p, 0, 0)).toBeCloseTo(p.rise, 6);
    expect(roofRise(p, 3, 0)).toBeCloseTo(p.rise / 2, 6);
    expect(roofRise(p, 0, 2)).toBeCloseTo(p.rise / 2, 6);
    for (const f of [g, h, p]) for (const [x, y] of house.outer) expect(roofRise(f, x, y)).toBeCloseTo(0, 6);
  });

  it('cuts the footprint along ridge and hips, so every triangle lies under one slope', () => {
    const shapes: Polygon[] = [
      { outer: rect(0, 0, 12, 8, 20), holes: [] },
      { outer: turn(L_SHAPE, 31), holes: [] },
      COURTYARD,
      { outer: rect(5, 5, 9, 9, 45), holes: [] },
    ];
    for (const poly of shapes) {
      for (const choice of ['gabled', 'gabled-across', 'hipped', 'pyramidal'] as const) {
        const { frame, mesh } = meshOf(poly, choice);
        let total = 0;
        for (let k = 0; k < mesh.tris.length; k += 3) {
          const [a, b, c] = [mesh.tris[k], mesh.tris[k + 1], mesh.tris[k + 2]].map((i) => [mesh.xy[i * 2], mesh.xy[i * 2 + 1], mesh.rise[i]]);
          const twice = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
          expect(twice).toBeGreaterThan(-1e-9); // anticlockwise from above
          total += twice / 2;
          // flat: the middle of the triangle is as high as its corners say
          const mid = roofRise(frame, (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3);
          expect(mid).toBeCloseTo((a[2] + b[2] + c[2]) / 3, 6);
        }
        expect(total).toBeCloseTo(area(poly), 6);
        // each wall's top starts and ends at the wall's own corners
        let k0 = 0;
        [poly.outer, ...poly.holes].forEach((ring, r) => {
          ring.forEach((_, k) => {
            const along = mesh.tops[r][k];
            expect(along[0]).toBe(k0 + k);
            expect(along[along.length - 1]).toBe(k0 + ((k + 1) % ring.length));
          });
          k0 += ring.length;
        });
      }
    }
  });

  it('adds the ridge to a gable wall and nothing to a side wall', () => {
    const { mesh } = meshOf({ outer: rect(0, 0, 12, 8), holes: [] }, 'gabled');
    // edges: south (side), east (gable), north (side), west (gable)
    expect(mesh.tops[0].map((e) => e.length)).toEqual([2, 3, 2, 3]);
    const peak = mesh.tops[0][1][1];
    expect(mesh.xy[peak * 2]).toBeCloseTo(6, 6);
    expect(mesh.xy[peak * 2 + 1]).toBeCloseTo(0, 6);
    expect(mesh.rise[peak]).toBeCloseTo(4 * ROOF_PITCH, 6);
  });

  it('builds a gabled house as one shell of the right volume', () => {
    const poly: Polygon = { outer: rect(0, 0, 12, 8), holes: [] };
    const roof = roofFrame(poly, 'gabled', 9)!;
    const got = closedAboveFoot(buildBuildings([spec(poly, 9, roof)], flatGround, 0, 1));
    expect(got.closed).toBe(true);
    // walls to the eaves plus half a box for the roof, and the foot sunk 1.5 m into the ground
    const eaves = 9 - roof.rise;
    expect(got.volume).toBeCloseTo(12 * 8 * (eaves + roof.rise / 2 + 1.5), 1);
    // without the roof it is a plain box
    expect(closedAboveFoot(buildBuildings([spec(poly, 9)], flatGround, 0, 1)).volume).toBeCloseTo(12 * 8 * (9 + 1.5), 1);
  });

  it('keeps every roof closed on its walls: odd outlines, courtyards, any angle', () => {
    const outlines: Polygon[] = [COURTYARD, { outer: L_SHAPE, holes: [] }];
    // houses with a bay, a notch and a slanted wall, turned every which way
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let k = 0; k < 40; k++) {
      const w = 6 + rnd() * 20;
      const d = 5 + rnd() * 12;
      const ring: Pt[] = [[0, 0], [w * 0.4, 0], [w * 0.4, -1 - rnd() * 2], [w * 0.7, -1 - rnd() * 2], [w * 0.7, 0], [w, 0], [w + rnd() * 3, d], [w * 0.5, d], [w * 0.5, d * 0.6], [w * 0.2, d * 0.6], [w * 0.2, d], [0, d]];
      outlines.push({ outer: turn(ring, rnd() * 360), holes: [] });
    }
    for (const choice of ['gabled', 'gabled-across', 'hipped', 'pyramidal'] as const) {
      const specs = outlines.map((poly, i) => {
        const moved: Polygon = { outer: poly.outer.map(([x, y]) => [x + ((i % 7) - 3) * 45, y + (Math.floor(i / 7) - 3) * 45]), holes: poly.holes.map((h) => h.map(([x, y]) => [x + ((i % 7) - 3) * 45, y + (Math.floor(i / 7) - 3) * 45])) };
        return spec(moved, 8 + (i % 5) * 3, frameOf(moved, choice, 8 + (i % 5) * 3));
      });
      expect(specs.every((b) => b.roof)).toBe(true);
      const built = buildBuildings(specs, flatGround, 0, 1);
      expect(built.pitched.every((p) => p === 1)).toBe(true);
      const got = closedAboveFoot(built);
      expect(got.closed).toBe(true);
      expect(got.volume).toBeGreaterThan(0);
    }
  });

  it('cuts a roofed building at a square’s edge so both pieces keep the whole roof and stay closed', () => {
    const poly: Polygon = { outer: rect(3, -2, 40, 16, 12), holes: [] };
    const roof = roofFrame(poly, 'hipped', 12)!;
    const whole = closedAboveFoot(buildBuildings([spec(poly, 12, roof)], flatGround, 0, 1)).volume;
    // the two pieces either side of x = 5, each with the whole building's roof (as `roofShapes` hands it on)
    const pieces = [clipPolygonToRect(poly, -100, -100, 5, 100), clipPolygonToRect(poly, 5, -100, 100, 100)].filter((p): p is Polygon => !!p);
    expect(pieces.length).toBe(2);
    let sum = 0;
    for (const piece of pieces) {
      const got = closedAboveFoot(buildBuildings([{ ...spec(piece, 12, roof), whole: poly }], flatGround, 0, 1));
      // each piece has a wall along the cut, its top following the roof: closed
      expect(got.closed).toBe(true);
      sum += got.volume;
    }
    expect(sum).toBeCloseTo(whole, 0);
  });

  it('moves and scales a roof with its footprint', () => {
    const f = roofFrame({ outer: rect(10, 20, 12, 8, 30), holes: [] }, 'hipped', 9)!;
    const m = moveRoof(f, 4, -6, 0.5);
    for (const [x, y] of [[10, 20], [12, 21], [7, 18.5]] as Pt[]) expect(roofRise(m, (x - 4) * 0.5, (y + 6) * 0.5)).toBeCloseTo(roofRise(f, x, y) * 0.5, 9);
  });

  it('shows the roof on screen: walls up to the eaves, the ridge at the building’s height', () => {
    const poly: Polygon = { outer: rect(0, 0, 12, 8), holes: [] };
    const roof = roofFrame(poly, 'gabled', 9)!;
    const one = (r?: typeof roof): BuildingSpec => ({ poly, height: 9, minHeight: 0, estimated: false, roof: r });
    const flat = buildBuildings([one()], () => 100, 100, 1);
    const pitched = buildBuildings([one(roof), one()], () => 100, 100, 1);
    const ys = (b: typeof flat, from: number, to: number) => Array.from(b.hag.subarray(from, to));
    expect(Math.max(...ys(pitched, 0, pitched.starts[1]))).toBeCloseTo(9, 5);
    // eaves, ridge and the sunk foot, nothing else
    const levels = [...new Set(ys(pitched, 0, pitched.starts[1]).map((h) => Math.round(h * 100) / 100))].sort((a, b) => a - b);
    expect(levels).toEqual([-1.5, Math.round((9 - roof.rise) * 100) / 100, 9]);
    // every index points into its own building, and the flat neighbour is built as before
    const index = pitched.geometry.getIndex()!;
    expect(index.count % 3).toBe(0);
    expect(Math.max(...(index.array as Uint32Array))).toBe(pitched.starts[2] - 1);
    expect(pitched.starts[2] - pitched.starts[1]).toBe(flat.starts[1]);
    // roof faces look up and out, never down
    const n = pitched.geometry.getAttribute('normal');
    for (let v = 0; v < pitched.starts[1]; v++) expect(n.getY(v)).toBeGreaterThanOrEqual(0);
  });
});
