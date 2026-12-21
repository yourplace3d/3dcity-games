import { createServer } from 'vite';
import { MeshoptEncoder } from 'meshoptimizer';
import { writeFileSync } from 'node:fs';
await MeshoptEncoder.ready;
// Only identical corners can share a vertex. Hard edges, lights and glass have distinct attributes.
function recipe(g) {
  const unique = new Map(),
    first = [];
  const indices = Uint32Array.from({ length: g.attributes.position.count }, (_, i) => {
    const values = Object.values(g.attributes).flatMap((a) =>
      Array.from(a.array.slice(i * a.itemSize, (i + 1) * a.itemSize)),
    );
    if (!values.every(Number.isFinite)) throw Error('Invalid corner');
    const key = values.join(',');
    if (!unique.has(key)) {
      unique.set(key, first.length);
      first.push(i);
    }
    return unique.get(key);
  });
  const original = indices.slice();
  const [remap, count] = MeshoptEncoder.reorderMesh(indices, true, false);
  const corners = new Array(count);
  first.forEach((v, i) => (corners[remap[i]] = v));
  if (count > 65535 || indices.length % 3 || indices.some((i) => i >= count)) throw Error('Invalid indices');
  console.log(indices.length / 3, 'triangles', indices.length, '→', count, 'vertices');
  // Save the triangle permutation so the browser can verify its own procedural
  // corner attributes against a build produced by another JS engine.
  const triangles = new Map();
  for (let i = 0; i < original.length; i += 3) {
    const key = [remap[original[i]], remap[original[i + 1]], remap[original[i + 2]]].join(',');
    if (!triangles.has(key)) triangles.set(key, []);
    triangles.get(key).push(i / 3);
  }
  const order = [];
  for (let i = 0; i < indices.length; i += 3) {
    const id = triangles.get(indices.subarray(i, i + 3).join(','))?.pop();
    if (id === undefined) throw Error('Missing source triangle');
    order.push(id);
  }
  return { corners, indices: Array.from(indices), order };
}
const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
try {
  const { models, paint } = await server.ssrLoadModule('/src/geometry/models.ts');
  const data = Object.fromEntries(Object.keys(paint).map((k) => [k, models(k).map(recipe)]));
  writeFileSync('src/geometry/recipes.json', JSON.stringify(data) + '\n');
} finally {
  await server.close();
}
