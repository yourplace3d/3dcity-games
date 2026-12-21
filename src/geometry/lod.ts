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
export function indexed(g: BufferGeometry, r?: { corners: number[]; indices: number[] }) {
  if (!r || r.indices.length !== g.attributes.position.count) return g;
  const out = new BufferGeometry();
  for (const [key, a] of Object.entries(g.attributes)) {
    const data = new Float32Array(r.corners.length * a.itemSize);
    r.corners.forEach((v, i) => data.set(a.array.subarray(v * a.itemSize, (v + 1) * a.itemSize), i * a.itemSize));
    out.setAttribute(key, new Float32BufferAttribute(data, a.itemSize));
  }
  out.setIndex(r.indices);
  out.computeBoundingSphere();
  return out;
}
export function fleet(kind: Kind) {
  const plain = models(kind),
    packed = plain.map((g, i) => indexed(g, recipes[kind][i]));
  return {
    plain,
    packed,
    dispose() {
      for (const g of new Set([...plain.slice(1), ...packed])) if (g !== plain[0]) g.dispose();
    },
  };
}
