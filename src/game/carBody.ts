/**
 * Cars with shapes instead of boxes (the owner, 10 December 2026: the town looked "a little Minecraft").
 *
 * Every body is drawn the way a car is drawn on paper, from the side: an outline of the bonnet, the windscreen, the
 * roof, the rear window and the boot, pushed out to the car's width with its edges cut off, so the corners round.
 * The cab sits on the body narrower at the roof than at the waist, with its side windows and the pillars
 * between them; the wheels are round, in dark arches; the mirrors and lights stand out a little, so that from
 * straight above, the game's own view, the front can be told from the back.
 *
 * A car is one mesh with one material, which all cars share: its colours are in its corners, and two more numbers
 * each corner carries (`aSurf`) make the lamps glow and the glass shine. The measures stay `SPECS`' (length, width,
 * body height), so the physics and the collisions do not change. No makes and no names of real cars: the shapes are
 * the plain kinds every town has. `?try=boxcars` keeps the cars of boxes.
 */

import { BufferGeometry, Color, Float32BufferAttribute, MeshStandardMaterial } from 'three';
import type { Detail } from './screenDetail';
import earcut from 'earcut';

export type XY = [number, number];
type V3 = [number, number, number];

/** A surface: its colour (linear, as three.js works), how much it glows (a lamp) and how much it shines (glass). */
export interface Surf {
  r: number;
  g: number;
  b: number;
  glow: number;
  shine: number;
}

const surfs = new Map<string, Surf>();
export function surf(hex: string, shine = 0.35, glow = 0): Surf {
  const k = `${hex}|${shine}|${glow}`;
  let s = surfs.get(k);
  if (!s) {
    const c = new Color(hex);
    s = { r: c.r, g: c.g, b: c.b, glow, shine };
    surfs.set(k, s);
  }
  return s;
}

export const GLASS = surf('#56697f', 1);
const DARK = surf('#141518', 0);
const TRIM = surf('#2a2d32', 0.2);
const TYRE = surf('#17181a', 0);
const HUB = surf('#c3c8ce', 0.6);
const NUT = surf('#6f757d', 0.5);
const HEAD = surf('#fff6c8', 0.5, 1);
const TAIL = surf('#c01818', 0.5, 1);
const CHROME = surf('#d9dde2', 0.8);
const GRILLE = surf('#1b1d21', 0.3);
const PLATE = surf('#ecebe4', 0.3);
const PILLAR = surf('#16181b', 0.6);
/** How much the top edges of an everyday body are cut off, so its shoulders round over (m). */
const BEV = 0.12;

/** A surface `k` times as bright: a line between panels of the paint. */
function shade(s: Surf, k: number): Surf {
  return { r: s.r * k, g: s.g * k, b: s.b * k, glow: 0, shine: s.shine };
}

/** The triangles of a car, as they are made. Each three corners face out when read counter-clockwise. */
export class Body {
  constructor(readonly detail?: Detail) {}

  readonly pos: number[] = [];
  readonly col: number[] = [];
  readonly srf: number[] = [];

  tri(a: V3, b: V3, c: V3, s: Surf): void {
    this.pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) {
      this.col.push(s.r, s.g, s.b);
      this.srf.push(s.glow, s.shine);
    }
  }

  quad(a: V3, b: V3, c: V3, d: V3, s: Surf): void {
    this.tri(a, b, c, s);
    this.tri(a, c, d, s);
  }

  get triangles(): number {
    return this.pos.length / 9;
  }

  geometry(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.col, 3));
    g.setAttribute('aSurf', new Float32BufferAttribute(this.srf, 2));
    // corners not shared: each face its own normal, the flat facets of a low-poly car
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

const area2 = (p: XY[]): number => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};

/** An outline (counter-clockwise) moved in by `d` all round: where a cut-off edge meets the flat side. */
export function inset(p: XY[], d: number): XY[] {
  const n = p.length;
  return p.map((v, i) => {
    const a = p[(i + n - 1) % n];
    const b = p[(i + 1) % n];
    const l0 = Math.hypot(v[0] - a[0], v[1] - a[1]) || 1;
    const l1 = Math.hypot(b[0] - v[0], b[1] - v[1]) || 1;
    // the inward normals of the two edges: to the left of the way round
    const n0x = -(v[1] - a[1]) / l0;
    const n0y = (v[0] - a[0]) / l0;
    const n1x = -(b[1] - v[1]) / l1;
    const n1y = (b[0] - v[0]) / l1;
    let mx = n0x + n1x;
    let my = n0y + n1y;
    const ml = Math.hypot(mx, my);
    if (ml < 1e-6) {
      mx = n0x;
      my = n0y;
    } else {
      mx /= ml;
      my /= ml;
    }
    const k = d / Math.max(0.35, mx * n0x + my * n0y);
    return [v[0] + mx * k, v[1] + my * k];
  });
}

/** How far out a body's side is (m from its middle) at a point (`x` along, `y` up) of it: see `hull`. */
export type Across = (x: number, y: number) => number;

/**
 * A side outline pushed out across the car: `hw` is its half-width at each corner of the outline (one number for
 * all, or a number for each point of the side), around `zc`; `edges` the surface of each edge's face, from its corner
 * to the next (one for all); `side` the two flat sides. With `bevel`, every edge round the sides is cut off by that
 * much. `cuts` (along the car) split the sides where their width changes its slope, so each piece stays flat.
 */
export function prism(body: Body, pts: XY[], edges: Surf | Surf[], side: Surf, hw: number | number[] | Across, bevel = 0, zc = 0, cuts: number[] = []): void {
  let p = pts;
  let e = Array.isArray(edges) ? edges : pts.map(() => edges);
  let given = typeof hw === 'function' ? null : Array.isArray(hw) ? hw : pts.map(() => hw);
  if (area2(p) < 0) {
    // drawn clockwise: turned round, each edge keeping its face
    const m = p.length;
    const old = e;
    p = [...p].reverse();
    if (given) given = [...given].reverse();
    e = p.map((_, j) => old[(2 * m - 2 - j) % m]);
  }
  // a corner more wherever the outline crosses a cut; the two of each cut are where the sides are split
  const chords: number[][] = cuts.map(() => []);
  if (cuts.length) {
    const P: XY[] = [];
    const E: Surf[] = [];
    const H: number[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      cuts.forEach((X, k) => Math.abs(a[0] - X) < 1e-9 && chords[k].push(P.length));
      P.push(a);
      E.push(e[i]);
      if (given) H.push(given[i]);
      if (a[0] === b[0]) continue;
      const hits = cuts
        .map((X, k): [number, number] => [k, (X - a[0]) / (b[0] - a[0])])
        .filter(([, t]) => t > 1e-9 && t < 1 - 1e-9)
        .sort((u, v) => u[1] - v[1]);
      for (const [k, t] of hits) {
        chords[k].push(P.length);
        P.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        E.push(e[i]);
        if (given) H.push(given[i] + t * (given[(i + 1) % p.length] - given[i]));
      }
    }
    p = P;
    e = E;
    if (given) given = H;
  }
  const n = p.length;
  const q = bevel > 0 ? inset(p, bevel) : p;
  // a width that is a function is read where the flat side's corners are
  const h = given ?? q.map(([x, y]) => (hw as Across)(x, y));
  const P = (i: number, s: number): V3 => [p[i][0], p[i][1], zc + s * (h[i] - bevel)];
  const Q = (i: number, s: number): V3 => [q[i][0], q[i][1], zc + s * h[i]];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    body.quad(P(i, 1), P(i, -1), P(j, -1), P(j, 1), e[i]);
    if (bevel > 0) {
      body.quad(P(i, 1), P(j, 1), Q(j, 1), Q(i, 1), e[i]);
      body.quad(P(i, -1), Q(i, -1), Q(j, -1), P(j, -1), e[i]);
    }
  }
  // the flat sides, a piece between each two cuts
  const rings: number[][] = [Array.from({ length: n }, (_, i) => i)];
  for (const [u, v] of chords.filter((c) => c.length === 2)) {
    const at = rings.findIndex((r) => r.includes(u) && r.includes(v));
    if (at < 0) continue;
    const r = rings[at];
    const i0 = r.indexOf(u);
    const round = [...r.slice(i0), ...r.slice(0, i0)];
    const j = round.indexOf(v);
    const two = [round.slice(0, j + 1), [...round.slice(j), round[0]]];
    // only where both pieces are plain outlines: else the side stays whole, a little less flat
    if (two.every((w) => simple(w.map((i) => q[i])))) rings.splice(at, 1, ...two);
  }
  for (const r of rings) {
    const t = earcut(r.flatMap((i) => q[i]));
    for (let k = 0; k < t.length; k += 3) {
      const a = r[t[k]];
      let b = r[t[k + 1]];
      let c = r[t[k + 2]];
      if ((q[b][0] - q[a][0]) * (q[c][1] - q[a][1]) - (q[b][1] - q[a][1]) * (q[c][0] - q[a][0]) < 0) [b, c] = [c, b];
      body.tri(Q(a, 1), Q(b, 1), Q(c, 1), side);
      body.tri(Q(a, -1), Q(c, -1), Q(b, -1), side);
    }
  }
}

/** Whether an outline is plain: no two of its edges cross. */
function simple(p: XY[]): boolean {
  const n = p.length;
  const side = (a: XY, b: XY, c: XY): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    for (let j = i + 2; j < n; j++) {
      if ((j + 1) % n === i) continue;
      const c = p[j];
      const d = p[(j + 1) % n];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return false;
    }
  }
  return area2(p) > 0;
}

/** A box, from `x0` to `x1` along the car, `y0` to `y1` up and `z0` to `z1` across. */
export function box(body: Body, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: Surf, bevel = 0): void {
  prism(
    body,
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    s,
    s,
    (z1 - z0) / 2,
    bevel,
    (z0 + z1) / 2,
  );
}

/** A box on both sides of the car, mirrored: `z0` to `z1` on the one, `-z1` to `-z0` on the other. */
function pair(body: Body, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: Surf): void {
  box(body, x0, x1, y0, y1, z0, z1, s);
  box(body, x0, x1, y0, y1, -z1, -z0, s);
}

/** A thin band lying along the top of a body (`top`, its corners in any order), from `z0` to `z1` across: a stripe. */
function stripe(body: Body, top: XY[], z0: number, z1: number, s: Surf): void {
  const pts = [...top].sort((a, b) => a[0] - b[0]);
  const lower = pts.map(([x, y]): XY => [x, y - 0.04]);
  const upper = [...pts].reverse().map(([x, y]): XY => [x, y + 0.012]);
  prism(body, [...lower, ...upper], s, s, (z1 - z0) / 2, 0, (z0 + z1) / 2);
}

/** A round wheel at (`x`, `y`) turning across the car, from `zIn` to `zOut` (its outer face, with the hub). */
export function wheel(body: Body, x: number, y: number, r: number, zIn: number, zOut: number, n = 12): void {
  const ring = (rr: number): XY[] => Array.from({ length: n }, (_, k): XY => [x + rr * Math.cos(((k + 0.5) * 2 * Math.PI) / n), y + rr * Math.sin(((k + 0.5) * 2 * Math.PI) / n)]);
  const o = ring(r);
  const h = ring(r * 0.64);
  const m = ring(r * 0.3);
  const hi = Math.max(zIn, zOut);
  const lo = Math.min(zIn, zOut);
  const at = (v: XY, z: number): V3 => [v[0], v[1], z];
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n;
    body.quad(at(o[k], hi), at(o[k], lo), at(o[j], lo), at(o[j], hi), TYRE);
  }
  const face = (z: number, up: boolean, hub: boolean): void => {
    const c: V3 = [x, y, z];
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      if (hub) {
        // the tyre's wall, the rim, and the dark middle of the wheel
        if (up) {
          body.quad(at(o[k], z), at(o[j], z), at(h[j], z), at(h[k], z), TYRE);
          body.quad(at(h[k], z), at(h[j], z), at(m[j], z), at(m[k], z), HUB);
          body.tri(c, at(m[k], z), at(m[j], z), NUT);
        } else {
          body.quad(at(o[k], z), at(h[k], z), at(h[j], z), at(o[j], z), TYRE);
          body.quad(at(h[k], z), at(m[k], z), at(m[j], z), at(h[j], z), HUB);
          body.tri(c, at(m[j], z), at(m[k], z), NUT);
        }
      } else if (up) body.tri(c, at(o[k], z), at(o[j], z), TYRE);
      else body.tri(c, at(o[j], z), at(o[k], z), TYRE);
    }
  };
  face(hi, true, zOut === hi);
  face(lo, false, zOut === lo);
}

