/**
 * Extruded buildings, merged into one mesh per tile to keep draw calls low (spec).
 * Each building stands on the terrain height at its lowest footprint corner.
 *
 * Vertical exaggeration applies to the terrain only: a vertex's scene y is
 *   y = (groundElevation - referenceElevation) * exaggeration + heightAboveGround
 * so we keep both terms per vertex and re-evaluate y when the slider moves
 * (or when the reference changes because the sea was flattened).
 */

import earcut from 'earcut';
import { BufferAttribute, BufferGeometry, Color } from 'three';
import { cleanRing } from '../export/stl';
import { pointInRing, ringBounds, signedArea, type Polygon, type Pt } from '../geo/polygon';
import { roofMesh, type RoofFrame, type RoofMesh } from '../geo/roof';

export interface BuildingSpec {
  poly: Polygon;
  /** to the top: the ridge, where the building has a pitched roof (the eaves are below it, the house does not grow) */
  height: number;
  minHeight: number;
  estimated: boolean;
  /** false where the height is a fallback; roof bumps in the elevation data can then tell it */
  heightKnown?: boolean;
  /** the tiles' number for the building it is (a piece of), where it has one */
  id?: string;
  /** the tile it stands in, and its outline as a whole (where `poly` is a piece of it): see `TileBuilding` */
  tile?: string;
  whole?: Polygon;
  /**
   * A pitched roof under `height` (`roofShapes.ts`), in the square's metres; flat without. The pieces of one
   * building share their whole building's roof, so a piece cut off by a passage or a square's edge closes on
   * the rest of it.
   */
  roof?: RoofFrame;
  /**
   * The height counts the floors under the roof (a floor count from the map, or a guess): a pitched roof then
   * goes on top of them, as the floors are. Unset where the height was measured (the map's height, the
   * elevation data's roofs): the roof stays under it.
   */
  floors?: boolean;
}

export interface BuildingsBuild {
  geometry: BufferGeometry;
  /** per vertex: ground elevation of its building (m above sea level) */
  ground: Float32Array;
  /** per vertex: height above the building's ground (m); also the `aHag` attribute */
  hag: Float32Array;
  /** per vertex: total height of the building it belongs to (m), for the colour ramp */
  buildingHeight: Float32Array;
  /** per building: ground elevation (m above sea level) */
  buildingGround: Float32Array;
  /** per building: first vertex; starts[count] is the vertex count (buildings own contiguous ranges) */
  starts: Uint32Array;
  /** per building: footprint bounds e0, n0, e1, n1 */
  bounds: Float32Array;
  count: number;
  estimatedCount: number;
  maxHeight: number;
  /** per building: 1 where its roof is pitched in its shape (not painted on: `tintBuildings`) */
  pitched: Uint8Array;
  /** Keep the same overlap offsets when a subset is rebuilt for a close view. */
  tops: Float32Array;
  /** triangles in the mesh, and of them in pitched roofs' slopes and gables (for the counts in the docs) */
  triangles: number;
  roofTriangles: number;
}

/** A building ready to mesh: its rings, the flat triangulation, and the pitched roof if it has one. */
interface Plan {
  rings: Pt[][];
  tris: number[];
  roof: RoofMesh | null;
}

function triangulate(rings: Pt[][]): number[] {
  const flat: number[] = [];
  const holeIdx: number[] = [];
  for (const ring of rings) {
    if (flat.length) holeIdx.push(flat.length / 2);
    for (const [x, y] of ring) flat.push(x, y);
  }
  return earcut(flat, holeIdx.length ? holeIdx : undefined, 2);
}

