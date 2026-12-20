/**
 * The road network of one square, for driving and walking: the map's road lines with their
 * lengths, a spatial index of their segments, and where lines meet. Cars and people follow a
 * line by arc length and move to a connected line at its end, or at a junction along it.
 */

import type { LineFeature, LineKind } from '../geo/osm';
import type { Pt } from '../geo/polygon';

const DRIVE = new Set<LineKind>(['motorway', 'primary', 'secondary', 'tertiary', 'minor', 'service']);
const WALK = new Set<LineKind>(['primary', 'secondary', 'tertiary', 'minor', 'service', 'path']);
/** Traffic keeps to real streets; driveways and car parks stay quiet. */
const TRAFFIC = new Set<LineKind>(['motorway', 'primary', 'secondary', 'tertiary', 'minor']);

/** How fast traffic drives on each kind of road (m/s). */
export const SPEED_LIMIT: Record<string, number> = { motorway: 21, primary: 14, secondary: 12.5, tertiary: 11, minor: 8.5, service: 5 };

const CELL = 32;
/** how far across from a track's middle a car touches a train or tram on it (m): half a train's width, and half a car's length */
const RAIL_REACH_M = 6;
/** Line ends this close to another line are joined to it (m). */
const JOIN_M = 2.5;
/**
 * The least track a train or tram runs on (m, all of a connected stretch): a bit of track between two
 * tunnels gets none. In Shibuya a 25 m train went to and fro across a square on 6 m of railway where a
 * line comes up for a moment (the owner, 24 November). The bit of track is still drawn.
 */
const TRAIN_MIN_M = 200;
const TRAM_MIN_M = 80;
/** a funicular's track is enough for its one short car from this long (Lisbon's Lavra is 188 m) */
const FUNICULAR_MIN_M = 60;
/**
 * At the end of a line, a tram or train goes on along another unless that one doubles back (turns by more
 * than 120°): a way split at a tight corner is a corner, two legs of a loop drawn apart are not.
 */
export const RAIL_ON = -0.5;
/**
 * Double track: a tram keeps to the track on the side its country drives on. The map draws the two tracks
 * as two lines and says of neither which way it is run, so a track's way is told from the other one beside
 * it: every `RAIL_STEP_M` along a tram track, another tram track `RAIL_PAIR_MIN_M` to `RAIL_PAIR_MAX_M`
 * away (middle to middle; wider at a stop with its platform between) that runs within 20° of it. Players in
 * Augsburg and Dresden: "Why is there left-hand traffic at the trams?" (r/dresden, November 2026): a tram's
 * way was drawn by chance, so half of them ran on the left-hand track.
 */
const RAIL_STEP_M = 8;
const RAIL_PAIR_MIN_M = 2.2;
const RAIL_PAIR_MAX_M = 7.5;
const RAIL_PAIR_COS = 0.94;
const RAIL_RUN_M = 48;
/** A stretch with no track beside it for a moment (points, a crossing) between two that agree keeps their way, up to this long (m). */
const RAIL_GAP_M = 80;

export interface Conn {
  line: number;
  /** arc length on that line where the two meet */
  s: number;
}

export interface RoadLine {
  kind: LineKind;
  pts: Pt[];
  /** arc length at each point */
  cum: Float32Array;
  len: number;
  w: number;
  drive: boolean;
  bridge: boolean;
  walk: boolean;
  traffic: boolean;
  tram: boolean;
  /** a railway track, for trains */
  train: boolean;
  /**
   * a funicular's track, a train's to run on: the map has one car going up and down it, or two that pass
   * half way. Two of the game's trains on it met head on half way up the hill and both went back (the Peak
   * Tram in Hong Kong, the owner, 11 December 2026: "the mountains stop the trains"), so it gets one.
   */
  funicular: boolean;
  /** for railway and tram track, the connected stretch of track it is part of (one number for all of it); -1 for any other line */
  piece: number;
  /** railway or tram track too short for a train or tram to run on (`TRAIN_MIN_M`): drawn, never used */
  short: boolean;
  /** a one-way street: traffic goes only with the points (1) or only against them (-1); 0 both ways */
  oneway: 0 | 1 | -1;
  /**
   * a tram track that is one of two side by side: the way trams run on it, every `RAIL_STEP_M` along it
   * (1 with the points, -1 against them, 0 where it is single track or can't be told). Apart from `oneway`,
   * which is for cars and the police. Null on everything that is no tram track.
   */
  railWay: Int8Array | null;
  /** a stairway */
  steps: boolean;
  /** a way through a building (`passages.ts`) */
  passage: boolean;
  /**
   * A tunnel, below the ground (`tunnels.ts`): reached only at its ends, never from a street that
   * crosses over it, and left out of everything that looks for a place on the roads.
   */
  tunnel: boolean;
  /** for a tunnel, whether each end is a portal: where it comes out into the open (not a joint with more tunnel) */
  portal: [boolean, boolean];
  /**
   * For a tunnel, how far in from each end its mouth really is (m). The map often starts a tunnel at
   * the junction before it, so the first metres lie out in the open with a street crossing them (in
   * Monaco the mouth was drawn over the whole crossing, 29 November); the mouth is where the tunnel
   * is clear of the streets around.
   */
  mouth: [number, number];
  /** for a tunnel, which whole tunnel it is a piece of (one number for all pieces joined underground); -1 for any other line */
  bore: number;
  /** lines met at the start and at the end */
  ends: [Conn[], Conn[]];
  /** other lines that begin or end somewhere along this one */
  joins: Array<{ s: number; line: number; s2: number }>;
}

/** A place on the network, and the way along the line (+1 with the points, -1 against). */
export interface PathState {
  line: number;
  s: number;
  dir: 1 | -1;
}

export interface Near {
  line: number;
  s: number;
  d: number;
  x: number;
  y: number;
}

/**
 * What the way against a one-way street counts as, for a route (m): ten times its length and 5 km more
 * for each stretch between junctions, which is further than any way round on the map of one square. So a
 * route keeps to the one-way streets wherever the map has a way that does, and takes one against its
 * arrow, as few stretches as it can, only where the map leaves no other way. With 300 m in place of the
 * 5 km, six routes in 552 across Dresden's centre still ran against one (29 November).
 */
const wrongWay = (m: number): number => m * 10 + 5000;

