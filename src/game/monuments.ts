import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Sight } from '../landmarks';
import { ringBounds, type Polygon } from '../geo/polygon';
import { roofFrame } from '../geo/roof';
import type { BuildingsBuild, BuildingSpec } from '../scene/buildingsMesh';
import { snowOn } from '../scene/snowCover';

type Kind = 'arch' | 'gate' | 'giza' | 'washington' | 'obelisk';
export interface Monument { kind: Kind; x: number; y: number; angle: number }
export const limestone = new Color('#e5d6b8');

/** Surveyed offsets from the existing label points, in metres east and north.
 * The local x axis follows the long face. Never rely on a provider's transient tile IDs. */
export function monumentsIn(sights: Sight[]): Monument[] {
  const sites: Monument[] = [];
  for (const { name, x, y } of sights) {
    if (name === 'Great Pyramid of Giza') sites.push({ kind: 'giza', x: x + 1, y: y - 3.3, angle: 0 });
    if (name === 'Washington Monument') sites.push({ kind: 'washington', x: x + 5, y: y - 2.75, angle: 0 });
    if (name === 'Obelisk') sites.push({ kind: 'obelisk', x: x - 2.7, y: y - 1, angle: 0 });
    if (name === 'Arc de Triomphe') sites.push({ kind: 'arch', x: x + 2.65, y: y - 2.45, angle: 1.132 });
    if (name === 'Brandenburg Gate') sites.push({ kind: 'gate', x, y: y - 2.9, angle: 1.686 });
  }
  return sites;
}

/** Narrow, oriented footprints. Use the whole part even when the passage cutter split it. */
export function monumentAt(poly: Polygon, sites: Monument[]): Monument | undefined {
  if (!sites.length) return;
  const [l, b, r, t] = ringBounds(poly.outer);
  for (const m of sites) {
    const dx = (l + r) / 2 - m.x, dy = (b + t) / 2 - m.y;
    if (m.kind === 'giza') {
      // The north entrance is a separate raised piece with the same mapped top.
      if (Math.abs(dx-6.8) < 3 && Math.abs(dy-104) < 5 && r-l < 14 && t-b < 30) return m;
      if (Math.hypot(dx, dy) < 12 && r-l > 205 && r-l < 245 && t-b > 205 && t-b < 245) return m;
      continue;
    }
    if (Math.abs(dx) > 36 || Math.abs(dy) > 36) continue;
    if (m.kind === 'washington') {
      // The visitor entrance shares the east wall but keeps its own low roof.
      if (Math.hypot(dx, dy) < 4 && r-l > 14 && r-l < 20 && t-b > 14 && t-b < 20) return m;
      continue;
    }
    if (m.kind === 'obelisk') {
      if (Math.abs(dx) < 3.5 && Math.abs(dy) < 3.5 && r-l < 9 && t-b < 9) return m;
      continue;
    }
    const c = Math.cos(m.angle), s = Math.sin(m.angle);
    const u = Math.abs(dx * c + dy * s), v = dx * s - dy * c;
    if (m.kind === 'arch' ? u < 24 && Math.abs(v) < 14
      : u < 33 && v > -7 && v < (u < 17 ? 7 : 25)) return m;
  }
}

/** Render-only copies. Reuse the game's height compression and polygon
 * triangulator. Neither the real outline nor any gameplay height is edited. */
export function monumentProfile(spec: BuildingSpec, site?: Monument): BuildingSpec {
  if (!site || spec.height < 10) return spec;
  if (site.kind === 'giza') {
    // Share the surveyed frame across the main outline and the little cap
    // above the entrance. Leave a low skirt for the sloping plateau.
    return { ...spec, floors: false, roof: { shape: 'pyramidal', cx: site.x, cy: site.y,
      ux: 0.00454, uy: -0.99999, halfL: 115.1, halfW: 112.6, rise: spec.height - 5 } };
  }
  if (spec.minHeight > 0.5) return spec;
  if (site.kind === 'obelisk') {
    // All five pieces in Buenos Aires share one cap and taper axis.
    const rise = Math.max(0.5, spec.height - 29.5);
    return { ...spec, floors: false, roof: { shape: 'pyramidal', cx: site.x, cy: site.y,
      ux: 1, uy: 0, halfL: 3.7, halfW: 3.4, rise } };
  }
  if (site.kind !== 'washington') return spec;
  const roof = roofFrame(spec.whole ?? spec.poly, 'pyramidal', spec.height);
  if (!roof) return spec;
  roof.rise = spec.height * 0.105;
  return { ...spec, roof, floors: false };
}

/** Taper only the rendered vertices. The original ground contact, sign height,
 * collision shape, picking and conservative bounds stay unchanged. */
export function taperShaft(build: BuildingsBuild, i: number, site: Monument) {
  if (!build.pitched[i] || (site.kind !== 'washington' && site.kind !== 'obelisk')) return;
  const p = build.geometry.attributes.position;
  const n = build.geometry.attributes.normal;
  const shoulder = site.kind === 'washington' ? build.tops[i] * 0.895 : 29.5;
  const taper = site.kind === 'washington' ? 0.36 : 0.29;
  for (let k = build.starts[i]; k < build.starts[i+1]; k++) {
    const h = Math.max(0, build.hag[k]);
    const scale = 1 - taper * Math.min(1, h / shoulder);
    const dx = p.getX(k) - site.x, dz = p.getZ(k) + site.y;
    p.setX(k, site.x + dx * scale);
    p.setZ(k, -site.y + dz * scale);
    const nx = n.getX(k), nz = n.getZ(k);
    const ny = n.getY(k) > 0 ? n.getY(k) * scale : (nx*dx + nz*dz) * taper / shoulder;
    const length = Math.hypot(nx,ny,nz) || 1;
    n.setXYZ(k, nx/length, ny/length, nz/length);
  }
}

