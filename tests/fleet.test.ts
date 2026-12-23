import { closed } from './closedGeometry';
import { it, expect, vi } from 'vitest';
import { Scene, PerspectiveCamera, Mesh } from 'three';
import { Car, type CarLook, type CarKind } from '../src/game/cars';
import { carBody } from '../src/game/carBody';
import { ScreenDetail } from '../src/game/screenDetail';

const cases: [CarKind, CarLook][] = [
  ...(['', 'taxi', 'taxi2', 'cab', 'hatch', 'estate', 'kei', 'suv', 'pickup'] as CarLook[]).map((look): [CarKind, CarLook] => ['sedan', look]),
  ['sport',''], ['van',''], ['van','boxvan'], ['bus',''], ['tram',''], ['train',''],
];
for (const [kind, look] of cases) it('checks tiers for '+kind+' '+look, () => {
  const {spec} = new Car(kind, '#123456', undefined, look);
  const original = carBody(kind, look, '#123456', spec);
  const counts = (['near','middle','far'] as const).map(level => {
    const body = carBody(kind, look, '#123456', spec, level);
    expect(body.roof).toBeCloseTo(original.roof);
    const check = closed(body.geometry);
    expect(check.open).toBe(0);
    expect(check.volume).toBeGreaterThan(0);
    body.geometry.computeBoundingBox();
    const bb = body.geometry.boundingBox!;
    expect(bb.min.y).toBeGreaterThanOrEqual(-1e-6);
    expect(bb.max.x-bb.min.x).toBeCloseTo(spec.len,0);
    expect(bb.max.z-bb.min.z).toBeLessThan(spec.wid+0.4);
    return body.triangles;
  });
  const taxi = ['taxi','taxi2','cab'].includes(look);
  const limit = kind === 'bus' ? 5000 : taxi ? 4000 : kind === 'sedan' && !look ? 3500 : spec.len > 7 ? 2600 : 1100;
  expect(counts[0]).toBeLessThanOrEqual(limit);
  expect(counts[1]).toBeLessThan(counts[0]);
  expect(counts[2]).toBeLessThan(counts[1]);
});
it('releases only the last shared level and can reattach', () => {
  vi.stubGlobal('location',{search:'?try=fleet'});
  try {
    const scene = new Scene(), cam = new PerspectiveCamera();
    const a = new Car('sedan','#efc412'), b = new Car('sedan','#efc412');
    const first = a.mesh.children[0] as ScreenDetail, second = b.mesh.children[0] as ScreenDetail;
    scene.add(a.mesh,b.mesh);
    first.update(cam);
    second.update(cam);
    const geometry = () => (first.children[0] as Mesh).geometry;
    const shared = geometry();
    expect(shared).toBe((second.children[0] as Mesh).geometry);
    const dispose = vi.spyOn(shared,'dispose');
    scene.remove(b.mesh);
    expect(dispose).not.toHaveBeenCalled();
    scene.remove(a.mesh);
    expect(dispose).toHaveBeenCalledTimes(1);
    scene.add(a.mesh);
    first.update(cam);
    expect(geometry()).not.toBe(shared);
    for (const [kind,look] of [['train','funicular'],['police',''],['sedan','scooter']] as const)
      expect(new Car(kind,undefined,undefined,look).mesh.children[0]).toBeInstanceOf(Mesh);
  } finally { vi.unstubAllGlobals(); }
});
