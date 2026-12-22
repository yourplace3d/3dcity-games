import { BufferGeometry, Float32BufferAttribute } from 'three';
import { models, type Kind } from './models';
import recipes from './recipes.json';
export const modes = ['Original', 'Mesh only', 'Adaptive LOD', 'Combined'];
const thresholds = [140, 70, 30];
export function level(px: number, last = -1) {
  if (!Number.isFinite(px) || px <= 0) return 0;
  let l = Math.max(0, last);
  while (l < 3 && px < thresholds[l] * (last < 0 ? 1 : 0.9)) l++;
  while (l > 0 && px > thresholds[l - 1] * (last < 0 ? 1 : 1.1)) l--;
  return l;
}
type Recipe = { corners: number[]; indices: number[]; order: number[] };
function compatible(g: BufferGeometry, r: Recipe) {
  if (r.indices.length !== g.attributes.position.count) return false;
  for (const a of Object.values(g.attributes)) {
    for (let i = 0; i < r.indices.length; i++) {
      const source = r.order[Math.floor(i / 3)] * 3 + (i % 3);
      const mapped = r.corners[r.indices[i]];
      if (source === mapped) continue;
      for (let j = 0; j < a.itemSize; j++)
        if (a.array[source * a.itemSize + j] !== a.array[mapped * a.itemSize + j]) return false;
    }
  }
  return true;
}
// A browser can triangulate the same near-collinear profile differently.
// Deduplicate exact tuples once, in local face order. Never simplify at runtime.
function localRecipe(g: BufferGeometry) {
  const unique = new Map<string, number>(),
    corners: number[] = [],
    indices: number[] = [];
  const attributes = Object.values(g.attributes);
  for (let i = 0; i < g.attributes.position.count; i++) {
    let key = '';
    for (const a of attributes) for (let k = 0; k < a.itemSize; k++) key += a.array[i * a.itemSize + k] + ',';
    let index = unique.get(key);
    if (index === undefined) {
      index = corners.length;
      corners.push(i);
      unique.set(key, index);
    }
    indices.push(index);
  }
  return { corners, indices };
}
export function indexed(g: BufferGeometry, recipe?: Recipe) {
  if (!recipe) return g;
  const prepared = compatible(g, recipe);
  const r = prepared ? recipe : localRecipe(g);
  const out = new BufferGeometry();
  for (const [key, a] of Object.entries(g.attributes)) {
    const data = new Float32Array(r.corners.length * a.itemSize);
    r.corners.forEach((v, i) => data.set(a.array.subarray(v * a.itemSize, (v + 1) * a.itemSize), i * a.itemSize));
    out.setAttribute(key, new Float32BufferAttribute(data, a.itemSize));
  }
  out.userData.indexSource = prepared ? 'meshoptimizer' : 'local';
  out.setIndex(r.indices);
  out.computeBoundingSphere();
  return out;
}
export function fleet(kind: Kind, colour?: string) {
  const plain = models(kind,colour),
    packed = plain.map((g, i) => indexed(g, recipes[kind][i]));
  return {
    plain,
    packed,
    dispose() {
      for (const g of new Set([...plain.slice(1), ...packed])) if (g !== plain[0]) g.dispose();
    },
  };
}