/** The four (or more) wheels of a car `wid` wide, at `xs` along it, their outer faces `inset` in from its sides. */
function wheels(body: Body, xs: number[], r: number, wid: number, tread = 0.22, inset = 0.025, n = 12): void {
  if (body.detail === 'middle') n = Math.min(n, 6);
  const z = wid / 2 - inset;
  for (const x of xs) {
    wheel(body, x, r, r, z - tread, z, n);
    wheel(body, x, r, r, -z + tread, -z, n);
  }
}

/** An outline being drawn: each corner with the surface of the edge from it to the next. */
class Path {
  readonly pts: XY[] = [];
  readonly edges: Surf[] = [];
  to(x: number, y: number, s: Surf): this {
    this.pts.push([x, y]);
    this.edges.push(s);
    return this;
  }

  /** The arch over a wheel at `x` of radius `r`, cut into a floor at `floor`: drawn from the back of it to the front. */
  arch(x: number, r: number, floor: number, gap = 0.05, steps = 7): this {
    const ra = r + gap;
    const a0 = Math.asin(Math.max(-1, Math.min(1, (floor - r) / ra)));
    for (let k = 0; k <= steps; k++) {
      const a = Math.PI - a0 - ((Math.PI - 2 * a0) * k) / steps;
      this.to(x + ra * Math.cos(a), r + ra * Math.sin(a), DARK);
    }
    return this;
  }
}

/** Where a car's parts are, along it and up (m): a car's own proportions. */
interface Shape {
  /** the floor, the waist (where the cab begins), the top of the nose and of the tail */
  clear: number;
  belt: number;
  nose: number;
  tail: number;
  /** the roof's height; 0 for an open car */
  roof: number;
  /** from the front to the windscreen's foot, and how far back it leans; from the back to the rear window's foot, and how far forward it leans */
  bonnet: number;
  screen: number;
  boot: number;
  back: number;
  /** the wheels' radius, and how far the axles are from the front and the back */
  r: number;
  front: number;
  rear: number;
  /** the cab's half-width at the waist and at the roof, as shares of the car's */
  tuck: [number, number];
  /** pillars between the side windows: 1 for a car with four doors, 2 for a long one */
  pillars: number;
  /** a roof that bows up a little in the middle (m) */
  bow?: number;
}

/** A car's measures, as `cars.ts` has them. */
export interface Measures {
  len: number;
  wid: number;
  body: number;
}

/**
 * The lower body, nose to tail, with an arch over each wheel. Seen from above its ends round off (`ends`: how far
 * in the nose and the tail come at the corners, m), and its sides tuck in a little towards the sill (`under`), as a
 * car's do. Gives how far out its sides are, for what is put on them.
 */
function hull(body: Body, L: number, wid: number, s: Shape, paint: Surf, bevel = 0.09, hw = wid / 2, ends: [number, number] = [0.22, 0.17], under = 0.035): Across {
  const h = L / 2;
  const c = s.clear;
  // over each wheel the arch leaves the body above it at least its cut-off edges and a little more
  const top: XY[] = [
    [-h + 0.12, s.tail],
    [-h + s.boot, s.belt],
    [h - s.bonnet, s.belt],
    [h - 0.12, s.nose],
  ];
  const topAt = (x: number): number => {
    for (let i = 1; i < top.length; i++) {
      const [x0, y0] = top[i - 1];
      const [x1, y1] = top[i];
      if (x <= x1) return y0 + ((y1 - y0) * (Math.max(x, x0) - x0)) / Math.max(1e-6, x1 - x0);
    }
    return top[top.length - 1][1];
  };
  const gap = (x: number): number => Math.max(0.01, Math.min(0.035, topAt(x) - 2 * bevel - 0.04 - 2 * s.r));
  const p = new Path().to(-h + 0.14, c, DARK);
  p.arch(-h + s.rear, s.r, c, gap(-h + s.rear)).arch(h - s.front, s.r, c, gap(h - s.front));
  p.to(h - 0.14, c, TRIM)
    .to(h, c + 0.16, paint)
    .to(h, c + 0.3, paint)
    .to(h, s.nose - 0.12, paint)
    .to(h - 0.12, s.nose, paint)
    .to(h - s.bonnet, s.belt, paint)
    .to(-h + s.boot, s.belt, paint)
    .to(-h + 0.12, s.tail, paint)
    .to(-h, s.tail - 0.12, paint)
    .to(-h, c + 0.3, paint)
    .to(-h, c + 0.16, TRIM);
  // the rounding begins a little in front of the arch in front and behind the one behind: not close to a corner of
  // the outline, where the cut-off edges would fold over the new one
  const xf = p.pts[16][0] + Math.min(0.2, (h - 0.14 - p.pts[16][0]) / 2);
  const xr = p.pts[1][0] - Math.min(0.2, (p.pts[1][0] + h - 0.14) / 2);
  const rise = Math.max(0.1, s.belt - c);
  const across: Across = (x, y) =>
    hw - under * (1 - (y - c) / rise) - (x > xf ? ends[0] * Math.min(1, (x - xf) / (h - xf)) : x < xr ? ends[1] * Math.min(1, (xr - x) / (xr + h)) : 0);
  const cuts = [...(ends[0] > 0 ? [xf] : []), ...(ends[1] > 0 ? [xr] : [])];
  prism(body, p.pts, p.edges, paint, across, bevel, 0, cuts);
  return across;
}

/** The cab's outline, foot of the rear window to foot of the windscreen and over the roof. */
function cabOutline(L: number, s: Shape): XY[] {
  const h = L / 2;
  const y0 = s.belt - 0.02;
  const xa = h - s.bonnet;
  const xb = -h + s.boot;
  const top: XY[] = [[xa - s.screen, s.roof]];
  if (s.bow) top.push([(xa - s.screen + xb + s.back) / 2, s.roof + s.bow]);
  top.push([xb + s.back, s.roof]);
  return [[xb, y0], [xa, y0], ...top];
}

/**
 * The cab: glass in front and behind, the roof in `roofPaint`, and its sides in the paint with the side windows
 * set in them, the pillars between. It leans in from the waist to the roof (`tuck`).
 */
function cab(body: Body, L: number, wid: number, s: Shape, paint: Surf, roofPaint = paint, bevel = 0.06): number[] {
  const out = cabOutline(L, s);
  const n = out.length;
  const edges = out.map((_, i): Surf => (i === 0 ? DARK : i === 1 ? GLASS : i === n - 1 ? GLASS : roofPaint));
  const y0 = s.belt - 0.02;
  const hwB = (wid / 2) * s.tuck[0];
  const hwR = (wid / 2) * s.tuck[1];
  const hwAt = (y: number): number => hwB + ((hwR - hwB) * (y - y0)) / Math.max(0.01, s.roof - y0);
  prism(body, out, edges, paint, out.map(([, y]) => hwAt(y)), bevel);
  // the side windows: the cab's outline taken in, cut by the pillars
  const win = inset(out, bevel + 0.035);
  const x0 = Math.min(...win.map((v) => v[0]));
  const x1 = Math.max(...win.map((v) => v[0]));
  const faceAt = (y: number): number => hwB + ((hwR - hwB) * (y - y0 - bevel)) / Math.max(0.01, s.roof - y0 - 2 * bevel) + 0.007;
  // a black surround round the side windows, as most cars have, the pillars between them part of it
  const frame = inset(out, bevel + 0.012);
  prism(body, frame, PILLAR, PILLAR, frame.map(([, y]) => faceAt(y) - 0.003));
  const at: number[] = [x0];
  for (let k = 0; k <= s.pillars; k++) {
    const a = x0 + ((x1 - x0) * k) / (s.pillars + 1) + (k ? 0.045 : 0);
    const b = x0 + ((x1 - x0) * (k + 1)) / (s.pillars + 1) - (k < s.pillars ? 0.045 : 0);
    const pane = clipX(win, a, b);
    if (pane.length >= 3 && Math.abs(area2(pane)) > 0.01) prism(body, pane, GLASS, GLASS, pane.map(([, y]) => faceAt(y)));
    if (k < s.pillars) at.push(b + 0.045);
  }
  at.push(x1);
  return at;
}

/** The part of a convex outline between `a` and `b` along the car. */
function clipX(p: XY[], a: number, b: number): XY[] {
  const cut = (pts: XY[], k: number, keepBelow: boolean): XY[] => {
    const out: XY[] = [];
    for (let i = 0; i < pts.length; i++) {
      const u = pts[i];
      const v = pts[(i + 1) % pts.length];
      const inU = keepBelow ? u[0] <= k : u[0] >= k;
      const inV = keepBelow ? v[0] <= k : v[0] >= k;
      if (inU) out.push(u);
      if (inU !== inV) {
        const t = (k - u[0]) / (v[0] - u[0]);
        out.push([k, u[1] + t * (v[1] - u[1])]);
      }
    }
    return out;
  };
  return cut(cut(p, a, false), b, true);
}

/**
 * The front and the back of a car with a `hull`: the lamps lie over the corner where the face turns into the bonnet
 * (and the boot), so they show from in front and from above; the grille between the head lamps; a plate at each end.
 */
function faces(body: Body, L: number, s: Shape, across: Across, bevel: number, plate = 0.2): void {
  const h = L / 2;
  const c = s.clear;
  const e = 0.012;
  // a lamp: a strip up the face and over the lower part of the cut-off edge, as a thin skin; `dir` 1 in front
  const lamp = (dir: number, top: number, zIn: number, zOut: number, surface: Surf): void => {
    const x = dir * h;
    const out: XY[] = [
      [x + dir * e, top - 0.15],
      [x + dir * e, top - 0.12 + e * 0.41],
      [x - dir * (0.065 - e * 0.41), top - 0.055 + e],
      [x - dir * 0.1, top - 0.055 + e],
      [x - dir * 0.1, top - 0.15],
    ];
    prism(body, out, surface, surface, (zOut - zIn) / 2, 0, (zIn + zOut) / 2);
    prism(body, out, surface, surface, (zOut - zIn) / 2, 0, -(zIn + zOut) / 2);
  };
  // where an end's flat face stops and its cut-off corner begins
  const zF = across(h - bevel, s.nose - 0.14) - bevel - 0.012;
  const zR = across(-h + bevel, s.tail - 0.14) - bevel - 0.012;
  lamp(1, s.nose, zF - 0.38, zF, HEAD);
  lamp(-1, s.tail, zR - 0.42, zR, TAIL);
  // the grille between the head lamps, up the face and a little over the edge
  const g0 = Math.max(c + 0.36, s.nose - 0.3);
  const zg = zF - 0.4;
  if (body.detail === 'near') {
    // Narrow grille bars in the opening, below the bevel of the bonnet.
    const gap = s.nose - 0.12 - g0;
    for (const fraction of [0.28, 0.68]) {
      const y = g0 + fraction * gap;
      box(body,h+0.009,h+0.019,y,y+0.012,-zg+0.02,zg-0.02,NUT);
    }
  }
  prism(
    body,
    [
      [h + e, g0],
      [h + e, s.nose - 0.12 + e * 0.41],
      [h - 0.05, s.nose - 0.07 + e],
      [h - 0.05, g0],
    ],
    GRILLE,
    GRILLE,
    zg,
  );
  box(body, h - 0.04, h + 0.016, c + plate, c + plate + 0.11, -0.26, 0.26, PLATE);
  box(body, -h - 0.016, -h + 0.04, c + 0.36, c + 0.47, -0.26, 0.26, PLATE);
}

