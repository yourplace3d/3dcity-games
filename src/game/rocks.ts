/**
 * Rocks. The Alps, the coasts and steep hillsides were smooth draped ground: a pass road "ended at a rock face"
 * (`tunnels.ts`) with no rock to see. Here rocks stand where the land is rocky:
 *
 *  - on what the map calls bare rock or scree (the tiles' land cover has both), stones on scree, blocks on rock;
 *  - along the map's cliff lines, a band of blocks at the foot of each;
 *  - on steep ground, from about 35° by the game's own ground, more and bigger blocks the steeper it gets;
 *  - on a steep coast, a few stacks and blocks in the sea, near the shore;
 *  - in woods a stone here and there, rarely.
 *
 * Never on a road, a path or a track of rails (nor so close that it sticks into one), in a building, at a tunnel's
 * mouth, on a bridge's deck or a pier, on a sports ground, a field or a square, nor anywhere in a town: where the
 * ground was calmed as built-up (`ground.ts`), nothing changes.
 *
 * A rock is not modelled by hand and not drawn one by one. Each kind (a boulder, a block, a stack) has a few
 * shapes, each built once by a fixed chain of steps (`makeRockShape`): a base shape, layers, cracks, a rough
 * surface, flat faces. A rock is one of its kind's shapes, turned, stretched and tinted by where it stands on the
 * earth, so it is the same on every visit and in the next square, as the trees are (`trees.ts`). It is solid: a
 * car bumps off it as off a wall, and people walk round it. At Christmas snow lies on its top (`snowCover.ts`).
 *
 * `?try=norocks` leaves them out, to compare.
 */

import { BufferAttribute, BufferGeometry, CircleGeometry, Color, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import type { AreaFeature } from '../geo/osm';
import type { Pt } from '../geo/polygon';
import type { Projector } from '../geo/projection';
import { snowOn } from '../scene/snowCover';
import { hash } from './trees';

export function rocksWanted(): boolean {
  try {
    return !(new URLSearchParams(location.search).get('try') ?? '').split(',').includes('norocks');
  } catch {
    return true;
  }
}

// ---------------------------------------------------------------------------------------------- the shapes

/** a boulder, 1 to 4 m; a block, an angular piece of cliff 4 to 15 m wide; a spire, a sea stack, tall and narrow */
export type RockKind = 'boulder' | 'block' | 'spire';
export const ROCK_KINDS: readonly RockKind[] = ['boulder', 'block', 'spire'];
/** how many shapes there are of each kind: a rock takes one of them by where it stands */
export const ROCK_SHAPES = 6;

interface Spec {
  /** how finely the base is cut: 20 × (detail + 1)² triangles */
  detail: number;
  /** a shape is 1 wide; its height, from the lowest point to the top, is between these */
  height: [number, number];
  /** how much of that height lies under the ground line, so no gap shows under a rock on a slope */
  sink: number;
  /** how many layers, least and most */
  bands: [number, number];
  /** how far the layers may be tipped out of the level (°) */
  tip: number;
  /** how many cracks, least and most */
  cracks: [number, number];
  /** how rough the surface is, as a share of the width */
  rough: number;
  /** how far a layer may stand out from the next, as a share of its distance from the middle */
  step: number;
}

const SPEC: Record<RockKind, Spec> = {
  boulder: { detail: 1, height: [0.5, 0.8], sink: 0.2, bands: [3, 4], tip: 14, cracks: [1, 1], rough: 0.03, step: 0.08 },
  block: { detail: 3, height: [0.6, 1.0], sink: 0.24, bands: [5, 8], tip: 12, cracks: [2, 4], rough: 0.022, step: 0.1 },
  spire: { detail: 3, height: [2.2, 3.6], sink: 0.35, bands: [8, 12], tip: 6, cracks: [2, 3], rough: 0.03, step: 0.14 },
};

/** The triangles a shape of a kind has: 80 for a boulder, 320 for a block or a spire. */
export function rockTriangles(kind: RockKind): number {
  const d = SPEC[kind].detail + 1;
  return 20 * d * d;
}

/** A shape's measures before a rock stretches it: 1 wide, this high in all, and this much of it under the ground line. */
export function rockMeasures(kind: RockKind): { height: [number, number]; sink: number } {
  return { height: SPEC[kind].height, sink: SPEC[kind].sink };
}

/** A shape while it is worked on: corners shared between its triangles, so it stays closed whatever moves them. */
interface Shape {
  /** x, y, z of each corner; y is up */
  v: Float32Array;
  /** three corners to a triangle, counter-clockwise seen from outside */
  tri: Uint32Array;
  /** each corner's shade: 1 as the stone is, less in a crack, more or less by its layer */
  shade: Float32Array;
}

/** a run of numbers from a seed, the same every time */
function numbers(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** a number 0..1 for a point of a grid in space */
function grid3(i: number, j: number, k: number, seed: number): number {
  return hash(i + Math.imul(k, 0x27d4eb2d), j, seed + Math.imul(k, 0x165667b1));
}

/** Smooth noise in space, -1 to 1: a number at each point of a grid, blended between them. No library. */
export function noise3(x: number, y: number, z: number, seed: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const tx = smooth(x - i);
  const ty = smooth(y - j);
  const tz = smooth(z - k);
  const at = (a: number, b: number, c: number) => grid3(i + a, j + b, k + c, seed);
  const x00 = lerp(at(0, 0, 0), at(1, 0, 0), tx);
  const x10 = lerp(at(0, 1, 0), at(1, 1, 0), tx);
  const x01 = lerp(at(0, 0, 1), at(1, 0, 1), tx);
  const x11 = lerp(at(0, 1, 1), at(1, 1, 1), tx);
  return lerp(lerp(x00, x10, ty), lerp(x01, x11, ty), tz) * 2 - 1;
}

/** a ball of triangles with shared corners, by how finely it is cut */
const balls = new Map<number, { v: Float32Array; tri: Uint32Array }>();
function ball(detail: number): { v: Float32Array; tri: Uint32Array } {
  const had = balls.get(detail);
  if (had) return had;
  // three.js gives every triangle corners of its own: the same point is found again and counted once
  const p = new IcosahedronGeometry(1, detail).getAttribute('position');
  const seen = new Map<string, number>();
  const v: number[] = [];
  const tri = new Uint32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const key = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
    let id = seen.get(key);
    if (id === undefined) {
      id = v.length / 3;
      seen.set(key, id);
      const l = Math.hypot(x, y, z);
      v.push(x / l, y / l, z / l);
    }
    tri[i] = id;
  }
  const made = { v: new Float32Array(v), tri };
  balls.set(detail, made);
  return made;
}

/**
 * Step 1, the base shape: a ball of triangles pulled into the kind's outline. A boulder is a lumpy ball, lower
 * than wide and flatter below; a block is a box with rounded edges, leaning a little; a spire is tall, widest
 * near its foot and bent.
 */
function baseShape(kind: RockKind, rnd: () => number, seed: number): Shape {
  const b = ball(SPEC[kind].detail);
  const v = Float32Array.from(b.v);
  const n = v.length / 3;
  if (kind === 'boulder') {
    const tall = lerp(0.62, 0.95, rnd());
    const deep = lerp(0.72, 1, rnd());
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]];
      const lump = 0.5 * (1 + 0.22 * noise3(x * 1.4 + 7, y * 1.4, z * 1.4, seed));
      v[i * 3] = x * lump;
      v[i * 3 + 1] = y * lump * tall * (y < 0 ? 0.7 : 1);
      v[i * 3 + 2] = z * lump * deep;
    }
  } else if (kind === 'block') {
    const square = lerp(5, 9, rnd());
    const tall = lerp(0.65, 1.1, rnd());
    const deep = lerp(0.5, 0.85, rnd());
    const lean = lerp(-0.2, 0.2, rnd());
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]];
      // a ball pushed out towards a box's corners: a box with its edges rounded, and its sides not quite straight
      const f = 0.5 * (Math.abs(x) ** square + Math.abs(y) ** square + Math.abs(z) ** square) ** (-1 / square) * (1 + 0.1 * noise3(x * 1.1 + 3, y * 1.1, z * 1.1, seed));
      const up = y * f * tall;
      // narrower towards the top, and leaning
      const narrow = 1 - 0.14 * (y * f + 0.5);
      v[i * 3] = x * f * narrow + up * lean;
      v[i * 3 + 1] = up;
      v[i * 3 + 2] = z * f * deep * narrow;
    }
  } else {
    const high = lerp(2.5, 3.8, rnd());
    const bend = [lerp(-0.22, 0.22, rnd()), lerp(-0.22, 0.22, rnd())];
    const top = lerp(0.42, 0.62, rnd());
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]];
      const t = (y + 1) / 2;
      const flat = Math.hypot(x, z);
      // widest a little above the foot, tapering to about half at the top, which is blunt; closed at both ends
      const wide = Math.sqrt(Math.min(1, t / 0.1)) * (1 - (1 - top) * t ** 1.3) * Math.sqrt(Math.max(0, Math.min(1, (1 - t) / 0.05)));
      const lump = 0.5 * wide * (1 + 0.16 * noise3(x * 1.2, t * high * 1.3, z * 1.2, seed));
      v[i * 3] = (flat > 1e-6 ? x / flat : 0) * lump + bend[0] * t * t;
      v[i * 3 + 1] = t * high;
      v[i * 3 + 2] = (flat > 1e-6 ? z / flat : 0) * lump + bend[1] * t * t;
    }
  }
  return { v, tri: b.tri, shade: new Float32Array(n).fill(1) };
}

