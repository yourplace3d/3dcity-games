/**
 * Snow lying on what faces the sky: roofs, flat and pitched, and the trees' crowns; never on a wall. One amount
 * for all of them (`SNOW_COVER`, 0 to 1), set each frame by the game (`src/game/snow.ts`), so the snow comes and
 * goes everywhere at once, with no shader built again.
 */

import { Color, type IUniform, type MeshStandardMaterial } from 'three';

/** how much snow lies, 0 to 1: shared by every material it lies on */
export const SNOW_COVER: IUniform<number> = { value: 0 };
/** its colour: a little blue, so that in full sun it stays snow and does not turn to a white hole */
export const SNOW_WHITE: IUniform<Color> = { value: new Color('#e4eaf1') };

/** for the vertex shader's head */
export const SNOW_VERTEX_HEAD = 'varying float vSnowUp;';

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
}`;
}

/** a roof's snow: none below this much of its normal's height, all from `SNOW_HI` (`snowFragment`) */
const SNOW_LO = 0.45;
const SNOW_HI = 0.8;

/** for the fragment shader's head */
export const SNOW_FRAGMENT_HEAD = 'uniform float uSnow;\nuniform vec3 uSnowWhite;\nvarying float vSnowUp;';

/**
 * White over the colour where the surface faces the sky, from `lo` (none) to `hi` (all) of its normal's height:
 * all of a flat roof, most of a pitched one, none of a wall.
 */
export function snowFragment(lo = SNOW_LO, hi = SNOW_HI): string {
  return `diffuseColor.rgb = mix(diffuseColor.rgb, uSnowWhite, uSnow * smoothstep(${lo.toFixed(2)}, ${hi.toFixed(2)}, vSnowUp));`;
}

/**
 * What sets one material's snow apart in its shader (`snowOn`), for its program's key: a mesh of many or not, and
 * the line from `lo` to `hi` (`snowFragment`'s, as written in the shader).
 */
export function snowKey(instanced: boolean, lo?: number, hi?: number): string {
  return `snow-${instanced ? 'many' : 'one'}-${(lo ?? SNOW_LO).toFixed(2)}-${(hi ?? SNOW_HI).toFixed(2)}`;
}

/** the uniforms a patched shader takes */
export function snowUniforms(): { uSnow: IUniform<number>; uSnowWhite: IUniform<Color> } {
  return { uSnow: SNOW_COVER, uSnowWhite: SNOW_WHITE };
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