/**
 * The lines of the doors on the sides: in front of the first door, behind the last, and between them where the cab
 * has a pillar (`at`, from `cab`: its windows' back, its pillars, its windows' front).
 */
function doors(body: Body, L: number, s: Shape, across: Across, bevel: number, paint: Surf, at: number[]): void {
  const h = L / 2;
  const line = shade(paint, 0.42);
  const y0 = s.clear + bevel + 0.02;
  const y1 = s.belt - bevel - 0.005;
  const front = Math.min(h - s.bonnet - 0.03, h - s.front - s.r - 0.12);
  const rear = -h + s.rear + s.r + 0.12;
  const posts = at.slice(1, -1);
  const xs = [front];
  if (posts.length) xs.push(posts[posts.length - 1]);
  // the last door ends at the pillar behind it, or before the rear wheel
  xs.push(Math.max(posts.length > 1 ? posts[posts.length - 2] : at[0] + (posts.length ? 0.05 : 0.25), rear));
  for (const [i, x] of xs.entries()) {
    // a door narrower than a quarter metre is none
    if (xs.slice(0, i).some((v) => Math.abs(v - x) < 0.25)) continue;
    prism(
      body,
      [
        [x - 0.011, y0],
        [x + 0.011, y0],
        [x + 0.011, y1],
        [x - 0.011, y1],
      ],
      line,
      line,
      (px, py) => across(px, py) + 0.004,
    );
  }
}

/** The mirrors, at the windscreen's foot, standing out from the sides. */
function mirrors(body: Body, L: number, wid: number, s: Shape, paint: Surf): void {
  const x = L / 2 - s.bonnet;
  const z = (wid / 2) * s.tuck[0];
  pair(body, x - 0.2, x - 0.07, s.belt + 0.05, s.belt + 0.16, z - 0.05, wid / 2 + 0.1, paint);
}

/** What `carBody` gives: the shape to draw, and where on it things go. */
export interface Built {
  geometry: BufferGeometry;
  triangles: number;
  /** how high the roof is (m): where a load lies */
  roof: number;
  /** where a police car's light bar stands */
  bar?: V3;
}

export type BodyKind = 'sedan' | 'sport' | 'van' | 'police' | 'bus' | 'tram' | 'train';
/**
 * The bodies of traffic besides the plain saloon, van and sports car (`carRegions.ts` says which are common where):
 * a taxi (a saloon with a lit sign on the roof), a two-tone taxi, and the tall black cab; a box van, an ambulance and
 * a fire engine drive as vans, the rest as cars.
 */
export const TRAFFIC_LOOKS = ['hatch', 'estate', 'suv', 'pickup', 'kei', 'scooter', 'taxi', 'taxi2', 'cab', 'boxvan', 'ambulance', 'fire'] as const;
export type TrafficLook = (typeof TRAFFIC_LOOKS)[number];
export const isTrafficLook = (v: unknown): v is TrafficLook => typeof v === 'string' && (TRAFFIC_LOOKS as readonly string[]).includes(v);
/** The kind a body of traffic drives as: a box van, an ambulance and a fire engine as vans, the rest as cars. */
export const trafficKind = (look: TrafficLook): 'sedan' | 'van' => (look === 'boxvan' || look === 'ambulance' || look === 'fire' ? 'van' : 'sedan');
export type BodyLook = '' | 'painted' | 'funicular' | 'convertible' | 'coupe' | 'limo' | 'round' | 'truck' | 'roadster' | TrafficLook;

/** A saloon: bonnet, cab and boot. */
function saloon(m: Measures, long = false): Shape {
  const clear = 0.26;
  const belt = clear + m.body;
  return {
    clear,
    belt,
    nose: belt - 0.19,
    tail: belt - 0.04,
    roof: belt + 0.46,
    bonnet: long ? 1.15 : 0.26 * m.len,
    screen: 0.72,
    boot: long ? 0.95 : 0.2 * m.len,
    back: 0.56,
    r: 0.31,
    front: 0.84,
    rear: 0.88,
    tuck: [0.9, 0.74],
    pillars: long ? 2 : 1,
    bow: 0.02,
  };
}

/** A sports car: low, a long bonnet, a short cab, its rear window running down to a short tail. */
function sporty(m: Measures, grand = false): Shape {
  const clear = 0.2;
  const belt = clear + m.body;
  const bonnet = (grand ? 0.38 : 0.34) * m.len;
  const boot = grand ? 0.5 : 0.32;
  const screen = grand ? 0.72 : 0.78;
  const roofLen = grand ? 0.8 : 0.75;
  return {
    clear,
    belt,
    nose: belt - 0.06,
    tail: belt + 0.02,
    roof: belt + (grand ? 0.42 : 0.38),
    bonnet,
    screen,
    boot,
    back: m.len - bonnet - boot - screen - roofLen,
    r: 0.3,
    front: 0.92,
    rear: 0.86,
    tuck: [0.88, 0.7],
    pillars: 0,
    bow: 0.015,
  };
}

/** The everyday cars of traffic, each with its own proportions (m), from a saloon's. */
function everyday(look: TrafficLook, m: Measures): Shape {
  const base = saloon(m);
  const L = m.len;
  const belt = base.clear + m.body;
  switch (look) {
    case 'hatch':
      // short: the rear window falls steeply to a tail with no boot
      return { ...base, belt, nose: belt - 0.18, tail: belt - 0.02, roof: belt + 0.5, bonnet: 0.25 * L, screen: 0.66, boot: 0.3, back: 0.36 };
    case 'estate':
      // the roof runs on to the back, a third window behind the doors
      return { ...base, belt, nose: belt - 0.18, tail: belt - 0.02, roof: belt + 0.48, bonnet: 0.24 * L, screen: 0.66, boot: 0.3, back: 0.2, pillars: 2 };
    case 'suv': {
      const clear = 0.34;
      const b2 = clear + m.body;
      return { ...base, clear, belt: b2, nose: b2 - 0.08, tail: b2 - 0.02, roof: b2 + 0.52, bonnet: 0.24 * L, screen: 0.62, boot: 0.3, back: 0.22, r: 0.37, front: 0.9, rear: 0.95, tuck: [0.93, 0.84], pillars: 2, bow: 0 };
    }
    case 'kei': {
      // a tall little box: a short nose, a steep windscreen, the back nearly upright
      const clear = 0.22;
      const b2 = clear + m.body;
      return { ...base, clear, belt: b2, nose: b2 - 0.12, tail: b2 - 0.02, roof: b2 + 0.72, bonnet: 0.5, screen: 0.48, boot: 0.28, back: 0.1, r: 0.26, front: 0.66, rear: 0.64, tuck: [0.96, 0.9], pillars: 1, bow: 0.01 };
    }
    case 'cab': {
      // the tall black cab: an upright windscreen, a high rounded roof, a short boot
      return { ...base, belt, nose: belt - 0.1, tail: belt - 0.06, roof: belt + 0.62, bonnet: 1.05, screen: 0.42, boot: 0.5, back: 0.38, r: 0.33, tuck: [0.9, 0.78], pillars: 1, bow: 0.05 };
    }
    case 'pickup': {
      // a cab with four doors, then the open bed
      const clear = 0.38;
      const b2 = clear + m.body * 0.9;
      const bonnet = 1.4;
      return { ...base, clear, belt: b2, nose: b2 - 0.06, tail: b2, roof: b2 + 0.6, bonnet, screen: 0.6, boot: L - bonnet - 1.9, back: 0.08, r: 0.39, front: 1.0, rear: 1.2, tuck: [0.94, 0.86], pillars: 1, bow: 0 };
    }
    default:
      return base;
  }
}

/** A car of traffic: its body (`everyday`), and what its kind adds: a taxi's sign, an SUV's roof rails, a pickup's bed. */
function trafficCar(b: Body, look: TrafficLook, colour: string, m: Measures): Built {
  const paint = surf(colour, 0.45);
  const L = m.len;
  const h = L / 2;
  const W = m.wid;
  const s = look === 'taxi' || look === 'taxi2' ? saloon(m) : everyday(look, m);
  // a kei car is too short for the rounder shoulders; a pickup's back is square, its bed open to it
  const bev = look === 'kei' ? 0.09 : BEV;
  const across = hull(b, L, W, s, paint, bev, W / 2, look === 'pickup' ? [0.16, 0.05] : look === 'kei' ? [0.1, 0.08] : undefined);
  wheels(b, [h - s.front, -h + s.rear], s.r, W, look === 'suv' || look === 'pickup' ? 0.26 : 0.22);
  faces(b, L, s, across, bev);
  // a two-tone taxi: its cab and roof pale over the paint
  const upper = look === 'taxi2' ? surf('#ece0b4', 0.45) : paint;
  doors(b, L, s, across, bev, paint, cab(b, L, W, s, upper));
  mirrors(b, L, W, s, upper);
  finishCab(b, m, s, look === 'taxi' || look === 'taxi2' || look === 'cab');
  const roofMid = (h - s.bonnet - s.screen + (-h + s.boot + s.back)) / 2;
  let roof = s.roof + (s.bow ?? 0);
  if (look === 'taxi' || look === 'taxi2' || look === 'cab') {
    // the sign on the roof, lit
    box(b, roofMid - 0.16, roofMid + 0.16, roof - 0.03, roof + 0.15, -0.36, 0.36, surf('#ffe9a0', 0.4, 0.55), 0.02);
    roof += 0.15;
  }
  if (look === 'suv') pair(b, -h + s.boot + s.back + 0.05, h - s.bonnet - s.screen - 0.05, s.roof - 0.02, s.roof + 0.06, (W / 2) * s.tuck[1] - 0.12, (W / 2) * s.tuck[1] - 0.04, TRIM);
  if (look === 'pickup') box(b, -h + 0.1, -h + s.boot - 0.1, s.belt - 0.42, s.belt + 0.012, -W / 2 + 0.17, W / 2 - 0.17, surf('#2b2f36', 0.1));
  return done(b, roof);
}

/**
 * A cab in front and a tall box behind it on a chassis: a box van, an ambulance (white, a red band, blue lamps), a
 * fire engine (red, its doors rolled down in grey, a ladder on the roof, blue lamps).
 */