/**
 * What a metre of a lane under a roof counts as, for a route (the owner, 19 December 2026: "Fix the arrow
 * leading through covered lanes"). A back lane or a driveway that runs under a building (a way through a block,
 * a close under a tenement) cannot be seen from straight above: the arrow and the route's line led at a roof,
 * and nothing showed the way in. Near Times Square the way to a door on West 43rd Street went through 61 m of
 * such a lane from West 44th. So a route keeps to the open streets wherever the way round is less than twenty
 * times the roofed stretch longer, and goes under a roof where a place lies behind one.
 *
 *  - a lane (`service`): every metre under a roof, a gateway's few as well;
 *  - a side street (`minor`): what a stretch under a roof is longer than `ROOF_FREE_STREET_M`: a house built over
 *    the street, a town gate and an arch are driven through as before;
 *  - a bigger street: never. Its underpass is wide, the traffic drives into it, and it comes out where one looks.
 */
const ROOF_COUNTS = 20;
const ROOF_FREE_STREET_M = 15;
/** how far apart a line is asked whether a roof is over it (m) */
const ROOF_STEP_M = 1;
/** how much of a stretch under a roof counts as its plain metres, by the kind of street (m) */
const roofFree = (kind: LineKind): number => (kind === 'service' ? 0 : kind === 'minor' ? ROOF_FREE_STREET_M : Infinity);

/**
 * A car this near a junction is still in it (m): the first metres of a route, and its last ones, count the
 * same either way. Without it a car a metre past the corner it was to turn at, on a one-way street, was sent
 * on to the next one.
 */
const IN_JUNCTION_M = 12;

export interface RouteField {
  /**
   * what the way from each node to the goal counts as: its metres, more for each stretch against a one-way street
   * (`wrongWay`), and more for a lane under a roof (`ROOF_COUNTS`)
   */
  dist: Float64Array;
  /** the metres of that way */
  metres: Float64Array;
  /** whether that way runs against a one-way street somewhere (1) */
  against: Uint8Array;
  line: number;
  s: number;
  x: number;
  y: number;
}

export type Pick = (options: PathState[], from: PathState | null) => PathState | null;

export class RoadNet {
  readonly lines: RoadLine[] = [];
  private readonly cells = new Map<number, number[]>();
  private readonly segLine: number[] = [];
  private readonly segIdx: number[] = [];
  private readonly trafficLines: number[] = [];
  private readonly walkLines: number[] = [];
  private readonly driveLines: number[] = [];
  private readonly tramLines: number[] = [];
  private readonly trainLines: number[] = [];
  // the drivable network as a graph, for routes: a node at each line end and junction
  private readonly bps: Float32Array[] = [];
  private readonly nodeAt: Int32Array[] = [];
  private readonly nodeLine: number[] = [];
  private readonly nodeS: number[] = [];
  // each edge: the node it leads to, its metres, and the way along the line it is driven (1 with the
  // points, -1 against them; 0 between two lines at a junction)
  private readonly adj: Array<Array<[number, number, 0 | 1 | -1]>> = [];
  /**
   * for each line, its stretches under a roof that count for more in a route (`cover`), in order: where each
   * begins and ends along the line (m), and what a metre of it counts as on top of itself
   */
  private roofed: Array<Array<[number, number, number]>> = [];
  /** for each edge of the graph (as `adj`), what it counts as on top of its metres for the roofs over it (m) */
  private roofToll: Array<number[] | null> = [];

  /** `leftHand`: whether traffic keeps left here, for the track a tram keeps to. */
  constructor(features: LineFeature[], readonly half: number, readonly leftHand = false) {
    const tagged = new Map<number, 1 | -1>();
    for (const f of features) {
      // tram tracks come as narrow rail lines; trams follow them like cars follow roads
      const tram = f.kind === 'rail' && f.widthM < 2;
      // the wider ones are railway tracks, for trains
      const train = f.kind === 'rail' && !tram;
      if (!DRIVE.has(f.kind) && !WALK.has(f.kind) && !tram && !train) continue;
      const pts: Pt[] = [];
      for (const p of f.pts) {
        const q = pts[pts.length - 1];
        if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05) pts.push(p);
      }
      if (pts.length < 2) continue;
      const cum = new Float32Array(pts.length);
      for (let i = 1; i < pts.length; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const len = cum[pts.length - 1];
      if (len < 2) continue;
      const id = this.lines.length;
      if (tram && f.railDir) tagged.set(id, f.railDir);
      this.lines.push({ kind: f.kind, pts, cum, len, w: f.widthM, bridge: f.bridge, drive: DRIVE.has(f.kind), walk: WALK.has(f.kind), traffic: TRAFFIC.has(f.kind), tram, train, funicular: train && !!f.funicular, piece: -1, short: false, oneway: f.oneway ?? 0, railWay: null, steps: !!f.steps, passage: !!f.passage, tunnel: !!f.tunnel, portal: [false, false], mouth: [0, 0], bore: -1, ends: [[], []], joins: [] });
      for (let i = 0; i < pts.length - 1; i++) {
        const seg = this.segLine.length;
        this.segLine.push(id);
        this.segIdx.push(i);
        const [ax, ay] = pts[i];
        const [bx, by] = pts[i + 1];
        const x0 = Math.floor(Math.min(ax, bx) / CELL);
        const x1 = Math.floor(Math.max(ax, bx) / CELL);
        const y0 = Math.floor(Math.min(ay, by) / CELL);
        const y1 = Math.floor(Math.max(ay, by) / CELL);
        for (let cy = y0; cy <= y1; cy++)
          for (let cx = x0; cx <= x1; cx++) {
            const k = key(cx, cy);
            const list = this.cells.get(k);
            if (list) list.push(seg);
            else this.cells.set(k, [seg]);
          }
      }
    }
    this.connect();
    this.markShort();
    this.markTunnels();
    this.railSides(tagged);
    this.lines.forEach((l, i) => {
      // no one walks in a tunnel; traffic is never put down in one, and gets in by its ends
      if (l.tunnel) return;
      if (l.traffic) this.trafficLines.push(i);
      if (l.walk) this.walkLines.push(i);
      if (l.drive) this.driveLines.push(i);
      if (l.tram && !l.short) this.tramLines.push(i);
      if (l.train && !l.short) this.trainLines.push(i);
    });
    this.graph();
  }