function middle(s: Shape): [number, number, number] {
  const n = s.v.length / 3;
  let [x, y, z] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    x += s.v[i * 3];
    y += s.v[i * 3 + 1];
    z += s.v[i * 3 + 2];
  }
  return [x / n, y / n, z / n];
}

/**
 * Step 2, the layers: the rock is cut into bands along one direction, near level and tipped a little. Each
 * corner is drawn towards the middle of its band, so the bands show as steps, and each band is pushed out or in a
 * little and is a shade lighter or darker.
 */
function strata(s: Shape, kind: RockKind, rnd: () => number): void {
  const spec = SPEC[kind];
  const tip = (spec.tip * rnd() * Math.PI) / 180;
  const round = rnd() * Math.PI * 2;
  const dir = [Math.sin(tip) * Math.cos(round), Math.cos(tip), Math.sin(tip) * Math.sin(round)];
  const n = s.v.length / 3;
  const along = (i: number) => s.v[i * 3] * dir[0] + s.v[i * 3 + 1] * dir[1] + s.v[i * 3 + 2] * dir[2];
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < n; i++) {
    lo = Math.min(lo, along(i));
    hi = Math.max(hi, along(i));
  }
  const bands = Math.round(lerp(spec.bands[0], spec.bands[1], rnd()));
  const out: number[] = [];
  const tone: number[] = [];
  for (let b = 0; b < bands; b++) {
    // out and in by turns, and lighter and darker by turns, each by its own amount
    const turnabout = b % 2 ? -1 : 1;
    out.push(turnabout * lerp(0.02, spec.step, rnd()));
    tone.push(1 + turnabout * lerp(0.05, 0.15, rnd()));
  }
  /** how far a corner is drawn to the middle of its band: all the way would leave no slope between two */
  const FLAT = 0.7;
  const c = middle(s);
  for (let i = 0; i < n; i++) {
    const t = along(i);
    const u = Math.min(bands - 1e-6, ((t - lo) / (hi - lo)) * bands);
    const b = Math.floor(u);
    const t2 = lo + ((b + 0.5 + (u - b - 0.5) * (1 - FLAT)) / bands) * (hi - lo);
    for (let k = 0; k < 3; k++) s.v[i * 3 + k] += dir[k] * (t2 - t);
    // out from the line through the middle along the layers' direction
    const rel = [s.v[i * 3] - c[0], s.v[i * 3 + 1] - c[1], s.v[i * 3 + 2] - c[2]];
    const on = rel[0] * dir[0] + rel[1] * dir[1] + rel[2] * dir[2];
    for (let k = 0; k < 3; k++) s.v[i * 3 + k] += (rel[k] - dir[k] * on) * out[b];
    s.shade[i] *= tone[b];
  }
}

