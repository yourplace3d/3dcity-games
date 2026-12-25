import { expect, test } from 'vitest';
import { makeProjector } from '../src/geo/projection';
import { streetRoof } from '../src/game/oldTown';
import { roofShapes, roofSamples } from '../src/game/roofShapes';
import { constructRoofs } from '../src/game/roofJob';
import type { BuildingSpec } from '../src/scene/buildingsMesh';

const centre = {lat:53.86,lon:10.68};
const proj = makeProjector(centre);
function row(height=20): BuildingSpec[] {
  return Array.from({length:9},(_,i)=>{
    const x=(i-4)*9;
    return {id:String(i),height,minHeight:0,estimated:false,
      poly:{outer:[[x-4.5,-9],[x+4.5,-9],[x+4.5,9],[x-4.5,9]],holes:[]}};
  });
}

test('the trial lets a compact row exceed the house limit, respecting recorded flat roofs',()=>{
  const pieces=row();
  const outlines=pieces.map(p=>p.poly);
  const mapped={within:()=>[{...centre,shape:'flat' as const}],square:()=>null};
  const input={proj,outlines,mapped};
  expect(roofShapes(pieces,input).pitched).toBe(0);
  const a=roofShapes(pieces,{...input,oldTown:true});
  expect(a.pitched).toBeGreaterThan(3);
  expect(pieces[4].roof).toBeUndefined();
  const job=constructRoofs({pieces:structuredClone(pieces),centre,oldTown:true,
    samples:new Map(),outlines,elevations:new Float32Array(9),tops:new Float32Array(9).fill(20),min:0,sights:[]});
  expect(job?.indices.length).toBeGreaterThan(3);
  const samples=roofSamples(pieces,input);
  const compare=constructRoofs(structuredClone({pieces,centre,samples,outlines,oldTown:true,
    elevations:new Float32Array(9),tops:new Float32Array(9).fill(20),min:0,sights:[]}));
  expect(compare?.indices).toEqual(pieces.flatMap((p,i)=>p.roof?[i]:[]));
});

test('the height exception leaves towers, solitary buildings, protected sites and other regions alone',()=>{
  const input={proj,oldTown:true};
  expect(roofShapes(row(27),input).pitched).toBe(0);
  expect(roofShapes([row()[4]],input).pitched).toBe(0);
  expect(roofShapes(row(),{...input,proj:makeProjector({lat:-22.9,lon:-43.1})}).pitched).toBe(0);
  expect(roofShapes(row(),{...input,sights:row().map((_,i)=>({x:(i-4)*9,y:0}))}).pitched).toBe(0);
});
test('flat roof records outweigh a strong row, and moderate evidence stops at 22 metres',()=>{
  const e={...centre,neighbours:5,row:true,width:10,area:185,height:25};
  expect(streetRoof(e)?.front).toBe(true);
  expect(streetRoof({...e,square:{n:12,pitched:3}})).toBeUndefined();
  expect(streetRoof({...e,width:17})).toBeUndefined();
  expect(streetRoof({...e,width:17,height:22})).toBeDefined();
  expect(streetRoof({...e,lat:43.77,lon:11.25})).toBeUndefined();
});
