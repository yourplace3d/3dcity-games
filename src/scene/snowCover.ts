/**
 * Snow lying on what faces the sky: roofs, flat and pitched, and the trees' crowns; never on a wall. One amount
 * for all of them (`SNOW_COVER`, 0 to 1), set each frame by the game (`src/game/snow.ts`), so the snow comes and
 * goes everywhere at once, with no shader built again.
 */

import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, UnsignedByteType, type IUniform, type MeshStandardMaterial } from 'three';

/** how much snow lies, 0 to 1: shared by every material it lies on */
export const SNOW_COVER: IUniform<number> = { value: 0 };
/** its colour: a little blue, so that in full sun it stays snow and does not turn to a white hole */
export const SNOW_WHITE: IUniform<Color> = { value: new Color('#e4eaf1') };

/**
 * Drifts and melt: snow does not lie evenly. A small noise picture (64 × 64, repeating, a few kilobytes), read once
 * per pixel at the point's place on the ground, thins the snow into patches, more so where a roof or crown slopes;
 * the patches are pushed about by a second noise inside the picture (domain warping), so they come out as
 * drifts and bare spots rather than blobs. Made once when the game starts.
 */
export const SNOW_PATCH_M = 23;
function patchTexture(): DataTexture {
  const N = 64;
  const hash = (x: number, y: number) => {
    let h = Math.imul(((x % N) + N) % N, 374761393) + Math.imul(((y % N) + N) % N, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // value noise that repeats every `N / cell` cells
  const noise = (x: number, y: number, cell: number) => {
    const fx = x / cell;
    const fy = y / cell;
    const xi = Math.floor(fx);
    const yi = Math.floor(fy);
    const per = N / cell;
    const h = (a: number, b: number) => hash(((a % per) + per) % per, ((b % per) + per) % per + 97 * cell);
    const u = (fx - xi) * (fx - xi) * (3 - 2 * (fx - xi));
    const v = (fy - yi) * (fy - yi) * (3 - 2 * (fy - yi));
    return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
  };
  const data = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      // warp: the place read is pushed by a coarser noise, wrapped so the picture still repeats
      const wx = x + (noise(x, y, 16) - 0.5) * 14;
      const wy = y + (noise(x + 31, y + 7, 16) - 0.5) * 14;
      const v = noise(((wx % N) + N) % N, ((wy % N) + N) % N, 8) * 0.7 + noise(x, y, 4) * 0.3;
      data[y * N + x] = Math.round(v * 255);
    }
  }
  const t = new DataTexture(data, N, N, RedFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
/** the drifts' noise picture, shared by every material snow lies on */
export const SNOW_PATCH: IUniform<DataTexture> = { value: patchTexture() };

/** for the vertex shader's head */
export const SNOW_VERTEX_HEAD = 'varying float vSnowUp;\nvarying vec2 vSnowXZ;';

/**
 * for the vertex shader, once `objectNormal` is known: how much the surface faces the sky, in the world. A mesh of
 * many (the trees) stretches each one by its own matrix, which bends a normal unless it is divided by the
 * stretch twice, as three.js does for the light: else a tall fir's steep sides would face the sky.
 */
export function snowVertex(instanced: boolean): string {
  return `{
  vec3 snowN = objectNormal;
  ${instanced ? '#ifdef USE_INSTANCING\n  mat3 snowM = mat3(instanceMatrix);\n  snowN = snowM * (snowN / vec3(dot(snowM[0], snowM[0]), dot(snowM[1], snowM[1]), dot(snowM[2], snowM[2])));\n  #endif' : ''}
  vSnowUp = normalize(mat3(modelMatrix) * snowN).y;
  vec4 snowW = vec4(transformed, 1.0);
  ${instanced ? '#ifdef USE_INSTANCING\n  snowW = instanceMatrix * snowW;\n  #endif' : ''}
  vSnowXZ = (modelMatrix * snowW).xz;
}`;
}

/** a roof's snow: none below this much of its normal's height, all from `SNOW_HI` (`snowFragment`) */
const SNOW_LO = 0.45;
const SNOW_HI = 0.8;

/** for the fragment shader's head */
export const SNOW_FRAGMENT_HEAD = 'uniform float uSnow;\nuniform vec3 uSnowWhite;\nuniform sampler2D uSnowPatch;\nvarying float vSnowUp;\nvarying vec2 vSnowXZ;';

/**
 * White over the colour where the surface faces the sky, from `lo` (none) to `hi` (all) of its normal's height:
 * all of a flat roof, most of a pitched one, none of a wall.
 */
export function snowFragment(lo = SNOW_LO, hi = SNOW_HI): string {
  // drifts: full on flat ground and where the noise gathers it, thinned to a dusting in the bare spots and more so
  // the steeper the face (the last factor keeps the old line, so a wall still has none)
  return `float snowDrift = mix(0.35, 1.0, smoothstep(0.32, 0.6, texture2D(uSnowPatch, vSnowXZ / ${SNOW_PATCH_M.toFixed(1)}).r + (vSnowUp - 0.9) * 0.6));
diffuseColor.rgb = mix(diffuseColor.rgb, uSnowWhite, uSnow * snowDrift * smoothstep(${lo.toFixed(2)}, ${hi.toFixed(2)}, vSnowUp));`;
}

/**
 * What sets one material's snow apart in its shader (`snowOn`), for its program's key: a mesh of many or not, and
 * the line from `lo` to `hi` (`snowFragment`'s, as written in the shader).
 */
export function snowKey(instanced: boolean, lo?: number, hi?: number): string {
  return `snow-${instanced ? 'many' : 'one'}-${(lo ?? SNOW_LO).toFixed(2)}-${(hi ?? SNOW_HI).toFixed(2)}`;
}

/** the uniforms a patched shader takes */
export function snowUniforms(): { uSnow: IUniform<number>; uSnowWhite: IUniform<Color>; uSnowPatch: IUniform<DataTexture> } {
  return { uSnow: SNOW_COVER, uSnowWhite: SNOW_WHITE, uSnowPatch: SNOW_PATCH };
}

/**
 * Snow on a material of its own (the trees' crowns, drawn many to a mesh). Whatever the material did before it is
 * drawn the first time is kept. `lo`, `hi`: as `snowFragment`. `cap`: snow only above this height of the shape
 * itself (its own y, before it is placed), white from the first number up to the second: a cap on its top, with
 * a level edge across its faces.
 */
export function snowOn(mat: MeshStandardMaterial, instanced: boolean, lo?: number, hi?: number, cap?: [number, number]): void {
  const before = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey.bind(mat);
  // the key names the snow's line: two materials whose shaders differ only in it (the round crowns' and the firs')
  // would otherwise share the program built first, and one of them lie under the other's snow
  const capKey = cap ? `-cap-${cap[0].toFixed(2)}-${cap[1].toFixed(2)}` : '';
  mat.customProgramCacheKey = () => `${key()}|${snowKey(instanced, lo, hi)}${capKey}`;
  const fragment = cap ? snowFragment(lo, hi).replace(/vSnowUp\)\);$/, `vSnowUp) * smoothstep(${cap[0].toFixed(2)}, ${cap[1].toFixed(2)}, vSnowH));`) : snowFragment(lo, hi);
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer);
    Object.assign(shader.uniforms, snowUniforms());
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SNOW_VERTEX_HEAD}${cap ? '\nvarying float vSnowH;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${snowVertex(instanced)}${cap ? '\nvSnowH = position.y;' : ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${SNOW_FRAGMENT_HEAD}${cap ? '\nvarying float vSnowH;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${fragment}`);
  };
}
