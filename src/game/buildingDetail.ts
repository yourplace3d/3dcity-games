import { type Camera, type DirectionalLight, BoxGeometry, Color, InstancedMesh, MeshStandardMaterial, Object3D, Box3, BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from 'three';
import { ringBounds, type Polygon } from '../geo/polygon';
import { attachBuildingBuffers, tintBuildings, type BuildingSpec, type BuildingTint, type BuildingsBuild } from '../scene/buildingsMesh';
import type { CityModel } from '../scene/cityModel';
import { snowOn } from '../scene/snowCover';
import { BOX_LIMIT, type RoofBox } from './roofEquipment';
import type { FlatRoofs } from './flatRoofs';
import { RoofQueue } from './roofQueue';
import { roofSamples, type RoofShapesInput } from './roofShapes';
import { monumentAt, type Monument } from './monuments';
import { BuildingBatch, joinRoofs, type Block } from './buildingBatch';

type Layer = NonNullable<CityModel['buildingLayer']>;
type Cell = Block & { mesh?: Mesh };
interface Job {
  x: number; y: number; distance: number;
  cell: Cell; ids: number[];
  detail?: { boxes: RoofBox[]; mesh?: Mesh; b?: BuildingsBuild; specs: BuildingSpec[]; ids: number[]; bytes: number };
  empty?: boolean;
  cost?: number;
}
interface Options {
  flat?: FlatRoofs;
  worker?: boolean;
  equipment?: boolean;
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
  private queue: RoofQueue<Job>;
  get flatCount() { return this.options?.flat?.count ?? 0; }
  get courtyardCount() { return this.options?.flat?.courts ?? 0; }
  private visibleVents = 0;
  get ventCount() { return this.visibleVents; }
  set showFlatRoofs(enabled: boolean) {
    if (this.options?.flat) this.options.flat.enabled = enabled;
  }
  get workerJobs() { return this.queue.completed; }
  private equipment?: InstancedMesh<BoxGeometry, MeshStandardMaterial>;
  private equipmentLevel = 0;
  private equipmentDirty = false;
  private group = new Group();
  private cells: Cell[] = [];
  private batch?: BuildingBatch;
  private slopes?: Mesh;
  private slopesDirty = false;
  private jobs: Job[] = [];
  private active = new Set<Job>();
  private markers = new Map<Mesh, { base: number; radius: number }>();

  /** Track visual clearance only. Solids and lot heights never change. */
  trackMarker(mesh: Mesh, radius: number) {
    const base = mesh.position.y;
    this.markers.set(mesh, { base, radius });
    if (this.options?.flat) this.equipmentDirty = true;
    this.lift(mesh, base, radius);
  }

  forgetMarker(mesh: Mesh) {
    this.markers.delete(mesh);
    if (this.options?.flat) this.equipmentDirty = true;
  }

  private lift(mesh: Mesh, base: number, radius: number) {
    const x = mesh.position.x, y = -mesh.position.z;
    let height = base;
    for (const job of this.active) {
      // Candidate outlines span at most 75 m and are centred in this patch.
      if (Math.max(Math.abs(x-job.x), Math.abs(y-job.y)) > PATCH / 2 + 37.5 + radius) continue;
      const { b, specs, boxes } = job.detail!;
      if (this.showEquipment(job)) for (const box of boxes) {
        const extent = Math.hypot(box.width, box.depth) / 2;
        if (Math.hypot(x - box.x, y - box.y) < radius + extent) {
          height = Math.max(height, box.elevation + box.height/2 + Math.abs(Math.sin(box.pitch))*box.depth/2 + 0.8);
        }
      }
      if (!b) continue;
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

  constructor(private model: CityModel, private layer: Layer, private options: Options | null, packed = false) {
    this.queue = new RoofQueue(!!options?.worker);
    const { build, specs, mesh } = layer;
    const step = packed ? PATCH : CELL;
    if (packed) {
      this.batch = new BuildingBatch(build.geometry, mesh.material);
      this.group.add(this.batch.mesh);
    }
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
      const id = key(Math.floor(x / step), Math.floor(y / step));
      let cell = cells.get(id);
      if (!cell) {
        cell = { ids: [], dirty: true, mask: -1, box: new Box3() };
        if (!packed) {
          const g = new BufferGeometry();
          for (const [k, attr] of Object.entries(build.geometry.attributes)) g.setAttribute(k, attr);
          const part = cell.mesh = new Mesh(g, mesh.material);
          part.castShadow = part.receiveShadow = true;
          this.group.add(part);
        }
        cells.set(id, cell);
        this.cells.push(cell);
      }
      cell.ids.push(i);
      while (j < source.length && source[j] < build.starts[i + 1]) j += 3;
      this.ranges[i + 1] = j;
      options?.flat?.consider(i,l,b,r,t);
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
        box.expandByPoint(tmp.set(a[k+2], ground + build.tops[i] + (packed ? specs[i].roof?.rise ?? 0 : 0), -a[k+1]));
        size += this.ranges[i+1] - this.ranges[i];
      }
      if (!cell.mesh) {
        cell.box.copy(box).expandByScalar(0.5);
        continue;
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
          job = { x, y, distance: Infinity, ids: [], cell: cells.get(key(Math.floor(x/step), Math.floor(y/step)))! };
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
    if (!cell.mesh) {
      cell.dirty = false;
      cell.mask = -1;
      return;
    }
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
    if (b && this.slopes) this.slopes.geometry.attributes.color.needsUpdate = true;
    if (b) tintBuildings(b, specs, (e,n,s) => this.model.buildingPaint(s.poly) ?? this.options!.tint(e,n,s));
  }

  private make(job: Job, budget: number, replace?: Job) {
    const { input, windows } = this.options!;
    const { build, specs, mesh } = this.layer;
    const result = this.queue.get(job, () => {
      const pieces = job.ids.map(i => ({ ...specs[i] }));
      return {
        pieces, equipment: this.options!.equipment, centre: input.proj.center, sights: input.sights, samples: roofSamples(pieces, input),
        outlines: this.outlines.get(key(Math.floor(job.x/PATCH), Math.floor(job.y/PATCH))),
        elevations: Float32Array.from(job.ids, i => build.buildingGround[i]),
        tops: Float32Array.from(job.ids, i => build.tops[i]), min: this.model.grid.min,
      };
    });
    if (result === undefined) return;
    if (!result) { job.empty = true; return; }
    const ids = result.indices.map(i => job.ids[i]);
    const selected = ids.map((i, k) => ({ ...specs[i], roof: result.frames[k] }));
    const b = result.buffers ? attachBuildingBuffers(result.buffers) : undefined;
    if (b) windows?.(b.geometry);
    const bytes = b ? Object.values(b.geometry.attributes).reduce((n,a) => n + a.array.byteLength, b.geometry.index!.array.byteLength) : 0;
    job.cost = bytes;
    if (this.bytes + bytes - (replace?.detail?.bytes ?? 0) > budget) {
      b?.geometry.dispose();
      return;
    }
    if (replace) this.release(replace);
    const detail = b && new Mesh(b.geometry, mesh.material);
    job.detail = { mesh: detail, boxes: result.boxes, b, specs: selected, ids, bytes };
    if (detail) {
      detail.castShadow = detail.receiveShadow = true;
      this.paint(job);
      this.group.add(detail);
    }
    for (const i of ids) this.replaced[i] = 1;
    this.bytes += bytes;
    this.active.add(job);
    job.cell.dirty = true;
  }

  private release(job: Job) {
    const d = job.detail!;
    if (d.mesh) {
      this.group.remove(d.mesh);
      d.mesh.geometry.dispose();
    }
    this.bytes -= d.bytes;
    for (const i of d.ids) this.replaced[i] = 0;
    this.active.delete(job);
    job.detail = undefined;
    job.cell.dirty = true;
  }

  /** No detail work during a square change. Hysteresis for altitude, travel
   * and the game's own resolution adjustment keeps geometry from flickering. */
  update(x: number, y: number, height: number, quality: number, roofs: boolean, enabled: boolean, loading = false, pressure = 0) {
    const near = enabled && height < (this.near ? 440 : 365);
    this.near = near;
    this.layer.mesh.visible = !near;
    this.group.visible = near;
    this.pending = false;
    if (!this.options) return;
    if (this.usedFallback && this.options.input.mapped) {
      this.queue.cancel();
      // A late local record takes precedence over an early estimate.
      for (const job of this.active) this.release(job);
      for (const job of this.jobs) { job.empty = false; job.cost = undefined; }
      this.usedFallback = false;
    }
    const low = quality < (this.low ? 0.83 : 0.7);
    const level = Math.max(pressure, low ? 1 : 0);
    if (level !== this.equipmentLevel) this.equipmentDirty = true;
    this.equipmentLevel = level;
    const on = near && roofs && height < 240;
    if (low !== this.low || (on && Math.abs(this.lastX-x) + Math.abs(this.lastY-y) > 12)) {
      this.low = low;
      this.lastX = x;
      this.lastY = y;
      for (const job of this.jobs) {
        const shown = this.showEquipment(job);
        job.distance = Math.hypot(job.x-x, job.y-y);
        if (job.detail?.boxes.length && shown !== this.showEquipment(job)) this.equipmentDirty = true;
      }
      this.jobs.sort((a,b) => a.distance-b.distance);
    }
    const version = (this.layer.build.geometry.attributes.color as BufferAttribute).version;
    const limit = low ? 4 : 12;
    // Reserve room for the shared instance transforms and colours even when hidden.
    const budget = (low ? 2 : 6) * 1024 * 1024 - (this.options.equipment ? this.boxCapacity * 76 : 0);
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
    const flat = this.options.flat;
    if (flat?.update(this.group,this.ranges,this.replaced,x,y,
        near && roofs && height < (flat.count ? 275 : 240) && level < 2,
        loading || (this.options.input.mapped === undefined && performance.now()<this.fallbackAt),
        level === 0, this.paintVersion !== version)) this.equipmentDirty = true;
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
        let replace: Job | undefined;
        if (farthest && (this.active.size >= limit || this.bytes >= budget)) {
          if (candidate.distance + 18 < farthest.distance) replace = farthest;
          else { this.flush(); return; }
        }
        const start = performance.now();
        this.make(candidate, budget, replace);
        this.pending = true;
        this.pause = Math.min(12, Math.floor((performance.now()-start) / 2));
      }
    }
    this.flush();
  }

  private showEquipment(job: Job) {
    return this.equipmentLevel === 0 || (this.equipmentLevel === 1 && job.distance < 90);
  }

  private *visibleBoxes() {
    this.visibleVents = 0;
    for (const job of this.active) if (this.showEquipment(job)) yield* job.detail!.boxes;
    const flat = this.options?.flat;
    if (!flat) return;
    // Keep an entire vent clear, even when a sign is added during play.
    outer: for (let i=0;i<flat.boxes.length;i+=3) {
      const box = flat.boxes[i];
      for (const [mesh,{radius}] of this.markers) {
        if (Math.hypot(box.x-mesh.position.x,box.y+mesh.position.z)<radius+3.2) continue outer;
      }
      this.visibleVents++;
      yield box;
      yield flat.boxes[i+1];
      yield flat.boxes[i+2];
    }
  }

  private get boxCapacity() { return 12 * BOX_LIMIT + (this.options?.flat?.capacity ?? 0); }

  /** One draw for the whole neighbourhood. Repack only on a visible set change. */
  private repack() {
    this.equipmentDirty = false;
    let k = 0;
    const pose = new Object3D(), colour = new Color();
    for (const box of this.visibleBoxes()) {
      if (!this.equipment) {
        const material = new MeshStandardMaterial({ roughness: 0.85 });
        snowOn(material, true);
        this.equipment = new InstancedMesh(new BoxGeometry(), material, this.boxCapacity);
        this.equipment.receiveShadow = true;
        this.group.add(this.equipment);
      }
      pose.position.set(box.x, box.elevation, -box.y);
      pose.rotation.set(box.pitch, box.yaw, 0, 'YXZ');
      pose.scale.set(box.width, box.height, box.depth);
      pose.updateMatrix();
      this.equipment.setMatrixAt(k, pose.matrix);
      this.equipment.setColorAt(k++, colour.setHex(box.colour));
    }
    const mesh = this.equipment;
    if (!mesh) return;
    mesh.visible = k > 0;
    mesh.count = k;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    if (k) mesh.computeBoundingSphere();
  }

  get equipmentCount() { return this.equipment?.count ?? 0; }

  private flush() {
    let changed = false;
    for (const cell of this.cells) if (cell.dirty) {
      this.refresh(cell);
      changed = true;
    }
    if (changed && this.batch) this.slopesDirty = true;
    if (changed || this.equipmentDirty) {
      if (this.options?.equipment) this.repack();
      for (const [mesh, entry] of this.markers) this.lift(mesh, entry.base, entry.radius);
    }
  }

  private clearSlopes() {
    if (!this.slopes) return;
    this.group.remove(this.slopes);
    this.slopes.geometry.dispose();
    this.slopes = undefined;
  }

  /** Called after the camera and light have moved and before either pass draws. */
  prepare(camera: Camera, sun: DirectionalLight) {
    if (!this.batch) return;
    if (this.near) this.batch.prepare(camera, sun, this.cells, this.ranges, this.replaced);
    if (!this.slopesDirty) return;
    this.slopesDirty = false;
    this.clearSlopes();
    const parts = [...this.active].map(job => job.detail!).filter(d => d.mesh);
    // Keep individual jobs for unusually large neighbourhoods. Limit temporary
    // allocations while copying the attributes into the new view.
    // A second index for the combined mesh must also fit the low quality
    // budget. The new index is never larger than the original 32-bit indices.
    const extra = parts.reduce((sum,d) => sum + d.b!.geometry.index!.array.byteLength,0);
    const reserve = this.options?.equipment ? this.boxCapacity * 76 : 0;
    const merge = parts.length > 1 && this.bytes + extra + reserve <= 2 * 1024 * 1024;
    for (const d of parts) {
      if (merge && d.mesh!.visible) d.mesh!.geometry.dispose();
      if (!merge && !d.mesh!.visible) {
        // Detach surviving views so evicted jobs cannot keep the whole batch
        // in memory after a quality change or the last roof leaves the view.
        const b = d.b!;
        for (const attr of Object.values(b.geometry.attributes)) {
          const a = attr as BufferAttribute;
          a.array = a.array.slice();
          a.needsUpdate = true;
        }
        b.hag = b.geometry.attributes.aHag.array as Float32Array;
      }
      d.mesh!.visible = !merge;
    }
    if (!merge) return;
    const geometry = joinRoofs(parts.map(d => d.b!.geometry));
    for (const d of parts) d.b!.hag = d.b!.geometry.attributes.aHag.array as Float32Array;
    const slopes = this.slopes = new Mesh(geometry, this.layer.mesh.material);
    slopes.castShadow = slopes.receiveShadow = true;
    this.group.add(slopes);
  }

  dispose() {
    this.clearSlopes();
    this.batch?.dispose();
    this.queue.dispose();
    this.options?.flat?.dispose();
    this.equipment?.geometry.dispose();
    this.equipment?.material.dispose();
    this.equipment?.dispose();
    this.equipment = undefined;
    this.markers.clear();
    for (const job of this.active) this.release(job);
    this.model.group.remove(this.group);
    this.layer.mesh.visible = true;
    for (const cell of this.cells) {
      if (!cell.mesh) continue;
      // Only the index belongs to the cell. The full model owns the shared attributes.
      cell.mesh.geometry.attributes = {};
      cell.mesh.geometry.dispose();
    }
  }
}