/** Low relief and cornices over the real mapped parts. No extra collision surfaces,
 * road closures or changes to the height used for a passage or a sign. */
export function monumentDetail(site: Monument, ground: number) {
  const parts: BufferGeometry[] = [];
  const light = '#f6e8cc', stone = '#dbcbad', dark = '#b49e80', bronze = '#467265';
  function add(shape: BufferGeometry, colour: string, x: number, y: number, z: number) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    const c = new Color(colour);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let k = 0; k < rgb.length; k += 3) c.toArray(rgb, k);
    g.setAttribute('color', new BufferAttribute(rgb, 3));
    parts.push(g.translate(x, y, z));
  }
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, col = stone) =>
    add(new BoxGeometry(w, h, d), col, x, y, z);
  const ball = (x: number, y: number, z: number, w: number, h: number, d: number, col = bronze) =>
    add(new SphereGeometry(1, 7, 5).scale(w, h, d), col, x, y, z);
  if (site.kind === 'arch') {
    // The arch is a barrel vault with a transverse opening. Extrude each
    // shoulder only through the two piers, leaving both streets open.
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const z = end * 7.8;
        for (let j = 0; j < 12; j++) {
          const a = Math.PI * j / 24, b = Math.PI * (j + 1) / 24;
          const x1 = Math.cos(a) * 6.4, x2 = Math.cos(b) * 6.4;
          const y1 = 15.1 + 6.15 * Math.sin(a), y2 = 15.1 + 6.15 * Math.sin(b);
          const g = new BoxGeometry(1, 1, 17.6);
          const p = g.attributes.position;
          for (let k = 0; k < p.count; k++) {
            const right = p.getX(k) * side > 0;
            p.setXY(k, side * (right ? x1 : x2), p.getY(k) > 0 ? 22.15 : right ? y1 : y2);
          }
          g.computeVertexNormals();
          add(g, j % 3 ? stone : light, 0, 0, z);
        }
        const u = side * 15, f = end * 12.35;
        box(u, 1.05, z, 17.7, 2.1, 9.5, dark);
        box(u, 2.24, z, 18, 0.32, 9.7, light);
        box(u, 14.95, z, 17.9, 0.48, 9.6, light);
        box(u, 18.5, f, 13, 4.1, 0.7, dark);
        box(u, 18.5, f + end * 0.25, 12.4, 3.5, 0.45, stone);
        for (let k = -2; k <= 2; k++) {
          ball(u + k * 1.5, 7, f, 1.4, 4 - 0.7 * Math.abs(k), 1.45, k % 2 ? stone : light);
          ball(u + k * 1.5, 10.9 - 0.7 * Math.abs(k), f, 0.69, 0.89, 0.85, light);
        }
      }
      for (let i = -10; i <= 10; i++) box(i * 2.2, 25.65, side * 12.42, 1.38, 1.18, 0.4, dark);
      box(0, 27, side * 11.7, 46, 0.8, 0.65, light);
    }
    box(0, 22.4, 0, 48, 0.65, 25.7, light);
    box(0, 23.8, 0, 48.5, 0.46, 26, dark);
    box(0, 24.7, 0, 49.6, 0.55, 27.3, light);
    box(0, 26.65, 0, 47.8, 0.45, 25, light);
  } else {
    for (const dir of [-1, 1]) {
      for (const offset of [-15.6, -9.85, -3.72, 3.72, 9.85, 15.6]) {
        const z = dir * 4.12;
        add(new CylinderGeometry(0.82, 1.08, 12.8, 12), light, offset, 6.4, z);
        box(offset, 0.4, z, 2.35, 0.8, 2.35, dark);
        box(offset, 12.75, z, 2.3, 0.75, 2.3, light);
        box(offset, 13.35, z, 2.6, 0.45, 2.6);
      }
      for (let i = -8; i <= 8; i++) box(i * 1.94, 15, dir * 6.18, 0.9, 1.48, 0.26, dark);
      for (let k = 0; k < 5; k++) add(new CylinderGeometry(0.61, 0.79, 10.5, 8), light, dir * (18 + k * 3.5), 5, -4.7);
    }
    box(0, 13.88, 0, 33.6, 0.56, 12.7, light);
    box(0, 16.3, 0, 34.6, 0.7, 13.4, light);
    box(0, 18.65, 0, 14, 0.95, 10, light);
    box(0, 19.35, 0, 9.5, 0.5, 7.25, dark);
    // A small verdigris quadriga, facing east.
    for (const x of [-2.7, -0.9, 0.9, 2.7]) {
      ball(x, 21.05, 0.93, 0.65, 0.72, 1.55);
      ball(x, 21.92, 1.95, 0.47, 1.12, 0.51);
      ball(x, 22.77, 2.28, 0.39, 0.52, 0.76);
      for (const s of [-1, 1]) for (const z of [-0.08, 1.9]) box(x + s * 0.36, 20.25, z, 0.26, 1.6, 0.3, bronze);
    }
    ball(0, 21.4, -1.8, 0.84, 1.95, 0.84);
    ball(0, 23.6, -1.8, 0.48, 0.56, 0.48);
    for (const s of [-1, 1]) add(new BoxGeometry(2.4, 0.68, 0.27).rotateZ(s * 0.67), bronze, s, 23, -2.05);
    box(-1.36, 23.4, -1.6, 0.16, 5, 0.16, bronze);
    ball(-1.36, 25.6, -1.6, 0.9, 0.3, 0.35);
  }
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  snowOn(material, false);
  const mesh = new Mesh(mergeGeometries(parts), material);
  mesh.name = site.kind;
  mesh.position.set(site.x, ground, -site.y);
  mesh.rotation.y = site.angle;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
