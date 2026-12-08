/**
 * The Christmas tree as the game draws it (`christmas.ts`): a fir of three cones on a short trunk. Standing at a
 * home, with a star on top, lights that twinkle and a glow on the ground, so it can be told from above as lit;
 * lying on a car's roof on the way home, trunk to the front and tied down, as trees are carried.
 */

import { CircleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, SphereGeometry, BoxGeometry, Color } from 'three';
import type { Car } from './cars';

const NEEDLES = ['#1d5e35', '#21693b', '#1a5530'];
const needleMats = NEEDLES.map((c) => new MeshStandardMaterial({ color: c, roughness: 0.9 }));
const barkMat = new MeshStandardMaterial({ color: '#5a3a22', roughness: 0.95 });
const strapMat = new MeshStandardMaterial({ color: '#2a2622', roughness: 0.8 });
const starMat = new MeshBasicMaterial({ color: '#ffd84a' });

/** the lights' colours, each a material of its own, so that a colour's lights twinkle together */
const LIGHT_COLOURS = ['#ff4a3d', '#ffd23a', '#4a8bff', '#fff4d6'];
const lightMats = LIGHT_COLOURS.map((c) => new MeshBasicMaterial({ color: c }));
const glowMat = new MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide });
const lightBall = new SphereGeometry(0.16, 8, 6);

/** the tree's height at a home (m), and its widest reach */
export const TREE_H = 4.6;
export const TREE_R = 1.7;

/** the tiers of a fir, from the bottom: radius, height, and where each begins */
const TIERS: Array<[number, number, number]> = [
  [TREE_R, 2.2, 0.5],
  [1.3, 1.9, 1.6],
  [0.85, 1.6, 2.7],
];
// one set of shapes for every tree: a tree taken down with its square leaves nothing to clear up
const tierGeos = TIERS.map(([r, h]) => new ConeGeometry(r, h, 12));
const trunkGeo = new CylinderGeometry(0.18, 0.22, 0.7, 8);
const starGeo = new OctahedronGeometry(0.36);
const glowGeo = new CircleGeometry(TREE_R + 1.6, 28);

/** A fir standing at a home, with its lights (to twinkle with `twinkle`). Its foot is at the group's origin. */
export function standingTree(): Group {
  const g = new Group();
  const trunk = new Mesh(trunkGeo, barkMat);
  trunk.position.y = 0.35;
  g.add(trunk);
  TIERS.forEach(([, h, y], i) => {
    const cone = new Mesh(tierGeos[i], needleMats[i % needleMats.length]);
    cone.position.y = y + h / 2;
    cone.castShadow = true;
    g.add(cone);
  });
  const star = new Mesh(starGeo, starMat);
  star.position.y = TIERS[2][2] + TIERS[2][1] + 0.2;
  g.add(star);
  // the lights wound round it, on the cones' sides: a spiral from the top down, four colours in turn
  const n = 26;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = 4.0 - t * 3.3;
    // the cone's radius at that height: of the widest tier covering it
    let r = 0;
    for (const [tr, th, ty] of TIERS) if (y >= ty && y <= ty + th) r = Math.max(r, tr * (1 - (y - ty) / th));
    const a = i * 2.4;
    const ball = new Mesh(lightBall, lightMats[i % lightMats.length]);
    ball.position.set(Math.cos(a) * (r + 0.06), y, Math.sin(a) * (r + 0.06));
    g.add(ball);
  }
  // the light on the ground round it: seen from above, a lit tree
  const glow = new Mesh(glowGeo, glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.08;
  g.add(glow);
  return g;
}

const dim = new Color();
/** The lights twinkle: each colour in turn brighter and dimmer, the glow on the ground with them. `t` in seconds. */
export function twinkle(t: number): void {
  lightMats.forEach((m, i) => {
    const on = 0.55 + 0.45 * Math.sin(t * 2.6 + i * 1.7);
    m.color.set(LIGHT_COLOURS[i]).lerp(dim.set('#2a2a2a'), 1 - on);
  });
  glowMat.opacity = 0.16 + 0.06 * Math.sin(t * 1.3);
}

/** A fir lying on a roof, trunk to the front (+x, a car's nose), tied down with two straps. Its middle at the origin. */
export function lyingTree(): Group {
  const g = new Group();
  const len = 2.5;
  const cone = new Mesh(new ConeGeometry(0.55, len, 10), needleMats[0]);
  // the tip to the back
  cone.rotation.z = Math.PI / 2;
  cone.castShadow = true;
  g.add(cone);
  const trunk = new Mesh(new CylinderGeometry(0.09, 0.09, 0.5, 6), barkMat);
  trunk.rotation.z = Math.PI / 2;
  trunk.position.x = len / 2 + 0.2;
  g.add(trunk);
  // over the top of the cone where they cross it: its radius there, from the tip (-len/2) to the trunk (+len/2)
  for (const x of [-0.35, 0.55]) {
    const strap = new Mesh(new BoxGeometry(0.08, 0.06, 1.3), strapMat);
    strap.position.set(x, (0.55 * (x + len / 2)) / len + 0.03, 0);
    g.add(strap);
  }
  return g;
}

/** how high a lying tree's middle is above what it lies on (m): its widest radius, a little less as it settles */
export const LYING_UP = 0.5;

/** How high above the road the roof of a car is (m): where a tree lies on it. */
export function roofHeight(car: Pick<Car, 'kind' | 'spec' | 'look'>): number {
  const base = 0.35 + car.spec.body;
  if (car.kind === 'bus' || car.kind === 'tram' || car.kind === 'train') return base + 0.05;
  if (car.kind === 'van') return base + 0.02;
  if (car.look === 'truck') return base + 0.75;
  if (car.look === 'convertible' || car.look === 'roadster') return base + 0.42;
  return base + 0.6;
}
