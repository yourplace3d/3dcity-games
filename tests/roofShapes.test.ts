/**
 * Which building gets which roof (`roofShapes.ts`), on houses made up at real places: the same roof from every
 * square, the satellite's red share and the recorded shapes weighing in as they should, the buildings that stay
 * flat everywhere, snow on the slopes, and the triangles a roofed town costs.
 */
import { describe, expect, it } from 'vitest';
import type { Polygon, Pt } from '../src/geo/polygon';
import { lngLatToTile, makeProjector, type Projector } from '../src/geo/projection';
import type { RoofEstimate, RoofSquares } from '../src/geo/roofSquares';
import { roofShapes, type MapRoofs, type MappedShape } from '../src/game/roofShapes';
import { buildBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';
import { snowFragment } from '../src/scene/snowCover';
import { styleWindows } from '../src/game/windows';

/** a house made up: its middle, its size (m), turned by `deg`, its height, the map's number for it */
interface House {
  lon: number;
  lat: number;
  w: number;
  d: number;
  deg: number;
  height: number;
  id: string;
  /** another outline instead of the rectangle (metres around the middle) */
  ring?: Pt[];
  holes?: Pt[][];
  minHeight?: number;
}

/** a seeded draw (mulberry32), so the made-up towns are the same on every run */
function rnd(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const M_LAT = 111_132;
const mLon = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180);

/** A town of `n` houses standing alone, 8 to 14 m by 7 to 11 m, around a spot, a few metres apart. */
function town(lat: number, lon: number, n: number, seed: number, height = 7): House[] {
  const r = rnd(seed);
  const out: House[] = [];
  const side = Math.ceil(Math.sqrt(n));
  for (let k = 0; k < n; k++) {
    const e = (k % side) * 24 - side * 12 + r() * 4;
    const nn = Math.floor(k / side) * 24 - side * 12 + r() * 4;
    out.push({ lon: lon + e / mLon(lat), lat: lat + nn / M_LAT, w: 8 + r() * 6, d: 7 + r() * 4, deg: r() * 180, height, id: `w${seed}${k}` });
  }
  return out;
}

/** The houses as the game's buildings in a square whose middle is `proj`'s: outline in its metres, tile, number. */
function specsOf(proj: Projector, houses: House[]): BuildingSpec[] {
  return houses.map((h) => {
    const c = Math.cos((h.deg * Math.PI) / 180);
    const s = Math.sin((h.deg * Math.PI) / 180);
    const local = h.ring ?? ([[-h.w / 2, -h.d / 2], [h.w / 2, -h.d / 2], [h.w / 2, h.d / 2], [-h.w / 2, h.d / 2]] as Pt[]).map(([x, y]) => [x * c - y * s, x * s + y * c] as Pt);
    const toSquare = ([x, y]: Pt): Pt => proj.toLocal(h.lon + x / mLon(h.lat), h.lat + y / M_LAT) as Pt;
    const poly: Polygon = { outer: local.map(toSquare), holes: (h.holes ?? []).map((r) => r.map(toSquare)) };
    const [tx, ty] = lngLatToTile(h.lon, h.lat, 14);
    return { poly, height: h.height, minHeight: h.minHeight ?? 0, estimated: false, id: h.id, tile: `14/${tx}/${ty}` };
  });
}

/** the satellite's picture of every house around: this share red-brown */
function seen(share: number): RoofSquares {
  const est = { n: 40, share, red: [150, 80, 60], other: [150, 150, 150], borrowed: false } as unknown as RoofEstimate;
  return { houses: () => est, large: () => null };
}

/** the map records these houses' shapes (and around them, a square's counts) */
function recorded(houses: House[], shape: MappedShape, square: { n: number; pitched: number; hipped: number } | null = null): MapRoofs {
  return {
    within: (w, s, e, n) => houses.filter((h) => h.lon >= w && h.lon <= e && h.lat >= s && h.lat <= n).map((h) => ({ lon: h.lon, lat: h.lat, shape })),
    square: () => square,
  };
}

const COLOGNE = { lat: 50.943, lon: 6.958 };
const SAO_PAULO = { lat: -23.58, lon: -46.68 };
const at = (p: { lat: number; lon: number }, de = 0, dn = 0) => makeProjector({ lat: p.lat + dn / M_LAT, lon: p.lon + de / mLon(p.lat) });
const pitchedShare = (specs: BuildingSpec[]) => specs.filter((s) => s.roof).length / specs.length;

describe('which building gets which roof', () => {
  it('gives a building the same roof from every square it is drawn in, whichever square loads first', () => {
    const houses = town(COLOGNE.lat, COLOGNE.lon, 160, 7);
    // a row of eight terraced houses sharing their walls, along a street running north-east
    const deg = 37;
    const ux = Math.cos((deg * Math.PI) / 180);
    const uy = Math.sin((deg * Math.PI) / 180);
    for (let k = 0; k < 8; k++) {
      const e = -260 + k * 6 * ux;
      const n = -260 + k * 6 * uy;
      houses.push({ lon: COLOGNE.lon + e / mLon(COLOGNE.lat), lat: COLOGNE.lat + n / M_LAT, w: 6, d: 11, deg, height: 9, id: `row${k}` });
    }
    // two squares whose middles lie 1.2 km and 900 m apart, as two neighbours of the game do
    const a = specsOf(at(COLOGNE, -600, 300), houses);
    const b = specsOf(at(COLOGNE, 600, -600), houses);
    roofShapes(a, { proj: at(COLOGNE, -600, 300), satellite: seen(0.6) });
    roofShapes(b, { proj: at(COLOGNE, 600, -600), satellite: seen(0.6) });
    let pitched = 0;
    a.forEach((s, k) => {
      const t = b[k];
      expect(!!s.roof, houses[k].id).toBe(!!t.roof);
      if (!s.roof || !t.roof) return;
      pitched++;
      expect(s.roof.shape).toBe(t.roof.shape);
      // the ridge runs the same way (the squares' metres differ by less than a thousandth)
      expect(Math.abs(s.roof.ux * t.roof.ux + s.roof.uy * t.roof.uy)).toBeGreaterThan(0.9999);
      expect(Math.abs(s.roof.rise - t.roof.rise)).toBeLessThan(0.01);
    });
    expect(pitched).toBeGreaterThan(120);
    // the row: one ridge direction for all, along the street (across the shared walls)
    const row = a.slice(160);
    expect(row.every((s) => s.roof)).toBe(true);
    for (const s of row) expect(Math.abs(s.roof!.ux * ux + s.roof!.uy * uy)).toBeGreaterThan(0.99);
  });

  it('gives more pitched roofs where the satellite saw more red-brown roofs (synthetic squares)', () => {
    const shares = [0, 0.2, 0.5, 0.8, 1].map((share) => {
      const specs = specsOf(at(SAO_PAULO), town(SAO_PAULO.lat, SAO_PAULO.lon, 400, 11));
      roofShapes(specs, { proj: at(SAO_PAULO), satellite: seen(share) });
      return { share, got: pitchedShare(specs) };
    });
    for (let k = 1; k < shares.length; k++) expect(shares[k].got).toBeGreaterThan(shares[k - 1].got);
    // Brazil's habit: 85 % of red roofs pitched, 10 % of the others; 400 houses draw within a few points of it
    for (const { share, got } of shares) expect(Math.abs(got - (share * 0.85 + (1 - share) * 0.1))).toBeLessThan(0.07);
    // and in Cologne, where nearly every house is pitched whatever its colour, it moves little
    const low = specsOf(at(COLOGNE), town(COLOGNE.lat, COLOGNE.lon, 400, 11));
    const high = specsOf(at(COLOGNE), town(COLOGNE.lat, COLOGNE.lon, 400, 11));
    roofShapes(low, { proj: at(COLOGNE), satellite: seen(0) });
    roofShapes(high, { proj: at(COLOGNE), satellite: seen(1) });
    expect(pitchedShare(low)).toBeGreaterThan(0.75);
    expect(pitchedShare(high) - pitchedShare(low)).toBeLessThan(0.2);
  });

  it('gives the regional habit where nothing else is known: São Paulo mostly flat, Cologne mostly pitched', () => {
    const sp = specsOf(at(SAO_PAULO), town(SAO_PAULO.lat, SAO_PAULO.lon, 400, 3));
    const cgn = specsOf(at(COLOGNE), town(COLOGNE.lat, COLOGNE.lon, 400, 3));
    roofShapes(sp, { proj: at(SAO_PAULO) });
    roofShapes(cgn, { proj: at(COLOGNE) });
    expect(pitchedShare(sp)).toBeLessThan(0.45);
    expect(pitchedShare(cgn)).toBeGreaterThan(0.8);
  });

  it('gives a building whose shape the map records that shape, whatever the guess', () => {
    // flat where every guess says pitched: Cologne, every roof around red-brown
    const flatHouses = town(COLOGNE.lat, COLOGNE.lon, 60, 5);
    const flat = specsOf(at(COLOGNE), flatHouses);
    const counts = roofShapes(flat, { proj: at(COLOGNE), satellite: seen(1), mapped: recorded(flatHouses, 'flat') });
    expect(flat.every((s) => !s.roof)).toBe(true);
    expect(counts.flatTagged).toBe(60);
    // gabled and hipped where every guess says flat: São Paulo, no roof around red-brown
    for (const shape of ['gabled', 'hipped'] as const) {
      const houses = town(SAO_PAULO.lat, SAO_PAULO.lon, 60, 6);
      const specs = specsOf(at(SAO_PAULO), houses);
      const c = roofShapes(specs, { proj: at(SAO_PAULO), satellite: seen(0), mapped: recorded(houses, shape) });
      expect(specs.every((s) => s.roof?.shape === shape)).toBe(true);
      expect(c.tagged).toBe(60);
    }
    // a hall bigger than a house, recorded gabled: gabled; a tower recorded gabled: left flat
    const hall: House = { ...SAO_PAULO, w: 50, d: 30, deg: 10, height: 9, id: 'hall' };
    const tower: House = { ...SAO_PAULO, lon: SAO_PAULO.lon + 0.002, w: 20, d: 20, deg: 0, height: 60, id: 'tower' };
    const big = specsOf(at(SAO_PAULO), [hall, tower]);
    roofShapes(big, { proj: at(SAO_PAULO), mapped: recorded([hall, tower], 'gabled') });
    expect(big[0].roof?.shape).toBe('gabled');
    expect(big[1].roof).toBeUndefined();
  });

  it('weighs the shapes recorded around a house in against the guess, the more of them the more', () => {
    const houses = town(SAO_PAULO.lat, SAO_PAULO.lon, 400, 9);
    const none = specsOf(at(SAO_PAULO), houses);
    const few = specsOf(at(SAO_PAULO), houses);
    const many = specsOf(at(SAO_PAULO), houses);
    roofShapes(none, { proj: at(SAO_PAULO), satellite: seen(0) });
    roofShapes(few, { proj: at(SAO_PAULO), satellite: seen(0), mapped: recorded([], 'gabled', { n: 4, pitched: 4, hipped: 0 }) });
    roofShapes(many, { proj: at(SAO_PAULO), satellite: seen(0), mapped: recorded([], 'gabled', { n: 60, pitched: 60, hipped: 0 }) });
    expect(pitchedShare(none)).toBeLessThan(0.2);
    expect(pitchedShare(few)).toBeGreaterThan(pitchedShare(none) + 0.2);
    expect(pitchedShare(many)).toBeGreaterThan(0.85);
  });

  it('keeps tall, big, courtyard, raised buildings and sights flat everywhere, even where every house is pitched', () => {
    const p = COLOGNE;
    const near = (k: number) => ({ lon: p.lon + (k * 60) / mLon(p.lat), lat: p.lat });
    const courtyard: Pt[][] = [[[-6, -5], [6, -5], [6, 5], [-6, 5]].reverse() as Pt[]];
    const odd: House[] = [
      { ...near(0), w: 10, d: 9, deg: 0, height: 22, id: 'tall' },
      { ...near(1), w: 40, d: 30, deg: 0, height: 8, id: 'big' },
      { ...near(2), w: 24, d: 22, deg: 0, height: 8, id: 'court', ring: [[-12, -11], [12, -11], [12, 11], [-12, 11]], holes: courtyard },
      { ...near(3), w: 10, d: 9, deg: 0, height: 8, id: 'raised', minHeight: 3 },
      { ...near(4), w: 10, d: 9, deg: 0, height: 8, id: 'sight' },
      { ...near(5), w: 4, d: 4, deg: 0, height: 3, id: 'shed' },
    ];
    const proj = at(p);
    const specs = specsOf(proj, odd);
    const [sx, sy] = proj.toLocal(odd[4].lon, odd[4].lat);
    const c = roofShapes(specs, { proj, satellite: seen(1), sights: [{ x: sx, y: sy }] });
    expect(specs.map((s) => !!s.roof)).toEqual([false, false, false, false, false, false]);
    expect(c).toMatchObject({ tall: 1, size: 2, outline: 1, raised: 1, sight: 1 });
    // a house like them but for that: pitched (with every roof around red, nearly all are)
    const plain = specsOf(proj, town(p.lat, p.lon + 0.01, 40, 2));
    roofShapes(plain, { proj, satellite: seen(1) });
    expect(pitchedShare(plain)).toBeGreaterThan(0.85);
  });

  it('lays the snow on the slopes: every roof face looks up enough for all of it, no wall does', () => {
    // all snow from a normal's height of 0.8 (`snowFragment`); a roof is 31° steep, its slopes' normals 0.86 high
    expect(snowFragment()).toContain('smoothstep(0.45, 0.80, vSnowUp)');
    const specs = specsOf(at(COLOGNE), town(COLOGNE.lat, COLOGNE.lon, 60, 4));
    roofShapes(specs, { proj: at(COLOGNE), satellite: seen(1) });
    const b = buildBuildings(specs, () => 0, 0, 1);
    const pos = b.geometry.getAttribute('position');
    const idx = b.geometry.getIndex()!.array;
    let slopes = 0;
    for (let k = 0; k < idx.length; k += 3) {
      const [a, c, d] = [idx[k], idx[k + 1], idx[k + 2]].map((i) => [pos.getX(i), pos.getY(i), pos.getZ(i)]);
      const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const nx = u[1] * v[2] - u[2] * v[1];
      const ny = u[2] * v[0] - u[0] * v[2];
      const nz = u[0] * v[1] - u[1] * v[0];
      const len = Math.hypot(nx, ny, nz);
      if (len < 1e-9) continue;
      const up = ny / len;
      // a wall stands (no snow); everything else faces the sky, fully white
      if (Math.abs(up) < 0.02) continue;
      expect(up).toBeGreaterThan(0.8);
      if (up < 0.99) slopes++;
    }
    expect(slopes).toBeGreaterThan(100);
  });

  it('costs at most 1.8 × the flat town’s triangles where every house is pitched, and 30 a pitched roof on average', () => {
    // houses of every kind of outline the town has: rectangles, Ls, many-cornered ones
    const houses = town(COLOGNE.lat, COLOGNE.lon, 300, 8);
    houses.forEach((h, k) => {
      if (k % 3 === 1) h.ring = [[-7, -5], [7, -5], [7, 1], [1, 1], [1, 6], [-7, 6]];
      // a front with two bays standing out a little, front and back
      if (k % 3 === 2) h.ring = [[-6, -5], [-2, -5], [-2, -5.4], [2, -5.4], [2, -5], [6, -5], [6, 5], [2, 5], [2, 5.4], [-2, 5.4], [-2, 5], [-6, 5]];
    });
    const proj = at(COLOGNE);
    const roofed = specsOf(proj, houses);
    const counts = roofShapes(roofed, { proj, satellite: seen(1) });
    const flat = buildBuildings(specsOf(proj, houses), () => 0, 0, 1);
    const built = buildBuildings(roofed, () => 0, 0, 1);
    expect(counts.pitched).toBeGreaterThan(200);
    // measured 11 December 2026: 6,000 flat; 9,680 with 292 pitched roofs of 7,388 triangles (25.3 a roof).
    // Before a roof was cut only where its creases run: 13,258, and 37.6 a roof.
    expect(built.triangles).toBeLessThanOrEqual(1.8 * flat.triangles);
    expect(built.roofTriangles / counts.pitched).toBeLessThanOrEqual(30);
  });
});

describe('what a pitched roof leaves as it was', () => {
  const proj = at(COLOGNE);
  const houses = town(COLOGNE.lat, COLOGNE.lon, 80, 12, 10);

  it('the outline and the height: collisions stand on the same footprint, the map’s height is the ridge', () => {
    const specs = specsOf(proj, houses);
    const before = specs.map((s) => JSON.stringify([s.poly, s.height, s.minHeight]));
    roofShapes(specs, { proj, satellite: seen(1) });
    expect(specs.filter((s) => s.roof).length).toBeGreaterThan(60);
    expect(specs.map((s) => JSON.stringify([s.poly, s.height, s.minHeight]))).toEqual(before);
    // the house does not grow: its highest point is the map's height
    const b = buildBuildings(specs, () => 0, 0, 1);
    b.geometry.computeBoundingBox();
    expect(b.geometry.boundingBox!.max.y).toBeLessThanOrEqual(10 + 1e-3);
  });

  it('the windows: a pitched house has those of its walls up to the eaves, as a flat one of that height', () => {
    const specs = specsOf(proj, houses);
    roofShapes(specs, { proj, satellite: seen(1) });
    const b = buildBuildings(specs, () => 0, 0, 1);
    const eaves = b.geometry.getAttribute('aEaves');
    // each house's eaves: under the ridge where pitched; where flat, none (a height above the top)
    const flatAt: BuildingSpec[] = [];
    specs.forEach((s, k) => {
      const e = eaves.getX(b.starts[k]);
      if (s.roof) {
        expect(e).toBeLessThan(10 - 0.3);
        expect(e).toBeGreaterThan(3);
      } else expect(e).toBeGreaterThanOrEqual(10); // none: the windows go up to the top
      flatAt.push({ ...s, roof: undefined, height: Math.min(e, s.height) });
    });
    // the windows' pattern of a pitched house is the one a flat house as high as its eaves gets
    styleWindows(b.geometry, [], proj.center.lat, proj.center.lon);
    const f = buildBuildings(flatAt, () => 0, 0, 1);
    styleWindows(f.geometry, [], proj.center.lat, proj.center.lon);
    const first = (g: typeof b.geometry, k: number, starts: Uint32Array) => {
      const a = g.getAttribute('aWinA');
      const v = starts[k];
      return [a.getX(v), a.getY(v), a.getZ(v), a.getW(v)].map((x) => x.toFixed(4)).join(',');
    };
    specs.forEach((_, k) => expect(first(b.geometry, k, b.starts)).toBe(first(f.geometry, k, f.starts)));
  });

  it('the painted ridge: only on flat lids, none on a roof pitched in its shape', () => {
    const specs = specsOf(proj, houses);
    roofShapes(specs, { proj, satellite: seen(1) });
    const b = buildBuildings(specs, () => 0, 0, 1);
    specs.forEach((s, k) => expect(b.pitched[k]).toBe(s.roof ? 1 : 0));
  });
});
