import { expect,test } from 'vitest';
import earcut from 'earcut';
import { type Polygon,type Pt,pointInRing,signedArea } from '../src/geo/polygon';
import { roofMesh } from '../src/geo/roof';
import { roofShapes } from '../src/game/roofShapes';
import { makeProjector } from '../src/geo/projection';
import type { BuildingSpec } from '../src/scene/buildingsMesh';
import { constructRoofs } from '../src/game/roofJob';

const centre={lat:50.08603,lon:14.41953};
const proj=makeProjector(centre);
function rect(x:number,y:number,w:number,h:number):Polygon{
  return {outer:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],holes:[]};
}
const outlines=[-30,-20,-10,0,10,20].map(x=>rect(x,-15,8,10));
const yard={...rect(-10,-10,30,30),holes:[rect(-4,-4,18,18).outer.reverse()]};
const ell:Polygon={outer:[[0,0],[30,0],[30,8],[8,8],[8,30],[0,30]],holes:[]};
const house=(poly:Polygon):BuildingSpec=>({poly,height:16,minHeight:0,estimated:false,id:'1'});
for(const [name,poly] of [['court',yard],['wing',ell]] as const){
  test(name+' preserves coverage and joins the wall tops',()=>{
    const s=house(poly);
    const input={proj,oldTown:true,outlines};
    expect(roofShapes([s],input).pitched).toBe(0);
    expect(roofShapes([s],{...input,courts:true}).pitched).toBe(1);
    const rings=[poly.outer,...poly.holes];
    const base=earcut(rings.flat().flat(),poly.holes.length?[poly.outer.length]:[],2);
    const {xy,tris,rise,tops}=roofMesh(rings,base,s.roof!);
    expect(Math.max(...rise)).toBeGreaterThan(1);
    expect(Math.max(...rise)).toBeLessThanOrEqual(s.roof!.rise+.0001);
    let area=0;
    for(let i=0;i<tris.length;i+=3){
      const t=tris.slice(i,i+3).map((j):Pt=>[xy[2*j],xy[2*j+1]]);
      expect(signedArea(t)).toBeGreaterThan(0);
      area+=signedArea(t);
      const c:Pt=[t.reduce((n,p)=>n+p[0],0)/3,t.reduce((n,p)=>n+p[1],0)/3];
      expect(pointInRing(c,poly.outer)).toBe(true);
      for(const hole of poly.holes)expect(pointInRing(c,hole)).toBe(false);
    }
    expect(area).toBeCloseTo(rings.reduce((n,r)=>n+signedArea(r),0),5);
    for(const i of tops.flat(2))expect(rise[i]).toBeCloseTo(0,5);
    const job=constructRoofs({pieces:[house(poly)],centre,outlines,oldTown:true,courts:true,equipment:true,
      europe:true,samples:new Map(),sights:[],elevations:new Float32Array(1),tops:new Float32Array([16]),min:0});
    expect(job?.boxes).toEqual([]);
    expect(job?.buffers?.pos.every(Number.isFinite)).toBe(true);
  });
}
test('records, monuments, isolated sites, towers and other regions retain their safeguards',()=>{
  const input={proj,oldTown:true,courts:true,outlines};
  for(const settings of [{sights:[{x:0,y:0}]},{outlines:[]},{proj:makeProjector({lat:0,lon:0})},
    {samples:new Map([[yard,{own:'flat' as const}]])}]){
    expect(roofShapes([house(yard)],{...input,...settings}).pitched).toBe(0);
  }
  expect(roofShapes([{...house(yard),height:38}],input).pitched).toBe(0);
});
