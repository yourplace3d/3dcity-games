import { expect, test } from 'vitest';
import { Matrix4 } from 'three';
import { forestEdge, reedMesh, updateReeds, type TreeSite } from '../src/game/trees';
import { waterOpenness } from '../src/game/river';
import { makeProjector } from '../src/geo/projection';

test('forest edges fade inward and ignore the map boundary', () => {
  const edge = (x: number) => forestEdge(x, 0, 100, a => a < 0 ? 1 : 0);
  expect(edge(-2)).toBe(1);
  expect(edge(-14)).toBeCloseTo(0.5);
  expect(edge(-28)).toBe(0);
  expect(edge(-99)).toBe(0);
});

test('open water, narrow channels and ponds have distinct width estimates', () => {
  const water = new Float32Array(21*21);
  const width = () => waterOpenness(water,21,10,10,7);
  water[220] = 1;
  expect(width()).toBe(0);
  water.fill(1,210,231);
  expect(width()).toBe(0.5);
  water.fill(1);
  expect(width()).toBe(1);
  expect(waterOpenness(water,21,0,10,7)).toBe(1);
});

test('reeds respect holes, roads and obstacles and use one deterministic bounded batch', () => {
  const site: TreeSite = {
    half: 300, proj: makeProjector({lat:52,lon:13}), cover:null,
    onRoad: x => x < 0, blocked: (_,y) => y < 0, ground: () => 3,
    areas: [{kind:'green', wetland:true, polys:[{
      outer:[[-300,-300],[300,-300],[300,300],[-300,300]],
      holes:[[[50,50],[150,50],[150,150],[50,150]]],
    }]}],
  };
  const mesh = reedMesh(site)!;
  expect(mesh.count).toBeGreaterThan(0);
  for (const [height, reduced, visible] of [[1100,false,false],[340,false,false],[90,false,true],[340,false,true],[90,true,false]] as const) {
    updateReeds(mesh, height, reduced);
    expect(mesh.visible).toBe(visible);
  }
  updateReeds(mesh, 90, false, 0, 0, true);
  expect(mesh.instanceMatrix.array).toEqual(reedMesh(site)!.instanceMatrix.array);
  const m = new Matrix4();
  for(let i=0;i<mesh.count;i++) {
    mesh.getMatrixAt(i,m);
    const x = m.elements[12], y = -m.elements[14];
    expect(x >= 0 && y >= 0).toBe(true);
    expect(x > 50 && x < 150 && y > 50 && y < 150).toBe(false);
    expect(m.elements[13]).toBe(3);
  }
  expect(reedMesh({...site,onRoad:()=>false,blocked:()=>false})!.count).toBe(512);
  expect(reedMesh({...site,areas:[]})).toBeNull();
});

test('a moving camera submits nearby reeds and restores the full batch for tilted views', () => {
  const mesh = reedMesh({
    half:750, proj:makeProjector({lat:52,lon:13}), cover:null,
    onRoad:()=>false, blocked:()=>false, ground:()=>0,
    areas:[{kind:'green', wetland:true, polys:[{
      outer:[[-750,-750],[750,-750],[750,750],[-750,750]], holes:[],
    }]}],
  })!;
  const matrices = mesh.instanceMatrix.array.slice(), colors = mesh.instanceColor!.array.slice();
  for (const x of [-500, 500, -500]) {
    updateReeds(mesh, 100, false, x, 0);
    expect(mesh.count).toBeGreaterThan(0);
    expect(mesh.count).toBeLessThan(80);
    for (let k=0;k<mesh.count;k++) expect(Math.abs(mesh.instanceMatrix.array[16*k+12]-x)).toBeLessThan(200);
  }
  updateReeds(mesh, 100, false, 0, 0, true);
  expect(mesh.count).toBe(512);
  expect(mesh.instanceMatrix.array).toEqual(matrices);
  expect(mesh.instanceColor!.array).toEqual(colors);
});