function boxTruck(b: Body, look: 'boxvan' | 'ambulance' | 'fire', colour: string, m: Measures): Built {
  const L = m.len;
  const W = m.wid;
  const h = L / 2;
  const fire = look === 'fire';
  const r = fire ? 0.48 : 0.4;
  const clear = fire ? 0.48 : 0.42;
  const cabLen = fire ? 2.4 : 1.75;
  const cabBack = h - cabLen;
  const top = fire ? 2.6 : 2.25;
  const xf = h - (fire ? 1.25 : 0.95);
  const rears = fire ? [-h + 2.2, -h + 1.0] : [-h + 1.25];
  const paint = surf(colour, 0.45);
  const cabPaint = paint;
  if (look === 'boxvan' && b.detail === 'far') {
    box(b,-h,cabBack-0.06,0.9,3,-W/2,W/2,PLATE);
    box(b,cabBack,h,clear,top,-W/2,W/2,paint);
    box(b,h-0.04,h+0.01,1.35,2.1,-W/2+0.1,W/2-0.1,GLASS);
    box(b,-h+0.14,cabBack,clear,1,-W/2+0.2,W/2-0.2,TRIM);
    for (const x of [xf,...rears]) pair(b,x-r,x+r,0,r*2,W/2-0.3,W/2,TYRE);
    return done(b,3);
  }
  const boxPaint = look === 'boxvan' ? surf('#f2f2ee', 0.35) : paint;
  // the chassis behind the cab
  const chassisTop = fire ? 1.15 : 1.0;
  const p = new Path().to(-h + 0.3, clear, DARK);
  for (const x of [...rears].sort((a, c) => a - c)) p.arch(x, r, clear, 0.06);
  p.to(cabBack + 0.02, clear, paint).to(cabBack + 0.02, chassisTop, paint).to(-h + 0.3, chassisTop, paint);
  prism(b, p.pts, p.edges, paint, W / 2 - 0.04, 0.05);
  // the cab: a steep windscreen, its arch over the front wheel
  const c = new Path().to(cabBack, clear, DARK);
  c.arch(xf, r, clear, 0.06);
  c.to(h - 0.1, clear, TRIM)
    .to(h, clear + 0.22, cabPaint)
    .to(h, 1.25, GLASS)
    .to(h - 0.3, top - 0.1, cabPaint)
    .to(h - 0.44, top, cabPaint)
    .to(cabBack, top, cabPaint);
  prism(b, c.pts, c.edges, cabPaint, W / 2, 0.1);
  const xw = (y: number): number => h - (0.3 * (y - 1.25)) / (top - 0.1 - 1.25) - 0.12;
  const yb = 1.4;
  const yt = top - 0.22;
  for (const [a, z] of fire ? [[cabBack + 0.2, h - 1.25], [h - 1.15, 9]] : [[cabBack + 0.25, 9]]) {
    const pane = clipX(
      [
        [cabBack, yb],
        [xw(yb), yb],
        [xw(yt), yt],
        [cabBack, yt],
      ],
      a,
      z,
    );
    prism(b, pane, GLASS, GLASS, W / 2 + 0.008);
  }
  // the box
  const boxTop = fire ? 2.75 : 3.0;
  box(b, -h, cabBack - 0.06, chassisTop - 0.05, boxTop, -W / 2 + 0.02, W / 2 - 0.02, boxPaint, 0.08);
  if (look === 'boxvan' && b.detail) {
    pair(b,-h+0.13,cabBack-0.2,boxTop-0.04,boxTop+0.01,W/2-0.2,W/2-0.12,HUB);
    if (b.detail === 'near') {
      box(b,-h-0.01,-h+0.03,1.18,boxTop-0.1,-0.02,0.02,NUT);
      pair(b,-h-0.025,-h+0.02,1.21,boxTop-0.2,0.45,0.49,HUB);
    }
  }
  if (look === 'ambulance') {
    const red = surf('#c8262e', 0.45);
    box(b, -h - 0.006, h + 0.006, 1.25, 1.5, -W / 2 - 0.006, W / 2 + 0.006, red);
    box(b, -h + 0.3, -h + 0.6, boxTop - 0.02, boxTop + 0.12, -W / 2 + 0.15, W / 2 - 0.15, surf('#2a6bff', 0.6));
  }
  if (fire) {
    // the doors' rolled shutters along the sides, and the ladder on the roof
    const grey = surf('#b8bcc2', 0.5);
    for (const [a, z] of [[-h + 0.25, -h + 1.75], [-h + 1.85, cabBack - 0.25]]) pair(b, a, z, chassisTop + 0.15, boxTop - 0.2, W / 2 - 0.02, W / 2 + 0.006, grey);
    const silver = surf('#d0d4d9', 0.7);
    const lx0 = -h + 0.3;
    const lx1 = h - 0.7;
    pair(b, lx0, lx1, boxTop + 0.12, boxTop + 0.22, 0.38, 0.46, silver);
    for (let x = lx0 + 0.2; x < lx1 - 0.1; x += 0.55) box(b, x, x + 0.05, boxTop + 0.13, boxTop + 0.2, -0.38, 0.38, silver);
    pair(b, -0.6, -0.4, boxTop - 0.01, boxTop + 0.13, 0.35, 0.5, TRIM);
    pair(b, lx1 - 1.0, lx1 - 0.8, boxTop - 0.01, boxTop + 0.13, 0.35, 0.5, TRIM);
  }
  if (look !== 'boxvan') box(b, h - 0.9, h - 0.6, top - 0.02, top + 0.12, -W / 2 + 0.2, W / 2 - 0.2, surf('#2a6bff', 0.6));
  wheels(b, [xf, ...rears], r, W, 0.3, 0.05);
  pair(b, h - 0.12, h + 0.012, clear + 0.3, clear + 0.46, W / 2 - 0.5, W / 2 - 0.14, HEAD);
  // the tail lamps low on the box's back
  pair(b, -h - 0.012, -h + 0.1, chassisTop - 0.02, chassisTop + 0.2, W / 2 - 0.32, W / 2 - 0.08, TAIL);
  pair(b, h - 1.2, h - 1.05, top - 0.55, top - 0.25, W / 2 - 0.02, W / 2 + 0.16, TRIM);
  lorryEnds(b, h, W, clear, -h);
  return done(b, boxTop + (fire ? 0.22 : 0));
}

/**
 * What a lorry's cab has in front, besides its lamps: a black bumper with the plate on it, and the grille between the
 * lamps; behind, a bar low across its back (`back`, where it ends) with the plate.
 */
function lorryEnds(b: Body, h: number, W: number, clear: number, back: number): void {
  box(b, h - 0.12, h + 0.05, clear + 0.02, clear + 0.24, -W / 2 + 0.05, W / 2 - 0.05, TRIM, 0.03);
  box(b, h + 0.03, h + 0.066, clear + 0.07, clear + 0.18, -0.26, 0.26, PLATE);
  box(b, h - 0.04, h + 0.01, clear + 0.3, clear + 0.62, -W / 2 + 0.56, W / 2 - 0.56, GRILLE);
  box(b, back - 0.03, back + 0.35, clear + 0.04, clear + 0.22, -W / 2 + 0.1, W / 2 - 0.1, TRIM, 0.03);
  box(b, back - 0.046, back - 0.01, clear + 0.07, clear + 0.18, -0.26, 0.26, PLATE);
}

/** A scooter with its rider: two small wheels, the floor, the shield in front, the seat; the rider in a helmet. */
function scooter(b: Body, colour: string, m: Measures): Built {
  const paint = surf(colour, 0.45);
  const h = m.len / 2;
  const r = 0.26;
  for (const x of [h - 0.3, -h + 0.32]) wheel(b, x, r, r, -0.055, 0.055, 10);
  // the body under the seat, and the floor
  prism(
    b,
    [
      [-h + 0.12, 0.34],
      [-0.05, 0.3],
      [-0.05, 0.42],
      [-0.2, 0.72],
      [-h + 0.05, 0.75],
      [-h, 0.55],
    ],
    paint,
    paint,
    0.19,
    0.05,
  );
  box(b, -0.1, h - 0.45, 0.28, 0.38, -0.17, 0.17, paint);
  // the shield and the column up to the handlebar
  prism(
    b,
    [
      [h - 0.5, 0.3],
      [h - 0.38, 0.3],
      [h - 0.24, 1.02],
      [h - 0.36, 1.02],
    ],
    paint,
    paint,
    0.21,
    0.03,
  );
  box(b, h - 0.34, h - 0.26, 1.0, 1.05, -0.36, 0.36, TRIM);
  box(b, h - 0.26, h - 0.2, 0.82, 0.94, -0.08, 0.08, HEAD);
  box(b, -h - 0.01, -h + 0.04, 0.6, 0.7, -0.08, 0.08, TAIL);
  box(b, -h + 0.18, -0.25, 0.75, 0.82, -0.15, 0.15, surf('#1c1d20', 0.2));
  // the rider: legs, a jacket leaning forward, arms to the handlebar, a helmet
  const jacket = surf(['#2b3a55', '#3b3b3b', '#6b2f2a', '#2f4a3a'][Math.abs(Math.round(colour.charCodeAt(2) + colour.charCodeAt(4))) % 4], 0.2);
  const legs = surf('#23262c', 0.1);
  box(b, -0.5, 0.05, 0.78, 0.94, -0.21, 0.21, legs);
  pair(b, 0.0, 0.14, 0.4, 0.9, 0.1, 0.2, legs);
  prism(
    b,
    [
      [-0.55, 0.88],
      [-0.25, 0.88],
      [-0.08, 1.42],
      [-0.36, 1.46],
    ],
    jacket,
    jacket,
    0.22,
    0.06,
  );
  prism(
    b,
    [
      [-0.2, 1.3],
      [-0.12, 1.38],
      [h - 0.3, 1.06],
      [h - 0.36, 0.99],
    ],
    jacket,
    jacket,
    0.3,
  );
  const helmet: XY[] = [];
  for (let k = 0; k < 8; k++) helmet.push([-0.2 + 0.16 * Math.cos((k * Math.PI) / 4), 1.62 + 0.16 * Math.sin((k * Math.PI) / 4)]);
  prism(b, helmet, paint, paint, 0.15, 0.05);
  return done(b, 1.78);
}

/** Decorative geometry stays on the same mesh and follows the existing cab outline. */
function finishCab(b: Body, m: Measures, s: Shape, taxi: boolean) {
  if (!b.detail) return;
  const left = -m.len / 2 + s.boot + s.back;
  const right = m.len / 2 - s.bonnet - s.screen;
  const mid = (left + right) / 2;
  const top = s.roof + (s.bow ?? 0);
  const w = m.wid * s.tuck[1] / 2;
  if (taxi) {
    // Dark pedestal and inset amber face keep the lit sign readable from above.
    box(b, mid - 0.21, mid + 0.21, top - 0.04, top + 0.035, -0.41, 0.41, TRIM);
    if (b.detail === 'near') {
      box(b, mid + 0.155, mid + 0.17, top + 0.05, top + 0.13, -0.29, 0.29, GRILLE);
      for (const z of [-0.24, -0.08, 0.08, 0.24])
        box(b, mid + 0.169, mid + 0.18, top + 0.065, top + 0.115, z, z + 0.06, HEAD);
    }
  } else {
    // Follow the camber on each half of the glass roof.
    for (const side of [-1, 1]) {
      const x = mid + side * (right - left) * 0.33;
      const y = top - (s.bow ?? 0) * 0.66;
      const strip: XY[] = side < 0 ? [[x,y],[mid,top]] : [[mid,top],[x,y]];
      stripe(b, strip.map(([a,h]) => [a,h + 0.006]), -w * 0.71, w * 0.71, PILLAR);
      if (b.detail === 'near') stripe(b, strip.map(([a,h]) => [a,h + 0.011]), -w * 0.62, w * 0.62, GLASS);
    }
  }
  if (b.detail === 'near') {
    // Blades sit on the sloping windscreen.
    const y = (t: number) => s.belt - 0.02 + t * (s.roof - s.belt + 0.02) + 0.012;
    const x = (t: number) => right + (1 - t) * s.screen;
    for (const z of [-0.82, 0.04]) stripe(b, [[x(0.22),y(0.22)],[x(0.16),y(0.16)]], w*z, w*(z+0.76), TRIM);
  }
}

/** At overview scale preserve each silhouette, the taxi's two-tone paint and sign,
 * the pickup bed and the sports stripe. Never roll a second regional choice. */