/**
 * Step 3, the cracks: a few planes through the rock, mostly upright. Corners near a plane are pushed in towards
 * the middle, most on the plane itself, which leaves a sharp cleft; a cleft is darker.
 */
function cracks(s: Shape, kind: RockKind, rnd: () => number): void {
  const spec = SPEC[kind];
  const count = Math.round(lerp(spec.cracks[0], spec.cracks[1], rnd()));
  const n = s.v.length / 3;
  const c = middle(s);
  for (let q = 0; q < count; q++) {
    const round = rnd() * Math.PI * 2;
    const dip = (rnd() - 0.5) * 0.7;
    const l = Math.hypot(1, dip);
    const dir = [Math.cos(round) / l, dip / l, Math.sin(round) / l];
    const at = (rnd() - 0.5) * 0.5;
    const width = lerp(0.07, 0.11, rnd());
    const depth = lerp(0.07, 0.12, rnd());
    for (let i = 0; i < n; i++) {
      const rel = [s.v[i * 3] - c[0], s.v[i * 3 + 1] - c[1], s.v[i * 3 + 2] - c[2]];
      const d = Math.abs(rel[0] * dir[0] + rel[1] * dir[1] + rel[2] * dir[2] - at);
      if (d >= width) continue;
      const a = (1 - d / width) ** 2;
      // towards the upright line through the middle, and never through it
      const reach = Math.hypot(rel[0], rel[2]);
      if (reach < 1e-4) continue;
      const move = Math.min(depth * a, reach * 0.5);
      s.v[i * 3] -= (rel[0] / reach) * move;
      s.v[i * 3 + 2] -= (rel[2] / reach) * move;
      s.shade[i] *= 1 - 0.32 * a;
    }
  }
}

/** each corner's direction out of the rock: the mean of its triangles', weighted by their size */
function cornerNormals(s: Shape): Float32Array {
  const out = new Float32Array(s.v.length);
  const p = s.v;
  for (let t = 0; t < s.tri.length; t += 3) {
    const [a, b, c] = [s.tri[t] * 3, s.tri[t + 1] * 3, s.tri[t + 2] * 3];
    const ux = p[b] - p[a];
    const uy = p[b + 1] - p[a + 1];
    const uz = p[b + 2] - p[a + 2];
    const vx = p[c] - p[a];
    const vy = p[c + 1] - p[a + 1];
    const vz = p[c + 2] - p[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) {
      out[k] += nx;
      out[k + 1] += ny;
      out[k + 2] += nz;
    }
  }
  for (let i = 0; i < out.length; i += 3) {
    const l = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1;
    out[i] /= l;
    out[i + 1] /= l;
    out[i + 2] /= l;
  }
  return out;
}

/** Step 4, the surface: every corner moved a little in or out by smooth noise, coarse and fine, so no face is quite flat. */
function roughen(s: Shape, kind: RockKind, seed: number): void {
  const amount = SPEC[kind].rough;
  const out = cornerNormals(s);
  for (let i = 0; i < s.v.length; i += 3) {
    const [x, y, z] = [s.v[i], s.v[i + 1], s.v[i + 2]];
    const by = amount * (noise3(x * 5.5, y * 5.5, z * 5.5, seed + 1) + 0.5 * noise3(x * 11, y * 11, z * 11, seed + 2));
    s.v[i] += out[i] * by;
    s.v[i + 1] += out[i + 1] * by;
    s.v[i + 2] += out[i + 2] * by;
  }
}

/** The shape set to its measures: 1 wide along x (its longer side), its height within the kind's, the ground line at y = 0. */
function measure(s: Shape, kind: RockKind): void {
  const spec = SPEC[kind];
  const n = s.v.length / 3;
  const box = () => {
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], s.v[i * 3 + k]);
        hi[k] = Math.max(hi[k], s.v[i * 3 + k]);
      }
    return { lo, hi };
  };
  let b = box();
  if (b.hi[2] - b.lo[2] > b.hi[0] - b.lo[0]) {
    // a quarter turn, so the longer side lies along x
    for (let i = 0; i < n; i++) {
      const x = s.v[i * 3];
      s.v[i * 3] = s.v[i * 3 + 2];
      s.v[i * 3 + 2] = -x;
    }
    b = box();
  }
  const scale = 1 / (b.hi[0] - b.lo[0]);
  const high = Math.min(spec.height[1], Math.max(spec.height[0], (b.hi[1] - b.lo[1]) * scale));
  const scaleY = high / (b.hi[1] - b.lo[1]);
  const cx = (b.lo[0] + b.hi[0]) / 2;
  const cz = (b.lo[2] + b.hi[2]) / 2;
  for (let i = 0; i < n; i++) {
    s.v[i * 3] = (s.v[i * 3] - cx) * scale;
    s.v[i * 3 + 1] = (s.v[i * 3 + 1] - b.lo[1]) * scaleY - spec.sink * high;
    s.v[i * 3 + 2] = (s.v[i * 3 + 2] - cz) * scale;
  }
}

/**
 * Step 5, the faces: every triangle gets corners of its own and its own direction, so each face is lit as one
 * flat face and the rock reads as stone, not as a blob. (Snow, too, goes by a face's direction.)
 */