  private graph(): void {
    this.lines.forEach((l, i) => {
      if (!l.drive) {
        this.bps.push(new Float32Array(0));
        this.nodeAt.push(new Int32Array(0));
        return;
      }
      const at = [0, ...l.joins.filter((j) => this.lines[j.line].drive).map((j) => j.s), l.len].sort((a, b) => a - b).filter((v, k, arr) => k === 0 || v - arr[k - 1] > 0.01);
      const ids = new Int32Array(at.length);
      at.forEach((sv, k) => {
        ids[k] = this.adj.length;
        this.adj.push([]);
        this.nodeLine.push(i);
        this.nodeS.push(sv);
        if (k > 0) {
          this.adj[ids[k]].push([ids[k - 1], sv - at[k - 1], -1]);
          this.adj[ids[k - 1]].push([ids[k], sv - at[k - 1], 1]);
        }
      });
      this.bps.push(Float32Array.from(at));
      this.nodeAt.push(ids);
    });
    this.lines.forEach((l, i) => {
      if (!l.drive) return;
      for (const j of l.joins) {
        if (!this.lines[j.line].drive) continue;
        const a = this.nodeNear(i, j.s);
        const b = this.nodeNear(j.line, j.s2);
        this.adj[a].push([b, 1, 0]);
        this.adj[b].push([a, 1, 0]);
      }
      for (const end of [0, 1] as const) {
        const a = this.nodeAt[i][end === 0 ? 0 : this.nodeAt[i].length - 1];
        for (const c of l.ends[end]) {
          if (!this.lines[c.line].drive) continue;
          const b = this.nodeNear(c.line, c.s);
          this.adj[a].push([b, 1, 0]);
          this.adj[b].push([a, 1, 0]);
        }
      }
    });
  }

  private nodeNear(line: number, sv: number): number {
    const at = this.bps[line];
    let best = 0;
    for (let k = 1; k < at.length; k++) if (Math.abs(at[k] - sv) < Math.abs(at[best] - sv)) best = k;
    return this.nodeAt[line][best];
  }

  /** The two nodes either side of a place on a line (the one before it first), with the metres to each. */
  private around(line: number, sv: number): Array<[number, number]> {
    const at = this.bps[line];
    let k = 0;
    while (k < at.length - 2 && at[k + 1] < sv) k++;
    return [[this.nodeAt[line][k], Math.abs(sv - at[k])], [this.nodeAt[line][k + 1], Math.abs(at[k + 1] - sv)]];
  }

  /** What `m` metres along a line count as for a route, driven `dir` (0: between two lines at a junction). */
  private toll(line: number, dir: 0 | 1 | -1, m: number): number {
    return dir === 0 || mayGo(this.lines[line], dir) ? m : wrongWay(m);
  }

