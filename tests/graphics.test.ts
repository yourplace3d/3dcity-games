import { describe, expect, it } from 'vitest';
import { DirectionalLight, PerspectiveCamera, Color, DodecahedronGeometry, Group, InstancedMesh, Mesh, MeshStandardMaterial } from 'three';
import { makeProjector } from '../src/geo/projection';
import { distantTrees, projectCrown } from '../src/game/treeImpostor';
import { treeMesh } from '../src/game/trees';
import { monumentAt, monumentDetail, monumentProfile, monumentsIn, taperShaft } from '../src/game/monuments';
import { BuildingDetail } from '../src/game/buildingDetail';
import { buildBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';
import type { CityModel } from '../src/scene/cityModel';
import type { Polygon } from '../src/geo/polygon';
import type { MapRoofs } from '../src/game/roofShapes';

const house = (x: number, y: number): Polygon => ({
  outer: [[x-7,y-5], [x+7,y-5], [x+7,y+5], [x-7,y+5]], holes: [],
});

describe('lit aerial trees', () => {
  it('uses the projected size and clearance with hysteresis and a tilt veto', () => {
    expect(distantTrees(false, 301, 15, false)).toBe(true);
    expect(distantTrees(false, 300, 10, false)).toBe(false);
    expect(distantTrees(false, 600, 16, false)).toBe(false);
    expect(distantTrees(true, 251, 19, false)).toBe(true);
    expect(distantTrees(true, 250, 12, false)).toBe(false);
    expect(distantTrees(true, 500, 20, false)).toBe(false);
    expect(distantTrees(true, 500, 10, true)).toBe(false);
  });
  it('produces alpha, snow and upward normals from the round geometry', () => {
    const { mask, normals } = projectCrown(new DodecahedronGeometry(1, 0), false);
    const data = mask.image.data!;
    expect(data.length).toBe(4096);
    expect(data[3]).toBe(0);
    const mid = 4 * (16 * 32 + 16);
    expect(data[mid+3]).toBe(255);
    expect(data[mid]).toBeGreaterThan(0);
    expect(normals.image.data![mid+2]).toBeGreaterThan(180);
    expect(mask.generateMipmaps).toBe(true);
  });
  it('shares all cards between patches and restores geometry and instance data', () => {
    const group = treeMesh([10, 160].flatMap(x => [true, false].map(fir =>
      ({ x, y: 1, r1: 0.3, r2: 0.6, fir, shade: 10 }))), () => 1)!;
    const meshes = group.children as InstancedMesh[];
    const originals = meshes.map(m => [m.geometry, m.material, m.instanceMatrix, m.instanceColor]);
    group.updateDetail(1100, 660, false, true);
    expect(group.distantPatches).toBe(2);
    const visible = meshes.filter(m => m.visible);
    expect(visible).toHaveLength(6);
    expect(visible.reduce((n,m) => n + m.geometry.index!.count / 3 * m.count, 0)).toBe(16);
    for (let i=0; i<3; i++) {
      expect(visible[i].geometry).toBe(visible[i+3].geometry);
      expect(visible[i].material).toBe(visible[i+3].material);
    }
    group.updateDetail(1100, 660, true, true);
    expect(group.distantPatches).toBe(0);
    group.updateDetail(1100, 660, false, true);
    group.updateDetail(90, 660, false, true);
    meshes.forEach((m, i) => {
      expect(m.visible).toBe(true);
      [m.geometry, m.material, m.instanceMatrix, m.instanceColor].forEach((a,k) => expect(a).toBe(originals[i][k]));
    });
    group.updateDetail(1100, 660, false, false);
    expect(group.distantPatches).toBe(0);
  });
});

describe('sight exceptions', () => {
  for (const [name, x, y] of [['Arc de Triomphe', 0, 17], ['Brandenburg Gate', 14, 23]] as const) {
    it('includes the outer pieces and leaves neighbours alone at ' + name, () => {
      const sites = monumentsIn([{ name, x: 0, y: 0 }]);
      expect(monumentAt(house(x,y), sites)).toBe(sites[0]);
      expect(monumentAt(house(0,0), sites)).toBe(sites[0]);
      expect(monumentAt(house(12,46), sites)).toBeUndefined();
      const mesh = monumentDetail(sites[0], 10);
      expect(mesh.geometry.attributes.position.array.every(Number.isFinite)).toBe(true);
      expect(mesh.geometry.attributes.position.count).toBeLessThan(60000);
      expect(mesh.children).toHaveLength(0);
    });
  }
  for (const [name, width, height] of [['Great Pyramid of Giza', 226, 54.3],
    ['Washington Monument',16.8,63.6], ['Obelisk',6.8,33]] as const) {
    it('keeps the ground footprint and height of ' + name, () => {
      const [site] = monumentsIn([{name,x:0,y:0}]);
      const {x,y} = site, r = width/2;
      const s: BuildingSpec = { height, estimated:false, minHeight:0, floors:true,
        poly: { outer: [[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]], holes: [] } };
      expect(monumentAt(s.poly, [site])).toBe(site);
      expect(monumentAt(house(x+15,y), [site])).toBeUndefined();
      const visual = monumentProfile(s, site);
      expect(visual.poly).toBe(s.poly);
      expect(s.roof).toBeUndefined();
      expect(s.floors).toBe(true);
      const b = buildBuildings([visual], () => 0, 0, 1);
      const pos = b.geometry.attributes.position;
      taperShaft(b,0,site);
      expect(pos.array.every(Number.isFinite)).toBe(true);
      expect(Math.max(...b.hag)).toBeCloseTo(height);
      const base = [...b.hag].flatMap((h,k) => h < 0 ? [pos.getX(k)] : []);
      expect(Math.max(...base)-Math.min(...base)).toBeCloseTo(width);
      const tip = b.hag.indexOf(Math.max(...b.hag));
      expect(pos.getX(tip)).toBeCloseTo(x);
      expect(-pos.getZ(tip)).toBeCloseTo(y);
    });
  }
  it('covers the separate north entrance at Giza with the same slope', () => {
    const [site] = monumentsIn([{name:'Great Pyramid of Giza',x:0,y:0}]);
    const entry: BuildingSpec = { estimated:false, height:54.3, minHeight:4,
      poly:{outer:[[3,90],[12,90],[12,112],[3,112]],holes:[]} };
    expect(monumentAt(entry.poly,[site])).toBe(site);
    const b = buildBuildings([monumentProfile(entry,site)], () => 0,0,1);
    expect(Math.max(...b.hag)).toBeLessThan(16);
    expect(Math.min(...b.hag)).toBe(4);
  });
  it('keeps ordinary buildings near other labels', () => {
    expect(monumentsIn([{ name: 'Berlin City Hall', x: 0, y: 0 }])).toEqual([]);
  });
});

const mapped: MapRoofs = {
  within: (w,s,e,n) => [{ lon: (e+w)/2, lat: (n+s)/2, shape: 'gabled' }],
  square: () => null,
};
function fixture(count = 2, at?: Array<[number, number]>, equipment = false, packed = false) {
  const specs: BuildingSpec[] = (at ?? Array.from({ length: count }, (_,i): [number, number] => [i < 1 ? 12 : 300 + 24 * i, 12]))
    .map(([x, y]) => ({ poly: house(x, y), height: 10, minHeight: 0, estimated: false }));
  const build = buildBuildings(specs, () => 4, 0, 1);
  const mesh = new Mesh(build.geometry, new MeshStandardMaterial());
  const group = new Group();
  const paint = new Map<Polygon, Color>();
  const model = { group, grid: { min: 0 }, buildingPaint: (p: Polygon) => paint.get(p) } as unknown as CityModel;
  const detail = new BuildingDetail(model, { mesh, build, specs }, {
    input: { proj: makeProjector({ lat: 52.51, lon: 13.41 }), mapped },
    monuments: [], equipment, tint: () => new Color('white'),
  },packed);
  const cells = group.children[0] as Group;
  return { detail, group, cells, mesh, build, paint, specs };
}

describe('building detail while driving', () => {
  it('updates paint on joined roofs, restores flat faces and disposes the batch', () => {
    const { detail, cells, mesh, group, build, paint, specs } = fixture(0, [[10,12],[135,12]],false,true);
    const camera = new PerspectiveCamera(65,1,1,1000), sun = new DirectionalLight();
    camera.position.set(70,80,170);
    camera.lookAt(70,0,-12);
    // A slow first build can pause the queue for up to twelve frames. Settle
    // both synchronous jobs before checking that the renderer joined them.
    for (let i=0; i<30; i++) {
      detail.update(100,12,90,1,true,true);
      if (!detail.pending) break;
    }
    expect(detail.pending).toBe(false);
    detail.prepare(camera,sun);
    expect(detail.details).toBe(2);
    const visible = () => cells.children.filter(m=>m.visible) as Mesh[];
    expect(visible()).toHaveLength(1);
    const joined = visible()[0].geometry;
    expect(joined.attributes.position).not.toBe(build.geometry.attributes.position);
    for (const spec of specs) paint.set(spec.poly,new Color('red'));
    build.geometry.attributes.color.needsUpdate = true;
    detail.update(100,12,90,1,true,true);
    detail.prepare(camera,sun);
    expect(joined.attributes.color.getY(0)).toBe(0);
    let freed = false;
    joined.addEventListener('dispose',()=>{freed = true;});
    detail.update(-80,12,90,1,true,true);
    detail.prepare(camera,sun);
    expect(freed).toBe(true);
    expect(detail.details).toBe(1);
    const part = visible().find(m=>m.geometry.attributes.position !== build.geometry.attributes.position)!;
    const storage = part.geometry.attributes.position.array;
    expect(storage.byteLength).toBe(storage.buffer.byteLength);
    detail.update(100,12,300,1,true,true);
    detail.prepare(camera,sun);
    expect(visible()[0].geometry.drawRange.count).toBe(build.geometry.index!.count);
    detail.dispose();
    expect(mesh.visible).toBe(true);
    expect(group.children).toHaveLength(0);
  });

  it('clears the whole icon when a raised roof appears and restores its base when removed', () => {
    const { detail, specs, build } = fixture();
    specs[0].floors = true;
    const early = new Mesh(), late = new Mesh(), far = new Mesh();
    // The early icon centre lies outside the wall, its rim overlaps the house.
    early.position.set(21, 14.8, -12);
    late.position.set(12, 14.8, -12);
    far.position.set(50, 1, -12);
    detail.trackMarker(early, 3.4);
    detail.trackMarker(far, 3.4);
    detail.update(12, 12, 90, 1, true, true);
    detail.trackMarker(late, 3.4);
    expect(early.position.y).toBeGreaterThan(16);
    expect(early.position.y).toBe(late.position.y);
    expect(far.position.y).toBe(1);
    expect(build.tops[0]).toBe(10);
    detail.forgetMarker(late);
    detail.update(12, 12, 500, 1, true, true);
    expect(early.position.y).toBe(14.8);
    expect(late.position.y).toBeGreaterThan(16);
  });
  it('uses one fixture mesh and removes it under load without moving the base roofs', () => {
    const grid: Array<[number, number]> = [];
    for (let i=0; i<20; i++) grid.push([10 + (i%5)*20,10 + Math.floor(i/5)*20]);
    const { detail, cells, build, specs } = fixture(0, grid, true);
    specs.forEach((s,i) => { s.id = String(i); });
    const tops = build.tops.slice();
    for (let i=0; i<30; i++) detail.update(55,55,90,1,true,true);
    const boxes = detail.equipmentCount;
    expect(boxes).toBeGreaterThan(0);
    expect(cells.children.filter(c => c instanceof InstancedMesh)).toHaveLength(1);
    detail.update(55,55,90,0.5,true,true,false,2);
    expect(detail.equipmentCount).toBe(0);
    expect(detail.details).toBeGreaterThan(0);
    detail.update(55,55,90,1,true,true);
    expect(detail.equipmentCount).toBe(boxes);
    expect(build.tops).toEqual(tops);
    detail.dispose();
    expect(detail.equipmentCount).toBe(0);
  });
  it('shares vertex attributes, preserves all base indices and never builds during loading', () => {
    const { detail, cells, mesh, build, specs } = fixture();
    detail.update(0, 0, 90, 1, true, true, true);
    expect(detail.batched).toBe(true);
    expect(mesh.visible).toBe(false);
    expect(detail.details).toBe(0);
    const parts = cells.children as Mesh[];
    expect(parts).toHaveLength(2);
    for (const part of parts) expect(part.geometry.attributes.position).toBe(build.geometry.attributes.position);
    expect(parts.flatMap(p => Array.from(p.geometry.index!.array))).toEqual(Array.from(build.geometry.index!.array));
    detail.update(0, 0, 90, 1, true, true);
    expect(detail.details).toBe(1);
    expect(parts[0].visible).toBe(false);
    expect(parts[1].visible).toBe(true);
    expect(specs[0].roof).toBeUndefined();
    expect(detail.bytes).toBeGreaterThan(0);
    detail.update(0, 0, 400, 1, true, true);
    expect(detail.batched).toBe(true);
    expect(detail.bytes).toBe(0);
    expect(parts.every(p => p.visible)).toBe(true);
    detail.update(0, 0, 445, 1, true, true);
    expect(mesh.visible).toBe(true);
    expect(detail.batched).toBe(false);
    detail.update(0, 0, 400, 1, true, true);
    expect(detail.batched).toBe(false);
  });
  it('repaints owned homes, evicts distant jobs and frees the local buffers', () => {
    const { detail, group, cells, mesh, build, paint, specs } = fixture();
    detail.update(0, 0, 90, 1, true, true);
    const rebuilt = cells.children[2] as Mesh;
    paint.set(specs[0].poly, new Color('red'));
    build.geometry.attributes.color.needsUpdate = true;
    detail.update(0, 0, 90, 1, true, true);
    expect(rebuilt.geometry.attributes.color.getY(0)).toBe(0);
    let freed = false;
    rebuilt.geometry.addEventListener('dispose', () => { freed = true; });
    detail.update(600, 0, 90, 1, true, true);
    expect(freed).toBe(true);
    expect(detail.details).toBe(0);
    detail.dispose();
    expect(group.children).toHaveLength(0);
    expect(mesh.visible).toBe(true);
    expect(mesh.geometry.attributes.color.count).toBeGreaterThan(0);
  });
  it('keeps the nearest roofs and gives up the farthest when the resolution drops', () => {
    // one house in the middle of each patch of 125 m, six of them within reach of the car at (62, 0)
    const grid: Array<[number, number]> = [];
    for (let i = -3; i <= 2; i++) for (let j = -3; j <= 2; j++) grid.push([i * 125 + 62, j * 125 + 62]);
    const { detail } = fixture(0, grid);
    const near = () => [...(detail as unknown as { active: Set<{ distance: number }> }).active].map(j => j.distance);
    for (let i = 0; i < 400; i++) detail.update(62, 0, 90, 1, true, true);
    const before = near().sort((a,b) => a-b);
    expect(before.length).toBeGreaterThan(4);
    detail.update(62, 0, 90, 0.5, true, true);
    const after = near().sort((a,b) => a-b);
    expect(after.length).toBeGreaterThan(0);
    expect(after.length).toBeLessThanOrEqual(4);
    expect(after).toEqual(before.slice(0, after.length));
  });
  it('limits near jobs even when moving at lower resolution and restores the original mode', () => {
    const { detail, mesh } = fixture(60);
    for (let x = 340; x < 1500; x += 8) {
      detail.update(x, 0, 90, 0.5, true, true);
      expect(detail.details).toBeLessThanOrEqual(4);
      expect(detail.bytes).toBeLessThanOrEqual(2 * 1024 * 1024);
    }
    expect(detail.details).toBeGreaterThan(0);
    detail.update(1400, 0, 90, 1, false, false);
    expect(detail.details).toBe(0);
    expect(mesh.visible).toBe(true);
  });
});
