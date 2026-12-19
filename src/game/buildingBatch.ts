import { Box3, BufferAttribute, BufferGeometry, Camera, DirectionalLight, DynamicDrawUsage, Frustum, Matrix4, Mesh, type Material } from 'three';

/** A pass can see a different selection of cells. Store the shadow-only ones
 * first, the ones both see next, and the camera-only ones last. This makes
 * each pass a single contiguous draw, with one copy of each triplet. */
export interface Block {
  box: Box3;
  ids: number[];
  mask: number;
  dirty: boolean;
}

export class BuildingBatch {
  readonly mesh: Mesh;
  private readonly view = new Frustum();
  private readonly matrix = new Matrix4();
  private shadowCount = 0;
  private start = 0;
  private end = 0;

  constructor(private source: BufferGeometry, material: Material | Material[]) {
    const geometry = new BufferGeometry();
    for (const [name, attribute] of Object.entries(source.attributes)) geometry.setAttribute(name, attribute);
    const index = source.index!;
    const Index = source.attributes.position.count < 65535 ? Uint16Array : Uint32Array;
    const buffer = new BufferAttribute(new Index(index.count),1).setUsage(DynamicDrawUsage);
    geometry.setIndex(buffer);
    const mesh = this.mesh = new Mesh(geometry,material);
    mesh.name = 'visible building faces';
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.visible = false;
    mesh.onBeforeShadow = () => geometry.setDrawRange(0,this.shadowCount);
    mesh.onBeforeRender = () => geometry.setDrawRange(this.start,this.end-this.start);
  }

  prepare(camera: Camera, sun: DirectionalLight, cells: Block[], ranges: Uint32Array, replaced: Uint8Array) {
    // All coordinates are in the same local metre frame as the city's geometry.
    camera.updateMatrixWorld();
    this.view.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
    const light = sun.shadow.getFrustum();
    let changed = false;
    for (const cell of cells) {
      const mask = (light.intersectsBox(cell.box) ? 1 : 0) | (this.view.intersectsBox(cell.box) ? 2 : 0);
      if (cell.mask !== mask || cell.dirty) changed = true;
      cell.mask = mask;
      cell.dirty = false;
    }
    if (!changed) return;
    const target = this.mesh.geometry.index!;
    const src = this.source.index!.array;
    let count = 0;
    for (const mask of [1,3,2]) {
      for (const cell of cells) if (cell.mask === mask) {
        for (const id of cell.ids) {
          if (replaced[id]) continue;
          const start = ranges[id], end = ranges[id+1];
          target.array.set(src.subarray(start,end),count);
          count += end-start;
        }
      }
      if (mask === 1) this.start = count;
      if (mask === 3) this.shadowCount = count;
    }
    this.end = count;
    this.mesh.visible = count > 0;
    target.clearUpdateRanges();
    if (count) {
      target.addUpdateRange(0,count);
      target.needsUpdate = true;
    }
    this.mesh.geometry.setDrawRange(this.start,count-this.start);
  }

  dispose() {
    this.mesh.geometry.attributes = {};
    this.mesh.geometry.dispose();
  }
}

/** A single close mesh for the active roof jobs. The jobs still own their
 * local indices for removal and ray tests. Their attributes become views of
 * the combined arrays, so re-tinting an owned building stays local. */
export function joinRoofs(parts: BufferGeometry[]) {
  const joined = new BufferGeometry();
  const vertices = parts.reduce((n,g) => n + g.attributes.position.count, 0);
  const count = parts.reduce((n,g) => n + g.index!.count, 0);
  const indices = vertices < 65535 ? new Uint16Array(count) : new Uint32Array(count);
  let offset = 0, at = 0;
  for (const g of parts) {
    const src = g.index!.array;
    for (let i=0; i<src.length; i++) indices[at++] = src[i]+offset;
    offset += g.attributes.position.count;
  }
  joined.setIndex(new BufferAttribute(indices,1));
  for (const [name,attr] of Object.entries(parts[0].attributes)) {
    const size = vertices * attr.itemSize;
    // Building attributes are floats, except for compact window parameters.
    const dest = attr.array instanceof Int16Array ? new Int16Array(size) : new Float32Array(size);
    let at = 0;
    for (const g of parts) {
      const source = g.getAttribute(name) as BufferAttribute;
      const end = at + source.array.length;
      dest.set(source.array,at);
      source.array = dest.subarray(at,end);
      at = end;
    }
    joined.setAttribute(name,new BufferAttribute(dest,attr.itemSize,attr.normalized));
  }
  return joined;
}
