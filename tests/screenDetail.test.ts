import { afterEach, describe, expect, it, vi } from 'vitest';
import { Mesh, PerspectiveCamera } from 'three';
import { Car } from '../src/game/cars';
import { detailFor, ScreenDetail } from '../src/game/screenDetail';

describe('screen detail', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('resists changes around both thresholds and can jump two tiers', () => {
    expect(detailFor(180)).toBe('near');
    expect(detailFor(175, 'near')).toBe('near');
    expect(detailFor(190, 'middle')).toBe('middle');
    expect(detailFor(16, 'middle')).toBe('middle');
    expect(detailFor(20, 'far')).toBe('far');
    expect(detailFor(10, 'near')).toBe('far');
    expect(detailFor(250, 'far')).toBe('near');
  });

  it('reserves extra detail for the three display vehicles near the driver', () => {
    vi.stubGlobal('location', { search: '?try=fleet' });
    const cam = new PerspectiveCamera(60, 1, 0.1, 1000);
    cam.position.z = 60;
    cam.updateMatrixWorld();
    cam.userData = {viewportPixels:813, focusX:0, focusZ:0};
    for (const [kind,look] of [['bus',''],['sedan',''],['sedan','taxi'],['sedan','cab'],['sedan','taxi2'],['sedan','hatch']] as const) {
      const car = new Car(kind,undefined,undefined,look);
      const lod = car.mesh.children[0] as ScreenDetail;
      for (const [x,level] of [[15,1],[8,0],[11,0],[13,1],[10,1]]) {
        cam.userData.focusX = x;
        lod.update(cam);
        expect(lod.getCurrentLevel()).toBe(look === 'hatch' ? 1 : level);
      }
      lod.release();
    }
  });

  it('changes only the trial bus and draws one shared-material mesh at a time', () => {
    vi.stubGlobal('location', { search: '?try=coach' });
    const bus = new Car('bus');
    const lod = bus.mesh.children[0] as ScreenDetail;
    expect(lod).toBeInstanceOf(ScreenDetail);
    expect(new Car('tram').mesh.children[0]).toBeInstanceOf(Mesh);
    expect(new Car('bus', '#123456', { len: 8 }).mesh.children[0]).toBeInstanceOf(Mesh);
    const cam = new PerspectiveCamera(60, 1, 0.1, 1000);
    cam.userData.viewportPixels = 1000;
    for (const [distance, index] of [[10, 0], [24, 1], [70, 1], [190, 2], [9, 0]]) {
      cam.position.z = distance;
      cam.updateMatrixWorld();
      lod.update(cam);
      expect(lod.getCurrentLevel()).toBe(index);
      expect(lod.children.filter(c => c.visible)).toEqual([lod.children[index]]);
    }
    expect(new Set(lod.children.map(c => (c as Mesh).material)).size).toBe(1);
    vi.stubGlobal('location', { search: '' });
    expect(new Car('bus').mesh.children[0]).toBeInstanceOf(Mesh);
    vi.stubGlobal('location', { search: '?try=coach,boxcars' });
    expect(new Car('bus').mesh.children[0]).not.toBeInstanceOf(ScreenDetail);
  });
});
