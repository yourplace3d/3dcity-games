import { describe, expect, it } from 'vitest';
import { Color, Group, Mesh, MeshStandardMaterial, Raycaster, Vector3 } from 'three';
import { makeProjector } from '../src/geo/projection';
import { type Polygon, type Ring } from '../src/geo/polygon';
import { buildBuildings, type BuildingSpec } from '../src/scene/buildingsMesh';
import type { CityModel } from '../src/scene/cityModel';
import { BuildingDetail } from '../src/game/buildingDetail';
import { FlatRoofs, roofClear } from '../src/game/flatRoofs';
import { type RoofShapesInput } from '../src/game/roofShapes';
import { geometryBytes } from '../src/benchmark/metrics';

const rect = (x: number,y: number,r: number,t: number): Ring => [[x,y],[r,y],[r,t],[x,t]];
const courtyard = { outer:rect(0,0,90,60), holes:[rect(25,15,62,47)] };
const house = (poly: Polygon): BuildingSpec => ({poly,height:14,minHeight:0,estimated:false,id:'345'});
function sample(specs = [house(courtyard)], sights: RoofShapesInput['sights'] = []) {
  const input: RoofShapesInput = { proj: makeProjector({lat:52.52,lon:13.41}), mapped:null, sights };
  const group = new Group();
  const paints = new Map<Polygon,Color>();
  const model = {group,grid:{min:2},buildingPaint:(p: Polygon)=>paints.get(p)} as unknown as CityModel;
  const build = buildBuildings(specs,()=>7,2,1);
  const layer = { specs,build,mesh:new Mesh(build.geometry,new MeshStandardMaterial()) };
  const flat = new FlatRoofs(layer,model,input,[],true);
  const detail = new BuildingDetail(model,layer,{input,monuments:[],equipment:true,flat,tint:()=>null},true);
  const tick = (height=90,pressure=0,loading=false,x=45) => detail.update(x,30,height,1,true,true,loading,pressure);
  return {flat,detail,group,tick,build,input,paints};
}