function distantRoad(b: Body, m: Measures, look: BodyLook, paint: Surf, sport: boolean): Built {
  const s = sport ? sporty(m) : isTrafficLook(look) ? everyday(look,m) : saloon(m);
  const h = m.len / 2, w = m.wid / 2;
  const upper = look === 'taxi2' ? surf('#ece0b4', 0.45) : paint;
  prism(b, [[-h,s.clear],[h,s.clear],[h,s.nose],[h-s.bonnet,s.belt],[-h+s.boot,s.belt],[-h,s.tail]],
    paint, paint, w);
  const profile = cabOutline(m.len,s);
  const top = s.roof + (s.bow ?? 0);
  prism(b, profile, profile.map((_,i) => i === 1 || i === profile.length - 1 ? GLASS : upper),
    GLASS, profile.map((_,i) => w * s.tuck[i < 2 ? 0 : 1]));
  for (const x of [h-s.front,-h+s.rear]) pair(b,x-s.r,x+s.r,0,s.clear+0.04,w-0.21,w,TYRE);
  pair(b,h-0.03,h+0.01,s.nose-0.15,s.nose-0.03,w-0.45,w-0.1,HEAD);
  pair(b,-h-0.01,-h+0.03,s.tail-0.15,s.tail-0.03,w-0.45,w-0.1,TAIL);
  if (look === 'pickup') box(b,-h+0.1,-h+s.boot-0.1,s.belt-0.1,s.belt+0.012,-w+0.17,w-0.17,TRIM);
  if (sport) stripe(b, profile.slice(2), -0.16, 0.16, PLATE);
  else if (!['taxi','taxi2','cab'].includes(look)) {
    const mid = (s.boot+s.back-s.bonnet-s.screen)/2;
    const radius = (m.len-s.boot-s.back-s.bonnet-s.screen)*0.33;
    box(b,mid-radius,mid+radius,s.roof-0.03,top+0.01,-w*s.tuck[1]*0.64,w*s.tuck[1]*0.64,GLASS);
  }
  if (look === 'taxi' || look === 'taxi2' || look === 'cab') {
    const mid = (s.boot+s.back-s.bonnet-s.screen)/2;
    box(b,mid-0.16,mid+0.16,top-0.03,top+0.15,-0.36,0.36,surf('#ffe9a0',0.4,0.55));
    return done(b,top+0.15);
  }
  return done(b,sport ? s.roof : top);
}

function build(kind: BodyKind, look: BodyLook, colour: string, m: Measures, detail?: Detail): Built {
  const b = new Body(detail);
  const paint = surf(colour, 0.45);
  const L = m.len;
  const h = L / 2;
  const W = m.wid;
  if (kind === 'train' && look === 'funicular') return funicular(b, m);
  if (kind === 'bus' || kind === 'tram' || kind === 'train') return long(b, kind, look === 'painted' ? colour : null, m, detail);
  if (look === 'scooter') return scooter(b, colour, m);
  if (look === 'boxvan' || look === 'ambulance' || look === 'fire') return boxTruck(b, look, colour, m);
  if (detail === 'far' && (kind === 'sedan' || kind === 'sport')) return distantRoad(b,m,look,paint,kind === 'sport');
  if (detail === 'near' && kind === 'sedan' && ['', 'taxi', 'taxi2', 'cab'].includes(look))
    return touring(b,m,look,paint);
  if (isTrafficLook(look)) return trafficCar(b, look, colour, m);
  if (look === 'truck') return truck(b, m, paint);
  if (look === 'round') return round(b, m, paint);
  if (kind === 'van') {
    // a box van: a short sloping nose, a tall body to the back; windows in the front doors only
    const clear = 0.3;
    const belt = 0.95;
    const top = clear + m.body + 0.3;
    const s: Shape = { clear, belt, nose: belt - 0.12, tail: belt, roof: top, bonnet: 0.55, screen: 0.62, boot: 0.2, back: 0, r: 0.34, front: 0.9, rear: 1.0, tuck: [0.985, 0.95], pillars: 0 };
    if (detail === 'far') {
      prism(b,[[-h,clear],[h,clear],[h,s.nose],[h-s.bonnet,belt],[h-s.bonnet-s.screen,top],[-h,top]],
        [DARK,paint,paint,GLASS,paint,paint],paint,W/2);
      for (const x of [h-s.front,-h+s.rear]) pair(b,x-s.r,x+s.r,0,clear+0.02,W/2-0.25,W/2,TYRE);
      pair(b,h-0.05,h+0.01,0.5,0.7,W/2-0.45,W/2-0.1,HEAD);
      pair(b,-h-0.01,-h+0.05,0.56,0.82,W/2-0.3,W/2-0.09,TAIL);
      return done(b,top);
    }
    if (detail) {
      // Pressed roof ribs and split rear cargo doors.
      for (const z of [-0.54,-0.27,0,0.27,0.54])
        box(b,-h+0.25,h-1.6,top-0.02,top+0.015,z-0.035,z+0.035,shade(paint,0.68));
      box(b,-h-0.01,-h+0.02,0.45,top-0.18,-0.018,0.018,TRIM);
      if (detail === 'near') pair(b,-h-0.02,-h+0.02,1.05,top-0.27,0.075,W/2-0.2,GLASS);
    }
    // its back square, as the tall body above it
    const across = hull(b, L, W, s, paint, 0.1, W / 2, [0.16, 0]);
    const y0 = belt - 0.02;
    const xa = h - s.bonnet;
    const xt = xa - s.screen;
    // the windscreen stops short of the roof, which comes down over it a little
    const out: XY[] = [
      [-h, y0],
      [xa, y0],
      [xt + 0.08, top - 0.14],
      [xt - 0.1, top],
      [-h + 0.06, top],
      [-h, top - 0.08],
    ];
    const hwB = (W / 2) * s.tuck[0];
    const hwR = (W / 2) * s.tuck[1];
    const hwAt = (y: number): number => hwB + ((hwR - hwB) * (y - y0)) / (top - y0);
    prism(b, out, [DARK, GLASS, paint, paint, paint, paint], paint, out.map(([, y]) => hwAt(y)), 0.08);
    // the front doors' windows, following the windscreen's lean
    const yb = belt + 0.14;
    const yt = top - 0.24;
    const xw = (y: number): number => xa + ((xt - xa) * (y - y0)) / (top - y0) - 0.1;
    const pane: XY[] = [
      [h - 1.75, yb],
      [xw(yb), yb],
      [xw(yt), yt],
      [h - 1.75, yt],
    ];
    prism(b, pane, GLASS, GLASS, pane.map(([, y]) => hwAt(y) + 0.008));
    wheels(b, [h - s.front, -h + s.rear], s.r, W);
    faces(b, L, s, across, 0.1);
    doors(b, L, s, across, 0.1, paint, [h - 2.05, h - s.bonnet]);
    mirrors(b, L, W, { ...s, belt: belt + 0.2 }, paint);
    return done(b, top);
  }
  if (kind === 'sport' || look === 'coupe' || look === 'roadster') {
    const s = sporty(m, look === 'coupe');
    const across = hull(b, L, W, s, paint, 0.06);
    wheels(b, [h - s.front, -h + s.rear], s.r, W);
    faces(b, L, s, across, 0.06);
    if (detail && !look) {
      for (const k of [0.23,0.35,0.47]) {
        const height = (x: number) => s.nose + (x-0.12)*(s.belt-s.nose)/(s.bonnet-0.12);
        for (const z of [-0.62,0.29]) stripe(b,[[h-k-0.055,height(k+0.055)+0.01],[h-k,height(k)+0.01]],z,z+0.33,TRIM);
      }
    }
    const nose: XY[] = [
      [h - 0.12, s.nose],
      [h - s.bonnet, s.belt],
    ];
    const deck: XY[] = [
      [-h + s.boot, s.belt],
      [-h + 0.12, s.tail],
    ];
    if (look === 'roadster') {
      // a light open two-seater: a low windscreen, one dark seat well, a roll bar, and a black nose
      openTop(b, L, W, s, 0.3);
      doors(b, L, s, across, 0.06, paint, [-h + s.boot + 0.55, h - s.bonnet]);
      box(b, -h + s.boot + 0.55, h - s.bonnet - 0.05, s.belt - 0.05, s.belt + 0.012, -W * 0.36, W * 0.36, surf('#2b2f36', 0.1));
      const xr = h - s.bonnet - 1.05;
      pair(b, xr - 0.05, xr + 0.05, s.belt, s.belt + 0.36, W * 0.3, W * 0.36, CHROME);
      box(b, xr - 0.05, xr + 0.05, s.belt + 0.3, s.belt + 0.38, -W * 0.36, W * 0.36, CHROME);
      stripe(b, [nose[0], [h - 0.7, s.nose + (0.58 / (s.bonnet - 0.12)) * (s.belt - s.nose)]], -W * 0.42, W * 0.42, surf('#17181a', 0.3));
      return done(b, s.belt + 0.3);
    }
    if (look === 'coupe') {
      // the pale roof, and two pale stripes from the nose to the tail
      const pale = surf('#efe6c8', 0.45);
      doors(b, L, s, across, 0.06, paint, cab(b, L, W, s, paint, pale));
      for (const z of [-0.36, 0.2]) {
        stripe(b, nose, z, z + 0.16, pale);
        stripe(b, deck, z, z + 0.16, pale);
      }
    } else {
      doors(b, L, s, across, 0.06, paint, cab(b, L, W, s, paint));
      // a white stripe down the middle
      const white = surf('#f5f5f0', 0.45);
      stripe(b, nose, -0.16, 0.16, white);
      stripe(b, deck, -0.16, 0.16, white);
      const roof = cabOutline(L, s).slice(2);
      stripe(b, roof, -0.16, 0.16, white);
    }
    mirrors(b, L, W, s, paint);
    return done(b, s.roof);
  }
  // the saloons: a car in traffic, a police car, the limousine and the convertible
  const s = saloon(m, look === 'limo');
  const white = kind === 'police' ? surf('#f2f2ee', 0.45) : paint;
  const old = look === 'convertible';
  // an old car's ends are squarer, and its plates sit over the chrome bumpers
  const across = hull(b, L, W, s, white, BEV, W / 2, old ? [0.08, 0.08] : undefined);
  wheels(b, [h - s.front, -h + s.rear], s.r, W);
  faces(b, L, s, across, BEV, old ? 0.31 : 0.2);
  if (look === 'convertible') {
    // open to the sky: a windscreen, two seats, the folded top behind them, and chrome at both ends
    openTop(b, L, W, s, 0.42);
    const xa = h - s.bonnet;
    doors(b, L, s, across, BEV, paint, [-h + s.boot + 0.05, xa]);
    box(b, -h + s.boot + 0.05, xa - 0.04, s.belt - 0.05, s.belt + 0.012, -W * 0.42, W * 0.42, surf('#2b2f36', 0.1));
    const seat = surf('#7a2f24', 0.3);
    for (const z of [-0.72, 0.12]) {
      box(b, xa - 1.1, xa - 0.45, s.belt, s.belt + 0.22, z, z + 0.6, seat);
      box(b, xa - 1.2, xa - 1.04, s.belt, s.belt + 0.55, z, z + 0.6, seat);
    }
    box(b, -h + s.boot - 0.1, -h + s.boot + 0.5, s.belt - 0.02, s.belt + 0.18, -W * 0.42, W * 0.42, surf('#3a2a22', 0.2));
    box(b, h - 0.03, h + 0.05, s.clear + 0.14, s.clear + 0.3, -W / 2 + 0.16, W / 2 - 0.16, CHROME);
    box(b, -h - 0.05, -h + 0.03, s.clear + 0.14, s.clear + 0.3, -W / 2 + 0.16, W / 2 - 0.16, CHROME);
    return done(b, s.belt + 0.42);
  }
  doors(b, L, s, across, BEV, white, cab(b, L, W, s, white));
  mirrors(b, L, W, s, white);
  if (kind === 'sedan' && !look) finishCab(b, m, s, false);
  const roofMid = (h - s.bonnet - s.screen + (-h + s.boot + s.back)) / 2;
  if (kind === 'police') {
    // blue doors, and the light bar on the roof (its two lamps are parts of their own, to blink: `cars.ts`)
    const blue = surf('#1d3f8f', 0.45);
    const y0 = s.clear + 0.16;
    const y1 = s.belt - 0.13;
    prism(
      b,
      [
        [-0.75, y0],
        [0.85, y0],
        [0.85, y1],
        [-0.75, y1],
      ],
      blue,
      blue,
      (x, y) => across(x, y) + 0.0015,
    );
    box(b, roofMid - 0.2, roofMid + 0.2, s.roof - 0.02, s.roof + 0.04, -0.7, 0.7, TRIM);
    return { ...done(b, s.roof + 0.15), bar: [roofMid, s.roof + 0.1, 0.33] };
  }
  if (look === 'limo') {
    // a silver line along the sides
    prism(
      b,
      [
        [-h + 0.5, s.belt - 0.16],
        [h - 0.46, s.belt - 0.16],
        [h - 0.46, s.belt - 0.12],
        [-h + 0.5, s.belt - 0.12],
      ],
      CHROME,
      CHROME,
      (x, y) => across(x, y) + 0.003,
    );
  }
  return done(b, s.roof + (s.bow ?? 0));
}

