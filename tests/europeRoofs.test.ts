import { expect, test } from 'vitest';
import { makeProjector } from '../src/geo/projection';
import { roofFrame } from '../src/geo/roof';
import type { BuildingSpec } from '../src/scene/buildingsMesh';
import { roofFamily, roofFinish } from '../src/game/europeRoofs';
import { BOX_LIMIT, roofEquipment } from '../src/game/roofEquipment';

const sample = (lat: number, lon: number, trial = true, protectedSite = false) => {
  const pieces: BuildingSpec[] = Array.from({length: 40}, (_, i) => {
    const x = i * 18;
    const poly: BuildingSpec['poly'] = {outer:[[x-7,-5],[x+7,-5],[x+7,5],[x-7,5]],holes:[]};
    return {poly, id:String(i), height:10, minHeight:0, floors:true,estimated:false,
      roof:roofFrame(poly, 'gabled', 10)!};
  });
  const sights = protectedSite ? pieces.map((_,i)=>({x:i*18,y:0})) : [];
  return roofEquipment(pieces,makeProjector({lat,lon}),sights,new Float32Array(40),new Float32Array(40).fill(10),0,trial);
};

test('regional roof parts stay within the existing cap and avoid protected buildings',()=>{
  for (const [lat,lon] of [[51.5,-.2],[53.5,10],[38.7,-9],[48.8,2],[59.3,18]]) {
    const boxes = sample(lat,lon);
    expect(boxes.length).toBeGreaterThan(0);
    expect(boxes.length).toBeLessThanOrEqual(BOX_LIMIT);
    expect(boxes).toEqual(sample(lat,lon));
    expect(sample(lat,lon,true,true)).toEqual([]);
    for (const b of boxes) {
      expect(Math.abs(b.x-Math.round(b.x/18)*18)+b.width/2).toBeLessThan(7);
      expect(Math.abs(b.y)+b.depth/2).toBeLessThan(5);
    }
  }
  expect(sample(51.5,-.2).some(b=>b.colour===0xbb623e)).toBe(true);
  expect(sample(38.7,-9).some(b=>b.colour===0x233d57)).toBe(true);
});
test('outside the trial regions the old recipes and shader remain intact',()=>{
  for (const [lat,lon] of [[-22.9,-43.1],[35.6,139.7],[0,0]]) {
    expect(roofFinish(roofFamily(lat,lon))).toBe('');
    expect(sample(lat,lon)).toEqual(sample(lat,lon,false));
  }
  expect(sample(51.5,-.2,false)).toEqual([]);
});
