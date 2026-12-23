import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, type MeshStandardMaterial } from 'three';

// Shared like the snow amount. The camera sets this before drawing each world.
const strength = { value: 1 };

export function surfaceStrength(height: number, reduced: boolean) {
  return reduced ? 0 : Math.max(0, Math.min(1, (260 - height) / 140));
}

export function updateSurfaces(height: number, reduced: boolean) {
  strength.value = surfaceStrength(height, reduced);
}

// One repeating texture for all six finishes. Mipmaps filter the grain as the
// camera moves away. No downloads or per-square texture allocations.
let noise: DataTexture | undefined;
function grainTexture() {
  if (noise) return noise;
  const pixels = new Uint8Array(128 * 128 * 4);
  let seed = 13427;
  for (let i = 0; i < pixels.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223;
    pixels[i] = seed >>> 24;
  }
  noise = new DataTexture(pixels, 128, 128);
  noise.wrapS = noise.wrapT = RepeatWrapping;
  noise.magFilter = LinearFilter;
  noise.minFilter = LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  return noise;
}

const finishes = {
  ground: `
    float patchTone = grain(p * .21) + .5 * grain(p * .84);
    tint = vec3(.84,.90,.84) + vec3(.23,.19,.14) * patchTone + .073 * grain(p * 8.);
  `,
  asphalt: `
    tint = vec3(1.13,1.10,1.05) * (.98 + .145 * grain(p * 8.) + .12 * grain(p * .25));
  `,
  paving: `
    vec2 slab = p / vec2(1.25, 1.);
    vec2 joints = smoothstep(vec2(.38), vec2(.5), abs(fract(slab) - .5));
    float fade = 1. - smoothstep(.16, .45, max(fwidth(slab.x), fwidth(slab.y)));
    tint = vec3(.90,.95,1.) * (1. - .15 * max(joints.x, joints.y) * fade
      + .08 * cellTone(slab) * fade + .06 * grain(p * 8.));
  `,
  leaf: `
    float flecks = grain(p * 6.) + .54 * grain(p * 14.);
    tint = vec3(.92,1.,1.04) * (.88 + .21 * vSurface.y + .45 * flecks);
  `,
  water: `
    float ripples = grain(p * vec2(.65,4.) + grain(p * .4));
    tint = vec3(.86,1.04,1.) * (.98 + .24 * ripples + .12 * grain(p * .17));
  `,
  roof: `
    if (vSurfaceNormal.y > .52) {
      // Modelled roofs supply their own slope. Painted ridges supply the
      // direction on distant flat copies. Plain flat roofs keep a matte finish.
      vec2 axis = length(vSurfaceNormal.xz) > .02 ? normalize(vSurfaceNormal.xz) : vRidge.xy;
      if (length(axis) > .5) {
        vec2 tile = vec2(dot(p, vec2(-axis.y,axis.x)) / .31, dot(p,axis) / .39);
        float fade = 1. - smoothstep(.25,.68,max(fwidth(tile.x),fwidth(tile.y)));
        tile.x += .5 * mod(floor(tile.y),2.);
        float rows = sin(tile.y * 6.283) * .12 + cos(tile.x * 6.283) * .075;
        tint = vec3(.98 + fade * (rows + .13 * cellTone(tile)) + .09 * grain(p * .44));
      } else {
        tint = vec3(.93 + .18 * grain(p * .4) + .09 * grain(p * 8.));
      }
    }
  `,
};

/** Chain after the game's material setup, tinting the base underneath snow and windows. */
export function addSurface(mat: MeshStandardMaterial, kind: keyof typeof finishes) {
  const prior = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => key + '-surface-' + kind;
  mat.onBeforeCompile = (shader, renderer) => {
    prior.call(mat, shader, renderer);
    shader.uniforms.uSurfaceAmount = strength;
    shader.uniforms.uGrain = { value: grainTexture() };
    const varyings = 'varying vec3 vSurface;\n' + (kind === 'roof' ? 'varying vec3 vSurfaceNormal;\n' : '');
    shader.vertexShader = varyings + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vSurface = ${kind === 'paving' ? 'vec3(uv.x,0.,uv.y)' : 'position'};
      ${kind === 'roof' ? 'vSurfaceNormal = normal;' : ''}
    `);
    shader.fragmentShader = varyings + `
      uniform sampler2D uGrain;
      uniform float uSurfaceAmount;
      float grain(vec2 coord) { return texture2D(uGrain, coord / 128.).r - .5; }
      float cellTone(vec2 coord) { return texture2DLodEXT(uGrain, (floor(coord)+.5)/128., 0.).g - .5; }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (uSurfaceAmount > 0.) {
        vec2 p = vSurface.xz;
        vec3 tint = vec3(1.);
        ${finishes[kind]}
        diffuseColor.rgb *= mix(vec3(1.), tint, uSurfaceAmount);
      }
    `);
  };
}
