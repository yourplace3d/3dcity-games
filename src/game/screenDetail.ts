import { LOD, Vector3, type Camera, type Mesh } from 'three';

export type Detail = 'near' | 'middle' | 'far';

/** Pixel thresholds apply to a characteristic world size, even from directly above. */
export function detailFor(px: number, previous?: Detail): Detail {
  const close = previous === 'near' ? 153 : previous ? 207 : 180;
  const distant = previous === 'far' ? 57.5 : previous ? 42.5 : 50;
  return px >= close ? 'near' : px < distant ? 'far' : 'middle';
}

const centre = new Vector3();

/** Three calls update during traversal, before culling and shadow submission. */
export class ScreenDetail extends LOD {
  private current?: Detail;

  constructor(private readonly metres: number, private readonly models: Record<Detail, Mesh>) {
    super();
    this.addLevel(models.near, 0);
    this.addLevel(models.middle, 1);
    this.addLevel(models.far, 2);
    models.middle.visible = models.far.visible = false;
  }

  override update(camera: Camera): void {
    const height = camera.userData.viewportPixels;
    if (!height) return;
    const depth = -centre.setFromMatrixPosition(this.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
    const projection = camera.projectionMatrix.elements;
    const scale = projection[15] === 1 ? 1 : Math.max(0.01, depth);
    const next = detailFor(this.metres * height * projection[5] / (2 * scale), this.current);
    if (next === this.current) return;
    this.current = next;
    this.models.near.visible = next === 'near';
    this.models.middle.visible = next === 'middle';
    this.models.far.visible = next === 'far';
  }

  override getCurrentLevel(): number {
    return this.current === 'far' ? 2 : this.current === 'middle' ? 1 : 0;
  }
}