/** As Your Place's `plan`: a roof has to meet its walls point for point, so its rings are cleaned first. */
function plan(s: BuildingSpec): Plan {
  const rings = [s.poly.outer, ...s.poly.holes];
  if (s.roof) {
    // no repeated points, none on a straight wall: the roof's triangulation would skip them and leave gaps
    const outer = cleanRing(s.poly.outer);
    if (outer.length >= 3) {
      const clean = [outer, ...s.poly.holes.map((h) => cleanRing(h)).filter((h) => h.length >= 3)];
      const tris = triangulate(clean);
      if (tris.length) return { rings: clean, tris, roof: roofMesh(clean, tris, s.roof) };
    }
  }
  return { rings, tris: triangulate(rings), roof: null };
}

/** The eaves of a building with a pitched roof `rise` high under a top at `top`: never below its own floor. */
function eavesOf(top: number, bottom: number, rise: number): number {
  return Math.max(top - rise, bottom + 0.5);
}

/** how far apart two roofs at one height are set (m): too little to see, enough for the depth buffer */
export const ROOF_STEP_M = 0.15;

/**
 * The height each roof is drawn at. Two buildings that overlap with roofs at the same height (a
 * building and a part of it, two parts mapped over each other) drew their roofs in one plane, and
 * the graphics card then showed one or the other from frame to frame: a roof that flashed between
 * two colours as the camera moved. Each such roof is lifted a hair above the one it lies on.
 *
 * It must come out the same in every square that draws the building, else a roof moves up or down
 * a hair when the next square loads. So it is decided for whole buildings (`whole`), not for the
 * pieces drawn: the pieces of one, cut by a passage or by a square's edge, share its roof, and the
 * square's edge changes nothing. And in an order of their own, not the list's, which differs from
 * square to square: the larger building first, so the smaller one lying on it is lifted; then the
 * lower, then by the tiles' number. Areas are compared as they are, not rounded: another square's
 * metres scale both alike.
 */
export function roofTops(specs: BuildingSpec[]): Float32Array {
  // the buildings: pieces of one whole at one height are one (without `whole`, each piece is one)
  const owners = new Map<Polygon, Map<number, number>>();
  const groups: Array<{ outer: Pt[]; height: number; id: string; minHeight: number; first: number }> = [];
  const groupOf = specs.map((s, i) => {
    const owner = s.whole ?? s.poly;
    let byHeight = owners.get(owner);
    if (!byHeight) owners.set(owner, (byHeight = new Map()));
    let g = byHeight.get(s.height);
    if (g === undefined) {
      byHeight.set(s.height, (g = groups.length));
      groups.push({ outer: owner.outer, height: s.height, id: s.id ?? '', minHeight: s.minHeight, first: i });
    } else groups[g].minHeight = Math.min(groups[g].minHeight, s.minHeight);
    return g;
  });
  const boxes = groups.map((g) => ringBounds(g.outer));
  const areas = groups.map((g) => Math.abs(signedArea(g.outer)));
  const order = groups
    .map((_, i) => i)
    .sort((i, j) => {
      const [a, b] = [groups[i], groups[j]];
      return areas[j] - areas[i] || a.height - b.height || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) || a.minHeight - b.minHeight || a.first - b.first;
    });
  const lifted = new Float32Array(groups.length);
  const CELL = 64;
  const cells = new Map<number, number[]>();
  const key = (cx: number, cy: number) => (cx + 32768) * 65536 + (cy + 32768);
  for (const i of order) {
    const [x0, y0, x1, y1] = boxes[i];
    const near = new Set<number>();
    const c0 = Math.floor(x0 / CELL), c1 = Math.floor(x1 / CELL), r0 = Math.floor(y0 / CELL), r1 = Math.floor(y1 / CELL);
    for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) for (const j of cells.get(key(cx, cy)) ?? []) near.add(j);
    // only buildings whose boxes overlap by more than a hair: neighbours that just touch are left alone
    const over = [...near].filter((j) => {
      const b = boxes[j];
      return Math.min(x1, b[2]) - Math.max(x0, b[0]) > 0.3 && Math.min(y1, b[3]) - Math.max(y0, b[1]) > 0.3;
    });
    let top = groups[i].height;
    for (let tries = 0; tries < 8 && over.some((j) => Math.abs(lifted[j] - top) < ROOF_STEP_M * 0.6); tries++) top += ROOF_STEP_M;
    lifted[i] = top;
    for (let cx = c0; cx <= c1; cx++)
      for (let cy = r0; cy <= r1; cy++) {
        const list = cells.get(key(cx, cy));
        if (list) list.push(i);
        else cells.set(key(cx, cy), [i]);
      }
  }
  const tops = new Float32Array(specs.length);
  specs.forEach((_, i) => (tops[i] = lifted[groupOf[i]]));
  return tops;
}

