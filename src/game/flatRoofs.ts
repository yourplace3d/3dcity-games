import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshStandardMaterial, type Group } from 'three';
import { pointInRing, signedArea, withOrientation, type Polygon, type Pt, type Ring } from '../geo/polygon';
import { tileMetres } from '../geo/tileMetres';
import type { CityModel } from '../scene/cityModel';
import { snowOn } from '../scene/snowCover';
import { houseDraw, houseSeed } from './localColours';
import { monumentAt, type Monument } from './monuments';
import type { RoofBox } from './roofEquipment';
import { ownShape, type RoofShapesInput } from './roofShapes';
import { addGrain } from './surfaceGrain';

type Layer = NonNullable<CityModel['buildingLayer']>;
type Block = {
  poly: Polygon; ids: number[]; x: number; y: number; halfX: number; halfY: number;
  seed: number; area: number; edges: number; surface: number; distance: number; flat?: boolean;
};
const EDGES = 640, VERTICES = EDGES * 7, INDICES = EDGES * 34;
export const VENT_BOXES = 48;
const areaOf = (p: Polygon) => Math.abs(signedArea(p.outer)) - p.holes.reduce((a,r) => a+Math.abs(signedArea(r)),0);

/** The whole clearance circle must fit. Testing corners alone misses narrow
 * courtyards, concave notches and small holes completely enclosed by a box. */
export function roofClear(p: Polygon, at: Pt, radius: number) {
  if (!pointInRing(at,p.outer) || p.holes.some(h => pointInRing(at,h))) return false;
  for (const ring of [p.outer,...p.holes]) {
    let a = ring[ring.length-1];
    for (const b of ring) {
      const dx = b[0]-a[0], dy = b[1]-a[1], x = at[0]-a[0], y = at[1]-a[1];
      const u = Math.max(0, Math.min(1, (x*dx+y*dy)/(dx*dx+dy*dy || 1)));
      if ((x-u*dx)**2 + (y-u*dy)**2 < radius*radius) return false;
      a = b;
    }
  }
  return true;
}

/** One reusable draw. The weathering follows the existing top triangles,
 * including holes. No second shadow pass, new image, depth writes or solids. */
