/**
 * Roads as flat ribbons lying on the terrain. The ground texture has them too, but from as
 * close as the game's camera its pixels show; the ribbons keep kerbs and lane dashes sharp.
 */

import { addSurface, RELIEF } from './surfaceDetail';
import { BoxGeometry, BufferAttribute, BufferGeometry, DoubleSide, Group, type Material, Mesh, MeshStandardMaterial, type Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Pt } from '../geo/polygon';
import { PALETTE } from '../scene/overlay';
import type { RoadLine, RoadNet } from './roads';
import { deckWidth, overWaterRuns } from './river';
import { PORTAL_M } from './tunnels';

export { RELIEF };

/** Give a mesh's surface the leaning normals that make its slopes show (y is up). */
export function showRelief(geo: BufferGeometry): void {
  const nor = geo.getAttribute('normal') as BufferAttribute | undefined;
  if (!nor) return;
  const a = nor.array as Float32Array;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i] * RELIEF;
    const z = a[i + 2] * RELIEF;
    const l = Math.hypot(x, a[i + 1], z) || 1;
    a[i] = x / l;
    a[i + 1] /= l;
    a[i + 2] = z / l;
  }
  nor.needsUpdate = true;
}

/** Ribbons bend with the ground at least this often (m). */
const STEP_M = 5;
/** Wide ribbons bend across their width too, in pieces no wider than this (m). */
const ACROSS_M = 5;

/**
 * A normal for every corner, from the triangles around it, always facing up whichever way the
 * ribbon's line runs. Plain arrays: the library's own routine took a third of the time to lay a
 * square's streets.
 */
function upNormals(pos: number[], idx: number[]): Float32Array {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3;
    const b = idx[i + 1] * 3;
    const c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a];
    const uy = pos[b + 1] - pos[a + 1];
    const uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a];
    const vy = pos[c + 1] - pos[a + 1];
    const vz = pos[c + 2] - pos[a + 2];
    let x = uy * vz - uz * vy;
    let y = uz * vx - ux * vz;
    let z = ux * vy - uy * vx;
    if (y < 0) {
      x = -x;
      y = -y;
      z = -z;
    }
    n[a] += x;
    n[a + 1] += y;
    n[a + 2] += z;
    n[b] += x;
    n[b + 1] += y;
    n[b + 2] += z;
    n[c] += x;
    n[c + 1] += y;
    n[c + 2] += z;
  }
  for (let i = 0; i < n.length; i += 3) {
    // lean further than the ground does, as the ground's own shading is made to (see `showRelief`)
    const flat = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] *= RELIEF;
    n[i + 2] *= RELIEF;
    n[i + 1] = Math.max(n[i + 1], flat * 0.05);
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]);
    if (l > 0) {
      n[i] /= l;
      n[i + 1] /= l;
      n[i + 2] /= l;
    } else n[i + 1] = 1;
  }
  return n;
}

/**
 * Draw a flat thing on the ground as if it were a little nearer the camera than it is, without
 * moving it. A ribbon bends every few metres and the ground between can rise a touch above it;
 * this keeps the ground from showing through. Less than the height of anything that stands on a
 * street, so cars, people and signs still cover the road.
 */
