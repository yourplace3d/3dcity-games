import { Box3, BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from 'three';
import { ringBounds, type Polygon } from '../geo/polygon';
import { buildBuildings, tintBuildings, type BuildingSpec, type BuildingTint, type BuildingsBuild } from '../scene/buildingsMesh';
import type { CityModel } from '../scene/cityModel';
import { roofShapes, type RoofShapesInput } from './roofShapes';
import { monumentAt, type Monument } from './monuments';

type Layer = NonNullable<CityModel['buildingLayer']>;
type Cell = { mesh: Mesh; ids: number[]; dirty: boolean };
interface Job {
  x: number; y: number; distance: number;
  cell: Cell; ids: number[];
  detail?: { mesh: Mesh; b: BuildingsBuild; specs: BuildingSpec[]; ids: number[]; bytes: number };
  empty?: boolean;
  cost?: number;
}
interface Options {
  input: RoofShapesInput;
  monuments: Monument[];
  tint: (e: number, n: number, spec: BuildingSpec) => BuildingTint;
  windows?: (geometry: BufferGeometry) => void;
}

const CELL = 250, PATCH = 125, LIMIT = 36;
const key = (x: number, y: number) => x * 8192 + y;
const middle = (n: number) => (Math.floor(n / PATCH) + 0.5) * PATCH;

/** Keep the single low-cost overview. Near the road, each cell has its own index
 * into those same attributes. Only the small sets of houses with real slopes
 * have additional vertex data. Neither renderer is used for gameplay. */
export class BuildingDetail {
  private group = new Group();
  private cells: Cell[] = [];
  private jobs: Job[] = [];
  private active = new Set<Job>();
  private markers = new Map<Mesh, { base: number; radius: number }>();

  /** Track visual clearance only. Solids and lot heights never change. */
  trackMarker(mesh: Mesh, radius: number) {
    const base = mesh.position.y;
    this.markers.set(mesh, { base, radius });
    this.lift(mesh, base, radius);
  }

  forgetMarker(mesh: Mesh) {
    this.markers.delete(mesh);
  }

  private lift(mesh: Mesh, base: number, radius: number) {
    const x = mesh.position.x, y = -mesh.position.z;
    let height = base;
    for (const job of this.active) {
      // Candidate outlines span at most 75 m and are centred in this patch.
      if (Math.max(Math.abs(x-job.x), Math.abs(y-job.y)) > PATCH / 2 + 37.5 + radius) continue;
      const { b, specs } = job.detail!;
      const box = b.bounds;
      for (let i = 0; i < b.count; i++) {
        const k = 4*i;
        if (x + radius < box[k] || y + radius < box[k+1] ||
            x - radius > box[k+2] || y - radius > box[k+3]) continue;
        const rise = specs[i].floors ? specs[i].roof?.rise ?? 0 : 0;
        height = Math.max(height, b.buildingGround[i] - this.model.grid.min + b.tops[i] + rise + 0.8);
      }
    }
    mesh.position.y = height;
  }
  private ranges: Uint32Array;
  private replaced: Uint8Array;
  private outlines = new Map<number, Polygon[]>();
  private low = false;
  private near = false;
  private paintVersion = -1;
  private lastX = Infinity;
  private lastY = Infinity;
  private pause = 0;
  private fallbackAt = performance.now() + 1500;
  private usedFallback = false;
  pending = false;
  bytes = 0;
  get details() { return this.active.size; }
  get batched() { return this.group.visible; }

  constructor(private model: CityModel, private layer: Layer, private options: Options | null) {
    const { build, specs, mesh } = layer;
    const source = build.geometry.index!.array;
    this.ranges = new Uint32Array(build.count + 1);
    this.replaced = new Uint8Array(build.count);
    const cells = new Map<number, Cell>();
    const patches = new Map<number, Map<Polygon, number[]>>();
    const box = new Box3(), tmp = new Vector3();
    let j = 0;
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i], poly = s.whole ?? s.poly;
      const [l, b, r, t] = ringBounds(poly.outer);
      const x = (l + r) / 2, y = (b + t) / 2;
      const id = key(Math.floor(x / CELL), Math.floor(y / CELL));
      let cell = cells.get(id);
      if (!cell) {
        const g = new BufferGeometry();
        for (const [k, attr] of Object.entries(build.geometry.attributes)) g.setAttribute(k, attr);
        const part = new Mesh(g, mesh.material);
        part.castShadow = part.receiveShadow = true;
        cell = { mesh: part, ids: [], dirty: true };
        cells.set(id, cell);
        this.cells.push(cell);
        this.group.add(part);
      }
      cell.ids.push(i);
      while (j < source.length && source[j] < build.starts[i + 1]) j += 3;
      this.ranges[i + 1] = j;
      if (!options || s.height > 30 || poly.holes.length || poly.outer.length > 64 ||
          r - l > 75 || t - b > 75 || monumentAt(poly, options.monuments)) continue;
      const k = key(Math.floor(x / PATCH), Math.floor(y / PATCH));
      let patch = patches.get(k);
      if (!patch) patches.set(k, patch = new Map());
      const list = patch.get(poly);
      if (list) list.push(i);
      else patch.set(poly, [i]);
    }
    for (const cell of this.cells) {
      let size = 0;
      box.makeEmpty();
      for (const i of cell.ids) {
        const k = 4 * i, a = build.bounds, ground = build.buildingGround[i] - model.grid.min;
        box.expandByPoint(tmp.set(a[k], ground - 2, -a[k+3]));
        box.expandByPoint(tmp.set(a[k+2], ground + build.tops[i], -a[k+1]));
        size += this.ranges[i+1] - this.ranges[i];
      }
      cell.mesh.geometry.boundingSphere = box.getBoundingSphere(new Sphere());
      cell.mesh.geometry.setIndex(new BufferAttribute(new Uint32Array(size), 1));
      this.refresh(cell);
    }
    // A passage can cut one house into several pieces. Never split a whole
    // house across two jobs, even if it straddles a cell edge.
    for (const patch of patches.values()) {
      let job: Job | undefined;
      for (const [poly, ids] of patch) {
        if (ids.length > LIMIT) continue;
        if (!job || job.ids.length + ids.length > LIMIT) {
          const [l,b,r,t] = ringBounds(poly.outer);
          const x = middle((l+r)/2), y = middle((b+t)/2);
          job = { x, y, distance: Infinity, ids: [], cell: cells.get(key(Math.floor(x/CELL), Math.floor(y/CELL)))! };
          this.jobs.push(job);
        }
        job.ids.push(...ids);
      }
    }
    for (const poly of options?.input.outlines ?? []) {
      const [l,b,r,t] = ringBounds(poly.outer);
      // The row test needs neighbours across cell boundaries.
      for (let x = Math.floor((l-40)/PATCH); x <= Math.floor((r+40)/PATCH); x++)
        for (let y = Math.floor((b-40)/PATCH); y <= Math.floor((t+40)/PATCH); y++) {
          const k = key(x,y);
          if (!patches.has(k)) continue;
          const list = this.outlines.get(k);
          if (list) list.push(poly);
          else this.outlines.set(k, [poly]);
        }
    }
    this.group.visible = false;
    this.group.name = 'building cells';
    model.group.add(this.group);
  }

  private refresh(cell: Cell) {
    const g = cell.mesh.geometry;
    const idx = this.layer.build.geometry.index!.array;
    let at = 0;
    for (const i of cell.ids) {
      if (this.replaced[i]) continue;
      const start = this.ranges[i], end = this.ranges[i+1];
      g.index!.array.set(idx.subarray(start, end), at);
      at += end - start;
    }
    g.index!.needsUpdate = true;
    g.setDrawRange(0, at);
    cell.mesh.visible = at > 0;
    cell.dirty = false;
  }

  private paint(job: Job) {
    const { b, specs } = job.detail!;
    tintBuildings(b, specs, (e,n,s) => this.model.buildingPaint(s.poly) ?? this.options!.tint(e,n,s));
  }

  private make(job: Job, budget: number) {
    const { input, windows } = this.options!;
    const { build, specs, mesh } = this.layer;
    const pieces = job.ids.map(i => ({ ...specs[i] }));
    const outlines = this.outlines.get(key(Math.floor(job.x/PATCH), Math.floor(job.y/PATCH)));
    roofShapes(pieces, { ...input, outlines });
    const ids = job.ids.filter((_, i) => pieces[i].roof);
    if (!ids.length) { job.empty = true; return; }
    const selected = pieces.filter(s => s.roof);
    let next = 0;
    const b = buildBuildings(selected, () => build.buildingGround[ids[next++]], this.model.grid.min, 1,
      Float32Array.from(ids, i => build.tops[i]));
    windows?.(b.geometry);
    const bytes = Object.values(b.geometry.attributes).reduce((n,a) => n + a.array.byteLength, b.geometry.index!.array.byteLength);
    job.cost = bytes;
    if (this.bytes + bytes > budget) {
      b.geometry.dispose();
      return;
    }
    const detail = new Mesh(b.geometry, mesh.material);
    detail.castShadow = detail.receiveShadow = true;
    job.detail = { mesh: detail, b, specs: selected, ids, bytes };
    this.paint(job);
    this.group.add(detail);
    for (const i of ids) this.replaced[i] = 1;
    this.bytes += bytes;
    this.active.add(job);
    job.cell.dirty = true;
  }

  private release(job: Job) {
    const d = job.detail!;
    this.group.remove(d.mesh);
    d.mesh.geometry.dispose();
    this.bytes -= d.bytes;
    for (const i of d.ids) this.replaced[i] = 0;
    this.active.delete(job);
    job.detail = undefined;
    job.cell.dirty = true;
  }

  /** No detail work during a square change. Hysteresis for altitude, travel
   * and the game's own resolution adjustment keeps geometry from flickering. */
  update(x: number, y: number, height: number, quality: number, roofs: boolean, enabled: boolean, loading = false) {
    const near = enabled && height < (this.near ? 440 : 365);
    this.near = near;
    this.layer.mesh.visible = !near;
    this.group.visible = near;
    this.pending = false;
    if (!this.options) return;
    if (this.usedFallback && this.options.input.mapped) {
      // A late local record takes precedence over an early estimate.
      for (const job of this.active) this.release(job);
      for (const job of this.jobs) { job.empty = false; job.cost = undefined; }
      this.usedFallback = false;
    }
    const low = quality < (this.low ? 0.83 : 0.7);
    const on = near && roofs && height < 240;
    if (low !== this.low || (on && Math.abs(this.lastX-x) + Math.abs(this.lastY-y) > 12)) {
      this.low = low;
      this.lastX = x;
      this.lastY = y;
      for (const job of this.jobs) job.distance = Math.hypot(job.x-x, job.y-y);
      this.jobs.sort((a,b) => a.distance-b.distance);
    }
    const version = (this.layer.build.geometry.attributes.color as BufferAttribute).version;
    const limit = low ? 4 : 12;
    const budget = (low ? 2 : 6) * 1024 * 1024;
    const radius = low ? 120 : 180;
    for (const job of this.active) {
      if (!roofs || job.distance > radius + 50) this.release(job);
      else if (this.paintVersion !== version) this.paint(job);
    }
    // Over the limit or the budget: give up the farthest first, so the roofs beside the car stay pitched.
    if (this.active.size > limit || this.bytes > budget) {
      const farthestFirst = [...this.active].sort((a,b) => b.distance-a.distance);
      for (const job of farthestFirst) {
        if (this.active.size <= limit && this.bytes <= budget) break;
        this.release(job);
      }
    }
    this.paintVersion = version;
    const show = on || (near && roofs && height < 275 && this.active.size > 0);
    if (!show) {
      for (const job of this.active) this.release(job);
    }
    if (on && !loading) {
      if (this.pause > 0) {
        this.pause--;
        this.pending = true;
        this.flush();
        return;
      }
      if (this.options.input.mapped === undefined) {
        // Only the optional geometry waits. Driving and the base layer are ready.
        if (performance.now() < this.fallbackAt) {
          this.pending = true;
          this.flush();
          return;
        }
        this.usedFallback = true;
      }
      const candidate = this.jobs.find(j => !j.detail && !j.empty && j.distance < radius &&
        this.bytes + (j.cost ?? 0) <= budget);
      if (candidate) {
        let farthest: Job | undefined;
        for (const j of this.active) if (!farthest || j.distance > farthest.distance) farthest = j;
        if (farthest && (this.active.size >= limit || this.bytes >= budget)) {
          if (candidate.distance + 18 < farthest.distance) this.release(farthest);
          else { this.flush(); return; }
        }
        const start = performance.now();
        this.make(candidate, budget);
        this.pending = true;
        this.pause = Math.min(12, Math.floor((performance.now()-start) / 2));
      }
    }
    this.flush();
  }

  private flush() {
    let changed = false;
    for (const cell of this.cells) if (cell.dirty) {
      this.refresh(cell);
      changed = true;
    }
    if (changed) for (const [mesh, entry] of this.markers) this.lift(mesh, entry.base, entry.radius);
  }

  dispose() {
    this.markers.clear();
    for (const job of this.active) this.release(job);
    this.model.group.remove(this.group);
    this.layer.mesh.visible = true;
    for (const cell of this.cells) {
      // Only the index belongs to the cell. The full model owns the shared attributes.
      cell.mesh.geometry.attributes = {};
      cell.mesh.geometry.dispose();
    }
  }
}