function makeBatch(input: RoofShapesInput) {
  const g = new BufferGeometry();
  const attr = (a: Float32Array | Uint8Array | Uint16Array, n: number, normalized = false) =>
    new BufferAttribute(a,n,normalized).setUsage(DynamicDrawUsage);
  g.setAttribute('position',attr(new Float32Array(VERTICES*3),3));
  g.setAttribute('color',attr(new Uint8Array(VERTICES*4),4,true));
  const normals = new Uint8Array(VERTICES*3);
  for (let i=1;i<normals.length;i+=3) normals[i] = 255;
  g.setAttribute('normal',new BufferAttribute(normals,3,true));
  g.setIndex(attr(new Uint16Array(INDICES),1));
  const mat = new MeshStandardMaterial({ vertexColors:true, roughness:0.94, transparent:true,
    depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1 });
  snowOn(mat,false);
  addGrain(mat,input.proj,false);
  const mesh = new Mesh(g,mat);
  mesh.name = 'flat roof finishes';
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

export class FlatRoofs {
  private blocks = new Map<Polygon,Block>();
  private mesh?: ReturnType<typeof makeBatch>;
  private previous: Block[] = [];
  private lastX = Infinity;
  private lastY = Infinity;
  private mapped?: RoofShapesInput['mapped'];
  private withVents = false;
  private n = 0;
  private j = 0;
  enabled = true;
  readonly capacity = VENT_BOXES;
  readonly boxes: RoofBox[] = [];
  courts = 0;
  get count() { return this.previous.length; }

  constructor(private layer: Layer, private model: CityModel, private input: RoofShapesInput,
    private monuments: Monument[], private equipment: boolean) {}

  /** Piggyback on the existing bounds pass. A passage may split the walls
   * into several pieces. Keep just one perimeter round the entire roof. */
  consider(i: number, l: number, b: number, r: number, t: number) {
    const s = this.layer.specs[i], poly = s.whole ?? s.poly;
    const existing = this.blocks.get(poly);
    const corners = (p: Polygon) => p.holes.reduce((n,ring) => n+ring.length,p.outer.length);
    if (existing) {
      existing.ids.push(i);
      existing.surface += corners(s.poly);
      return;
    }
    const w = r-l, h = t-b;
    if (s.height < 4 || w>300 || h>300 || Math.min(w,h)<6 ||
        (!poly.holes.length && Math.max(w,h)<=75 && w*h<1040)) return;
    const edges = corners(poly);
    if (edges>192 || poly.outer.length<3 || poly.holes.some(r=>r.length<3)) return;
    const area = Math.abs(signedArea(poly.outer))*tileMetres(this.input.proj,s.tile ?? '').area;
    if (area<180 || (area<=1050 && !poly.holes.length && Math.max(w,h)<=75)) return;
    if (monumentAt(poly,this.monuments) ||
        this.input.sights?.some(p=>p.x>l-10 && p.x<r+10 && p.y>b-10 && p.y<t+10)) return;
    this.blocks.set(poly,{poly,ids:[i],x:(l+r)/2,y:(b+t)/2,halfX:w/2,halfY:h/2,
      seed:houseSeed(s.id,poly.outer,area).seed,area,edges,surface:corners(s.poly),distance:Infinity});
  }

  private eligible(block: Block) {
    const { specs,build } = this.layer;
    const { poly,ids } = block;
    const known = this.input.mapped && ownShape(this.input.mapped,this.input.proj,poly);
    if (known && known !== 'flat') return false;
    const first = ids[0], top = build.tops[first]+build.buildingGround[first];
    let covered = 0, grounded = false;
    for (const i of ids) {
      const s = specs[i];
      if (s.roof || build.pitched[i] || Math.abs(build.tops[i]+build.buildingGround[i]-top)>0.05) return false;
      if (s.minHeight<=0.5) grounded = true;
      covered += areaOf(s.poly);
    }
    // A clipped square edge or an incomplete building must not grow a floating rim.
    return grounded && Math.abs(covered-areaOf(poly))<0.5;
  }

  update(group: Group, ranges: Uint32Array, replaced: Uint8Array, x: number, y: number,
         enabled: boolean, loading: boolean, vents: boolean, repaint: boolean) {
    if (!this.enabled || !enabled) {
      this.lastX = Infinity;
      if (!this.count) return false;
      this.mesh!.visible = false;
      this.previous = [];
      this.courts = this.boxes.length = 0;
      return true;
    }
    if (loading) return false;
    if (this.mapped !== this.input.mapped) {
      this.mapped = this.input.mapped;
      for (const b of this.blocks.values()) b.flat = undefined;
      this.lastX = Infinity;
    }
    const changed = this.withVents !== vents;
    if (!repaint && !changed && Math.hypot(x-this.lastX,y-this.lastY)<25 &&
        !this.previous.some(b=>b.ids.some(i=>replaced[i]))) return false;
    this.lastX = x;
    this.lastY = y;
    this.withVents = vents;
    const nearby: Block[] = [];
    for (const b of this.blocks.values()) {
      b.distance = Math.hypot(Math.max(0,Math.abs(b.x-x)-b.halfX),Math.max(0,Math.abs(b.y-y)-b.halfY));
      if (b.distance<145) nearby.push(b);
    }
    nearby.sort((a,b)=>a.distance-b.distance);
    const selected: Block[] = [];
    let edges = 0;
    for (const b of nearby) {
      // A passage can contribute extra vertices. Reserve five rim vertices
      // and up to two lid vertices per edge, even for heavily split outlines.
      const cost = Math.max(b.edges,Math.ceil(b.surface/2));
      if (edges+cost>EDGES || !(b.flat ??= this.eligible(b))) continue;
      if (b.ids.some(i => replaced[i] || this.model.buildingPaint(this.layer.specs[i].poly) || this.painted(i))) continue;
      selected.push(b);
      edges += cost;
      if (selected.length===24) break;
    }
    if (!repaint && !changed && selected.length===this.count && selected.every(b=>this.previous.includes(b))) return false;
    this.previous = selected;
    this.courts = this.boxes.length = this.n = this.j = 0;
    if (!selected.length) {
      if (this.mesh) this.mesh.visible = false;
      return true;
    }
    if (!this.mesh) group.add(this.mesh = makeBatch(this.input));
    const { geometry:g } = this.mesh;
    const { build } = this.layer;
    for (const b of selected) {
      const first = b.ids[0], top = build.tops[first]+build.buildingGround[first]-this.model.grid.min;
      const shade = 0.26+houseDraw(b.seed,b.area,45)*0.18;
      for (const i of b.ids) this.finish(i,ranges,shade);
      this.border(b.poly.outer,false,top);
      for (const hole of b.poly.holes) this.border(hole,true,top);
      this.courts += b.poly.holes.length;
      if (vents && this.equipment) this.vent(b,top);
    }
    for (const a of [g.attributes.position,g.attributes.color,g.index!] as BufferAttribute[]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0,(a===g.index ? this.j : this.n)*a.itemSize);
      a.needsUpdate = true;
    }
    g.setDrawRange(0,this.j);
    this.mesh.visible = this.j>0;
    return true;
  }

  private painted(i: number) {
    const { starts,geometry } = this.layer.build;
    const { normal,aRidge } = geometry.attributes;
    for (let k=starts[i];k<starts[i+1];k++) if (normal.getY(k)>0.5) return !!(aRidge.getX(k) || aRidge.getY(k));
    return true;
  }

  private vertex(x: number, y: number, z: number, r: number, g: number, b: number, a: number) {
    const attrs = this.mesh!.geometry.attributes;
    attrs.position.setXYZ(this.n,x,z,-y);
    attrs.color.setXYZW(this.n++,r,g,b,a);
  }

  private finish(i: number, ranges: Uint32Array, shade: number) {
    const { starts,geometry } = this.layer.build;
    const { normal,position } = geometry.attributes;
    const from = geometry.index!.array, to = this.mesh!.geometry.index!.array;
    // The base mesh stores the flat, upward-facing vertices consecutively.
    let offset = 0;
    for (let k=starts[i];k<starts[i+1];k++) {
      if (normal.getY(k)<0.5) continue;
      offset = this.n-k;
      this.vertex(position.getX(k),-position.getZ(k),position.getY(k),shade,shade*0.94,shade*0.84,0.64);
    }
    for (let k=ranges[i];k<ranges[i+1];k+=3) if (normal.getY(from[k])>0.5) {
      for (let q=k;q<k+3;q++) to[this.j++] = from[q]+offset;
    }
  }

  /** Keep the roof on the left around both the outer edge and each court.
   * Profile from the outside in: fascia, pale coping, lip, soft contact shade. */
  private border(raw: Ring, hole: boolean, top: number) {
    const ring = withOrientation(raw,!hole), n = ring.length;
    const indices = this.mesh!.geometry.index!.array;
    const start = this.n;
    for (let k=0;k<n;k++) {
      const [x,y] = ring[k], [a,b] = ring[(k+n-1)%n], [c,d] = ring[(k+1)%n];
      const l = Math.hypot(x-a,y-b)||1, r = Math.hypot(c-x,d-y)||1;
      const scale = 1/Math.max(0.7,1+((x-a)*(c-x)+(y-b)*(d-y))/(l*r));
      const u = ((b-y)/l+(y-d)/r)*scale, v = ((x-a)/l+(c-x)/r)*scale;
      const p = this.n, q = start+((k+1)%n)*5;
      this.vertex(x,y,top,0.09,0.08,0.07,0.95);
      this.vertex(x,y,top+0.38,0.83,0.8,0.72,1);
      this.vertex(x+0.32*u,y+0.32*v,top+0.38,0.69,0.65,0.57,1);
      this.vertex(x+0.32*u,y+0.32*v,top,0.032,0.03,0.026,0.84);
      this.vertex(x+1.14*u,y+1.14*v,top,0.032,0.03,0.026,0);
      for (let s=0;s<4;s++) {
        const i = p+s, j = q+s;
        indices[this.j++] = i; indices[this.j++] = j; indices[this.j++] = i+1;
        indices[this.j++] = j; indices[this.j++] = j+1; indices[this.j++] = i+1;
      }
    }
  }

  private vent(block: Block, top: number) {
    const { poly,area,seed } = block, ring = withOrientation(poly.outer,true);
    const target = Math.min(4,Math.ceil(area/1800)), placed: Pt[] = [];
    for (let k=0;k<ring.length && placed.length<target && this.boxes.length+3<=VENT_BOXES;k++) {
      const i = (k+seed)%ring.length, [a,b] = ring[i], [c,d] = ring[(i+1)%ring.length];
      const len = Math.hypot(c-a,d-b);
      if (len<12) continue;
      const u = (c-a)/len, v = (d-b)/len, yaw = Math.atan2(v,u);
      const along = len*(0.32+0.36*houseDraw(seed,area,i));
      const x = a+along*u-5*v, y = b+along*v+5*u;
      if (placed.some(([e,n])=>Math.hypot(e-x,n-y)<21) || !roofClear(poly,[x,y],3.2)) continue;
      const box = (base: number, width: number, height: number, depth: number, colour: number) =>
        this.boxes.push({ x,y,elevation:top+base+height/2,width,height,depth,colour,yaw,pitch:0 });
      const size = 0.65+0.5*houseDraw(seed,area,i+251);
      box(0,3.8*size,0.13,2.4*size,0x514f4b);
      box(0.13,3.1*size,1.12*size,1.85*size,0xcac9bd);
      box(0.13+1.12*size,2.4*size,0.08,1.22*size,0x52595a);
      placed.push([x,y]);
    }
  }

  dispose() {
    this.mesh?.geometry.dispose();
    this.mesh?.material.dispose();
  }
}