  /**
   * Tells the network where its streets run under a roof (`over`: whether one is over a point; the world's
   * `Roofs`), so that a route keeps out from under them where it can (`ROOF_COUNTS`). Without it no roof counts.
   * `within`: whether a roof may lie in a box at all, a quick no for most of a town (a square is loaded while
   * the game is played, and this must not hold it up).
   */
  cover(over: (x: number, y: number) => boolean, within: (x0: number, y0: number, x1: number, y1: number) => boolean = () => true): void {
    this.roofed = this.lines.map((l) => {
      const free = roofFree(l.kind);
      if (!l.drive || l.tunnel || free === Infinity) return [];
      const runs: Array<[number, number]> = [];
      let from = -1;
      for (let k = 0; k + 1 < l.pts.length; k++) {
        const [ax, ay] = l.pts[k];
        const [bx, by] = l.pts[k + 1];
        const a = l.cum[k];
        const b = l.cum[k + 1];
        if (!within(Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by))) {
          if (from >= 0) runs.push([from, a]);
          from = -1;
          continue;
        }
        for (let sv = Math.ceil(a / ROOF_STEP_M) * ROOF_STEP_M; sv < b; sv += ROOF_STEP_M) {
          const t = (sv - a) / (b - a);
          const on = over(ax + (bx - ax) * t, ay + (by - ay) * t);
          if (on && from < 0) from = sv;
          else if (!on && from >= 0) {
            runs.push([from, sv]);
            from = -1;
          }
        }
      }
      if (from >= 0) runs.push([from, l.len]);
      // what is longer than the free metres counts, spread over the whole stretch
      return runs.filter(([a, b]) => b - a > free).map(([a, b]): [number, number, number] => [a, b, (ROOF_COUNTS - 1) * (1 - free / (b - a))]);
    });
    this.roofToll = this.adj.map((edges, u) =>
      this.roofed[this.nodeLine[u]].length ? edges.map(([v, , way]) => (way === 0 ? 0 : this.roofOver(this.nodeLine[u], this.nodeS[u], this.nodeS[v]))) : null,
    );
  }

  /** What the roofs over a line between two places along it count as, on top of its metres (m). */
  private roofOver(line: number, from: number, to: number): number {
    const runs = this.roofed[line];
    if (!runs?.length) return 0;
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    let more = 0;
    for (const [a, b, each] of runs) more += Math.max(0, Math.min(hi, b) - Math.max(lo, a)) * each;
    return more;
  }

  /** Whether a stretch of a line this long, driven this way, is one against a one-way street, for a route. */
  private wrong(line: number, dir: 0 | 1 | -1, m: number, near = false): boolean {
    return dir !== 0 && !(near && m <= IN_JUNCTION_M) && !mayGo(this.lines[line], dir);
  }

  /**
   * What the bit of a line at a route's start or end counts as, from one place along it to another: its metres,
   * more against a one-way street unless within a junction (`IN_JUNCTION_M`: free either way there), and more
   * under a roof.
   */
  private tollNear(line: number, from: number, to: number): number {
    const m = Math.abs(to - from);
    return (this.wrong(line, to >= from ? 1 : -1, m, true) ? wrongWay(m) : m) + this.roofOver(line, from, to);
  }

  /** The points of a line from one arc length to another, either way round. */
  private slice(line: number, from: number, to: number): Pt[] {
    const l = this.lines[line];
    const out: Pt[] = [this.point(line, from)];
    if (to >= from) {
      for (let i = 0; i < l.pts.length; i++) if (l.cum[i] > from && l.cum[i] < to) out.push(l.pts[i]);
    } else {
      for (let i = l.pts.length - 1; i >= 0; i--) if (l.cum[i] < from && l.cum[i] > to) out.push(l.pts[i]);
    }
    out.push(this.point(line, to));
    return out;
  }

  /**
   * The way by road from everywhere to the road nearest a point: what a route there follows. It keeps to
   * one-way streets where the map has a way round (`wrongWay`).
   */
  field(x: number, y: number): RouteField | null {
    const n = this.nearest(x, y, 200, 'drive');
    if (!n) return null;
    const dist = new Float64Array(this.adj.length).fill(Infinity);
    const metres = new Float64Array(this.adj.length).fill(Infinity);
    const against = new Uint8Array(this.adj.length);
    // a binary heap of [distance, node]
    const heap: Array<[number, number]> = [];
    const push = (d: number, v: number) => {
      heap.push([d, v]);
      let k = heap.length - 1;
      while (k > 0) {
        const up = (k - 1) >> 1;
        if (heap[up][0] <= heap[k][0]) break;
        [heap[up], heap[k]] = [heap[k], heap[up]];
        k = up;
      }
    };
    const pop = (): [number, number] => {
      const top = heap[0];
      const last = heap.pop()!;
      if (heap.length) {
        heap[0] = last;
        let k = 0;
        for (;;) {
          const a = k * 2 + 1;
          const b = a + 1;
          let m = k;
          if (a < heap.length && heap[a][0] < heap[m][0]) m = a;
          if (b < heap.length && heap[b][0] < heap[m][0]) m = b;
          if (m === k) break;
          [heap[m], heap[k]] = [heap[k], heap[m]];
          k = m;
        }
      }
      return top;
    };
    // from the node before the goal the last bit is driven with the line's points, from the one after against them
    this.around(n.line, n.s).forEach(([v, m], k) => {
      const d = this.tollNear(n.line, this.nodeS[v], n.s);
      if (d < dist[v]) {
        dist[v] = d;
        metres[v] = m;
        against[v] = this.wrong(n.line, k === 0 ? 1 : -1, m, true) ? 1 : 0;
        push(d, v);
      }
    });
    while (heap.length) {
      const [d, u] = pop();
      if (d > dist[u]) continue;
      const roofs = this.roofToll[u];
      this.adj[u].forEach(([v, m, way], k) => {
        // the field runs out from the goal, a car drives towards it: from v to u, the edge the other way round
        const dir = -way as 0 | 1 | -1;
        const c = this.toll(this.nodeLine[u], dir, m) + (roofs?.[k] ?? 0);
        if (d + c < dist[v]) {
          dist[v] = d + c;
          metres[v] = metres[u] + m;
          against[v] = against[u] || this.wrong(this.nodeLine[u], dir, m) ? 1 : 0;
          push(d + c, v);
        }
      });
    }
    return { dist, metres, against, line: n.line, s: n.s, x: n.x, y: n.y };
  }

  /**
   * The way by road from a point to a field's goal, and its length; null when there is none. `against`: it runs
   * against a one-way street somewhere, because the map of this square leaves no way that does not (`wrongWay`):
   * a street whose way in lies outside the square, say. A place laid out for a first delivery is not put there
   * (`firstDelivery.ts`).
   */
  route(f: RouteField, x: number, y: number, maxM = Infinity, under = false): { pts: Pt[]; metres: number; against: boolean } | null {
    // from a tunnel, along it: not from the street on the hill above
    const n = (under && this.nearest(x, y, 30, 'drive', false, true)) || this.nearest(x, y, 120, 'drive');
    if (!n) return null;
    const [p, q] = this.around(n.line, n.s);
    // to the node before this place the car drives against the line's points, to the one after with them
    const viaP = f.dist[p[0]] + this.tollNear(n.line, n.s, this.nodeS[p[0]]);
    const viaQ = f.dist[q[0]] + this.tollNear(n.line, n.s, this.nodeS[q[0]]);
    const first = viaP <= viaQ ? p : q;
    const count = Math.min(viaP, viaQ);
    // On the goal's own stretch: straight along it, unless the way around its ends counts for less
    // (a long curved stretch, the goal behind the car on a one-way street, or a roof over the stretch between).
    const goal = this.around(f.line, f.s);
    if (n.line === f.line && goal[0][0] === p[0] && goal[1][0] === q[0]) {
      const direct = Math.abs(n.s - f.s);
      const counts = this.tollNear(n.line, n.s, f.s);
      if (counts <= count) return { pts: this.slice(n.line, n.s, f.s), metres: direct, against: this.wrong(n.line, f.s >= n.s ? 1 : -1, direct, true) };
    }
    if (!Number.isFinite(count)) return null;
    const metres = f.metres[first[0]] + first[1];
    const against = !!f.against[first[0]] || this.wrong(n.line, first === p ? -1 : 1, first[1], true);
    const pts = this.slice(n.line, n.s, this.nodeS[first[0]]);
    let u = first[0];
    let run = first[1];
    for (let guard = 0; guard < 5000 && run < maxM; guard++) {
      // The goal lies between graph nodes. Once its direct approach is the field's way from here,
      // finish there rather than following a lower node beyond it and doubling back.
      const end = goal[0][0] === u || goal[1][0] === u;
      if (end && this.tollNear(f.line, this.nodeS[u], f.s) <= f.dist[u] + 1e-6) break;
      let next = -1;
      let best = Infinity;
      let cost = 0;
      const roofs = this.roofToll[u];
      this.adj[u].forEach(([v, m, way], k) => {
        // downhill in the field; among those, the neighbour its way runs through
        const c = f.dist[v] + this.toll(this.nodeLine[u], way, m) + (roofs?.[k] ?? 0);
        if (f.dist[v] < f.dist[u] - 1e-6 && c < best) {
          next = v;
          best = c;
          cost = m;
        }
      });
      if (next < 0) break;
      if (this.nodeLine[next] === this.nodeLine[u]) pts.push(...this.slice(this.nodeLine[u], this.nodeS[u], this.nodeS[next]).slice(1));
      else pts.push(this.point(this.nodeLine[next], this.nodeS[next]));
      run += cost;
      u = next;
    }
    if (run < maxM && this.nodeLine[u] === f.line) pts.push(...this.slice(f.line, this.nodeS[u], f.s).slice(1));
    return { pts, metres, against };
  }

  /**
   * A tunnel's portals: the ends where it meets a road in the open. A tunnel is driven only if it goes
   * somewhere, all its pieces together: in at one portal and out at another, or on past the edge of
   * the square. A ramp down into a car park, or a tunnel whose far end the map leaves loose, would be
   * a way into the inside of a hill or a house; it stays out of the game, as every tunnel was before.
   */
  private markTunnels(): void {
    const group = this.lines.map((_, i) => i);
    const find = (i: number): number => {
      while (group[i] !== i) i = group[i] = group[group[i]];
      return i;
    };
    const edge = this.half - 10;
    const ways = new Map<number, { portals: number; edges: number }>();
    this.lines.forEach((l, i) => {
      if (!l.tunnel) return;
      l.walk = false;
      for (const o of [...l.ends[0], ...l.ends[1], ...l.joins]) if (this.lines[o.line].tunnel) group[find(i)] = find(o.line);
      l.portal = [0, 1].map((e) => l.ends[e].some((c) => !this.lines[c.line].tunnel && this.lines[c.line].drive)) as [boolean, boolean];
    });
    this.lines.forEach((l, i) => {
      if (!l.tunnel) return;
      const w = ways.get(find(i)) ?? { portals: 0, edges: 0 };
      for (const e of [0, 1] as const) {
        const [x, y] = l.pts[e ? l.pts.length - 1 : 0];
        if (l.portal[e]) w.portals++;
        else if (!l.ends[e].length && (Math.abs(x) > edge || Math.abs(y) > edge)) w.edges++;
      }
      ways.set(find(i), w);
    });
    this.lines.forEach((l, i) => {
      if (!l.tunnel) return;
      const w = ways.get(find(i))!;
      l.bore = find(i);
      if (w.portals >= 1 && w.portals + w.edges >= 2) {
        for (const e of [0, 1] as const) if (l.portal[e]) l.mouth[e] = this.mouthAt(i, e);
        return;
      }
      l.drive = false;
      l.traffic = false;
      l.portal = [false, false];
    });
  }

  /**
   * The tunnel a car in one piece of it drives along: that piece and those it goes on as, end to end and
   * nearly straight on, both ways. Not the other tube of a twin tunnel, nor a branch off underground.
   */
  tunnelRun(line: number): number[] {
    const run = [line];
    for (const end of [0, 1] as const) {
      let id = line;
      let at: 0 | 1 = end;
      for (let guard = 0; guard < 50; guard++) {
        const l = this.lines[id];
        const [ox, oy] = this.heading({ line: id, s: at ? l.len : 0, dir: at ? 1 : -1 });
        let next = -1;
        let nextAt: 0 | 1 = 0;
        for (const c of l.ends[at]) {
          const o = this.lines[c.line];
          if (!o.tunnel || !o.drive || run.includes(c.line) || (c.s > 3 && c.s < o.len - 3)) continue;
          const from: 0 | 1 = c.s < 3 ? 0 : 1;
          const [hx, hy] = this.heading({ line: c.line, s: from ? o.len : 0, dir: from ? -1 : 1 });
          if (ox * hx + oy * hy > 0.7) {
            next = c.line;
            nextAt = from ? 0 : 1;
            break;
          }
        }
        if (next < 0) break;
        run.push(next);
        id = next;
        at = nextAt;
      }
    }
    return run;
  }

  /**
   * How far in from one end of a tunnel its mouth is: the first metre clear of every street in the
   * open but the one the tunnel goes on as, out of its portal.
   */
  private mouthAt(id: number, end: 0 | 1): number {
    const l = this.lines[id];
    const [ix, iy] = this.heading({ line: id, s: end ? l.len : 0, dir: end ? -1 : 1 });
    // the road the tunnel goes on as: met end to end, running on out the way the tunnel comes
    const on = new Set<number>();
    const approaches: [number, number][] = [];
    for (const c of l.ends[end]) {
      const o = this.lines[c.line];
      if (c.s > 3 && c.s < o.len - 3) continue;
      const [ox, oy] = this.heading({ line: c.line, s: c.s < 3 ? 0 : o.len, dir: c.s < 3 ? 1 : -1 });
      if (ox * ix + oy * iy < -0.7) {
        on.add(c.line);
        if (o.drive && !o.tunnel) approaches.push([c.line, c.s < 3 ? 0 : o.pts.length - 2]);
      }
    }
    // At a tile edge a second copy of the approach can end just outside JOIN_M.
    // Treat only a segment lying on that same approach as a duplicate. Counting
    // it as a crossing moved the entrance 2 m behind the wall at Augustinerhof.
    const duplicate = (o: RoadLine, i: number) => approaches.some(([line, seg]) => {
      const a = this.lines[line];
      return a.kind === o.kind && a.w === o.w &&
        this.project(line, seg, ...o.pts[i]).d < 0.5 && this.project(line, seg, ...o.pts[i + 1]).d < 0.5;
    });
    const most = Math.min(40, l.len / 2);
    for (let k = 0; k <= most; k++) {
      const [x, y] = this.point(id, end ? l.len - k : k);
      let clear = true;
      this.each(x, y, 25, (line, i) => {
        const o = this.lines[line];
        if (!clear || line === id || o.tunnel || !o.drive || on.has(line)) return;
        if (this.project(line, i, x, y).d < o.w / 2 + l.w / 2 + 0.5 && !duplicate(o, i)) clear = false;
      });
      if (clear) return k;
    }
    return 0;
  }

  /** Which way trams run on each tram track that has another beside it (see `RAIL_STEP_M`), or that the map says. */
  private railSides(tagged: Map<number, 1 | -1>): void {
    this.lines.forEach((l, id) => {
      if (!l.tram) return;
      const n = Math.max(1, Math.round(l.len / RAIL_STEP_M));
      const way = new Int8Array(n);
      l.railWay = way;
      const said = tagged.get(id);
      if (said) {
        way.fill(said);
        return;
      }
      for (let k = 0; k < n; k++) {
        const s = ((k + 0.5) * l.len) / n;
        const [x, y] = this.point(id, s);
        const [hx, hy] = this.heading({ line: id, s, dir: 1 });
        let left = false;
        let right = false;
        this.each(x, y, RAIL_PAIR_MAX_M, (line, i) => {
          const o = this.lines[line];
          if (!o.tram) return;
          const near = this.project(line, i, x, y);
          // not this track itself; the same line come back beside itself (a turning loop) is a track beside it
          if (line === id && Math.abs(near.s - s) < 30) return;
          if (near.d < RAIL_PAIR_MIN_M || near.d > RAIL_PAIR_MAX_M) return;
          const dx = near.x - x;
          const dy = near.y - y;
          // beside this place, not ahead of it or behind, and running the same way or the opposite one
          if (Math.abs(dx * hx + dy * hy) > 1.5) return;
          const [ax, ay] = o.pts[i];
          const [bx, by] = o.pts[i + 1];
          if (Math.abs((bx - ax) * hx + (by - ay) * hy) / (Math.hypot(bx - ax, by - ay) || 1) < RAIL_PAIR_COS) return;
          if (hx * dy - hy * dx > 0) left = true;
          else right = true;
        });
        // keeping right, a tram has the other track on its left; three tracks side by side tell nothing
        if (left !== right) way[k] = (left ? 1 : -1) * (this.leftHand ? -1 : 1);
      }
      // a track beside it for a moment only is a branch leaving at points, not the other track of two: a
      // way holds for `RAIL_RUN_M` on end, or for nearly all of a shorter line
      const told = way.reduce((sum, v) => sum + (v ? 1 : 0), 0);
      for (let k = 0; k < n; ) {
        let e = k;
        while (e < n && way[e] === way[k]) e++;
        if (way[k] && (e - k) * (l.len / n) < RAIL_RUN_M && (told < n * 0.8 || e - k < told)) way.fill(0, k, e);
        k = e;
      }
      // a short stretch that could not be told, between two that agree
      const gap = Math.ceil(RAIL_GAP_M / RAIL_STEP_M);
      let last = -1;
      for (let k = 0; k < n; k++) {
        if (!way[k]) continue;
        if (last >= 0 && k - last > 1 && k - last - 1 <= gap && way[last] === way[k]) way.fill(way[k], last + 1, k);
        last = k;
      }
    });
  }

  /** The way trams run on a tram track at a place: 1 with the points, -1 against them, 0 either way (`RoadLine.railWay`). */
  railWay(line: number, s: number): 0 | 1 | -1 {
    const l = this.lines[line];
    const way = l.railWay;
    if (!way) return 0;
    return way[Math.max(0, Math.min(way.length - 1, Math.floor((s / l.len) * way.length)))] as 0 | 1 | -1;
  }

  /**
   * Whether a tram may set off along a track this way: not against the way it is run where it next has
   * another track beside it, within 60 m (just past points the two are too close to tell apart).
   */
  railMay(p: PathState): boolean {
    const l = this.lines[p.line];
    for (let d = 0; d <= 60; d += RAIL_STEP_M) {
      const s = p.s + p.dir * d;
      if (s < 0 || s > l.len) break;
      const way = this.railWay(p.line, s);
      if (way) return way === p.dir;
    }
    return true;
  }

  /**
   * The other track of a double track beside a place on one: the nearest place on a tram track that is run
   * the opposite way, with that way; null where there is none.
   */
  otherTrack(line: number, s: number): PathState | null {
    const mine = this.railWay(line, s);
    if (!mine) return null;
    const [x, y] = this.point(line, s);
    const [hx, hy] = this.heading({ line, s, dir: mine });
    let best: PathState | null = null;
    let bestD = Infinity;
    this.each(x, y, RAIL_PAIR_MAX_M + 2, (other, i) => {
      const o = this.lines[other];
      if (!o.tram || o.short) return;
      const near = this.project(other, i, x, y);
      if ((other === line && Math.abs(near.s - s) < 30) || near.d < RAIL_PAIR_MIN_M || near.d > RAIL_PAIR_MAX_M + 2 || near.d >= bestD) return;
      const way = this.railWay(other, near.s);
      if (!way) return;
      const [ox, oy] = this.heading({ line: other, s: near.s, dir: way });
      if (ox * hx + oy * hy > -0.8) return;
      best = { line: other, s: near.s, dir: way };
      bestD = near.d;
    });
    return best;
  }

  /** Mark railway and tram track whose whole connected stretch is too short to run on (`TRAIN_MIN_M`), and the stretch each is part of (`piece`). */
  private markShort(): void {
    const group = this.lines.map((_, i) => i);
    const find = (i: number): number => {
      while (group[i] !== i) i = group[i] = group[group[i]];
      return i;
    };
    const rails = (a: RoadLine, b: RoadLine) => (a.train && b.train) || (a.tram && b.tram);
    this.lines.forEach((l, i) => {
      if (!l.train && !l.tram) return;
      // at its ends: a line it can go on along (turning by up to 120°, `RAIL_ON`), not one that doubles back
      for (const end of [0, 1] as const) {
        const [ox, oy] = this.heading({ line: i, s: end ? l.len : 0, dir: end ? 1 : -1 });
        for (const o of l.ends[end]) {
          const other = this.lines[o.line];
          if (!rails(l, other)) continue;
          const [hx, hy] = this.heading({ line: o.line, s: o.s, dir: 1 });
          const d = ox * hx + oy * hy;
          if ((other.len - o.s > 4 && d > RAIL_ON) || (o.s > 4 && -d > RAIL_ON)) group[find(i)] = find(o.line);
        }
      }
      // along a line: points that lead off at a slant, not a line that only crosses it (where lines only
      // touch end to end, the crossings list has them too: those are the ends' to judge)
      for (const j of l.joins) {
        const o = this.lines[j.line];
        if (!rails(l, o) || j.s < 1 || j.s > l.len - 1 || j.s2 < 1 || j.s2 > o.len - 1) continue;
        const [ax, ay] = this.heading({ line: i, s: j.s, dir: 1 });
        const [bx, by] = this.heading({ line: j.line, s: j.s2, dir: 1 });
        if (Math.abs(ax * bx + ay * by) > 0.7) group[find(i)] = find(j.line);
      }
    });
    const total = new Map<number, number>();
    this.lines.forEach((l, i) => {
      if (l.train || l.tram) total.set(find(i), (total.get(find(i)) ?? 0) + l.len);
    });
    for (const [i, l] of this.lines.entries())
      if (l.train || l.tram) {
        l.short = (total.get(find(i)) ?? 0) < (l.funicular ? FUNICULAR_MIN_M : l.train ? TRAIN_MIN_M : TRAM_MIN_M);
        l.piece = find(i);
      }
  }

  private connect(): void {
    this.lines.forEach((l, id) => {
      for (const end of [0, 1] as const) {
        const p = end === 0 ? l.pts[0] : l.pts[l.pts.length - 1];
        const best = new Map<number, Near>();
        this.each(p[0], p[1], JOIN_M, (line, i) => {
          if (line === id) return;
          const n = this.project(line, i, p[0], p[1]);
          if (n.d > JOIN_M) return;
          const prev = best.get(line);
          if (!prev || n.d < prev.d) best.set(line, n);
        });
        for (const n of best.values()) {
          const other = this.lines[n.line];
          // a tunnel meets the open road only end to end, at its portal: a street on the hill above that
          // ends right over it is not a way down into it
          if (l.tunnel !== other.tunnel && n.s > 3 && n.s < other.len - 3) continue;
          l.ends[end].push({ line: n.line, s: n.s });
          if (n.s > 3 && n.s < other.len - 3) other.joins.push({ s: n.s, line: id, s2: end === 0 ? 0 : l.len });
        }
      }
    });
    this.cross();
    for (const l of this.lines) l.joins.sort((a, b) => a.s - b.s);
  }

  /**
   * Streets that cross: the map's lines often run straight through a crossing with no end
   * there, so every place where two lines intersect is a junction on both. A bridge and the
   * road under it don't meet.
   */
  private cross(): void {
    const seen = new Set<number>();
    const n = this.lines.length;
    for (const list of this.cells.values()) {
      for (let a = 0; a < list.length; a++) {
        for (let b = a + 1; b < list.length; b++) {
          const la = this.segLine[list[a]];
          const lb = this.segLine[list[b]];
          if (la === lb) continue;
          const A = this.lines[la];
          const B = this.lines[lb];
          if (A.bridge !== B.bridge || A.tunnel !== B.tunnel) continue;
          const ia = this.segIdx[list[a]];
          const ib = this.segIdx[list[b]];
          const [x1, y1] = A.pts[ia];
          const [x2, y2] = A.pts[ia + 1];
          const [x3, y3] = B.pts[ib];
          const [x4, y4] = B.pts[ib + 1];
          const den = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
          if (Math.abs(den) < 1e-9) continue;
          const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / den;
          const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / den;
          if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          const sa = A.cum[ia] + (A.cum[ia + 1] - A.cum[ia]) * t;
          const sb = B.cum[ib] + (B.cum[ib + 1] - B.cum[ib]) * u;
          const k = (la * n + lb) * 4096 + Math.round(sa / 2);
          if (seen.has(k)) continue;
          seen.add(k);
          A.joins.push({ s: sa, line: lb, s2: sb });
          B.joins.push({ s: sb, line: la, s2: sa });
        }
      }
    }
  }

  private each(x: number, y: number, r: number, fn: (line: number, seg: number) => void): void {
    const x0 = Math.floor((x - r) / CELL);
    const x1 = Math.floor((x + r) / CELL);
    const y0 = Math.floor((y - r) / CELL);
    const y1 = Math.floor((y + r) / CELL);
    for (let cy = y0; cy <= y1; cy++)
      for (let cx = x0; cx <= x1; cx++) {
        const list = this.cells.get(key(cx, cy));
        if (list) for (const s of list) fn(this.segLine[s], this.segIdx[s]);
      }
  }

  private project(line: number, i: number, x: number, y: number): Near {
    const l = this.lines[line];
    const [ax, ay] = l.pts[i];
    const [bx, by] = l.pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const L2 = dx * dx + dy * dy;
    const t = L2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0;
    const px = ax + dx * t;
    const py = ay + dy * t;
    return { line, s: l.cum[i] + Math.sqrt(L2) * t, d: Math.hypot(x - px, y - py), x: px, y: py };
  }

  /**
   * The nearest point within `maxD` on a line of the wanted sort that runs along the heading (hx, hy),
   * either way: a line across it counts as 12 m further off. For putting a tram back on its own rails
   * and not on a track that crosses them.
   */
  nearestAlong(x: number, y: number, maxD: number, want: 'tram' | 'train', hx: number, hy: number): Near | null {
    let best: Near | null = null;
    let bestScore = Infinity;
    this.each(x, y, maxD, (line, i) => {
      const l = this.lines[line];
      if (!l[want] || l.short || l.tunnel) return;
      const n = this.project(line, i, x, y);
      if (n.d > maxD) return;
      const [ax, ay] = l.pts[i];
      const [bx, by] = l.pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const score = n.d + 12 * (1 - Math.abs(((bx - ax) * hx + (by - ay) * hy) / len));
      if (score < bestScore) {
        bestScore = score;
        best = n;
      }
    });
    return best;
  }

  /**
   * The nearest point on a line of the wanted sort within `maxD`, or null. `under`: in the tunnels
   * alone, for a car down in one; otherwise tunnels are never the nearest road.
   */
  nearest(x: number, y: number, maxD: number, want: 'drive' | 'walk' | 'traffic' | 'tram' | 'train' | 'any' = 'any', runs = false, under = false): Near | null {
    let best: Near | null = null;
    this.each(x, y, maxD, (line, i) => {
      const l = this.lines[line];
      if (l.tunnel !== under) return;
      if (want !== 'any' && !l[want]) return;
      // `runs`: past track too short for a train or tram to run on
      if (runs && l.short) return;
      const n = this.project(line, i, x, y);
      if (n.d <= maxD && (!best || n.d < best.d)) best = n;
    });
    return best;
  }

  /**
   * Kilometres of real streets inside the square, for telling how well a place is mapped. The lines
   * come with the whole map tiles, up to four times the square when it sits on a tile corner, while
   * the buildings counted beside them are the square's own: the streets are cut to the square too.
   * Uncut, Perth's centre had 235 km of streets to its 935 buildings and was called empty (28 November).
   */
  get streetKm(): number {
    let m = 0;
    for (const i of this.trafficLines) {
      const pts = this.lines[i].pts;
      for (let j = 1; j < pts.length; j++) m += insideLength(pts[j - 1], pts[j], this.half);
    }
    return m / 1000;
  }

  get hasTrams(): boolean {
    return this.tramLines.length > 0;
  }

  /** Enough railway for a train to be worth the sight (m of track). */
  get hasTrains(): boolean {
    return this.trainLines.reduce((a, i) => a + this.lines[i].len, 0) > 400;
  }

  /**
   * Whether tracks and a street cross here at different heights: one on a bridge over the other, as the
   * station's tracks under North Bridge in Edinburgh. Then a train or tram and a car on the street pass
   * here without meeting. Only where every track and every street near the point say the same: under a
   * road on stilts that follows a street with trams in it, the street and the stilts both lie under the
   * tram, and it meets the cars as before; and only where they cross, not where they run side by side.
   * `on`: the ways a car takes (`drive`), or those someone on foot does (`walk`: a bridge's pavements too).
   */
  crossesApart(x: number, y: number, on: 'drive' | 'walk' = 'drive'): boolean {
    const near = new Map<number, { d: number; hx: number; hy: number }>();
    // as far as a car on the outer lane of the widest street is from its middle
    this.each(x, y, 20, (line, i) => {
      const l = this.lines[line];
      if ((!l[on] && !l.tram && !l.train) || l.tunnel) return;
      const n = this.project(line, i, x, y);
      const had = near.get(line);
      if (had && had.d <= n.d) return;
      const [ax, ay] = l.pts[i];
      const [bx, by] = l.pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      near.set(line, { d: n.d, hx: (bx - ax) / len, hy: (by - ay) / len });
    });
    const rails: Array<{ up: boolean; hx: number; hy: number }> = [];
    const streets: Array<{ up: boolean; hx: number; hy: number }> = [];
    for (const [line, n] of near) {
      const l = this.lines[line];
      // a car touches a train whose middle is this near it; a car is on a street this near its middle
      if ((l.tram || l.train) && n.d <= RAIL_REACH_M) rails.push({ up: l.bridge, ...n });
      else if (l[on] && n.d <= l.w / 2 + 1.5) streets.push({ up: l.bridge, ...n });
    }
    if (!rails.length || !streets.length) return false;
    const railUp = rails[0].up;
    const streetUp = streets[0].up;
    if (railUp === streetUp || rails.some((r) => r.up !== railUp) || streets.some((t) => t.up !== streetUp)) return false;
    return rails.every((r) => streets.every((t) => Math.abs(r.hx * t.hx + r.hy * t.hy) < 0.9));
  }

  /** Whether a point is on a road or path (bridges count, so they carry you over water). */
  onRoad(x: number, y: number): boolean {
    let hit = false;
    this.each(x, y, 12, (line, i) => {
      if (hit) return;
      const l = this.lines[line];
      // a tunnel under a river carries no one over it
      if (l.tunnel) return;
      if (this.project(line, i, x, y).d <= l.w / 2 + 2.5) hit = true;
    });
    return hit;
  }

  point(line: number, s: number): Pt {
    const l = this.lines[line];
    const i = segAt(l, s);
    const a = l.pts[i];
    const b = l.pts[i + 1];
    const t = (s - l.cum[i]) / Math.max(1e-6, l.cum[i + 1] - l.cum[i]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  /** Unit direction of travel at a place. */
  heading(p: PathState): Pt {
    const l = this.lines[p.line];
    const i = segAt(l, p.s);
    const a = l.pts[i];
    const b = l.pts[i + 1];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [((b[0] - a[0]) / d) * p.dir, ((b[1] - a[1]) / d) * p.dir];
  }

  /** A place, moved `side` metres to the right of travel (the lane, or the pavement). */
  lanePoint(p: PathState, side: number): Pt {
    const [x, y] = this.point(p.line, p.s);
    const [hx, hy] = this.heading(p);
    return [x + hy * side, y - hx * side];
  }

  /** Ways on from a meeting point on a line: along it in each direction that has road left. */
  private optionsAt(c: Conn, want: 'drive' | 'walk' | 'tram' | 'train'): PathState[] {
    const l = this.lines[c.line];
    if (!l[want]) return [];
    const out: PathState[] = [];
    if (l.len - c.s > 4) out.push({ line: c.line, s: c.s, dir: 1 });
    if (c.s > 4) out.push({ line: c.line, s: c.s, dir: -1 });
    return out;
  }

  /**
   * Move along the network by `ds` metres. At the end of a line `pick` chooses among the ways
   * on (null: turn round). Passing a junction, `pick` gets the side road and "carry on" (null).
   */
  advance(p: PathState, ds: number, want: 'drive' | 'walk' | 'tram' | 'train', pick: Pick): void {
    const l = this.lines[p.line];
    const from = p.s;
    const to = p.s + p.dir * ds;
    for (const j of l.joins) {
      if (p.dir > 0 ? j.s > from && j.s <= to : j.s < from && j.s >= to) {
        const options = this.optionsAt({ line: j.line, s: j.s2 }, want);
        if (!options.length) continue;
        const chosen = pick(options, p);
        if (chosen) {
          Object.assign(p, chosen);
          return;
        }
      }
    }
    if (to >= 0 && to <= l.len) {
      p.s = to;
      return;
    }
    const options = l.ends[p.dir > 0 ? 1 : 0].flatMap((c) => this.optionsAt(c, want));
    const chosen = options.length ? pick(options, null) : null;
    if (chosen) Object.assign(p, chosen);
    else {
      p.s = Math.max(0, Math.min(l.len, to));
      p.dir = p.dir > 0 ? -1 : 1;
    }
  }

  /** A random place on the network between two distances from a point, inside the square. */
  randomPlace(want: 'drive' | 'walk' | 'traffic' | 'tram' | 'train', x: number, y: number, minD: number, maxD: number, rnd: () => number = Math.random): PathState | null {
    const pool = want === 'traffic' ? this.trafficLines : want === 'walk' ? this.walkLines : want === 'tram' ? this.tramLines : want === 'train' ? this.trainLines : this.driveLines;
    if (!pool.length) return null;
    const edge = this.half - 25;
    for (let k = 0; k < 60; k++) {
      // near the point: a random spot in the ring, snapped to the network; far: any line
      let place: PathState | null = null;
      if (maxD < 700) {
        const a = rnd() * Math.PI * 2;
        const r = minD + rnd() * (maxD - minD);
        // for a tram or train, the nearest track it can run on, past bits too short
        const n = this.nearest(x + Math.cos(a) * r, y + Math.sin(a) * r, 40, want, want === 'tram' || want === 'train');
        if (n) place = { line: n.line, s: n.s, dir: rnd() < 0.5 ? 1 : -1 };
      } else {
        const line = pool[Math.floor(rnd() * pool.length)];
        place = { line, s: rnd() * this.lines[line].len, dir: rnd() < 0.5 ? 1 : -1 };
      }
      if (!place) continue;
      const [px, py] = this.point(place.line, place.s);
      const d = Math.hypot(px - x, py - y);
      if (d < minD || d > maxD || Math.abs(px) > edge || Math.abs(py) > edge) continue;
      return place;
    }
    return null;
  }
}

function key(cx: number, cy: number): number {
  return (cx + 4096) * 8192 + (cy + 4096);
}

function segAt(l: RoadLine, s: number): number {
  let i = 0;
  const last = l.pts.length - 2;
  while (i < last && l.cum[i + 1] < s) i++;
  return i;
}

/**
 * How far to the right of the centre line a car drives on a road of this width, going `dir`: on a
 * one-way street the right way a little nearer the middle; the wrong way, far enough over to pass the
 * cars coming the right way.
 */
export function laneOffset(l: RoadLine, dir: 1 | -1 = 1): number {
  if (l.oneway && l.oneway === dir) return l.w < 5 ? 0.7 : Math.min(1.8, l.w * 0.15);
  if (l.oneway) return l.w < 5 ? 1.2 : Math.max(1.5, Math.min(3.2, l.w * 0.25));
  return l.w < 5 ? 0.7 : Math.min(3.2, l.w * 0.25);
}

/** Whether traffic may go this way along a line: not against a one-way street. */
export function mayGo(l: RoadLine, dir: 1 | -1): boolean {
  return !l.oneway || l.oneway === dir;
}

/** How much of the segment a-b lies in the square of half-side `h` around the origin (Liang-Barsky). */
export function insideLength(a: Pt, b: Pt, h: number): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [[-dx, a[0] + h], [dx, h - a[0]], [-dy, a[1] + h], [dy, h - a[1]]]) {
    if (p === 0) {
      if (q < 0) return 0;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
    }
  }
  return t1 > t0 ? (t1 - t0) * Math.hypot(dx, dy) : 0;
}