function facet(s: Shape): BufferGeometry {
  const count = s.tri.length;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const p = s.v;
  for (let t = 0; t < count; t += 3) {
    const [a, b, c] = [s.tri[t] * 3, s.tri[t + 1] * 3, s.tri[t + 2] * 3];
    const ux = p[b] - p[a];
    const uy = p[b + 1] - p[a + 1];
    const uz = p[b + 2] - p[a + 2];
    const vx = p[c] - p[a];
    const vy = p[c + 1] - p[a + 1];
    const vz = p[c + 2] - p[a + 2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    [a, b, c].forEach((from, k) => {
      const to = (t + k) * 3;
      pos[to] = p[from];
      pos[to + 1] = p[from + 1];
      pos[to + 2] = p[from + 2];
      nor[to] = nx;
      nor[to + 1] = ny;
      nor[to + 2] = nz;
      const shade = Math.min(1.15, Math.max(0.55, s.shade[from / 3]));
      col[to] = col[to + 1] = col[to + 2] = shade;
    });
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setAttribute('color', new BufferAttribute(col, 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/**
 * A rock's shape from a seed: the same seed gives the same shape, another seed another. The chain, in order:
 * the base shape, the layers, the cracks, the rough surface, the flat faces. The shape is 1 wide (a rock
 * stretches it to its own width), stands with the ground line at y = 0 and reaches below it, and is closed.
 */
export function makeRockShape(seed: number, kind: RockKind): BufferGeometry {
  const rnd = numbers(Math.imul(seed | 0, 0x9e3779b1) ^ (ROCK_KINDS.indexOf(kind) * 0x85ebca6b));
  const shape = baseShape(kind, rnd, seed | 0);
  strata(shape, kind, rnd);
  cracks(shape, kind, rnd);
  roughen(shape, kind, seed | 0);
  measure(shape, kind);
  return facet(shape);
}

/** the shapes of each kind, built the first time one is asked for and shared by every square from then on */
const shapes = new Map<string, BufferGeometry>();
export function rockShape(kind: RockKind, which: number): BufferGeometry {
  const key = `${kind}${which}`;
  let g = shapes.get(key);
  if (!g) {
    g = makeRockShape(1000 * (ROCK_KINDS.indexOf(kind) + 1) + which, kind);
    // shared by every square: a square's dispose must leave it be
    g.dispose = () => {};
    shapes.set(key, g);
  }
  return g;
}

// ---------------------------------------------------------------------------------------------- where they stand

/** What the rocks need to know about the square. */
export interface RockSite {
  proj: Projector;
  half: number;
  /** the areas as the map has them: rock and scree, woods, sand, fields, sports grounds, water (the sea is water of the class `ocean`) */
  areas: AreaFeature[];
  /** the map's cliff lines (m): along the edge, the foot on the right of the way each runs */
  cliffs: Pt[][];
  /** the game's ground (m), as it is shaped: not the raw heights */
  ground(x: number, y: number): number;
  onRoad(x: number, y: number): boolean;
  /** in a building, on a bridge's deck, on a pier, in a stream */
  blocked(x: number, y: number): boolean;
  /** in water: a lake, a river, a basin, the sea */
  water(x: number, y: number): boolean;
  /** where the ground was calmed as a town's (`ground.ts`): towns stay as they are */
  builtUp(x: number, y: number): boolean;
  /** the tunnels' mouths */
  portals: Array<{ x: number; y: number }>;
  /** at most this many (`maxRocks`) */
  max?: number;
}

export interface Rock {
  x: number;
  y: number;
  kind: RockKind;
  /** which of its kind's shapes */
  shape: number;
  /** how wide (m) */
  w: number;
  /** its height against its shape's own */
  tall: number;
  /** turned by this much (rad, from east towards north): a block's long side runs this way */
  turn: number;
  /** 0..1 from where it stands: its colour */
  tone: number;
  /** standing in the sea */
  wet: boolean;
  /** how far its shade may run from it (m): it stops short of water, roads and walls */
  shade: number;
  /** 0..1 from where it stands: where a square has too many, those with the higher numbers go */
  pick: number;
}

/**
 * At most this many rocks in a square, and on a phone or a tablet, counted in stones: a block or a stack counts as
 * four, as it has four times a stone's triangles (so at most 720,000 triangles in all, and 480,000). Few squares
 * come near it: where one does, its stones are thinned, and the square beside it may show more of them.
 */
export const MAX_ROCKS = 9000;
export const MAX_ROCKS_TOUCH = 6000;
/** what a block or a stack counts for against a stone */
const BIG = 4;
export function maxRocks(): number {
  try {
    return matchMedia('(pointer: coarse)').matches ? MAX_ROCKS_TOUCH : MAX_ROCKS;
  } catch {
    return MAX_ROCKS;
  }
}

/** stones are tried on a grid this fine (m), blocks and stacks on a coarser one; both fixed to the earth */
const STEP_STONE = 4;
const STEP_BLOCK = 10;
/** chance a spot of the fine grid gets a stone: on scree, on bare rock, in a cliff's band, in a wood; and the most on steep ground */
const STONE_SCREE = 0.1;
const STONE_BARE = 0.035;
const STONE_CLIFF = 0.12;
const STONE_WOOD = 0.004;
const STONE_STEEP = 0.05;
/** chance a spot of the coarse grid gets a block: on bare rock, on scree, in a cliff's band; and the most on steep ground */
const BLOCK_BARE = 0.05;
const BLOCK_SCREE = 0.015;
const BLOCK_CLIFF = 0.5;
const BLOCK_STEEP = 0.34;
/** ground counts as steep from here (°), and as steep as it gets from there */
export const STEEP_FROM = 35;
const STEEP_FULL = 55;
/** loose stones lie on gentler ground than blocks stand on (°) */
const STONES_FROM = 28;
/** in the sea: no further out than this (m), and the chance of a stack or block off a steep shore */
const SHALLOW_M = 28;
const SEA_ROCK = 0.12;
/** a rock keeps this far from a tunnel's mouth, beyond its own half width (m) */
const PORTAL_CLEAR = 14;

// what a pixel of the square is, for the rocks: 0 is ground of no special kind
const P_WOOD = 1;
const P_BARE = 2;
const P_SCREE = 3;
const P_SAND = 4;
const P_NEVER = 5;
const P_SEA = 6;
const P_WATER = 7;

/**
 * The square as a raster of what each spot is, of the cliffs' bands and of the sea's distance from land. Its cells
 * (about 3 m) are fixed to the earth, as the grids are that the rocks are tried on: two squares that overlap read
 * the same cell for the same spot, so a rock at an area's edge is there in both or in neither.
 */
const CELL_M = 3;
/** a rock stands at least this far inside the square's edge (m): the ground's slope is not known right at it */
const EDGE = 8;

interface Raster {
  w: number;
  h: number;
  /** a spot's cell, or -1 outside */
  cell(lon: number, lat: number): number;
  /** a point of the square (m) in cells, with fractions */
  toCells(x: number, y: number): [number, number];
  /** a cell's middle in the square (m) */
  middle(i: number, j: number): [number, number];
}

function raster(proj: Projector, half: number): Raster {
  // as wide in degrees for every square in a band of latitude, as the trees' grid is
  const dLat = CELL_M / 111320;
  const dLon = CELL_M / (111320 * Math.cos(((Math.floor(proj.center.lat) + 0.5) * Math.PI) / 180));
  const sw = proj.toLngLat(-half, -half);
  const ne = proj.toLngLat(half, half);
  const i0 = Math.floor(sw.lon / dLon) - 1;
  const j0 = Math.floor(sw.lat / dLat) - 1;
  const w = Math.ceil(ne.lon / dLon) + 2 - i0;
  const h = Math.ceil(ne.lat / dLat) + 2 - j0;
  return {
    w,
    h,
    cell(lon, lat) {
      const i = Math.floor(lon / dLon) - i0;
      const j = Math.floor(lat / dLat) - j0;
      return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i;
    },
    toCells(x, y) {
      const ll = proj.toLngLat(x, y);
      return [ll.lon / dLon - i0, ll.lat / dLat - j0];
    },
    middle(i, j) {
      return proj.toLocal((i + i0 + 0.5) * dLon, (j + j0 + 0.5) * dLat);
    },
  };
}

/**
 * One code painted over a polygon's cells (even-odd over its rings), row by row: no canvas, so it runs anywhere.
 * Each edge is looked at on the rows it crosses alone, so a lake's outline of thousands of points costs its
 * length, not its length times the rows.
 */
function fillPolygon(out: Uint8Array, r: Raster, rings: Pt[][], code: number): void {
  const rows = new Map<number, number[]>();
  for (const ring of rings) {
    let [ub, vb] = r.toCells(ring[ring.length - 1][0], ring[ring.length - 1][1]);
    for (const [x, y] of ring) {
      const [ua, va] = r.toCells(x, y);
      // the rows whose middle line this edge crosses: j + 0.5 between the two ends, the lower end counted in
      const lo = Math.min(va, vb);
      const hi = Math.max(va, vb);
      for (let j = Math.max(0, Math.ceil(lo - 0.5)); j <= Math.min(r.h - 1, Math.ceil(hi - 0.5) - 1); j++) {
        const u = ua + ((j + 0.5 - va) / (vb - va)) * (ub - ua);
        const row = rows.get(j);
        if (row) row.push(u);
        else rows.set(j, [u]);
      }
      ub = ua;
      vb = va;
    }
  }
  for (const [j, us] of rows) {
    us.sort((a, b) => a - b);
    for (let k = 0; k + 1 < us.length; k += 2) {
      const i0 = Math.max(0, Math.ceil(us[k] - 0.5));
      const i1 = Math.min(r.w - 1, Math.floor(us[k + 1] - 0.5));
      for (let i = i0; i <= i1; i++) out[j * r.w + i] = code;
    }
  }
}

/** The map's areas as a raster of places: later paint wins. */
function placeRaster(areas: AreaFeature[], r: Raster): Uint8Array {
  const out = new Uint8Array(r.w * r.h);
  const paint = (list: AreaFeature[], code: number) => {
    for (const a of list) for (const p of a.polys) if (p.outer.length >= 3) fillPolygon(out, r, [p.outer, ...p.holes.filter((h) => h.length >= 3)], code);
  };
  const NO_GREEN = new Set<string | undefined>(['pitch', 'stadium', 'playground', 'golf_course', 'cemetery', 'garden', 'allotments', 'flowerbed', 'village_green', 'recreation_ground']);
  paint(areas.filter((a) => a.kind === 'forest'), P_WOOD);
  paint(areas.filter((a) => a.kind === 'rock' && a.cls !== 'scree'), P_BARE);
  paint(areas.filter((a) => a.kind === 'rock' && a.cls === 'scree'), P_SCREE);
  paint(areas.filter((a) => a.kind === 'sand'), P_SAND);
  paint(areas.filter((a) => a.kind === 'plaza' || a.kind === 'farmland' || (a.kind === 'green' && NO_GREEN.has(a.cls))), P_NEVER);
  paint(areas.filter((a) => a.kind === 'water' && a.cls !== 'ocean'), P_WATER);
  paint(areas.filter((a) => a.kind === 'water' && a.cls === 'ocean'), P_SEA);
  return out;
}

/** how wide the band of rocks at a cliff's foot is (m, to either side), and how far to the right of the line its middle lies */
const CLIFF_BAND = 7;
const CLIFF_SIDE = 3;

/** The cliff lines as a raster: 1 within the band at a cliff's foot. */
function cliffRaster(cliffs: Pt[][], r: Raster): Uint8Array {
  const out = new Uint8Array(r.w * r.h);
  const pad = CLIFF_BAND / CELL_M + 2;
  for (const line of cliffs) {
    for (let k = 0; k + 1 < line.length; k++) {
      let [ax, ay] = line[k];
      let [bx, by] = line[k + 1];
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1e-6) continue;
      // to the right of the way the line runs: the foot's side
      const rx = ((by - ay) / len) * CLIFF_SIDE;
      const ry = (-(bx - ax) / len) * CLIFF_SIDE;
      ax += rx;
      ay += ry;
      bx += rx;
      by += ry;
      const [ua, va] = r.toCells(ax, ay);
      const [ub, vb] = r.toCells(bx, by);
      const i0 = Math.max(0, Math.floor(Math.min(ua, ub) - pad));
      const i1 = Math.min(r.w - 1, Math.ceil(Math.max(ua, ub) + pad));
      const j0 = Math.max(0, Math.floor(Math.min(va, vb) - pad));
      const j1 = Math.min(r.h - 1, Math.ceil(Math.max(va, vb) + pad));
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const [x, y] = r.middle(i, j);
          const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (len * len)));
          if (Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= CLIFF_BAND) out[j * r.w + i] = 1;
        }
      }
    }
  }
  return out;
}

