import { BufferGeometry, LOD, Mesh, Vector3, type Camera, type Material } from 'three';

export type Detail = 'near' | 'middle' | 'far';

/** Pixel thresholds apply to a characteristic world size, even from directly above. */
export function detailFor(px: number, previous?: Detail): Detail {
  const close = previous === 'near' ? 153 : previous ? 207 : 180;
  // The simplified shells lose their roof cues at ordinary driving scale.
  // Reserve them for the overview. At 813 px high, a bus at 100.5 m spans 29 px.
  const distant = previous === 'far' ? 20.7 : previous ? 15.3 : 18;
  return px >= close ? 'near' : px < distant ? 'far' : 'middle';
}

const empty = new BufferGeometry();
const references = new WeakMap<BufferGeometry, number>();
const centre = new Vector3();

/** Three calls update during traversal, before culling and shadow submission. */
export class ScreenDetail extends LOD {
  private current?: Detail;

  private readonly models: Record<Detail, Mesh>;

  constructor(private readonly metres: number, material: Material,
    private readonly geometryFor: (level: Detail) => BufferGeometry,
    private readonly focusDetail = false) {
    super();
    const slot = () => {
      const mesh = new Mesh(empty, material);
      mesh.castShadow = true;
      return mesh;
    };
    this.models = { near: slot(), middle: slot(), far: slot() };
    this.addLevel(this.models.near, 0);
    this.addLevel(this.models.middle, 1);
    this.addLevel(this.models.far, 2);
    this.models.middle.visible = this.models.far.visible = false;
  }

  /** A removed car can be reattached. The next render reacquires its current level. */
  release() {
    if (!this.current) return;
    const mesh = this.models[this.current];
    const g = mesh.geometry;
    const left = references.get(g)! - 1;
    if (left) references.set(g, left);
    else {
      references.delete(g);
      g.dispose();
    }
    mesh.geometry = empty;
    this.current = undefined;
  }

  override update(camera: Camera): void {
    const height = camera.userData.viewportPixels;

    const depth = -centre.setFromMatrixPosition(this.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
    const projection = camera.projectionMatrix.elements;
    const scale = projection[15] === 1 ? 1 : Math.max(0.01, depth);
    // A tilted view can put distant cars behind the camera. Outside an expanded
    // viewport use the cheapest silhouette so nearby shadows still have a caster.
    const margin = 4 * this.metres;
    const outside = height && (depth < -margin || Math.abs(centre.x) > scale / projection[0] + margin ||
      Math.abs(centre.y) > scale / projection[5] + margin);
    const pixels = this.metres * height * projection[5] / (2 * scale);
    // Keep detail close to the driver, with hysteresis at both boundaries.
    const near = this.current === 'near';
    const focused = this.focusDetail && pixels >= (near ? 26 : 32) && camera.userData.focusX !== undefined &&
      (this.matrixWorld.elements[12] - camera.userData.focusX) ** 2 +
      (this.matrixWorld.elements[14] - camera.userData.focusZ) ** 2 <= (near ? 144 : 81);
    const next = outside ? 'far' : !height || focused ? 'near' : detailFor(pixels, this.current);
    if (next === this.current) return;
    // Keep a single active level per car. Other cars can share the same buffers.
    const g = this.geometryFor(next);
    references.set(g, (references.get(g) ?? 0) + 1);
    this.release();
    this.models[next].geometry = g;
    this.current = next;
    this.models.near.visible = next === 'near';
    this.models.middle.visible = next === 'middle';
    this.models.far.visible = next === 'far';
  }

  override getCurrentLevel(): number {
    return this.current === 'far' ? 2 : this.current === 'middle' ? 1 : 0;
  }
}
