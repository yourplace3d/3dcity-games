import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, Vector4, type MeshStandardMaterial } from 'three';
import type { Projector } from '../geo/projection';

let shared: DataTexture | undefined;

/** A single tile for the entire session. Three scales of seamless variation
 * share a single mipmapped channel (21.3 KiB). No map request or extra mesh. */
export function surfaceGrain() {
  if (shared) return shared;
  const n = 128;
  const pixels = new Uint8Array(n*n);
  let seed = 171;
  const random = () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296 - 0.5;
  };
  const field = (side: number) => {
    const grid = Float32Array.from({ length: side * side },random);
    const at = (x: number, y: number) => grid[(y % side) * side + x % side];
    return (x: number, y: number) => {
      const u = x*side/n, v = y*side/n, a = Math.floor(u), b = Math.floor(v);
      const row = (j: number) => at(a,j)*(1-u+a) + at(a+1,j)*(u-a);
      return row(b)*(1-v+b) + row(b+1)*(v-b);
    };
  };
  const coarse = field(6), fine = field(23);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    pixels[y*n+x] = Math.round(127.5 + 80*coarse(x,y) + 65*fine(x,y) + 110*random());
  }
  const texture = new DataTexture(pixels,n,n,RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return shared = texture;
}

/** Keep coordinates small and phase-locked to longitude/latitude across squares.
 * Mipmaps filter the grain out at overview scale. */
export function addGrain(material: MeshStandardMaterial, proj: Projector, road: boolean) {
  const scale = road ? 8192 : 4096;
  const uv = new Vector4(scale / proj.mPerDegLon, -scale / proj.mPerDegLat,
    proj.center.lon * scale % 1, proj.center.lat * scale % 1);
  const before = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + (road ? '-asphalt' : '-grain');
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material,shader,renderer);
    shader.uniforms.uGrain = { value: surfaceGrain() };
    shader.uniforms.uGrainUV = { value: uv };
    shader.vertexShader = 'uniform vec4 uGrainUV; varying vec2 vGrain;\n' + shader.vertexShader
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGrain = transformed.xz * uGrainUV.xy + uGrainUV.zw;');
    shader.fragmentShader = 'uniform sampler2D uGrain; varying vec2 vGrain;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float grain = texture2D(uGrain, vGrain).r - 0.5;
        diffuseColor.rgb *= 1.0 + grain * ${road ? '0.40' : '0.58'};`);
  };
}