/** For every cell of sea, how far it is from land (in cells, up to 250): two sweeps over the raster. */
function shoreRaster(places: Uint8Array, r: Raster): Uint8Array {
  const d = new Uint8Array(places.length);
  const FAR = 250;
  for (let k = 0; k < d.length; k++) d[k] = places[k] === P_SEA ? FAR : 0;
  const pull = (k: number, from: number) => {
    if (d[from] + 1 < d[k]) d[k] = d[from] + 1;
  };
  for (let j = 0; j < r.h; j++)
    for (let i = 0; i < r.w; i++) {
      const k = j * r.w + i;
      if (!d[k]) continue;
      if (i > 0) pull(k, k - 1);
      if (j > 0) pull(k, k - r.w);
    }
  for (let j = r.h - 1; j >= 0; j--)
    for (let i = r.w - 1; i >= 0; i--) {
      const k = j * r.w + i;
      if (!d[k]) continue;
      if (i < r.w - 1) pull(k, k + 1);
      if (j < r.h - 1) pull(k, k + r.w);
    }
  return d;
}

const ramp = (v: number, from: number, full: number) => Math.max(0, Math.min(1, (v - from) / (full - from)));

/** half the width a rock takes up on the ground (m) */
export function rockReach(r: Pick<Rock, 'kind' | 'w'>): number {
  return r.kind === 'block' ? r.w * 0.5 : r.w * 0.45;
}

