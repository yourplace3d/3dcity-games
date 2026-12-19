import {
  BufferGeometry, DataTexture, Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Vector3,
} from 'three';
import { snowUniforms } from '../scene/snowCover';

const N = 32;
function texture(data: Uint8Array) {
  const t = new DataTexture(data, N, N);
  t.generateMipmaps = true;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Rasterize the upward faces in local x,-z. Red stores a snow mask. Keep
 * illumination in the normal map so the sun can move and trees can turn. */
export function projectCrown(source: BufferGeometry, fir: boolean) {
  const mask = new Uint8Array(N * N * 4);
  const normals = new Uint8Array(mask.length);
  const depth = new Float32Array(N * N).fill(-Infinity);
  const pos = source.getAttribute('position');
  const at = (i: number) => new Vector3().fromBufferAttribute(pos, source.index?.getX(i) ?? i);
  const smooth = (a: number) => {
    const v = Math.max(0, Math.min(1, a));
    return v * v * (3 - 2 * v);
  };
  for (let i = 0; i < (source.index?.count ?? pos.count); i += 3) {
    const a = at(i), u = at(i + 1).sub(a), v = at(i + 2).sub(a);
    const n = new Vector3().crossVectors(u, v);
    const det = n.y;
    if (det <= 1e-8) continue;
    // Round crowns have a 0.6 vertical scale. Firs average 2.45 times their radius.
    n.y /= fir ? 2.45 : 0.6;
    n.normalize();
    for (let k = 0; k < depth.length; k++) {
      const x = (k % N + 0.5) * 2 / N - 1 - a.x;
      const z = 1 - (Math.floor(k / N) + 0.5) * 2 / N - a.z;
      const s = (z * v.x - x * v.z) / det, t = (x * u.z - z * u.x) / det;
      if (s < 0 || t < 0 || s + t > 1) continue;
      const y = a.y + s * u.y + t * v.y;
      if (y <= depth[k]) continue;
      depth[k] = y;
      const snow = fir ? smooth(n.y / 0.35) * smooth((y - 0.5) / 0.06)
        : smooth((n.y - 0.3) / 0.6) * smooth((y - 0.55) / 0.07);
      mask[k * 4] = Math.round(snow * 255);
      mask[k * 4 + 3] = 255;
      normals.set([n.x, -n.z, n.y].map(c => Math.round((1 + c) * 127.5)), k * 4);
      normals[k * 4 + 3] = 255;
    }
  }
  for (let k = 0; k < depth.length; k++) {
    if (depth[k] === -Infinity) normals.set([128, 128, 255, 255], k * 4);
  }
  return { mask: texture(mask), normals: texture(normals) };
}

function card(y: number) {
  const g = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2).translate(0, y, 0);
  // Shared for the lifetime of the renderer, like the source meshes.
  g.dispose = () => {};
  return g;
}

function crown(source: BufferGeometry, fir: boolean) {
  const { mask, normals } = projectCrown(source, fir);
  const mat = new MeshStandardMaterial({ map: mask, normalMap: normals, alphaTest: 0.4, roughness: 0.9 });
  mat.customProgramCacheKey = () => 'tree-overhead-1';
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, snowUniforms());
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSnow; uniform vec3 uSnowWhite;')
      .replace('#include <map_fragment>', 'vec4 crownMask = texture2D(map, vMapUv); diffuseColor.a *= crownMask.a;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uSnowWhite, uSnow * crownMask.r);');
  };
  return { geometry: card(fir ? 0.45 : 0.5), material: mat };
}

function shadow() {
  const data = new Uint8Array(N * N * 4).fill(255);
  for (let k = 0; k < N * N; k++) {
    const r = Math.hypot(k % N + 0.5 - N / 2, Math.floor(k / N) + 0.5 - N / 2);
    data[4 * k + 3] = 255 * Math.max(0, Math.min(1, N / 2 - r));
  }
  return { geometry: card(0), material: new MeshBasicMaterial({
    map: texture(data), color: '#000', transparent: true, opacity: 0.2, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }) };
}

type Role = 'leaf' | 'fir' | 'shade' | 'trunk';
const cards = new Map<Role, ReturnType<typeof crown> | ReturnType<typeof shadow>>();
function bind(mesh: InstancedMesh, role: Role) {
  const { geometry, material } = mesh;
  return (far: boolean) => {
    if (role === 'trunk') { mesh.visible = !far; return; }
    let proxy = cards.get(role);
    if (far && !proxy) {
      proxy = role === 'shade' ? shadow() : crown(geometry, role === 'fir');
      cards.set(role, proxy);
    }
    mesh.geometry = far ? proxy!.geometry : geometry;
    mesh.material = far ? proxy!.material : material;
  };
}

export function distantTrees(far: boolean, gap: number, pixels: number, tilted: boolean, reduced = false) {
  if (reduced) return !tilted && (far ? gap > 220 && pixels < 24 : gap > 265 && pixels < 20);
  return !tilted && (far ? gap > 250 && pixels < 20 : gap > 300 && pixels < 16);
}

/** Switch in place. The instance transforms, colours and conservative bounds stay with the mesh. */
export class TreeGroup extends Group {
  private patches: { top: number; width: number; far: boolean; swap: ReturnType<typeof bind>[] }[] = [];
  addPatch(top: number, width: number, meshes: [InstancedMesh, Role][]) {
    const swap = meshes.map(([mesh, role]) => {
      mesh.computeBoundingSphere();
      this.add(mesh);
      return bind(mesh, role);
    });
    this.patches.push({ top, width, swap, far: false });
  }
  updateDetail(cameraY: number, focalPixels: number, tilted: boolean, enabled: boolean, reduced = false) {
    for (const patch of this.patches) {
      const gap = cameraY - patch.top;
      const far = enabled && distantTrees(patch.far, gap, patch.width * focalPixels / Math.max(1, gap), tilted, reduced);
      if (far === patch.far) continue;
      for (const swap of patch.swap) swap(far);
      patch.far = far;
    }
  }
  get distantPatches() { return this.patches.filter(p => p.far).length; }
}
