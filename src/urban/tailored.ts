import { BufferGeometry, Float32BufferAttribute } from 'three';

// Cross sections in the joint's coordinate system. Positive x faces forward.
// Each ring gives height, front and side radii, then forward offset and tint.
type Ring = [number, number, number, number?, number?];
function loft(rings: Ring[], n: number) {
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  rings.forEach(([y, a, b, x = 0, t = 1], j) => {
    for (let i = 0; i < n; i++) {
      const u = (i * Math.PI * 2) / n;
      pos.push(x + a * Math.cos(u), y, b * Math.sin(u));
      colors.push(t, t, t);
      if (j) {
        const k = (j - 1) * n + i,
          l = (j - 1) * n + ((i + 1) % n);
        indices.push(k, k + n, l, l, k + n, l + n);
      }
    }
  });
  const end = (rings.length - 1) * n;
  for (let i = 1; i < n - 1; i++) indices.push(0, i, i + 1, end, end + i + 1, end + i);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export function tailored() {
  return new Map<string, BufferGeometry>([
    [
      'leg',
      loft(
        [
          [-0.84, 0.151, 0.078, 0.052, 0.09],
          [-0.81, 0.155, 0.084, 0.052, 0.24],
          [-0.77, 0.144, 0.082, 0.046, 0.16],
          [-0.74, 0.083, 0.073, -0.015, 0.15],
          [-0.73, 0.087, 0.08, -0.015, 0.7],
          [-0.51, 0.079, 0.075, -0.02],
          [-0.37, 0.084, 0.079, 0.017, 0.84],
          [-0.13, 0.115, 0.096, 0],
          [0, 0.112, 0.098, 0, 0.7],
        ],
        6,
      ),
    ],
    [
      'arm',
      loft(
        [
          [-0.524, 0.064, 0.061, 0.061, 0.56],
          [-0.482, 0.071, 0.07, 0.058, 0.78],
          [-0.45, 0.065, 0.067, 0.051],
          [-0.28, 0.074, 0.071, -0.034, 0.84],
          [-0.22, 0.077, 0.075, -0.033],
          [-0.045, 0.098, 0.091],
          [0.045, 0.079, 0.078],
          [0.082, 0.04, 0.046],
        ],
        6,
      ),
    ],
    [
      'hand',
      loft(
        [
          [-0.622, 0.036, 0.034, 0.105],
          [-0.59, 0.066, 0.049, 0.093],
          [-0.535, 0.06, 0.044, 0.074],
          [-0.49, 0.044, 0.039, 0.061],
        ],
        6,
      ),
    ],
    [
      'torso',
      loft(
        [
          [-0.055, 0.133, 0.211, 0, 0.64],
          [-0.02, 0.148, 0.23, 0, 0.86],
          [0.055, 0.137, 0.218],
          [0.19, 0.119, 0.191, -0.006, 0.78],
          [0.32, 0.142, 0.207, 0.004, 1],
          [0.34, 0.145, 0.211, 0.005, 1.58],
          [0.39, 0.153, 0.223, 0.007, 1.58],
          [0.4, 0.155, 0.226, 0.007, 0.94],
          [0.514, 0.149, 0.271],
          [0.56, 0.126, 0.282],
          [0.598, 0.095, 0.239],
          [0.62, 0.099, 0.12, 0, 0.36],
          [0.651, 0.099, 0.109, 0, 0.45],
        ],
        8,
      ),
    ],
    [
      'head',
      loft(
        [
          [-0.053, 0.071, 0.075],
          [0.066, 0.077, 0.072],
          [0.074, 0.12, 0.099, 0.028],
          [0.105, 0.143, 0.126, 0.014],
          [0.17, 0.169, 0.153],
          [0.24, 0.163, 0.16],
          [0.306, 0.131, 0.126, -0.011],
          [0.343, 0.078, 0.082, -0.012],
        ],
        10,
      ),
    ],
  ]);
}
