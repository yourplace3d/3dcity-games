import { roofFamily, roofFinish } from './europeRoofs';
import type { LngLat } from '../geo/projection';
import { streetGlow } from './solar';
import { declarations, paletteUniforms, paletteTint } from './enviroPalette';
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, type MeshStandardMaterial } from 'three';

/**
 * Seen from straight above a hill looks flat. The light is made to treat every slope as this many
 * times steeper than it is, so the side of a hill away from the sun is clearly darker.
 */
export const RELIEF = 3.2;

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

    // Reuse the two ground samples above for vegetation.
    // Undo showRelief's visual exaggeration before classifying the slope.
    vec3 n = normalize(vSurfaceNormal * vec3(1.,${RELIEF},1.));
    float grade = length(n.xz);
    float hill = smoothstep(.052,.31,grade);
    float facing = dot(n.xz,vec2(.65,.76)) / max(.06,grade);
    vec3 base = diffuseColor.rgb;
    float green = smoothstep(.012,.065,base.g-base.r) * smoothstep(.03,.13,base.g-base.b);
    vec3 meadow = mix(vec3(.51,.77,.68),vec3(.89,.99,.69),smoothstep(-.4,.4,patchTone));
    tint *= mix(vec3(1.),meadow,green);
    vec3 side = mix(vec3(.50,.73,.85),vec3(1.23,1.08,.82),.5+.5*facing);
    tint *= mix(vec3(1.),side,hill);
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
      bool pitched = length(vSurfaceNormal.xz) > .02;
      vec2 axis = pitched ? normalize(vSurfaceNormal.xz) : vRidge.xy;
      if (length(axis) > .5) {
        vec2 tile = vec2(dot(p, vec2(-axis.y,axis.x)) / .31, dot(p,axis) / .39);
        float fade = 1. - smoothstep(.25,.68,max(fwidth(tile.x),fwidth(tile.y)));
        tile.x += .5 * mod(floor(tile.y),2.);
        float rows = sin(tile.y * 6.283) * .12 + cos(tile.x * 6.283) * .075;
        tint = vec3(.98 + fade * (rows + .13 * cellTone(tile)) + .09 * grain(p * .44));
        float d = dot(p-vRidge.zw,axis);
        vec2 face = pitched ? axis : axis*sign(d);
        float sun = dot(face,vec2(.65,.76));
        float clay = smoothstep(.02,.18,diffuseColor.r-diffuseColor.b);
        tint *= mix(vec3(.73,.85,.96),vec3(1.05,.72,.56),clay);
        tint *= 1. + .24*sun;
        if (!pitched) tint *= 1. + .26*(1.-smoothstep(.06,.32,abs(d)));
      } else {
        tint = vec3(.93 + .18 * grain(p * .4) + .09 * grain(p * 8.));
        vec2 sheet = p / vec2(3.2,5.6);
        float joint = max(abs(fract(sheet.x)-.5),abs(fract(sheet.y)-.5));
        float fade = 1.-smoothstep(.06,.20,max(fwidth(sheet.x),fwidth(sheet.y)));
        tint *= vec3(.82,.91,.98)*(1. + fade*(.13*cellTone(sheet)-.24*smoothstep(.454,.5,joint)));
      }
    } else {
      tint = vec3(1.09,1.01,.92);
    }
  `,
};

const townPaving = `
  float inset = min(p.y, vSurface.y - p.y);
  float aa = clamp(fwidth(inset), .035, .24);
  float lip = smoothstep(1.63-aa, 1.63+aa, inset);
  float seam = 1. - smoothstep(.025, .055+aa, abs(inset-1.6));
  float toe = smoothstep(1.87-aa, 1.87+aa, inset);
  float edge = 1. - smoothstep(.04, .36, inset);
  vec3 stone = vec3(.76,.71,.64) * (1. - .21*edge);
  stone = mix(stone, vec3(1.31,1.30,1.23), lip);
  stone *= (1. - .38*seam) * (1. - .50*toe);
  tint *= mix(vec3(1.), stone, fade * step(.5, vSurface.y));
