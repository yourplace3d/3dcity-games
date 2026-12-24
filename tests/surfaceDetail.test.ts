import { expect, test } from 'vitest';
import { MeshStandardMaterial, ShaderLib } from 'three';
import { Strip } from '../src/game/roadMesh';
import { addSurface, surfaceStrength, updateSurfaces } from '../src/game/surfaceDetail';
import { patchBuildingMaterial } from '../src/scene/materials';
import { addWindows } from '../src/game/windows';

test('surface detail fades with height and yields to the scenery controller', () => {
  expect(surfaceStrength(100, false)).toBe(1);
  expect(surfaceStrength(190, false)).toBe(.5);
  expect(surfaceStrength(260, false)).toBe(0);
  expect(surfaceStrength(90, true)).toBe(0);
});

test('paving follows a bend, includes dead ends and leaves the road shape alone', () => {
  const mesh = (enabled: boolean) => {
    const strip = new Strip(enabled);
    strip.add([[0,0],[3,4],[3,9]], 4, .07, () => 1);
    strip.disc(3,9,2,.07,()=>1);
    return strip.mesh('#bbb', 4).geometry;
  };
  const old = mesh(false), paved = mesh(true);
  expect(old.attributes.uv).toBeUndefined();
  expect(paved.attributes.position.array).toEqual(old.attributes.position.array);
  expect(paved.index!.array).toEqual(old.index!.array);
  expect(paved.attributes.uv.count).toBe(paved.attributes.position.count);
  expect(Array.from(paved.attributes.uv.array).slice(0,12)).toEqual([0,0,0,4,5,0,5,4,10,0,10,4]);
});

test('roof tint preserves window and snow hooks and shares the grain map with roads', () => {
  const compile = (mat: MeshStandardMaterial) => {
    const shader = { ...ShaderLib.standard, uniforms: {} as Record<string,{value:unknown}> };
    mat.onBeforeCompile(shader as never, null as never);
    return shader;
  };
  const roof = new MeshStandardMaterial();
  patchBuildingMaterial(roof);
  addWindows(roof);
  const old = roof.customProgramCacheKey();
  addSurface(roof,'roof');
  expect(roof.customProgramCacheKey()).not.toBe(old);
  const shader = compile(roof);
  expect(shader.fragmentShader).toContain('vRidge.xy');
  expect(shader.fragmentShader).toContain('winGlow');
  expect(shader.fragmentShader).toContain('uSnow');
  const road = new Strip().mesh('#aaa',5).material;
  addSurface(road,'asphalt');
  const other = compile(road);
  expect(other.vertexShader).toContain('nearer');
  expect(other.uniforms.uGrain.value).toBe(shader.uniforms.uGrain.value);
  updateSurfaces(90,true);
  expect(shader.uniforms.uSurfaceAmount.value).toBe(0);
  updateSurfaces(90,false);
  expect(other.uniforms.uSurfaceAmount.value).toBe(1);
});

test('terrain and roof finishes share the adaptive switch and use no extra texture', () => {
  const compile = (kind: 'ground' | 'roof') => {
    const mat = new MeshStandardMaterial();
    if (kind === 'roof') patchBuildingMaterial(mat);
    addSurface(mat, kind);
    const shader = { ...ShaderLib.standard, uniforms: {} as Record<string, {value: unknown}> };
    mat.onBeforeCompile(shader as never, null as never);
    expect(shader.vertexShader).toContain('vSurfaceNormal = normal');
    expect(shader.fragmentShader).toContain(kind === 'ground' ? 'float hill' : 'vec2 sheet');
    return shader.uniforms;
  };
  const ground = compile('ground'), roof = compile('roof');
  expect(ground.uGrain.value).toBe(roof.uGrain.value);
  expect(ground.uSurfaceAmount).toBe(roof.uSurfaceAmount);
  updateSurfaces(100, true);
  expect(ground.uSurfaceAmount.value).toBe(0);
  updateSurfaces(270, false);
  expect(roof.uSurfaceAmount.value).toBe(0);
  updateSurfaces(100, false);
  expect(ground.uSurfaceAmount.value).toBe(1);
});
