import { expect, test } from 'vitest';
import { ShaderLib } from 'three';
import { Strip, wearWeight } from '../src/game/roadMesh';
import type { RoadLine, RoadNet } from '../src/game/roads';
import { addSurface, updateSurfaces } from '../src/game/surfaceDetail';

test('wear clears side roads, ignores paths and fades before both street ends', () => {
  const l = { w: 8, len: 120, ends: [[], []], joins: [{s: 31,line: 0},{s: 60,line: 1}] } as unknown as RoadLine;
  const net = { lines: [{drive:false,w:4},{drive:true,w:14}] } as RoadNet;
  const weight = wearWeight(l, net);
  expect([0,12,31,48,60,72,75,90,120].map(weight)).toEqual([0,.5,1,0,0,0,.5,1,0]);
});

test('wear only adds three bytes per vertex and reuses the quality gate', () => {
  const build = (on: boolean) => {
    const strip = new Strip(false,false,on);
    strip.add([[0,0],[25,0]],8,.12,()=>0,()=>1);
    strip.disc(25,0,4,.12,()=>0);
    const {geometry,material} = strip.mesh('#555',5);
    addSurface(material,'asphalt',true,undefined,on);
    const shader = {...ShaderLib.standard,uniforms:{} as Record<string,{value:unknown}>};
    material.onBeforeCompile(shader as never,null as never);
    return {geometry,shader,key:material.customProgramCacheKey()};
  };
  const a=build(false), b=build(true);
  expect(a.geometry.attributes.aWear).toBeUndefined();
  expect(a.geometry.attributes.position.array).toEqual(b.geometry.attributes.position.array);
  expect(a.geometry.index!.array).toEqual(b.geometry.index!.array);
  const bytes=b.geometry.attributes.aWear.array;
  expect(bytes.byteLength).toBe(b.geometry.attributes.position.count*3);
  expect([...bytes.slice(0,3)]).toEqual([0,32,255]);
  expect([...bytes.slice(-33)].every(x=>x===0)).toBe(true);
  expect(b.key).not.toEqual(a.key);
  expect(a.shader.vertexShader).not.toContain('aWear');
  expect(b.shader.fragmentShader).toContain('shade*vWear.z');
  updateSurfaces(90,true);
  expect(b.shader.uniforms.uSurfaceAmount.value).toBe(0);
  updateSurfaces(90,false);
});