`;

/** Chain after the game's material setup, tinting the base underneath snow and windows. */
export function addSurface(mat: MeshStandardMaterial, kind: keyof typeof finishes, town = false, centre?: LngLat, wear = false) {
  const family = kind === 'roof' && centre ? roofFamily(centre.lat, centre.lon) : undefined;
  const kerbs = town && kind === 'paving';
  const asphalt = wear && kind === 'asphalt';
  const prior = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => key + '-surface-' + kind + (family ? '-'+family : '') + (wear ? '-wear' : '') + (kerbs ? '-town' : '');
  mat.onBeforeCompile = (shader, renderer) => {
    prior.call(mat, shader, renderer);
    Object.assign(shader.uniforms, paletteUniforms);
    shader.uniforms.uSurfaceAmount = strength;
    shader.uniforms.uGrain = { value: grainTexture() };
    const varyings = (asphalt ? 'varying vec3 vWear;\n' : '') + 'varying vec3 vSurface;\n' + (kind === 'roof' || kind === 'ground' ? 'varying vec3 vSurfaceNormal;\n' : '');
    shader.vertexShader = (asphalt ? 'attribute vec3 aWear;\n' : '') + (kerbs ? 'attribute float aStripWidth;\n' : '') + varyings + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      ${asphalt ? 'vWear = aWear * vec3(1./255., .25, 1./255.);' : ''}
      vSurface = ${kerbs ? 'vec3(uv.x,.5*aStripWidth,uv.y)' : kind === 'paving' ? 'vec3(uv.x,0.,uv.y)' : 'position'};
      ${kind === 'roof' || kind === 'ground' ? 'vSurfaceNormal = normal;' : ''}
    `);
    shader.fragmentShader = declarations + varyings + `
      uniform sampler2D uGrain;
      uniform float uSurfaceAmount;
      float grain(vec2 coord) { return texture2D(uGrain, coord / 128.).r - .5; }
      float cellTone(vec2 coord) { return texture2DLodEXT(uGrain, (floor(coord)+.5)/128., 0.).g - .5; }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (uEnviro > .5) { ${paletteTint[kind]} }
      if (uSurfaceAmount > 0.) {
        vec2 p = vSurface.xz;
        vec3 tint = vec3(1.);
        ${finishes[kind]}
        ${roofFinish(family)}
        ${kerbs ? townPaving : ''}
        ${kerbs && wear ? `
          float border = 1. - smoothstep(.08,.51,abs(inset-1.44));
          float jointsTone = .12*border + .16*max(joints.x,joints.y);
          tint *= mix(vec3(1.),vec3(.97,.95,.92)*(1.-jointsTone+.11*cellTone(slab)),fade*step(.5,vSurface.y));
        ` : ''}
        ${asphalt ? `
          float across = min(vWear.x, 1.-vWear.x) * vWear.y;
          float track = abs(abs(across - min(vWear.y*.25, 2.)) - .79);
          float rubber = 1. - smoothstep(.02,.53,track);
          float verge = 1. - smoothstep(0.,.68,across);
          float shade = .24*verge + .125*rubber*smoothstep(4.,6.,vWear.y);
          tint *= vec3(.995,1.005,1.03) * (1. + .24*grain(p*.62) - shade*vWear.z);
        ` : ''}
        diffuseColor.rgb *= mix(vec3(1.), tint, uSurfaceAmount);
      }
    `);
    if (kind === 'asphalt' || kind === 'paving') {
      shader.uniforms.uStreetDusk = streetGlow;
      shader.vertexShader = 'varying vec2 streetXZ;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nstreetXZ = position.xz;');
      shader.fragmentShader = 'varying vec2 streetXZ; uniform float uStreetDusk;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        if (uStreetDusk > 0.) {
          vec2 block = fract(streetXZ / 19.) - .5;
          float pool = max(0.,1. - 4. * dot(block,block));
          totalEmissiveRadiance += vec3(.14,.074,.026) * uStreetDusk * (.09 + pool*pool);
        }
      `);
    }
  };
}