export function buildBuildings(specs: BuildingSpec[], groundElevation: (poly: Polygon) => number, refElev: number, ex: number, tops = roofTops(specs)): BuildingsBuild {
  return attachBuildingBuffers(buildBuildingBuffers(specs, groundElevation, refElev, ex, tops));
}

/** The CPU half of building construction. Only scalar values and fresh typed arrays
 * leave this function, so the same path can run in a module worker. */
export function buildBuildingBuffers(specs: BuildingSpec[], groundElevation: (poly: Polygon) => number,
    refElev: number, ex: number, tops: Float32Array) {
  // pass 1: triangulate roofs and count
  const plans: Plan[] = [];
  let vCount = 0;
  let iCount = 0;
  for (const s of specs) {
    const p = plan(s);
    plans.push(p);
    const r = p.rings.reduce((a, ring) => a + ring.length, 0);
    if (p.roof) {
      // each wall is a fan up to the points along its top; each roof triangle has its own corners
      let along = 0;
      for (const ring of p.roof.tops) for (const edge of ring) along += edge.length;
      vCount += r * 2 + along + p.roof.tris.length;
      iCount += along * 3 + p.roof.tris.length;
    } else {
      vCount += r * 4 + r;
      iCount += r * 6 + p.tris.length;
    }
    if (s.minHeight > 0.5) {
      vCount += r;
      iCount += p.tris.length;
    }
  }

  const pos = new Float32Array(vCount * 3);
  const nrm = new Float32Array(vCount * 3);
  const ground = new Float32Array(vCount);
  const hag = new Float32Array(vCount);
  const bh = new Float32Array(vCount);
  // A painted slope stores its axis and centre. A real slope has no
  // painted axis, so w can hold its eaves without another vertex attribute.
  const ridge = new Float32Array(vCount * 4);
  const buildingGround = new Float32Array(specs.length);
  const starts = new Uint32Array(specs.length + 1);
  const bounds = new Float32Array(specs.length * 4);
  const pitched = new Uint8Array(specs.length);
  const index = new Uint32Array(iCount);
  let v = 0;
  let ii = 0;
  let maxHeight = 0;
  let estimatedCount = 0;
  let roofTriangles = 0;

  const put = (e: number, n: number, g: number, h: number, height: number, nx: number, ny: number, nz: number) => {
    pos[v * 3] = e;
    pos[v * 3 + 1] = (g - refElev) * ex + h;
    pos[v * 3 + 2] = -n;
    nrm[v * 3] = nx;
    nrm[v * 3 + 1] = ny;
    nrm[v * 3 + 2] = nz;
    ground[v] = g;
    hag[v] = h;
    bh[v] = height;
    return v++;
  };

  specs.forEach((s, bi) => {
    const g = groundElevation(s.poly);
    buildingGround[bi] = g;
    starts[bi] = v;
    bounds.set(ringBounds(s.poly.outer), bi * 4);
    const top = tops[bi];
    const bottom = s.minHeight > 0.5 ? s.minHeight : -1.5; // sink slightly so no seam shows on flat ground
    maxHeight = Math.max(maxHeight, top + (s.floors && s.roof ? s.roof.rise : 0));
    if (s.estimated) estimatedCount++;
    const { rings, tris: t, roof } = plans[bi];
    // with a pitched roof the walls end at the eaves and rise along the gables: the ridge at the top, so the
    // house is as tall as the map says (a piece raised over a passage keeps at least half a metre of wall)
    // where the height counts floors, the walls keep it and the roof sits on them
    const eaves = roof && s.roof ? (s.floors ? top : eavesOf(top, s.minHeight > 0.5 ? s.minHeight : 0, s.roof.rise)) : 1e4;
    if (roof) pitched[bi] = 1;
    const first = v;

    // walls (outer CCW, holes CW → interior on the left, outward normal on the right)
    rings.forEach((ring, ri) => {
      const n = ring.length;
      for (let k = 0; k < n; k++) {
        const [ae, an] = ring[k];
        const [be, bn] = ring[(k + 1) % n];
        const de = be - ae;
        const dn = bn - an;
        const len = Math.hypot(de, dn) || 1;
        const nx = dn / len;
        const nz = de / len;
        const a0 = put(ae, an, g, bottom, top, nx, 0, nz);
        const b0 = put(be, bn, g, bottom, top, nx, 0, nz);
        if (roof) {
          // the wall's top from the edge's end back to its start, then a fan from the first corner
          const along = roof.tops[ri][k];
          for (let c = along.length - 1; c >= 0; c--) {
            const p = along[c];
            put(roof.xy[p * 2], roof.xy[p * 2 + 1], g, eaves + roof.rise[p], top, nx, 0, nz);
          }
          for (let c = 1; c <= along.length; c++) {
            index[ii++] = a0; index[ii++] = a0 + c; index[ii++] = a0 + c + 1;
          }
          // the triangles above the eaves: a gable's
          roofTriangles += along.length - 1;
          continue;
        }
        const b1 = put(be, bn, g, top, top, nx, 0, nz);
        const a1 = put(ae, an, g, top, top, nx, 0, nz);
        index[ii++] = a0; index[ii++] = b0; index[ii++] = b1;
        index[ii++] = a0; index[ii++] = b1; index[ii++] = a1;
      }
    });

    // roof (and underside for raised parts such as overhangs and bridges)
    const flatPts = rings.flat();
    if (roof) {
      const { xy, rise, tris } = roof;
      for (let k = 0; k < tris.length; k += 3) {
        const [p, q, r] = [tris[k], tris[k + 1], tris[k + 2]];
        // the face's own normal, in scene axes (east, up, south): each slope is lit as one plane
        const ux = xy[q * 2] - xy[p * 2];
        const uy = rise[q] - rise[p];
        const uz = xy[p * 2 + 1] - xy[q * 2 + 1];
        const wx = xy[r * 2] - xy[p * 2];
        const wy = rise[r] - rise[p];
        const wz = xy[p * 2 + 1] - xy[r * 2 + 1];
        let nx = uy * wz - uz * wy;
        let ny = uz * wx - ux * wz;
        let nz = ux * wy - uy * wx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        for (const c of [p, q, r]) index[ii++] = put(xy[c * 2], xy[c * 2 + 1], g, eaves + rise[c], top, nx, ny, nz);
      }
      roofTriangles += tris.length / 3;
    } else {
      const roofStart = v;
      for (const [e, n] of flatPts) put(e, n, g, top, top, 0, 1, 0);
      for (let k = 0; k < t.length; k += 3) {
        const [p, q, r] = [t[k], t[k + 1], t[k + 2]];
        const ccw = cross2(flatPts[p], flatPts[q], flatPts[r]) > 0;
        if (ccw) {
          index[ii++] = roofStart + p; index[ii++] = roofStart + q; index[ii++] = roofStart + r;
        } else {
          index[ii++] = roofStart + p; index[ii++] = roofStart + r; index[ii++] = roofStart + q;
        }
      }
    }
    if (s.minHeight > 0.5) {
      const underStart = v;
      for (const [e, n] of flatPts) put(e, n, g, s.minHeight, top, 0, -1, 0);
      for (let k = 0; k < t.length; k += 3) {
        const [p, q, r] = [t[k], t[k + 1], t[k + 2]];
        const ccw = cross2(flatPts[p], flatPts[q], flatPts[r]) > 0;
        if (ccw) {
          index[ii++] = underStart + p; index[ii++] = underStart + r; index[ii++] = underStart + q;
        } else {
          index[ii++] = underStart + p; index[ii++] = underStart + q; index[ii++] = underStart + r;
        }
      }
    }
    if (roof) for (let k = first; k < v; k++) ridge[k * 4 + 3] = eaves;
  });

  starts[specs.length] = v;
  // Walk it 3D: each vertex knows the middle of its building's footprint (scene x, z), so a
  // building appears whole once that spot is revealed
  const foot = new Float32Array(vCount * 2);
  for (let bi = 0; bi < specs.length; bi++) {
    const x = (bounds[bi * 4] + bounds[bi * 4 + 2]) / 2;
    const z = -(bounds[bi * 4 + 1] + bounds[bi * 4 + 3]) / 2;
    for (let k = starts[bi]; k < starts[bi + 1]; k++) {
      foot[k * 2] = x;
      foot[k * 2 + 1] = z;
    }
  }
  return { pos, nrm, ridge, foot, index, tops, ground, hag, buildingHeight: bh, buildingGround, starts,
    bounds, count: specs.length, estimatedCount, maxHeight, pitched, triangles: iCount / 3, roofTriangles };
}