describe('large flat roofs in the preview', () => {
  it('keeps both windings of real courtyard openings clear, including the floor of a passage', () => {
    for (const reverse of [false,true]) {
      const poly = {outer: courtyard.outer.slice().reverse(),holes:[reverse ? courtyard.holes[0].slice().reverse() : courtyard.holes[0]]};
      const {tick,detail,group,flat,build} = sample([house(poly)]);
      const original = build.geometry.index!.array.slice();
      tick();
      expect(detail.courtyardCount).toBe(1);
      expect(detail.flatCount).toBe(1);
      const roof = group.getObjectByName('flat roof finishes') as Mesh;
      expect(geometryBytes(roof)).toBeLessThan(130*1024);
      const height = (x: number,y: number) => new Raycaster(new Vector3(x,80,-y),new Vector3(0,-1,0))
        .intersectObject(roof)[0]?.point.y;
      expect(height(40,30)).toBeUndefined();
      expect(height(10,30)).toBeCloseTo(19);
      expect(height(24.85,30)).toBeCloseTo(19.38);
      expect(height(0.15,30)).toBeCloseTo(19.38);
      expect(flat.boxes.length).toBeGreaterThan(0);
      for (const b of flat.boxes) expect(roofClear(poly,[b.x,b.y],Math.hypot(b.width,b.depth)/2)).toBe(true);
      expect(build.geometry.index!.array).toEqual(original);
      detail.dispose();
    }
  });

  it('refuses concave corners and holes completely surrounded by a vent', () => {
    const poly: Polygon = {outer:[[0,0],[20,0],[20,20],[13,20],[13,10],[12,10],[12,20],[0,20]],holes:[rect(4,4,4.2,4.2)]};
    expect(roofClear(poly,[5,5],2)).toBe(false);
    expect(roofClear(poly,[11,9],2)).toBe(false);
    expect(roofClear(poly,[6,13],3)).toBe(true);
  });

  it('preserves the overview, drops vents first, reuses buffers and releases them on square changes', () => {
    const {tick,detail,group} = sample();
    tick(1100);
    tick(90,0,true);
    expect(group.getObjectByName('flat roof finishes')).toBeUndefined();
    tick();
    const roof = group.getObjectByName('flat roof finishes') as Mesh;
    const version = roof.geometry.index!.version;
    tick(90,0,false,52);
    expect(roof.geometry.index!.version).toBe(version);
    expect(detail.ventCount).toBeGreaterThan(0);
    tick(90,1);
    expect(detail.ventCount).toBe(0);
    expect(roof.visible).toBe(true);
    tick(90,2);
    expect(roof.visible).toBe(false);
    tick();
    tick(265);
    expect(roof.visible).toBe(true);
    tick(280);
    tick(265);
    expect(roof.visible).toBe(false);
    tick();
    expect(group.getObjectByName('flat roof finishes')).toBe(roof);
    tick(90,0,false,550);
    expect(roof.visible).toBe(false);
    let freed = false;
    roof.geometry.addEventListener('dispose',()=>{freed=true;});
    detail.dispose();
    expect(freed).toBe(true);
    expect(group.children).toHaveLength(0);
  });

  it('removes all three vent components under a marker and respects ownership paint', () => {
    const { tick,detail,flat,build,paints } = sample();
    tick();
    const before = detail.equipmentCount;
    const {x,y} = flat.boxes[0];
    const marker = new Mesh();
    marker.position.set(x,19.8,-y);
    detail.trackMarker(marker,3.4);
    tick();
    expect(detail.equipmentCount).toBe(before-3);
    expect(marker.position.y).toBe(19.8);
    detail.forgetMarker(marker);
    tick();
    expect(detail.equipmentCount).toBe(before);
    paints.set(courtyard,new Color('red'));
    build.geometry.attributes.color.needsUpdate = true;
    tick();
    expect(detail.flatCount).toBe(0);
    expect(detail.ventCount).toBe(0);
    detail.dispose();
  });

  it('keeps sights, small houses, raised and incomplete roofs plain, and honours late mapped slopes', () => {
    const plain = {outer:rect(0,0,90,60),holes:[]};
    const small = house({outer:rect(0,0,20,20),holes:[]});
    for (const f of [sample([house(plain)],[{x:2,y:3}]),sample([small]),
      sample([{...house(plain),minHeight:6}]),sample([{...small,whole:plain}])]) {
      f.tick();
      expect(f.detail.flatCount).toBe(0);
      f.detail.dispose();
    }
    const {tick,detail,input} = sample([house(plain)]);
    tick();
    expect(detail.flatCount).toBe(1);
    input.mapped = {within:(w,s,e,n)=>[{lon:(w+e)/2,lat:(s+n)/2,shape:'gabled'}],square:()=>null};
    tick();
    expect(detail.flatCount).toBe(0);
    detail.dispose();
  });

  it('uses one outline over a split building and never closes the opening below it', () => {
    const whole = {outer:rect(0,0,90,60),holes:[]};
    const specs = [[0,40,0],[40,50,5],[50,90,0]].map(([l,r,minHeight])=>({
      ...house({outer:rect(l,0,r,60),holes:[]}),whole,minHeight,
    }));
    const { tick,detail,build,group } = sample(specs);
    const original = build.geometry.attributes.position.array.slice();
    tick();
    expect(detail.flatCount).toBe(1);
    const roof = group.getObjectByName('flat roof finishes') as Mesh;
    const hits = new Raycaster(new Vector3(40.2,80,-30),new Vector3(0,-1,0)).intersectObject(roof);
    expect(hits).toHaveLength(1);
    expect(hits[0].point.y).toBeCloseTo(19);
    expect(build.geometry.attributes.position.array).toEqual(original);
    detail.showFlatRoofs = false;
    tick();
    expect(roof.visible).toBe(false);
    detail.showFlatRoofs = true;
    tick();
    expect(roof.visible).toBe(true);
    detail.dispose();
  });
});