/** Where the rocks of a square stand. */
export function placeRocks(site: RockSite): Rock[] {
  const { proj, half } = site;
  const cells = raster(proj, half);
  const places = placeRaster(site.areas, cells);
  const band = cliffRaster(site.cliffs, cells);
  const shore = shoreRaster(places, cells);
  /** how steep the ground is (°), over a few metres to either side so that neighbouring squares agree */
  const steep = (x: number, y: number) => {
    const d = 6;
    const gx = (site.ground(x + d, y) - site.ground(x - d, y)) / (2 * d);
    const gy = (site.ground(x, y + d) - site.ground(x, y - d)) / (2 * d);
    return (Math.atan(Math.hypot(gx, gy)) * 180) / Math.PI;
  };
  /** the steepest land within reach of a spot in the sea (°): a cliff's band counts as steep */
  const steepShore = (x: number, y: number) => {
    let most = 0;
    for (const reach of [14, 30]) {
      for (let a = 0; a < 8; a++) {
        const px = x + Math.cos((a * Math.PI) / 4) * reach;
        const py = y + Math.sin((a * Math.PI) / 4) * reach;
        const ll = proj.toLngLat(px, py);
        const k = cells.cell(ll.lon, ll.lat);
        if (k < 0 || places[k] === P_SEA) continue;
        most = Math.max(most, band[k] ? STEEP_FULL : steep(px, py));
      }
    }
    return most;
  };

  // a grid in degrees, the same for every square in a band of latitude, as the trees' is
  const sw = proj.toLngLat(-half, -half);
  const ne = proj.toLngLat(half, half);
  const grid = (step: number, salt: number, most: number, fn: (i: number, j: number, x: number, y: number, k: number, roll: number) => void) => {
    const dLat = step / 111320;
    const dLon = step / (111320 * Math.cos(((Math.floor(proj.center.lat) + 0.5) * Math.PI) / 180));
    for (let j = Math.floor(sw.lat / dLat); j <= Math.ceil(ne.lat / dLat); j++) {
      for (let i = Math.floor(sw.lon / dLon); i <= Math.ceil(ne.lon / dLon); i++) {
        // the roll first: most spots end here, before where they lie is worked out
        const roll = hash(i, j, salt);
        if (roll >= most) continue;
        const lon = (i + 0.15 + 0.7 * hash(i, j, salt + 1)) * dLon;
        const lat = (j + 0.15 + 0.7 * hash(i, j, salt + 2)) * dLat;
        const k = cells.cell(lon, lat);
        if (k < 0) continue;
        const [x, y] = proj.toLocal(lon, lat);
        fn(i, j, x, y, k, roll);
      }
    }
  };

  const found: Rock[] = [];
  // the stones
  const STONE_MOST = Math.max(STONE_SCREE, STONE_CLIFF);
  grid(STEP_STONE, 20, STONE_MOST, (i, j, x, y, k, roll) => {
    const place = places[k];
    if (place === P_NEVER || place === P_WATER || place === P_SEA) return;
    let chance = 0;
    if (band[k]) chance = STONE_CLIFF;
    if (place === P_SCREE) chance = Math.max(chance, STONE_SCREE);
    else if (place === P_BARE) chance = Math.max(chance, STONE_BARE);
    else if (place === P_WOOD) chance = Math.max(chance, STONE_WOOD);
    // loose stones on steep ground, but not strewn over a beach
    if (roll >= chance && roll < STONE_STEEP && place !== P_SAND) chance = Math.max(chance, STONE_STEEP * ramp(steep(x, y), STONES_FROM, STEEP_FROM + 10));
    if (roll >= chance) return;
    const r1 = hash(i, j, 23);
    found.push({ x, y, kind: 'boulder', shape: Math.floor(hash(i, j, 24) * ROCK_SHAPES), w: 1 + 3 * r1 * r1, tall: 0.85 + 0.35 * hash(i, j, 25), turn: hash(i, j, 26) * Math.PI * 2, tone: hash(i, j, 27), wet: false, shade: 0, pick: hash(i, j, 28) });
  });
  // the blocks, and the stacks and blocks in the sea
  grid(STEP_BLOCK, 40, Math.max(BLOCK_CLIFF, BLOCK_STEEP, SEA_ROCK), (i, j, x, y, k, roll) => {
    const place = places[k];
    if (place === P_NEVER || place === P_WATER) return;
    const r1 = hash(i, j, 43);
    const rest = { shape: Math.floor(hash(i, j, 44) * ROCK_SHAPES), tall: 0.85 + 0.35 * hash(i, j, 45), turn: hash(i, j, 46) * Math.PI * 2, tone: hash(i, j, 47), shade: 0, pick: hash(i, j, 49) };
    if (place === P_SEA) {
      if (roll >= SEA_ROCK || shore[k] * CELL_M > SHALLOW_M) return;
      if (roll >= SEA_ROCK * ramp(steepShore(x, y), 22, 42)) return;
      if (hash(i, j, 48) < 0.45) found.push({ x, y, kind: 'spire', w: 2.5 + 2.5 * r1, wet: true, ...rest });
      else found.push({ x, y, kind: 'block', w: 4 + 4 * r1, wet: true, ...rest });
      return;
    }
    let chance = 0;
    if (band[k]) chance = BLOCK_CLIFF;
    if (place === P_BARE) chance = Math.max(chance, BLOCK_BARE);
    else if (place === P_SCREE) chance = Math.max(chance, BLOCK_SCREE);
    if (roll >= Math.max(chance, BLOCK_STEEP)) return;
    // how steep it is here, 0 to 1: on a beach only what is steep as a cliff counts
    const on = ramp(steep(x, y), place === P_SAND ? STEEP_FROM + 8 : STEEP_FROM, STEEP_FULL);
    chance = Math.max(chance, BLOCK_STEEP * on);
    if (roll >= chance) return;
    // bigger the steeper it is: 4 to 7 m on gentle rock, up to 15 m where it is as steep as it gets
    found.push({ x, y, kind: 'block', w: 4 + (3 + 8 * Math.max(on, band[k] ? 0.6 : 0.2)) * r1, wet: false, ...rest });
  });

  // Far too many stones (a square of nothing but scree): thinned to a few more than may stay, before the costly tests.
  const max = site.max ?? MAX_ROCKS;
  const stonesFound = found.reduce((n, r) => n + (r.kind === 'boulder' ? 1 : 0), 0);
  const early = Math.min(1, (max * 1.5) / Math.max(1, stonesFound));
  // the costly tests last, on the few spots left
  const kept = found.filter((r) => {
    if (r.kind === 'boulder' && r.pick >= early) return false;
    const reach = rockReach(r);
    if (Math.abs(r.x) > half - reach - EDGE || Math.abs(r.y) > half - reach - EDGE) return false;
    if (site.builtUp(r.x, r.y)) return false;
    for (const p of site.portals) if (Math.hypot(p.x - r.x, p.y - r.y) < PORTAL_CLEAR + reach) return false;
    if (site.blocked(r.x, r.y) || site.onRoad(r.x, r.y)) return false;
    if (!r.wet && site.water(r.x, r.y)) return false;
    // round its edge, and for a big one half way in too: nothing of it on a road or in a wall, and a stone not in water
    for (const ring of reach > 3 ? [1, 0.5] : [1]) {
      const n = reach > 3 ? 8 : 6;
      for (let a = 0; a < n; a++) {
        const px = r.x + Math.cos((a * 2 * Math.PI) / n + r.turn) * reach * ring;
        const py = r.y + Math.sin((a * 2 * Math.PI) / n + r.turn) * reach * ring;
        if (site.onRoad(px, py) || site.blocked(px, py)) return false;
        if (r.kind === 'boulder' && site.water(px, py)) return false;
      }
    }
    return true;
  });
  // too many: the stones are thinned, a fair share everywhere, and the blocks and stacks stay (unless they alone
  // are too many). Those that go are the ones with the higher numbers, here and in the square beside this one.
  let rocks = kept;
  const big = kept.filter((r) => r.kind !== 'boulder');
  if (kept.length - big.length + big.length * BIG > max) {
    const stones = kept.filter((r) => r.kind === 'boulder');
    // the stones left have numbers below `early`: so many of those stay
    const share = (early * Math.max(0, max - big.length * BIG)) / Math.max(1, stones.length);
    const bigShare = max / BIG / Math.max(1, big.length);
    rocks = [...(bigShare < 1 ? big.filter((r) => r.pick < bigShare) : big), ...stones.filter((r) => r.pick < share)];
  }
  // the shade lies on the ground beside the rock, away from the sun: it ends before water, a road or a wall
  for (const r of rocks) {
    if (r.wet) continue;
    const full = rockReach(r) * 1.5;
    let len = 0;
    while (len < full) {
      const d = Math.min(full, len + 1) / Math.SQRT2;
      if (site.blocked(r.x + d, r.y - d) || site.onRoad(r.x + d, r.y - d) || site.water(r.x + d, r.y - d)) break;
      len = Math.min(full, len + 1);
    }
    r.shade = len;
  }
  return rocks;
}