export type BuildingBuffers = ReturnType<typeof buildBuildingBuffers>;

export function attachBuildingBuffers(buffers: BuildingBuffers): BuildingsBuild {
  const { pos, nrm, ridge, foot, index, ...data } = buffers;
  const { hag } = data;
  const vCount = hag.length;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new BufferAttribute(nrm, 3));
  geometry.setAttribute('aHag', new BufferAttribute(hag, 1));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(vCount * 3).fill(1), 3));
  geometry.setAttribute('aRidge', new BufferAttribute(ridge, 4));
  geometry.setAttribute('aFoot', new BufferAttribute(foot, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.computeBoundingSphere();
  return { geometry, ...data };
}

/** The building a vertex belongs to (e.g. from a raycast hit's face). */
export function buildingOfVertex(b: BuildingsBuild, vertex: number): number {
  let lo = 0;
  let hi = b.count - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (b.starts[mid] <= vertex) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Every building whose footprint contains the point (a house and its parts can overlap). */
export function buildingsAt(b: BuildingsBuild, specs: BuildingSpec[], pt: Pt): number[] {
  const [e, n] = pt;
  const out: number[] = [];
  for (let i = 0; i < b.count; i++) {
    const k = i * 4;
    if (e < b.bounds[k] || n < b.bounds[k + 1] || e > b.bounds[k + 2] || n > b.bounds[k + 3]) continue;
    const { outer, holes } = specs[i].poly;
    if (pointInRing(pt, outer) && !holes.some((h) => pointInRing(pt, h))) out.push(i);
  }
  return out;
}

function cross2(a: [number, number], b: [number, number], c: [number, number]): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

export function setBuildingsExaggeration(b: BuildingsBuild, ex: number, refElev: number): void {
  const pos = b.geometry.getAttribute('position') as BufferAttribute;
  const arr = pos.array as Float32Array;
  for (let v = 0; v < b.ground.length; v++) arr[v * 3 + 1] = (b.ground[v] - refElev) * ex + b.hag[v];
  pos.needsUpdate = true;
  b.geometry.computeBoundingSphere();
}

// ---------------------------------------------------------------- colour

/** Height ramp (viridis stops: colour-blind safe, monotonic lightness). */
/**
 * Height colours: yellow through orange and magenta to deep indigo (matplotlib's plasma, from
 * light to dark). No greens or light blues, so buildings never look like parks or water.
 */
export const HEIGHT_RAMP: Array<[number, string]> = [
  [0, '#f0f921'],
  [10, '#f89540'],
  [20, '#cc4778'],
  [40, '#9c179e'],
  [80, '#5c01a6'],
  [160, '#0d0887'],
];

/** One colour for every building: white, and three that stand apart from roads, parks and water. */
export const BUILDING_COLOURS = {
  white: '#f7f5f0',
  grey: '#a7a39b',
  sand: '#d9bd8c',
  dark: '#56524d',
} as const;

const rampColors = /* @__PURE__ */ HEIGHT_RAMP.map(([h, c]) => [h, new Color(c)] as const);

export function rampColor(h: number, out = new Color()): Color {
  if (h <= rampColors[0][0]) return out.copy(rampColors[0][1]);
  for (let k = 1; k < rampColors.length; k++) {
    const [h1, c1] = rampColors[k];
    if (h <= h1) {
      const [h0, c0] = rampColors[k - 1];
      return out.copy(c0).lerp(c1, (h - h0) / (h1 - h0));
    }
  }
  return out.copy(rampColors[rampColors.length - 1][1]);
}

export function applyBuildingStyle(b: BuildingsBuild, style: keyof typeof BUILDING_COLOURS | 'ramp'): void {
  // a style's roofs are flat: a tint may make them pitched again
  const ridge = b.geometry.getAttribute('aRidge') as BufferAttribute | undefined;
  if (ridge) {
    const data = ridge.array as Float32Array;
    if (!b.roofTriangles) data.fill(0);
    else for (let i = 0; i < b.count; i++) {
      if (!b.pitched[i]) data.fill(0, b.starts[i] * 4, b.starts[i+1] * 4);
    }
    ridge.needsUpdate = true;
  }
  const col = b.geometry.getAttribute('color') as BufferAttribute;
  const arr = col.array as Float32Array;
  const c = new Color();
  const solid = style === 'ramp' ? null : new Color(BUILDING_COLOURS[style]);
  let lastH = -1;
  for (let v = 0; v < b.buildingHeight.length; v++) {
    const h = b.buildingHeight[v];
    if (solid) c.copy(solid);
    else if (h !== lastH) rampColor(h, c);
    lastH = solid ? -1 : h;
    arr[v * 3] = c.r;
    arr[v * 3 + 1] = c.g;
    arr[v * 3 + 2] = c.b;
  }
  col.needsUpdate = true;
}

/** Paint whole buildings in one colour, on top of the current style (the pinned house). */
export function paintBuildings(b: BuildingsBuild, indices: number[], color: Color): void {
  const col = b.geometry.getAttribute('color') as BufferAttribute;
  const arr = col.array as Float32Array;
  for (const i of indices) {
    for (let v = b.starts[i]; v < b.starts[i + 1]; v++) {
      arr[v * 3] = color.r;
      arr[v * 3 + 1] = color.g;
      arr[v * 3 + 2] = color.b;
    }
  }
  col.needsUpdate = true;
}

/**
 * Colour each building by a data layer: `colourAt` gets the middle of its footprint (metres E, N)
 * and the building as it was built (`specs`, the list `b` was built from), and gives a colour, or
 * null to keep the style's. It is handed the building itself, not a place in a list: asked by an
 * index into another list (the buildings before passages were cut), every building after the first
 * one cut in pieces took another's colour, and a different one in the next square.
 * A building can also have two colours (`BuildingTint`): its roof, the faces looking up, and the rest;
 * and a pitched roof, its two slopes in two tones (`roofRidge`; the shader in `materials.ts`).
 */
export function tintBuildings(b: BuildingsBuild, specs: readonly BuildingSpec[], colourAt: (e: number, n: number, building: BuildingSpec) => BuildingTint): void {
  const col = b.geometry.getAttribute('color') as BufferAttribute;
  const arr = col.array as Float32Array;
  const nrm = b.geometry.getAttribute('normal') as BufferAttribute;
  const ridgeAttr = b.geometry.getAttribute('aRidge') as BufferAttribute | undefined;
  const ridges = ridgeAttr?.array as Float32Array | undefined;
  for (let i = 0; i < b.count; i++) {
    const t = colourAt((b.bounds[i * 4] + b.bounds[i * 4 + 2]) / 2, (b.bounds[i * 4 + 1] + b.bounds[i * 4 + 3]) / 2, specs[i]);
    if (!t) continue;
    const two = t instanceof Color ? null : t;
    // the ridge in the scene's x, z (x east, z south): across it, towards the sun, and a point on it
    // (painted only on a flat lid: a roof pitched in its shape has its slopes, lit by the sun)
    const r = two?.pitched && !b.pitched[i] ? roofRidge((specs[i].whole ?? specs[i].poly).outer) : null;
    for (let v = b.starts[i]; v < b.starts[i + 1]; v++) {
      const up = nrm.getY(v) > 0.5;
      const c = two ? (up ? two.roof : two.walls) : (t as Color);
      arr[v * 3] = c.r;
      arr[v * 3 + 1] = c.g;
      arr[v * 3 + 2] = c.b;
      if (ridges && !b.pitched[i]) ridges.set(r && up ? [r.ax, -r.ay, r.x, -r.y] : [0, 0, 0, 0], v * 4);
    }
  }
  col.needsUpdate = true;
  if (ridgeAttr) ridgeAttr.needsUpdate = true;
}

/**
 * A building's colour from a data layer: one, or its roof and its walls apart, and the roof pitched
 * (two slopes, the one towards the sun lighter); null keeps the style's.
 */
export type BuildingTint = Color | { walls: Color; roof: Color; pitched?: boolean } | null;

/** Where the sun is, seen from a building (east, north): north-west, as `Game` places it. */
export const SUN_SIDE: Pt = [-Math.SQRT1_2, Math.SQRT1_2];

/**
 * A pitched roof's ridge over a footprint: along the long side of the smallest rectangle around it,
 * through that rectangle's middle (`x`, `y`, metres east and north), and the way across it (`ax`,
 * `ay`, a unit vector) that points to the slope facing the sun. From above, two tones of one colour
 * read as a roof: a box with one flat colour does not.
 */
export function roofRidge(outer: readonly Pt[]): { x: number; y: number; ax: number; ay: number } {
  // the smallest rectangle lies along one of the outline's edges
  let best = { area: Infinity, ux: 1, uy: 0, lo: 0, hi: 0, lo2: 0, hi2: 0 };
  for (let i = 0; i < outer.length; i++) {
    const [x0, y0] = outer[i];
    const [x1, y1] = outer[(i + 1) % outer.length];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 0.5) continue;
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    let lo = Infinity, hi = -Infinity, lo2 = Infinity, hi2 = -Infinity;
    for (const [x, y] of outer) {
      const a = x * ux + y * uy;
      const b = -x * uy + y * ux;
      lo = Math.min(lo, a);
      hi = Math.max(hi, a);
      lo2 = Math.min(lo2, b);
      hi2 = Math.max(hi2, b);
    }
    const area = (hi - lo) * (hi2 - lo2);
    // only a clearly smaller one: each square's metres stretch east and north a hair differently, which
    // must not tip two nearly as small (the outline's own order, the same everywhere, decides those)
    if (area < best.area * 0.995) best = { area, ux, uy, lo, hi, lo2, hi2 };
  }
  const { ux, uy, lo, hi, lo2, hi2 } = best;
  const ma = (lo + hi) / 2;
  const mb = (lo2 + hi2) / 2;
  const x = ma * ux - mb * uy;
  const y = ma * uy + mb * ux;
  // the ridge runs along the longer side (along the edge, unless the other side is clearly longer):
  // across it is the other way
  let [ax, ay] = hi - lo >= (hi2 - lo2) * 0.99 ? [-uy, ux] : [ux, uy];
  if (ax * SUN_SIDE[0] + ay * SUN_SIDE[1] < 0) [ax, ay] = [-ax, -ay];
  return { x, y, ax, ay };
}