/** An open car's windscreen, `tall` high, leaning back from the bonnet's end. */
function openTop(b: Body, L: number, W: number, s: Shape, tall: number): void {
  const xa = L / 2 - s.bonnet;
  const lean = tall * 0.75;
  prism(
    b,
    [
      [xa - 0.03, s.belt - 0.03],
      [xa + 0.03, s.belt - 0.03],
      [xa - lean + 0.03, s.belt + tall],
      [xa - lean - 0.03, s.belt + tall],
    ],
    GLASS,
    GLASS,
    W * 0.43,
  );
}

/** A small round old car: a cab like a dome, a sloping tail, and a pale mudguard over each wheel. */
function round(b: Body, m: Measures, paint: Surf): Built {
  const L = m.len;
  const W = m.wid;
  const h = L / 2;
  const clear = 0.3;
  const belt = clear + m.body * 0.85;
  const r = 0.3;
  const front = 0.68;
  const rear = 0.7;
  const p = new Path().to(-h + 0.2, clear, DARK);
  p.arch(-h + rear, r, clear, 0.06).arch(h - front, r, clear, 0.06);
  p.to(h - 0.1, clear, TRIM)
    .to(h, clear + 0.2, paint)
    .to(h - 0.04, clear + 0.42, paint)
    .to(h - 0.3, belt - 0.12, paint)
    .to(h - 0.85, belt, paint)
    .to(-h + 0.8, belt, paint)
    .to(-h + 0.3, belt - 0.22, paint)
    .to(-h + 0.04, clear + 0.36, paint)
    .to(-h, clear + 0.16, TRIM);
  const hw = W / 2 - 0.12;
  prism(b, p.pts, p.edges, paint, hw, 0.09);
  // the dome: half an ellipse from the windscreen's foot over to the tail, glass at both ends
  const xa = h - 0.85;
  const xb = -h + 0.8;
  const rise = 0.55;
  const steps = 8;
  const dome: XY[] = [];
  for (let k = 0; k <= steps; k++) {
    const t = (Math.PI * k) / steps;
    dome.push([(xa + xb) / 2 + ((xa - xb) / 2) * Math.cos(t), belt - 0.02 + rise * Math.sin(t)]);
  }
  const out: XY[] = [[xb, belt - 0.02], ...dome.slice(0, -1)];
  // corners: the foot behind, then round from the front; edge 1 is the windscreen, the last the rear window
  const edges = out.map((_, i): Surf => (i === 0 ? DARK : i <= 2 ? GLASS : i === out.length - 1 ? GLASS : paint));
  const hwB = hw * 0.92;
  const hwR = hw * 0.7;
  const hwAt = (y: number): number => hwB + ((hwR - hwB) * (y - belt)) / rise;
  prism(b, out, edges, paint, out.map(([, y]) => hwAt(y)), 0.06);
  const win = inset(out, 0.1);
  const mid = (Math.min(...win.map((v) => v[0])) + Math.max(...win.map((v) => v[0]))) / 2;
  for (const [a, c] of [
    [-9, mid - 0.04],
    [mid + 0.04, 9],
  ]) {
    const pane = clipX(win, a, c);
    if (pane.length >= 3) prism(b, pane, GLASS, GLASS, pane.map(([, y]) => hwAt(y) + 0.025));
  }
  // the mudguards: a pale arch over each wheel, standing out past the body, and a running board between them
  const pale = surf('#efe6c8', 0.45);
  for (const x of [h - front, -h + rear]) {
    const guard: XY[] = [];
    const ra = r + 0.08;
    for (let k = 0; k <= 6; k++) {
      const t = (Math.PI * k) / 6;
      guard.push([x + ra * Math.cos(t), r + ra * Math.sin(t)]);
    }
    for (let k = 6; k >= 0; k--) {
      const t = (Math.PI * k) / 6;
      guard.push([x + (ra + 0.1) * Math.cos(t), r + (ra + 0.1) * Math.sin(t)]);
    }
    prism(b, guard, pale, pale, W / 2, 0.03);
  }
  pair(b, -h + rear + 0.4, h - front - 0.4, clear - 0.02, clear + 0.06, hw - 0.05, W / 2 - 0.02, TRIM);
  wheels(b, [h - front, -h + rear], r, W, 0.2, 0.07);
  pair(b, h - 0.14, h + 0.012, clear + 0.3, clear + 0.44, W / 2 - 0.42, W / 2 - 0.16, HEAD);
  pair(b, -h - 0.012, -h + 0.12, clear + 0.3, clear + 0.42, W / 2 - 0.4, W / 2 - 0.18, TAIL);
  return done(b, belt + rise);
}

/** A rubbish truck: a pale cab in front with its windscreen, a tall grey drum behind it, and the loader at the tail. */
function truck(b: Body, m: Measures, paint: Surf): Built {
  const L = m.len;
  const W = m.wid;
  const h = L / 2;
  const r = 0.47;
  const clear = 0.5;
  const cabBack = h - 1.75;
  const xf = h - 1.0;
  const xr = -h + 1.75;
  // the chassis behind the cab, in the paint
  const p = new Path().to(-h + 0.6, clear, DARK);
  p.arch(xr, r, clear, 0.06);
  p.to(cabBack + 0.02, clear, paint).to(cabBack + 0.02, 1.25, paint).to(-h + 0.6, 1.25, paint);
  prism(b, p.pts, p.edges, paint, W / 2 - 0.02, 0.06);
  // the cab: pale, a steep windscreen, its arch over the front wheel
  const white = surf('#f2f2ee', 0.45);
  const top = 2.42;
  const c = new Path().to(cabBack, clear, DARK);
  c.arch(xf, r, clear, 0.06);
  c.to(h - 0.1, clear, TRIM)
    .to(h, clear + 0.22, white)
    .to(h, 1.35, GLASS)
    .to(h - 0.22, top - 0.1, white)
    .to(h - 0.36, top, white)
    .to(cabBack, top, white);
  prism(b, c.pts, c.edges, white, W / 2, 0.1);
  const xw = (y: number): number => h - (0.22 * (y - 1.35)) / (top - 0.1 - 1.35) - 0.12;
  const pane: XY[] = [
    [cabBack + 0.3, 1.5],
    [xw(1.5), 1.5],
    [xw(2.18), 2.18],
    [cabBack + 0.3, 2.18],
  ];
  prism(b, pane, GLASS, GLASS, W / 2 + 0.008);
  // the drum, rounded, and the loader behind it with its sloping back
  box(b, -h + 0.75, cabBack - 0.08, 1.22, 2.7, -W / 2 + 0.06, W / 2 - 0.06, surf('#8d949c', 0.4), 0.22);
  prism(
    b,
    [
      [-h, 0.78],
      [-h + 0.82, 0.78],
      [-h + 0.82, 2.5],
      [-h + 0.3, 2.36],
      [-h, 1.6],
    ],
    surf('#5c626a', 0.3),
    surf('#5c626a', 0.3),
    W / 2 - 0.03,
    0.06,
  );
  wheels(b, [xf, xr], r, W, 0.3, 0.05);
  lorryEnds(b, h, W, clear, -h);
  pair(b, h - 0.12, h + 0.012, clear + 0.32, clear + 0.48, W / 2 - 0.5, W / 2 - 0.14, HEAD);
  pair(b, -h - 0.012, -h + 0.1, 0.9, 1.06, W / 2 - 0.3, W / 2 - 0.06, TAIL);
  pair(b, h - 1.2, h - 1.05, top - 0.55, top - 0.25, W / 2 - 0.02, W / 2 + 0.16, TRIM);
  return done(b, 2.7);
}

/** Keep the local fleet's paint and dimensions. No baked route, script or boarding side. */
function coach(b: Body, m: Measures, paint: Surf, band: Surf, detail: Detail): Built {
  const h = m.len / 2, w = m.wid / 2, top = m.body + 0.36;
  const roof = surf('#f4f2ec', 0.3);
  const axles = [h - 2.5, -h + 3];
  if (detail === 'far') {
    box(b, -h, h, 0.36, top, -w, w, paint);
    box(b, -h - 0.01, h + 0.01, 1.24, top - 0.38, -w - 0.01, w + 0.01, GLASS);
    box(b, -h + 0.24, h - 0.32, top - 0.02, top + 0.08, -w + 0.17, w - 0.17, roof);
    for (const x of axles) pair(b, x - 0.45, x + 0.45, 0, 0.82, w - 0.32, w + 0.02, TYRE);
    pair(b, h - 0.04, h + 0.02, 0.66, 0.86, w - 0.55, w - 0.15, HEAD);
    pair(b, -h - 0.02, -h + 0.04, 0.85, 1.1, w - 0.5, w - 0.15, TAIL);
    return done(b, top + 0.08);
  }
  return coachwork(b,m,paint,band);
}

/** A stack of closed rings. Rings wind counterclockwise as seen from the last cap.
 * Surface transitions can share the same plane, for inset lenses and machined rims. */
function shell(b: Body, layers: [V3[], Surf][], back: Surf) {
  const cap = (ring: V3[], material: Surf) => {
    for (let i=2; i<ring.length; i++) b.tri(ring[0],ring[i-1],ring[i],material);
  };
  cap([...layers[0][0]].reverse(),back);
  for (let i=1;i<layers.length;i++) {
    const prev = layers[i-1][0], [ring, material] = layers[i];
    for (let j=0;j<ring.length;j++) {
      const k = (j+1)%ring.length;
      b.quad(prev[j],prev[k],ring[k],ring[j],material);
    }
  }
  cap(layers.at(-1)![0],layers.at(-1)![1]);
}

function rounded(a: number, b: number, r: number, n: number): XY[] {
  const pts: XY[] = [];
  for (let i=0;i<4;i++) for (let j=0;j<=n;j++) {
    const angle = (i+j/n)*Math.PI/2;
    pts.push([(i===0 || i===3 ? 1 : -1)*(a-r)+r*Math.cos(angle),
      (i<2 ? 1 : -1)*(b-r)+r*Math.sin(angle)]);
  }
  return pts;
}