export function drawnOverGround(mat: Material, metres = 0.3): void {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${metres.toFixed(2)}, 0.0));
gl_Position.z = nearer.z / nearer.w * gl_Position.w;`,
    );
  };
  mat.customProgramCacheKey = () => `over-ground-${metres}`;
}

/** Above every road layer (1 to 9): what is drawn with it comes after the roads. */
export const OVER_ROADS = 10;

/**
 * Draw this after the roads. The ribbons lie a little above the ground, are drawn as if nearer
 * still (`drawnOverGround`) and keep no depth, so a road drawn after a car paints over its wheels
 * and the bottom of its body. A car drawn after the roads covers the road where it stands.
 */
export function drawnAfterRoads(obj: Object3D): void {
  obj.traverse((o) => {
    o.renderOrder = OVER_ROADS;
  });
}

export function wearWeight(l: RoadLine, net: RoadNet) {
  const crossings = l.joins.filter(j => net.lines[j.line].drive);
  const buffer = (width: number) => width / 2 + STEP_M;
  const start = buffer(Math.max(l.w, ...l.ends[0].map(c => net.lines[c.line].w)));
  const end = buffer(Math.max(l.w, ...l.ends[1].map(c => net.lines[c.line].w)));
  let first = 0;
  return (s: number) => {
    let d = Math.min(s - start, l.len - s - end);
    while (first < crossings.length && crossings[first].s < s - 45) first++;
    for (let k = first; k < crossings.length && crossings[k].s <= s + 45; k++) {
      const j = crossings[k];
      d = Math.min(d, Math.abs(s - j.s) - buffer(net.lines[j.line].w));
    }
    return Math.max(0, Math.min(1, d / 6));
  };
}

export class Strip {
  private readonly paving?: number[];

  private readonly widths?: number[];

  private readonly wear?: number[];

  constructor(paved = false, town = false, asphalt = false) {
    if (asphalt) this.wear = [];
    if (paved && town) this.widths = [];
    if (paved) this.paving = [];
  }

  private readonly pos: number[] = [];
  private readonly idx: number[] = [];

  /** A ribbon along `pts`, `width` wide, `lift` above the ground. */
  add(pts: Pt[], width: number, lift: number, groundY: (x: number, y: number) => number, clear?: (s: number) => number): void {
    const p: Pt[] = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP_M));
      for (let k = 1; k <= n; k++) p.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
    const hw = width / 2;
    const cols = Math.max(1, Math.ceil(width / ACROSS_M));
    let along = 0;
    const base = this.pos.length / 3;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)];
      const b = p[Math.min(p.length - 1, i + 1)];
      const c = p[i];
      // the corner's normal: the average of the two sides, stretched so the ribbon keeps its width
      let n0x = -(c[1] - a[1]);
      let n0y = c[0] - a[0];
      let n1x = -(b[1] - c[1]);
      let n1y = b[0] - c[0];
      const l0 = Math.hypot(n0x, n0y);
      const l1 = Math.hypot(n1x, n1y);
      along += l0;
      const weight = clear ? Math.round(255 * clear(along)) : 0;
      if (l0 > 1e-6) {
        n0x /= l0;
        n0y /= l0;
      }
      if (l1 > 1e-6) {
        n1x /= l1;
        n1y /= l1;
      }
      if (l0 <= 1e-6) [n0x, n0y] = [n1x, n1y];
      if (l1 <= 1e-6) [n1x, n1y] = [n0x, n0y];
      let nx = n0x + n1x;
      let ny = n0y + n1y;
      const l = Math.hypot(nx, ny);
      if (l < 1e-6) [nx, ny] = [n0x, n0y];
      else {
        nx /= l;
        ny /= l;
      }
      const m = Math.min(1.8, 1 / Math.max(0.2, nx * n0x + ny * n0y));
      for (let k = 0; k <= cols; k++) {
        const s = 1 - (2 * k) / cols;
        const x = c[0] + nx * hw * m * s;
        const y = c[1] + ny * hw * m * s;
        this.pos.push(x, groundY(x, y) + lift, -y);
        // Metres along the road and across its entire width.
        this.wear?.push(Math.round(127.5 * (1 - s)), Math.min(255, Math.round(width * 4)), weight);
        this.paving?.push(along, hw * (1 - s));
        this.widths?.push(Math.round(width * 2));
      }
      if (i > 0) {
        const row = cols + 1;
        for (let k = 0; k < cols; k++) {
          const v = base + i * row + k;
          this.idx.push(v - row, v - row + 1, v, v - row + 1, v + 1, v);
        }
      }
    }
  }

  /** A flat round patch on the ground: the end of a street that leads nowhere further. */
  disc(x: number, y: number, r: number, lift: number, groundY: (x: number, y: number) => number): void {
    const base = this.pos.length / 3;
    this.pos.push(x, groundY(x, y) + lift, -y);
    this.paving?.push(x, y);
    this.widths?.push(0); this.wear?.push(0, 0, 0);
    const N = 10;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      this.pos.push(px, groundY(px, py) + lift, -py);
      this.paving?.push(px, py);
      this.widths?.push(0); this.wear?.push(0, 0, 0);
    }
    for (let i = 0; i < N; i++) this.idx.push(base, base + 1 + i, base + 1 + ((i + 1) % N));
  }

  /** The ribbon as plain geometry, for a caller with its own material. */
  geometry(): BufferGeometry {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(Float32Array.from(this.pos), 3));
    geo.setIndex(new BufferAttribute(Uint32Array.from(this.idx), 1));
    return geo;
  }

  /** `layer`: ribbons with a higher number are drawn over those with a lower one. */
  mesh(colour: string, layer: number): Mesh<BufferGeometry, MeshStandardMaterial> {
    const geo = this.geometry();
    if (this.wear) geo.setAttribute('aWear', new BufferAttribute(Uint8Array.from(this.wear), 3));
    if (this.widths) geo.setAttribute('aStripWidth', new BufferAttribute(Uint8Array.from(this.widths), 1));
    if (this.paving) geo.setAttribute('uv', new BufferAttribute(Float32Array.from(this.paving), 2));
    geo.setAttribute('normal', new BufferAttribute(upNormals(this.pos, this.idx), 3));
    const mat = new MeshStandardMaterial({ color: colour, roughness: 0.95, metalness: 0, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: false });
    drawnOverGround(mat);
    const mesh = new Mesh(geo, mat);
    // ribbons don't hide one another by height: where streets cross on a slope the kerb of one
    // would cut through the surface of the other. They are drawn in a fixed order instead.
    mesh.renderOrder = layer;
    mesh.receiveShadow = true;
    return mesh;
  }
}

/** The point `s` metres along a line. */
function at(l: RoadLine, s: number): Pt {
  let i = 0;
  while (i < l.pts.length - 2 && l.cum[i + 1] < s) i++;
  const t = (s - l.cum[i]) / Math.max(1e-6, l.cum[i + 1] - l.cum[i]);
  return [l.pts[i][0] + (l.pts[i + 1][0] - l.pts[i][0]) * t, l.pts[i][1] + (l.pts[i + 1][1] - l.pts[i][1]) * t];
}

/** Pieces of a line: `on` metres drawn, `off` metres left out. */
/** Whether most of a line lies over open water. */
function overWater(l: RoadLine, wet: (x: number, y: number) => boolean): boolean {
  let n = 0;
  let w = 0;
  for (let i = 0; i + 1 < l.pts.length; i++) {
    n++;
    if (wet((l.pts[i][0] + l.pts[i + 1][0]) / 2, (l.pts[i][1] + l.pts[i + 1][1]) / 2)) w++;
  }
  return n > 0 && w / n > 0.5;
}

function dashes(l: RoadLine, on: number, off: number): Pt[][] {
  const out: Pt[][] = [];
  const at = (s: number): Pt => {
    let i = 0;
    while (i < l.pts.length - 2 && l.cum[i + 1] < s) i++;
    const t = (s - l.cum[i]) / Math.max(1e-6, l.cum[i + 1] - l.cum[i]);
    return [l.pts[i][0] + (l.pts[i + 1][0] - l.pts[i][0]) * t, l.pts[i][1] + (l.pts[i + 1][1] - l.pts[i][1]) * t];
  };
  for (let s = off / 2; s + on < l.len; s += on + off) out.push([at(s), at(s + on)]);
  return out;
}

/** A line moved `d` metres to its left (negative: right), for one rail of a track. */
function beside(pts: Pt[], d: number): Pt[] {
  return pts.map((c, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [c[0] - ((b[1] - a[1]) / l) * d, c[1] + ((b[0] - a[0]) / l) * d];
  });
}

/** `pause` is awaited halfway, so the caller can let a frame through. */
/**
 * `wet` says whether a spot is open water: a footpath across it is a jetty or a floating dock, drawn
 * as boards on the water instead of a path on the ground.
 */
/**
 * `river` says whether a spot is in the water cut out of the ground (`river.ts`): a bridge gets a
 * deck wider than its street where it crosses it.
 */
export async function buildRoadMeshes(
  net: RoadNet,
  groundY: (x: number, y: number) => number,
  pause: () => Promise<void>,
  wet: (x: number, y: number) => boolean = () => false,
  river: (x: number, y: number) => boolean = () => false,
  surfaces = false,
  town = false,
  wear = false,
): Promise<Group> {
  const kerb = new Strip(surfaces, town);
  const fill = new Strip(false, false, surfaces && wear);
  const path = new Strip();
  const paint = new Strip();
  const rails = new Strip();
  // a railway: a bed of gravel, sleepers across it, two rails
  const bed = new Strip();
  const sleepers = new Strip();
  // a tram's track lies in the street: a darker band with two rails
  const groove = new Strip();
  const deck = new Strip();
  const stairs = new Strip();
  const treads = new Strip();
  const arrows = new Strip();
  // a tunnel: a dark mouth and a concrete lip at each portal (its dashed edges only while you drive in it, `boreEdges`)
  // a tunnel's portal: the road goes on in under a concrete hood (`portalBoxes`), with the dark of the
  // opening showing in front of its edge
  const shade = SHADES.map(() => new Strip());
  const concrete: BufferGeometry[] = [];
  const earth: BufferGeometry[] = [];
  const dark: BufferGeometry[] = [];
  const faces: Face[] = [];
  // jetties and floating docks: boards, with a seam between them every metre
  const boards = new Strip();
  const seams = new Strip();
  // in a big station the sleepers are spaced out, to keep the square quick to build
  const trackM = net.lines.reduce((a, l) => a + (l.train ? l.len : 0), 0);
  const gap = trackM > 20000 ? 1.9 : 0.8;
  for (const l of net.lines) {
    if (l.tunnel) {
      // one that leads nowhere the game can go (`RoadNet.markTunnels`) isn't drawn
      if (!l.drive) continue;
      const edge = Math.max(l.w / 2, 3) + 0.6;
      // from mouth to mouth: the metres before a mouth lie in the open, drawn as the street they are
      const [m0, m1] = [l.portal[0] ? l.mouth[0] : 0, l.portal[1] ? l.mouth[1] : 0];
      for (const e of [0, 1] as const) {
        if (m0 > 0 || m1 > 0) {
          const open: Pt[] = [];
          const [a, b] = e ? [l.len - m1, l.len] : [0, m0];
          if (b - a > 0.5) {
            for (let k = 0; k <= 4; k++) open.push(at(l, a + ((b - a) * k) / 4));
            kerb.add(open, l.w + 4, 0.07, groundY);
            fill.add(open, l.w, 0.12, groundY);
          }
        }
        if (!l.portal[e]) continue;
        const from = e ? l.len - m1 : m0;
        const reach = Math.min(PORTAL_M * 0.75, l.len - m0 - m1);
        if (reach < 1) continue;
        // the street runs on in only as far as the portal's face; past it the hill covers the tunnel
        const hood = Math.min(HOOD_AT, reach * 0.6);
        const inTo = (m: number): Pt => at(l, e ? from - m : from + m);
        const pts: Pt[] = [];
        for (let k = 0; k <= 4; k++) pts.push(inTo(((hood + 0.6) * k) / 4));
        fill.add(pts, l.w, 0.12, groundY);
        // darker and darker towards the opening, as if the road went down into the shade
        for (let k = 0; k < SHADES.length; k++) shade[k].add([inTo((hood * k) / SHADES.length), inTo(k === SHADES.length - 1 ? hood + 0.6 : (hood * (k + 1)) / SHADES.length)], l.w + 0.4, 0.14 + k * 0.005, groundY);
        const [ax, ay] = pts[0];
        const [bx, by] = inTo(hood);
        const d = Math.hypot(bx - ax, by - ay) || 1;
        const [hx, hy] = [(bx - ax) / d, (by - ay) / d];
        faces.push({ x: bx, y: by, hx, hy, half: edge, wall: hood });
      }
      continue;
    }
    // a bridge over the water: a deck under the street, as wide as its parapets (`bridgeMesh`)
    if (l.bridge && !l.tram && !l.train) for (const run of overWaterRuns(l.pts, river)) deck.add(run, deckWidth(l), 0.03, groundY);
    if (l.tram || l.train) {
      const gauge = l.train ? 0.78 : 0.72;
      // over water a track lies on a bridge: a deck wide enough to close up with the track beside it
      if (l.bridge) deck.add(l.pts, l.train ? 13 : 6, 0.02, groundY);
      if (l.train) {
        bed.add(l.pts, 3.6, 0.04, groundY);
        for (const d of dashes(l, 0.34, gap)) sleepers.add(d, 2.7, 0.06, groundY);
      } else groove.add(l.pts, 2, 0.14, groundY);
      rails.add(beside(l.pts, gauge), 0.22, 0.18, groundY);
      rails.add(beside(l.pts, -gauge), 0.22, 0.18, groundY);
      continue;
    }
    if (l.steps) {
      // a stairway: a pale strip with a tread every step, plainly not for cars
      stairs.add(l.pts, 3, 0.05, groundY);
      for (const d of dashes(l, 0.3, 0.55)) treads.add(d, 3, 0.07, groundY);
      continue;
    }
    if (l.kind === 'path' && !l.bridge && overWater(l, wet)) {
      boards.add(l.pts, 2.4, 0.06, groundY);
      for (const d of dashes(l, 0.07, 0.9)) seams.add(d, 2.4, 0.08, groundY);
      continue;
    }
    if (l.kind === 'path') {
      path.add(l.pts, l.w, 0.05, groundY);
      continue;
    }
    kerb.add(l.pts, l.w + 4, 0.07, groundY);
    fill.add(l.pts, l.w, 0.12, groundY, surfaces && wear ? wearWeight(l, net) : undefined);
    // where a street stops with no street to go on to, a round end: the ground picture draws one,
    // and showed as a dark blob past the street's square end
    for (const e of [0, 1]) {
      if (l.ends[e].some((c) => net.lines[c.line].drive)) continue;
      const [x, y] = l.pts[e ? l.pts.length - 1 : 0];
      kerb.disc(x, y, l.w / 2 + 2, 0.07, groundY);
      fill.disc(x, y, l.w / 2, 0.12, groundY);
    }
    if (l.traffic && l.w >= 7.5) for (const d of dashes(l, 3, 6)) paint.add(d, 0.28, 0.17, groundY);
    // steep streets carry arrowheads pointing uphill, every 22 m where the street climbs more than 1 in 10
    if (l.traffic) {
      for (let s0 = 11; s0 + 6 < l.len; s0 += 22) {
        const a = at(l, s0);
        const b = at(l, s0 + 6);
        const rise = groundY(b[0], b[1]) - groundY(a[0], a[1]);
        if (Math.abs(rise) < 0.6) continue;
        // from the low end to the high end
        const [lo, hi] = rise > 0 ? [a, b] : [b, a];
        const ux = (hi[0] - lo[0]) / 6;
        const uy = (hi[1] - lo[1]) / 6;
        const mx = (a[0] + b[0]) / 2;
        const my = (a[1] + b[1]) / 2;
        const arm = Math.min(1.5, l.w / 2 - 0.7);
        const tip: Pt = [mx + ux * 0.9, my + uy * 0.9];
        for (const side of [-1, 1]) arrows.add([[mx - ux * 0.9 - uy * arm * side, my - uy * 0.9 + ux * arm * side], tip], 0.34, 0.17, groundY);
      }
    }
  }
  for (const f of shareFaces(faces)) {
    const part = portalParts(f, groundY);
    concrete.push(...part.concrete);
    earth.push(...part.earth);
    dark.push(...part.dark);
  }
  await pause();
  const g = new Group();
  const pavement = kerb.mesh(PALETTE.roadCasing, 4);
  const asphalt = fill.mesh(PALETTE.roadFill, 5);
  if (surfaces) {
    addSurface(pavement.material, 'paving', town, undefined, wear);
    addSurface(asphalt.material, 'asphalt', town, undefined, wear);
  }
  // drawn in this order: a street lies over the gravel where they cross, and the rails over the street
  g.add(deck.mesh('#9a958b', 1), stairs.mesh('#d8d0c0', 1), treads.mesh('#8f8676', 2), arrows.mesh('#c9c3b4', 6), bed.mesh('#a39a8b', 1), sleepers.mesh('#6f6355', 2), path.mesh(PALETTE.path, 3), boards.mesh('#b08a5e', 3), seams.mesh('#7d5f3e', 4), pavement, asphalt, paint.mesh('#e9e6dc', 6), groove.mesh('#3a3e45', 7), rails.mesh('#c3c8d0', 8), ...shade.map((st, k) => st.mesh(SHADES[k], 6)));
  for (const [parts, color] of [[concrete, '#d9d3c7'], [earth, PALETTE.forest], [dark, '#121417']] as const) {
    if (!parts.length) continue;
    const mesh = new Mesh(mergeGeometries(parts), new MeshStandardMaterial({ color, roughness: 0.9, metalness: 0 }));
    for (const p of parts) p.dispose();
    mesh.castShadow = color !== '#121417';
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}

/** How far in from the portal its concrete face stands (m); the road darkens towards it. */
const HOOD_AT = 4.5;
/** The road's shade on the way in, lightest first. */
const SHADES = ['#5a5f66', '#3c4047', '#25282d', '#141619'];

/** A portal's face, its centre at (x, y), the tunnel going in along (hx, hy), `half` its half width; `wall` how far out its walls reach. */
export interface Face {
  x: number;
  y: number;
  hx: number;
  hy: number;
  half: number;
  wall: number;
}

/**
 * Portals side by side, going in the same way, share one face: in Monaco several tubes start at one
 * junction, and a portal each piled up, banks over banks and walls across the next opening (the owner,
 * 29 November: "again Monaco is special"). The shared face stands at the nearest of their faces, across
 * all of them, and only its outer sides have walls.
 */
export function shareFaces(faces: Face[]): Face[] {
  const up = faces.map((_, i) => i);
  const find = (i: number): number => (up[i] === i ? i : (up[i] = find(up[i])));
  for (let i = 0; i < faces.length; i++)
    for (let j = i + 1; j < faces.length; j++) {
      const [a, b] = [faces[i], faces[j]];
      if (a.hx * b.hx + a.hy * b.hy < 0.6) continue;
      // beside each other, if one starts a little further in than the other (as at Monaco's harbour)
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      if (Math.abs(dx * a.hx + dy * a.hy) > 12 || Math.abs(dx * -a.hy + dy * a.hx) > a.half + b.half + 3) continue;
      up[find(i)] = find(j);
    }
  const groups = new Map<number, Face[]>();
  faces.forEach((f, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), f]));
  const out: Face[] = [];
  for (const g of groups.values()) {
    if (g.length === 1) {
      out.push(g[0]);
      continue;
    }
    let [hx, hy] = g.reduce(([x, y], f) => [x + f.hx, y + f.hy], [0, 0]);
    const n = Math.hypot(hx, hy) || 1;
    [hx, hy] = [hx / n, hy / n];
    const [nx, ny] = [-hy, hx];
    const [ox, oy] = [g[0].x, g[0].y];
    // along the way in from the first face, and across
    const along = g.map((f) => (f.x - ox) * hx + (f.y - oy) * hy);
    const across = g.map((f) => (f.x - ox) * nx + (f.y - oy) * ny);
    const at = Math.min(...along);
    const lo = Math.min(...g.map((f, k) => across[k] - f.half));
    const hi = Math.max(...g.map((f, k) => across[k] + f.half));
    const mid = (lo + hi) / 2;
    out.push({ x: ox + hx * at + nx * mid, y: oy + hy * at + ny * mid, hx, hy, half: (hi - lo) / 2, wall: Math.min(...g.map((f) => f.wall)) });
  }
  // a face standing on another's bank, or in its opening, is left out: the bigger one covers it
  const covers = (a: Face, b: Face): boolean => {
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const along = dx * a.hx + dy * a.hy;
    return along > -1 && along < 13 && Math.abs(dx * -a.hy + dy * a.hx) < a.half + 2;
  };
  out.sort((a, b) => b.half - a.half);
  return out.filter((f, i) => !out.slice(0, i).some((o) => covers(o, f)));
}

/**
 * A tunnel's portal, its face at (x, y) with the tunnel going in along (hx, hy), `half` its half width:
 * a concrete face (two pillars and a lintel over the opening, dark behind it), a bank of earth sloping
 * up onto its top from behind, so the road goes in under a hill, and a retaining wall either side of
 * the road in front, rising from the street to the face. The owner, 29 November, on the earlier hood:
 * "better but something's off still": a flat slab with the tunnel's road drawn on past it.
 */
function portalParts({ x, y, hx, hy, half, wall }: Face, groundY: (x: number, y: number) => number): { concrete: BufferGeometry[]; earth: BufferGeometry[]; dark: BufferGeometry[] } {
  const nx = -hy;
  const ny = hx;
  const road = groundY(x, y);
  // the lowest ground around the portal, so nothing floats; everything reaches down into it
  let base = road;
  for (const s of [-1, 0, 1]) for (const a of [-8, -4, 0, 4, 10]) base = Math.min(base, groundY(x + nx * (half + 2) * s + hx * a, y + ny * (half + 2) * s + hy * a));
  base -= 2;
  const th = Math.atan2(hy, hx);
  // a block centred `c` along the tunnel and `o` across it; `low` lowers its top at one end into a slope
  const block = (c: number, o: number, len: number, wide: number, top: number, low?: { end: -1 | 1; top: number }, bottom = base): BufferGeometry => {
    const g = new BoxGeometry(len, top - bottom, wide);
    if (low) {
      const pos = g.attributes.position;
      const mid = (top + bottom) / 2;
      for (let i = 0; i < pos.count; i++) if (Math.sign(pos.getX(i)) === low.end && pos.getY(i) > 0) pos.setY(i, low.top - mid);
      g.computeVertexNormals();
    }
    g.rotateY(th);
    g.translate(x + hx * c + nx * o, (top + bottom) / 2, -(y + hy * c + ny * o));
    return g;
  };
  const top = road + 5;
  const clear = road + 3.6;
  const face = 0.9;
  const pillar = 1.4;
  const span = half * 2;
  const concrete = [
    // the lintel over the opening, and a pillar either side
    block(face / 2, 0, face, span, top, undefined, clear),
    ...[-1, 1].map((s) => block(face / 2, s * (half + pillar / 2), face, pillar, top)),
    // the retaining walls, falling away from the face to the mouth (no further, not out across a junction)
    ...(wall > 1 ? [-1, 1].map((s) => block(-wall / 2, s * (half + 0.35), wall, 0.7, top - 0.4, { end: -1, top: road + 0.6 })) : []),
  ];
  // the dark of the tube in the opening, and the hill over the tunnel: a bank sloping down behind the
  // face to the ground
  const dark = [block(face + 0.6, 0, 1.2, span, clear, undefined, road + 0.05)];
  const earth = [block(face + 6, 0, 12, span + pillar * 2 + 1, top - 0.2, { end: 1, top: road - 0.3 })];
  return { concrete, earth, dark };
}

/**
 * The dashed edges of one whole tunnel, from mouth to mouth, over the ground it runs under: drawn while
 * you drive in it, so you see where it goes. Drawn for every tunnel at once, in Monaco they crossed and
 * overlapped all over the town (the owner, 29 November: "only for the tunnel you actually enter").
 */
export function boreEdges(net: RoadNet, run: number[], groundY: (x: number, y: number) => number): Mesh<BufferGeometry, MeshStandardMaterial> {
  const edges = new Strip();
  for (const id of run) {
    const l = net.lines[id];
    const edge = Math.max(l.w / 2, 3) + 0.6;
    const [m0, m1] = [l.portal[0] ? l.mouth[0] : 0, l.portal[1] ? l.mouth[1] : 0];
    for (let s0 = m0 + 1.25; s0 + 3 < l.len - m1; s0 += 5.5) for (const side of [-1, 1]) edges.add(beside([at(l, s0), at(l, s0 + 3)], edge * side), 0.5, 0.1, groundY);
  }
  return edges.mesh('#3b4048', 9);
}

export function disposeRoadMeshes(g: Group): void {
  for (const m of g.children as Array<Mesh<BufferGeometry, MeshStandardMaterial>>) {
    m.geometry.dispose();
    m.material.dispose();
  }
}