/**
 * The circles a car or a person bumps into: one for a boulder or a stack, three along a block's long side. A
 * little inside the rock's outline, as its sides lean in.
 */
export function rockPosts(rocks: Rock[]): Array<{ x: number; y: number; r: number }> {
  const out: Array<{ x: number; y: number; r: number }> = [];
  for (const r of rocks) {
    if (r.kind !== 'block') {
      out.push({ x: r.x, y: r.y, r: r.w * 0.4 });
      continue;
    }
    const dx = Math.cos(r.turn) * r.w * 0.26;
    const dy = Math.sin(r.turn) * r.w * 0.26;
    out.push({ x: r.x, y: r.y, r: r.w * 0.3 }, { x: r.x + dx, y: r.y + dy, r: r.w * 0.24 }, { x: r.x - dx, y: r.y - dy, r: r.w * 0.24 });
  }
  return out;
}

/** Whether a point lies inside a rock: a tree gives way to one. */
export function rockTest(rocks: Rock[]): (x: number, y: number) => boolean {
  const CELL = 16;
  const cells = new Map<string, Rock[]>();
  for (const r of rocks) {
    const reach = rockReach(r);
    for (let cy = Math.floor((r.y - reach) / CELL); cy <= Math.floor((r.y + reach) / CELL); cy++)
      for (let cx = Math.floor((r.x - reach) / CELL); cx <= Math.floor((r.x + reach) / CELL); cx++) {
        const key = `${cx},${cy}`;
        const list = cells.get(key);
        if (list) list.push(r);
        else cells.set(key, [r]);
      }
  }
  return (x, y) => {
    const list = cells.get(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`);
    if (!list) return false;
    for (const r of list) if (Math.hypot(r.x - x, r.y - y) < rockReach(r) * 0.85) return true;
    return false;
  };
}

// ---------------------------------------------------------------------------------------------- drawing them

/**
 * The stone's colours, grey-browns. `ROCK_GROUND` is what rock and scree are painted on the ground: lighter, so
 * the rocks stand out on it.
 */
const STONES = ['#a0988b', '#aba294', '#948c80', '#b3a898', '#9a958d', '#a69886'].map((c) => new Color(c));
export const ROCK_GROUND = '#b9b1a3';

const rockMat = new MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true });
// at Christmas snow (`snowCover.ts`) on the faces that look up: a rock's top and its ledges, not its sides
snowOn(rockMat, true, 0.4, 0.8);
/** a soft dark patch on the ground beside a rock, as the trees have: far cheaper than a real shadow */
const shadeGeo = new CircleGeometry(1, 10).rotateX(-Math.PI / 2);
const shadeMat = new MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
shadeGeo.dispose = () => {};

/** rocks are drawn in patches this wide (m), so only the patches on screen are drawn */
const PATCH = 250;
/** how far a rock leans with the slope it stands on: all the way and its layers would lie along the slope */
const LEAN = 0.7;
/** a rock in the sea stands this much lower (m) */
const WET_DROP = 0.5;

/**
 * The rocks of a square, in patches: in each, one draw for every shape that stands there, and one for the shade.
 * A rock throws no real shadow, as a tree throws none.
 */
export function rockMesh(rocks: Rock[], ground: (x: number, y: number) => number): Group | null {
  if (!rocks.length) return null;
  const group = new Group();
  group.name = 'rocks';
  const patches = new Map<string, Rock[]>();
  for (const r of rocks) {
    const k = `${Math.floor(r.x / PATCH)},${Math.floor(r.y / PATCH)}`;
    const list = patches.get(k);
    if (list) list.push(r);
    else patches.set(k, [r]);
  }
  const m = new Matrix4();
  const up = new Vector3(0, 1, 0);
  const lean = new Quaternion();
  const turn = new Quaternion();
  const q = new Quaternion();
  const out = new Vector3();
  const colour = new Color();
  /** the way the ground faces at a spot, in the scene (north is -z) */
  const facing = (x: number, y: number, d: number) => out.set(-(ground(x + d, y) - ground(x - d, y)) / (2 * d), 1, (ground(x, y + d) - ground(x, y - d)) / (2 * d)).normalize();
  for (const list of patches.values()) {
    const byShape = new Map<string, Rock[]>();
    for (const r of list) {
      const k = `${r.kind}${r.shape}`;
      const same = byShape.get(k);
      if (same) same.push(r);
      else byShape.set(k, [r]);
    }
    for (const same of byShape.values()) {
      const mesh = new InstancedMesh(rockShape(same[0].kind, same[0].shape), rockMat, same.length);
      same.forEach((r, k) => {
        turn.setFromAxisAngle(up, r.turn);
        if (r.wet) q.copy(turn);
        else {
          // leaning with the slope, so its foot stays in the ground on the downhill side
          facing(r.x, r.y, Math.max(2, r.w * 0.3));
          out.lerp(up, 1 - LEAN).normalize();
          q.copy(lean.setFromUnitVectors(up, out)).multiply(turn);
        }
        // in the sea a little lower: the water lies below its banks (`river.ts`), and no rock is to hang over it
        m.compose(new Vector3(r.x, ground(r.x, r.y) - (r.wet ? WET_DROP : 0), -r.y), q, new Vector3(r.w, r.w * r.tall, r.w));
        mesh.setMatrixAt(k, m);
        colour.copy(STONES[Math.floor(r.tone * 977) % STONES.length]).offsetHSL(0, 0, (((r.tone * 7919) % 1) - 0.5) * 0.07);
        mesh.setColorAt(k, colour);
      });
      group.add(mesh);
    }
    const dry = list.filter((r) => !r.wet && r.shade > 0.5);
    if (dry.length) {
      const shades = new InstancedMesh(shadeGeo, shadeMat, dry.length);
      const along = new Quaternion().setFromAxisAngle(up, -Math.PI / 4);
      dry.forEach((r, k) => {
        // from under the rock to as far as the shade may run, lying on the slope
        const reach = rockReach(r);
        const halfLong = (reach * 0.8 + r.shade) / 2;
        const mid = halfLong - reach * 0.8;
        const sx = r.x + mid / Math.SQRT2;
        const sy = r.y - mid / Math.SQRT2;
        facing(sx, sy, Math.max(2, halfLong * 0.6));
        q.copy(lean.setFromUnitVectors(up, out)).multiply(along);
        m.compose(new Vector3(sx, ground(sx, sy) + 0.12, -sy), q, new Vector3(halfLong, 1, Math.min(reach * 0.95, halfLong)));
        shades.setMatrixAt(k, m);
      });
      shades.renderOrder = 1;
      group.add(shades);
    }
  }
  for (const mesh of group.children as InstancedMesh[]) {
    mesh.computeBoundingSphere();
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return group;
}

/** How many triangles a square's rocks come to. */
export function rockTriangleCount(rocks: Rock[]): number {
  let n = 0;
  for (const r of rocks) n += rockTriangles(r.kind);
  return n;
}