function alloy(b: Body, x: number, r: number, width: number, inset: number, hub: Surf) {
  const n = r > 0.4 ? 20 : 16;
  for (const sign of [-1,1]) {
    const ring = (radius: number, depth: number): V3[] => Array.from({length:n}, (_,i) => {
      const a = i * Math.PI*2/n;
      return [x+r*radius*Math.cos(a),r+r*radius*Math.sin(a)*sign,sign*(width/2-inset+depth*r)];
    });
    shell(b,[
      [ring(0.89,-0.62),TYRE],[ring(1,-0.51),TYRE],[ring(1,-0.11),TYRE],
      [ring(0.91,0),surf('#242632',0.15)],[ring(0.68,0),TYRE],
      [ring(0.64,0.026),CHROME],[ring(0.55,0.026),HUB],[ring(0.46,-0.03),NUT],
      [ring(0.29,0.04),hub],[ring(0.19,0.064),CHROME],
    ],TYRE);
    for(let i=0;i<6;i++) {
      const a = Math.PI*i/3;
      const spoke = (t: number, d: number): XY => [x+r*d*Math.cos(a+t),r+r*d*Math.sin(a+t)];
      prism(b,[spoke(-0.15,0.28),spoke(-0.1,0.54),spoke(0.1,0.54),spoke(0.15,0.28)],
        HUB,CHROME,r*0.042,0,sign*(width/2-inset+r*0.012));
    }
  }
}

function endPanel(b: Body, x: number, y: number, z: number, width: number, height: number,
  radius: number, depth: number, surface: Surf, n=2) {
  const sign = Math.sign(x);
  const pts = rounded(width/2,height/2,radius,n);
  const ring = (offset: number): V3[] => pts.map(([u,v]) => [x+sign*offset,y+v,z-sign*u]);
  shell(b,[[ring(0),surface],[ring(depth),surface]],surface);
}

function glaze(b: Body, bottom: number, top: number) {
  // Bake a sky gradient into the glass vertices. No extra texture, shader or draw call.
  for (let i=0, j=0; i<b.pos.length; i+=3, j+=2) {
    if (b.srf[j+1] !== 1) continue;
    const t = Math.max(0, Math.min(1, (b.pos[i+1]-bottom)/(top-bottom)));
    b.col[i] = 0.006 + 0.065*t;
    b.col[i+1] = 0.017 + 0.138*t;
    b.col[i+2] = 0.036 + 0.205*t;
  }
}

function coachwork(b: Body, m: Measures, paint: Surf, band: Surf): Built {
  const h=m.len/2, w=m.wid/2, top=0.36+m.body, near=b.detail==='near';
  const axles=[-h+3,h-2.5];
  const cream=surf('#fff1cf',0.45), glass=surf('#274562',1), amber=surf('#ff972c',0.6,0.22);
  const p=new Path().to(-h+0.15,0.36,TRIM);
  for (const x of axles) p.arch(x,0.5,0.36,0.06,near?10:5);
  p.to(h-0.15,0.36,TRIM).to(h,0.5,paint).to(h,1.28,paint).to(-h,1.28,paint).to(-h,0.5,TRIM);
  prism(b,p.pts,p.edges,paint,w,0.085);
  if (near) for (const x of axles) alloy(b,x,0.5,m.wid,0.041,paint);
  else wheels(b,axles,0.5,m.wid,0.3,0.04,6);
  const rim = (y:number, d:number): V3[] => rounded(h+d,w+d,0.28+d*0.5,near?4:2).map(([x,z])=>[x,y,-z]);
  shell(b,[
    [rim(1.13,-0.01),cream],[rim(1.185,0.012),cream],[rim(1.25,0.012),band],
    [rim(1.295,0.01),cream],[rim(top-0.24,0),cream],[rim(top-0.195,0.012),paint],
    [rim(top-0.11,-0.035),cream],[rim(top-0.035,-0.145),cream],[rim(top,-0.31),cream],
  ],cream);
  const pitch=(m.len-0.68)/9;
  for(let i=0;i<9;i++) {
    const x=(i-4)*pitch;
    const window = (d:number, z:number, surface:Surf) => {
      const outline = rounded(pitch/2-0.035-d,0.497-d,0.115-d,near?3:1);
      prism(b,outline.map(([u,v])=>[x+u,1.855+v]),surface,surface,z);
    };
    if(near) window(0,w+0.018,PILLAR);
    window(near?0.045:0,w+0.026,glass);
  }
  for(const s of [-1,1]) {
    const x=2.86*s;
    box(b,x-0.52,x+0.52,top-0.01,top+0.08,-0.61,0.61,HUB,near?0.035:0);
    if(near) for(let j=-2;j<=2;j++) {
      const a=x+j*0.16;
      box(b,a-0.033,a+0.033,top+0.067,top+0.085,-0.41,0.41,NUT);
    }
    endPanel(b,s*(h-0.006),1.85,0,2.035,1.065,0.115,0.026,near?PILLAR:glass,1);
    if(near) {
      endPanel(b,s*(h+0.021),s>0?1.755:1.85,0,1.94,s>0?0.785:0.96,0.079,0.006,glass);
      // Slim belt trim, running lamps and engine vents.
      const z=s*(w+0.016);
      box(b,-h+0.24,h-0.24,1.116,1.143,z-0.01,z+0.01,CHROME);
      for(const a of [-h+0.5,h-0.5]) box(b,a-0.09,a+0.09,0.63,0.69,z-0.02,z+0.02,amber);
      for(let j=0;j<5;j++) box(b,-h+0.35,-h+1.05,0.76+j*0.061,0.79+j*0.061,z-0.018,z+0.01,TRIM);
      box(b,h-0.52,h-0.45,2.17,2.22,Math.min(s*w,z+s*0.13),Math.max(s*w,z+s*0.13),TRIM);
      box(b,h-0.56,h-0.41,1.91,2.235,z-0.062+s*0.108,z+0.062+s*0.108,TRIM,0.036);
    }
    endPanel(b,s*(h-0.068),0.445,0,2.27,0.154,0.061,0.115,HUB,1);
    endPanel(b,h-0.008,0.805,s*0.825,0.36,0.36,0.175,0.035,CHROME,near?3:1);
    endPanel(b,h+0.027,0.805,s*0.825,0.268,0.268,0.13,0.019,HEAD,near?3:1);
    endPanel(b,-h,0.84,s*0.87,0.22,0.32,0.105,0.03,TAIL,1);
    if(near) endPanel(b,h,1.055,s*0.825,0.129,0.09,0.044,0.024,amber);
  }
  box(b,h,h+0.033,1.34,2.176,-0.024,0.024,HUB);
  endPanel(b,h,0.806,0,1.11,0.532,0.13,0.025,HUB,1);
  endPanel(b,h+0.025,0.806,0,1.02,0.45,0.094,0.005,GRILLE,1);
  if(near) {
    for(let i=-2;i<=2;i++) box(b,h+0.03,h+0.044,0.794+i*0.077,0.818+i*0.077,-0.468,0.468,HUB);
    box(b,h+0.044,h+0.051,0.58,1.025,-0.02,0.02,CHROME);
    for (const z of [-0.46,0.46]) box(b,h+0.027,h+0.038,1.425,1.453,z-0.302,z+0.302,PILLAR);
    for (let j=0;j<5;j++) box(b,-h-0.021,-h,0.65+j*0.078,0.684+j*0.078,-0.52,0.52,TRIM);
    // Blank destination display with a small amber stop pattern, no invented operator or route.
    for(const z of [-0.26,0,0.26]) endPanel(b,h+0.021,2.256,z,0.084,0.084,0.04,0.008,amber,1);
    box(b,h+0.021,h+0.026,2.246,2.266,-0.25,0.25,amber);
  }
  glaze(b,1.35,2.38);
  return done(b,top+0.08);
}

/** Keep the region's wheelbase, cab proportions and sign height. */
function touring(b:Body, m:Measures, look:BodyLook, paint:Surf): Built {
  const taxi = look !== '', L=m.len, h=L/2, W=m.wid, w=W/2;
  const s = look==='cab' ? everyday('cab',m) : saloon(m);
  const upper = look==='taxi2' ? surf('#ece0b4',0.45) : paint;
  const roof = s.roof+(s.bow ?? 0);
  const mid=(s.boot+s.back-s.bonnet-s.screen)/2;
  const across=hull(b,L,W,s,paint,0.105,w,[0.195,0.15]);
  doors(b,L,s,across,0.105,paint,cab(b,L,W,s,upper,upper,0.052));
  for (const x of [h-s.front,-h+s.rear]) alloy(b,x,s.r,W,0.034,taxi?TRIM:paint);
  finishCab(b,m,s,taxi);
  const amber=surf('#f79b37',0.45,0.11);
  const brow=s.nose-0.155;
  const intake=look==='cab'?0.55:0.48;
  endPanel(b,h-0.012,brow-0.023,0,intake+0.07,0.23,0.065,0.038,CHROME);
  endPanel(b,h+0.026,brow-0.023,0,intake,0.19,0.047,0.009,GRILLE);
  for(let i=-1;i<=1;i++) box(b,h+0.035,h+0.043,brow-0.03+i*0.049,brow-0.018+i*0.049,-intake*0.44,intake*0.44,NUT);
  for(const sign of [-1,1]) {
    const z=sign*(w-0.44);
    endPanel(b,h-0.023,brow,z,0.332,0.146,0.065,0.045,TRIM);
    endPanel(b,h+0.022,brow,z,0.29,0.109,0.053,0.012,HEAD);
    endPanel(b,h+0.034,brow,z+sign*0.11,0.066,0.102,0.032,0.004,amber,1);
    endPanel(b,-h-0.005,s.tail-0.191,z,0.411,0.146,0.05,0.02,TRIM);
    endPanel(b,-h-0.025,s.tail-0.191,z,0.378,0.117,0.043,0.012,TAIL);
    endPanel(b,-h-0.037,s.tail-0.19,z-sign*0.11,0.108,0.036,0.017,0.007,PLATE,1);
    const x=sign*h;
    endPanel(b,x-sign*0.04,s.clear+0.156,0,1.34,0.124,0.055,0.076,TRIM);
    endPanel(b,x+sign*0.036,s.clear+0.158,0,0.435,0.106,0.021,0.012,PLATE,1);
    // Hood creases follow the slope of the bonnet.
    const slope=(s.belt-s.nose)/(s.bonnet-0.12);
    stripe(b,[[h-0.225,s.nose+slope*0.105],[h-s.bonnet+0.08,s.belt-slope*0.08]],z-0.014,z+0.014,shade(paint,1.22));
    const mx = h-s.bonnet-0.15, mz=sign*(w+0.052);
    box(b,mx-0.045,mx+0.045,s.belt-0.016,s.belt+0.04,mz-0.14,mz+0.14,PILLAR);
    box(b,mx-0.113,mx+0.041,s.belt+0.022,s.belt+0.14,mz-0.116,mz+0.116,upper,0.042);
    endPanel(b,mx-0.114,s.belt+0.082,mz,0.182,0.077,0.03,0.006,HUB,1);
  }
  pair(b,-h+s.rear+0.41,h-s.front-0.41,s.clear+0.064,s.clear+0.113,w-0.048,w-0.007,TRIM);
  for (const x of [-0.82,0.016]) pair(b,x,x+0.166,s.belt-0.166,s.belt-0.13,w-0.022,w+0.014,HUB);
  if(taxi) {
    box(b,mid-0.158,mid+0.158,roof+0.023,roof+0.15,-0.36,0.36,surf('#ffcb4e',0.45,0.25),0.032);
    for(const sign of [-1,1]) {
      const z=sign*(w-0.009);
      for(let j=0;j<20;j++) {
        const x=-0.88+j*0.088, y=s.belt-0.29+0.043*(j%2);
        box(b,x,x+0.044,y,y+0.043,z-0.005,z+0.005,look==='cab'?PLATE:TRIM);
      }
    }
  }
  glaze(b,s.belt,roof);
  return done(b,roof+(taxi?0.15:0));
}

/** A bus, a tram or a train: long, its windows in a band, its wheels (a tram's and a train's on bogies) half hidden. */
function long(b: Body, kind: 'bus' | 'tram' | 'train', own: string | null, m: Measures, detail?: Detail): Built {
  const L = m.len;
  const W = m.wid;
  const h = L / 2;
  const paint = surf(kind === 'bus' ? (own ?? '#e8b923') : kind === 'train' ? '#2f5d8a' : '#e9e6df', 0.45);
  const band = surf(kind === 'bus' ? '#20242b' : kind === 'train' ? '#e9e6df' : '#c8362e', 0.45);
  if (kind === 'bus') {
    if (detail) return coach(b, m, paint, band, detail);
    const clear = 0.36;
    const top = clear + m.body;
    const r = 0.5;
    const p = new Path().to(-h + 0.12, clear, DARK);
    p.arch(-h + 3.0, r, clear, 0.06).arch(h - 2.5, r, clear, 0.06);
    p.to(h - 0.12, clear, TRIM).to(h, clear + 0.2, TRIM).to(h, top - 0.35, paint).to(h - 0.12, top - 0.08, paint).to(h - 0.45, top, paint).to(-h + 0.3, top, paint).to(-h, top - 0.25, paint).to(-h, clear + 0.2, TRIM);
    prism(b, p.pts, p.edges, paint, W / 2, 0.12);
    box(b, -h - 0.01, h + 0.01, clear + 0.9, top - 0.4, -W / 2 - 0.01, W / 2 + 0.01, GLASS);
    box(b, -h - 0.006, h + 0.006, clear + 0.42, clear + 0.62, -W / 2 - 0.006, W / 2 + 0.006, band);
    box(b, -h + 0.6, h - 0.6, top - 0.02, top + 0.08, -W / 2 + 0.55, W / 2 - 0.55, surf('#f4f2ec', 0.3));
    wheels(b, [h - 2.5, -h + 3.0], r, W, 0.3, 0.06);
    pair(b, h - 0.06, h + 0.012, clear + 0.3, clear + 0.46, W / 2 - 0.55, W / 2 - 0.15, HEAD);
    pair(b, -h - 0.012, -h + 0.06, 0.9, 1.1, W / 2 - 0.5, W / 2 - 0.15, TAIL);
    return done(b, top + 0.08);
  }
  const clear = kind === 'train' ? 0.45 : 0.32;
  const top = clear + m.body;
  const grey = surf('#3a3d44', 0.2);
  // the cars: a tram in two halves with the joint between them, a train in one with its cab in front
  const rake = kind === 'train' ? 1.3 : 0.35;
  const halves: Array<[number, number, boolean, boolean]> = kind === 'tram' ? [[0.38, h, false, true], [-h, -0.38, true, false]] : [[-h, h, false, true]];
  for (const [x0, x1, noseBack, noseFront] of halves) {
    const p = new Path().to(x0 + (noseBack ? 0.45 : 0), clear, DARK);
    if (noseFront) p.to(x1 - 0.45, clear, paint).to(x1, clear + 0.55, paint).to(x1, clear + 1.0, GLASS).to(x1 - rake, top - 0.25, paint).to(x1 - rake - 0.2, top, paint);
    else p.to(x1, clear, paint).to(x1, top, paint);
    if (noseBack) p.to(x0 + rake + 0.2, top, paint).to(x0 + rake, top - 0.25, GLASS).to(x0, clear + 1.0, paint).to(x0, clear + 0.55, paint);
    else p.to(x0, top, paint);
    prism(b, p.pts, p.edges, paint, W / 2, 0.12);
    // the windows in a band along the sides, stopping where the windscreen leans back
    box(b, noseBack ? x0 + rake + 0.25 : x0 + 0.05, noseFront ? x1 - rake - 0.25 : x1 - 0.05, clear + 1.0, top - 0.6, -W / 2 - 0.01, W / 2 + 0.01, GLASS);
    box(b, x0 + (noseBack ? 0.5 : 0), x1 - (noseFront ? 0.5 : 0), clear + 0.5, clear + 0.72, -W / 2 - 0.006, W / 2 + 0.006, band);
  }
  if (kind === 'tram') box(b, -0.4, 0.4, clear + 0.06, top - 0.06, -W / 2 + 0.08, W / 2 - 0.08, grey);
  // the bogies under it, each on two axles, and the pantograph on the roof
  if (detail && detail !== 'far') {
    // The front of the train slopes. Keep the rooftop units clear of its cab and pantograph.
    for (const x of [-h * 0.56, h * 0.72]) {
      box(b,x-0.86,x+0.86,top-0.02,top+0.1,-0.57,0.57,HUB);
      if (detail === 'near') for (let i=-3;i<=3;i++)
        box(b,x+i*0.2-0.04,x+i*0.2+0.04,top+0.085,top+0.116,-0.41,0.41,NUT);
    }
    for (const [a,z,back,front] of halves) {
      const l = a + (back ? rake : 0.16), r = z - (front ? rake : 0.16);
      const n = Math.ceil((r-l)/1.55);
      for (let i=1;i<n;i++) {
        const x = l+(r-l)*i/n;
        box(b,x-0.055,x+0.055,clear+0.97,top-0.57,-W/2-0.022,W/2+0.022,paint);
      }
    }
  }
  const bogies = kind === 'tram' ? [h - 2.4, 0, -h + 2.4] : [h - 3.6, -h + 3.6];
  const r = kind === 'train' ? 0.42 : 0.32;
  for (const x of bogies) {
    box(b, x - 1.1, x + 1.1, r * 0.6, clear + 0.02, -W / 2 + 0.45, W / 2 - 0.45, DARK);
    if (detail !== 'far') wheels(b, [x - 0.7, x + 0.7], r, W, 0.16, 0.32, 10);
    else box(b,x-0.98,x+0.98,0,clear,-W/2+0.3,W/2-0.3,DARK);
  }
  const xp = kind === 'tram' ? h * 0.5 : h * 0.25;
  box(b, xp - 0.45, xp + 0.45, top, top + 0.12, -0.4, 0.4, grey);
  prism(
    b,
    [
      [xp - 0.3, top + 0.1],
      [xp - 0.22, top + 0.1],
      [xp + 0.36, top + 0.74],
      [xp + 0.28, top + 0.74],
    ],
    grey,
    grey,
    0.03,
  );
  box(b, xp + 0.24, xp + 0.4, top + 0.72, top + 0.78, -0.8, 0.8, grey);
  pair(b, h - 0.08, h + 0.012, clear + 0.62, clear + 0.8, W / 2 - 0.55, W / 2 - 0.15, HEAD);
  pair(b, -h - 0.012, -h + 0.08, clear + 0.62, clear + 0.8, W / 2 - 0.55, W / 2 - 0.15, TAIL);
  return done(b, top + 0.12);
}

/**
 * A funicular's car, after Lisbon's (the Glória, the Bica, the Lavra): short, yellow, a band of cream round its
 * windows, big windows at both ends, since it goes up and down without turning, a lamp at each, two axles under it
 * and a trolley pole trailing from its roof. Seen from above, the game's view: a short yellow car with cream edges
 * and the pole, not the long blue train. No company's name or emblem.
 */
function funicular(b: Body, m: Measures): Built {
  const L = m.len;
  const W = m.wid;
  const h = L / 2;
  const clear = 0.36;
  const top = clear + m.body;
  const belt = clear + 1.05;
  const yellow = surf('#f2b705', 0.4);
  const cream = surf('#f4efdf', 0.35);
  const grey = surf('#3a3d44', 0.2);
  // the body from the side: square ends, the roof rounding down to them
  const p = new Path().to(-h + 0.1, clear, DARK).to(h - 0.1, clear, yellow).to(h, clear + 0.12, yellow).to(h, top - 0.22, yellow).to(h - 0.3, top, yellow).to(-h + 0.3, top, yellow).to(-h, top - 0.22, yellow).to(-h, clear + 0.12, yellow);
  prism(b, p.pts, p.edges, yellow, W / 2, 0.1);
  // the cream round the windows, sides and ends: the sill, the posts between the windows and the band above them
  const z = W / 2 + 0.008;
  box(b, -h - 0.008, h + 0.008, belt, top - 0.24, -z, z, cream);
  const win0 = belt + 0.1;
  const win1 = top - 0.42;
  // five windows a side, between six posts; the end windows over the lamp
  const posts = 6;
  const span = L - 0.7;
  for (let k = 0; k < posts - 1; k++) {
    const x0 = -span / 2 + (span * k) / (posts - 1) + 0.09;
    const x1 = -span / 2 + (span * (k + 1)) / (posts - 1) - 0.09;
    box(b, x0, x1, win0, win1, -z - 0.006, z + 0.006, GLASS);
  }
  box(b, -h - 0.014, h + 0.014, win0, win1, -W / 2 + 0.3, W / 2 - 0.3, GLASS);
  // a thin dark line under the cream, along the sides
  box(b, -h + 0.05, h - 0.05, belt - 0.07, belt - 0.02, -z - 0.004, z + 0.004, grey);
  // a lamp at each end, in the middle of the dash
  box(b, -h - 0.016, h + 0.016, clear + 0.5, clear + 0.72, -0.16, 0.16, HEAD);
  // the roof: cream along both edges, so the car reads from above, and the pole's base in the middle
  box(b, -h + 0.32, h - 0.32, top - 0.01, top + 0.025, W / 2 - 0.38, W / 2 - 0.12, cream);
  box(b, -h + 0.32, h - 0.32, top - 0.01, top + 0.025, -W / 2 + 0.12, -W / 2 + 0.38, cream);
  box(b, -0.5, 0.5, top, top + 0.16, -0.32, 0.32, grey);
  // the trolley pole, trailing back and up from its base, with its shoe at the end
  const x0 = 0.2;
  const x1 = -h + 0.6;
  prism(
    b,
    [
      [x0 - 0.06, top + 0.12],
      [x0 + 0.06, top + 0.16],
      [x1 + 0.03, top + 1.05],
      [x1 - 0.06, top + 1.0],
    ],
    grey,
    grey,
    0.035,
  );
  box(b, x1 - 0.14, x1 + 0.06, top + 0.98, top + 1.08, -0.12, 0.12, grey);
  // two axles under it, close to the ends
  for (const x of [h - 1.7, -h + 1.7]) {
    box(b, x - 0.75, x + 0.75, 0.22, clear + 0.02, -W / 2 + 0.4, W / 2 - 0.4, DARK);
    wheels(b, [x], 0.3, W, 0.14, 0.3, 10);
  }
  return done(b, top + 0.16);
}

function done(b: Body, roof: number): Built {
  return { geometry: b.geometry(), triangles: b.triangles, roof };
}

const built = new Map<string, Built>();

/** A car's body, nose along +x, the ground at y = 0, made once for each kind, look, colour and size and kept. */
export function carBody(kind: BodyKind, look: BodyLook, colour: string, m: Measures, detail?: Detail): Built {
  if (detail && kind === 'bus' && look !== 'painted') colour = '#e8b923';
  if (detail && (kind === 'tram' || kind === 'train')) colour = '#ffffff';
  const k = `${kind}|${look}|${colour}|${m.len}|${m.wid}|${m.body}|${detail ?? ''}`;
  let b = built.get(k);
  if (!b) {
    b = build(kind, look, colour, m, detail);
    built.set(k, b);
    if (detail) b.geometry.addEventListener('dispose', () => built.delete(k));
  }
  return b;
}

let material: MeshStandardMaterial | null = null;

/** The one material of every car: its colours from the corners, lamps that glow and glass that shines (`aSurf`). */
export function carMaterial(): MeshStandardMaterial {
  if (material) return material;
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aSurf;\nvarying vec2 vSurf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = aSurf;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSurf;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.12, vSurf.y);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vSurf.x * 1.4;');
  };
  m.customProgramCacheKey = () => 'car-body-1';
  material = m;
  return m;
}

/** Whether the cars have their shapes: `?try=boxcars` keeps the cars of boxes, to compare. */
export function bodiesOn(): boolean {
  try {
    return !(new URLSearchParams(location.search).get('try') ?? '').split(',').includes('boxcars');
  } catch {
    return true;
  }
}
