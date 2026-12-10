/**
 * Christmas as the game draws it (`christmas.ts`). The tree: a fir of three cones on a short trunk, standing at a
 * home with a star on top, lights that twinkle and a glow on the ground, so it can be told from above as lit;
 * lying on a car's roof on the way home, trunk to the front and tied down, as trees are carried. A present,
 * wrapped, on the roof with the presents (the owner, 8 December: "The second run gets a present on top"). And
 * Santa's sleigh, which the car sits in with the sled on board ("the missing sled ... the car is then put in"):
 * red sides with a gold edge, runners curled at the front, and two reindeer in front, the left one's nose red.
 */

import { BoxGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, SphereGeometry, TorusGeometry, type Material } from 'three';
import { bodiesOn } from './carBody';
import { carRoof, type Car } from './cars';
import type { Gift } from './christmas';

const NEEDLES = ['#1d5e35', '#21693b', '#1a5530'];
const needleMats = NEEDLES.map((c) => new MeshStandardMaterial({ color: c, roughness: 0.9 }));
const barkMat = new MeshStandardMaterial({ color: '#5a3a22', roughness: 0.95 });
const strapMat = new MeshStandardMaterial({ color: '#2a2622', roughness: 0.8 });
const starMat = new MeshBasicMaterial({ color: '#ffd84a' });

/** the lights' colours, each a material of its own, so that a colour's lights twinkle together */
const LIGHT_COLOURS = ['#ff4a3d', '#ffd23a', '#4a8bff', '#fff4d6'];
const lightMats = LIGHT_COLOURS.map((c) => new MeshBasicMaterial({ color: c }));
const glowMat = new MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide });
const lightBall = new SphereGeometry(0.19, 8, 6);

/** the tree's height at a home (m), and its widest reach: a little bigger than at first (the owner, 8 December) */
export const TREE_H = 5.6;
export const TREE_R = 2.1;

/** the tiers of a fir, from the bottom: radius, height, and where each begins */
const TIERS: Array<[number, number, number]> = [
  [TREE_R, 2.7, 0.6],
  [1.6, 2.3, 1.95],
  [1.05, 1.95, 3.3],
];
// one set of shapes for every tree and load: one taken down leaves nothing to clear up
const tierGeos = TIERS.map(([r, h]) => new ConeGeometry(r, h, 12));
const trunkGeo = new CylinderGeometry(0.22, 0.27, 0.85, 8);
const starGeo = new OctahedronGeometry(0.44);
const glowGeo = new CircleGeometry(TREE_R + 1.9, 28);

/** A fir standing at a home, with its lights (to twinkle with `twinkle`). Its foot is at the group's origin. */
export function standingTree(): Group {
  const g = new Group();
  const trunk = new Mesh(trunkGeo, barkMat);
  trunk.position.y = 0.42;
  g.add(trunk);
  TIERS.forEach(([, h, y], i) => {
    const cone = new Mesh(tierGeos[i], needleMats[i % needleMats.length]);
    cone.position.y = y + h / 2;
    cone.castShadow = true;
    g.add(cone);
  });
  const star = new Mesh(starGeo, starMat);
  star.position.y = TIERS[2][2] + TIERS[2][1] + 0.25;
  g.add(star);
  // the lights wound round it, on the cones' sides: a spiral from the top down, four colours in turn
  const n = 30;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = 4.9 - t * 4.0;
    // the cone's radius at that height: of the widest tier covering it
    let r = 0;
    for (const [tr, th, ty] of TIERS) if (y >= ty && y <= ty + th) r = Math.max(r, tr * (1 - (y - ty) / th));
    const a = i * 2.4;
    const ball = new Mesh(lightBall, lightMats[i % lightMats.length]);
    ball.position.set(Math.cos(a) * (r + 0.07), y, Math.sin(a) * (r + 0.07));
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

// ---------------------------------------------------------------- loads on a car, or carried

/** the length of the tree that lies on a roof (m), its widest radius, and how high its middle is above the roof */
const LYING_LEN = 3.2;
const LYING_R = 0.7;
const LYING_UP = 0.62;
const lyingCone = new ConeGeometry(LYING_R, LYING_LEN, 10);
const lyingTrunk = new CylinderGeometry(0.11, 0.11, 0.6, 6);
/** every box of a load is this one, scaled, as a car's parts are (`cars.ts`) */
const box = new BoxGeometry(1, 1, 1);
const mats = new Map<string, Material>();
function mat(colour: string, lit = false): Material {
  const k = colour + (lit ? '!' : '');
  let m = mats.get(k);
  if (!m) mats.set(k, (m = lit ? new MeshBasicMaterial({ color: colour }) : new MeshStandardMaterial({ color: colour, roughness: 0.6, metalness: 0.05 })));
  return m;
}
function part(colour: string, sx: number, sy: number, sz: number, x: number, y: number, z: number, lit = false): Mesh {
  const m = new Mesh(box, mat(colour, lit));
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = !lit;
  return m;
}

/** A fir lying down, trunk to the front (+x, a car's nose), tied down with two straps. Its middle at the origin. */
function lyingTree(): Group {
  const g = new Group();
  const cone = new Mesh(lyingCone, needleMats[0]);
  // the tip to the back
  cone.rotation.z = Math.PI / 2;
  cone.castShadow = true;
  g.add(cone);
  const trunk = new Mesh(lyingTrunk, barkMat);
  trunk.rotation.z = Math.PI / 2;
  trunk.position.x = LYING_LEN / 2 + 0.25;
  g.add(trunk);
  // over the top of the cone where they cross it: its radius there, from the tip (-len/2) to the trunk (+len/2)
  for (const x of [-0.45, 0.7]) {
    const strap = new Mesh(box, strapMat);
    strap.scale.set(0.09, 0.07, 1.6);
    strap.position.set(x, (LYING_R * (x + LYING_LEN / 2)) / LYING_LEN + 0.03, 0);
    g.add(strap);
  }
  return g;
}

const bowGeo = new TorusGeometry(0.2, 0.07, 6, 14);
const knotGeo = new SphereGeometry(0.1, 8, 6);
/** whether a colour is a red one: a red present would not show on a red car */
function reddish(hex: string): boolean {
  const c = new Color(hex);
  return c.r > 0.55 && c.g < 0.45 && c.b < 0.45;
}

/** A present, wrapped, with a gold ribbon round it and a bow on top: red, or green on a red car. Its foot at the origin. */
function present(paint = ''): Group {
  const g = new Group();
  const wrap = paint && reddish(paint) ? '#1f8a4c' : '#d42a37';
  const gold = '#ffd34d';
  g.add(part(wrap, 1.25, 0.75, 1.25, 0, 0.375, 0));
  // the ribbon, both ways round, a little proud of the paper
  g.add(part(gold, 1.27, 0.77, 0.17, 0, 0.375, 0), part(gold, 0.17, 0.77, 1.27, 0, 0.375, 0));
  for (const turn of [Math.PI / 4, -Math.PI / 4]) {
    const loop = new Mesh(bowGeo, mat(gold));
    loop.rotation.set(Math.PI / 2 - 0.5, turn, 0);
    loop.position.y = 0.85;
    g.add(loop);
  }
  const knot = new Mesh(knotGeo, mat(gold));
  knot.position.y = 0.8;
  g.add(knot);
  return g;
}

/** a reindeer's legs swing from the hip: the pivots, for `trot` */
interface Deer {
  legs: Group[];
}

/** A reindeer facing +x, its feet on the ground at the origin; Rudolph with his red nose. */
function reindeer(rudolph: boolean, deer: Deer): Group {
  const g = new Group();
  const coat = '#9a6436';
  const dark = '#4a3020';
  const antler = '#e8d3a2';
  g.add(part(coat, 1.35, 0.6, 0.62, 0, 1.0, 0));
  // the legs, hung from the hip so they can swing
  for (const [x, z, k] of [[0.45, 0.17, 0], [0.45, -0.17, 1], [-0.45, 0.17, 1], [-0.45, -0.17, 0]] as const) {
    const hip = new Group();
    hip.position.set(x, 0.78, z);
    hip.add(part(dark, 0.12, 0.78, 0.12, 0, -0.39, 0));
    hip.userData.k = k;
    deer.legs.push(hip);
    g.add(hip);
  }
  // the neck leaning forward, the head, the nose
  const neck = part(coat, 0.26, 0.6, 0.28, 0.62, 1.38, 0);
  neck.rotation.z = -0.5;
  g.add(neck);
  g.add(part(coat, 0.44, 0.27, 0.27, 0.9, 1.65, 0));
  const nose = new Mesh(knotGeo, mat(rudolph ? '#ff2a2a' : '#2b1d14', rudolph));
  nose.position.set(1.13, 1.63, 0);
  if (rudolph) nose.scale.setScalar(1.3);
  g.add(nose);
  // the antlers: a beam each side, out and back, with two tines; wide, so they can be seen from above
  for (const side of [1, -1]) {
    const beam = part(antler, 0.08, 0.62, 0.08, 0.82, 2.0, 0.16 * side);
    beam.rotation.set(0.75 * side, 0, 0.35);
    g.add(beam);
    const tine = part(antler, 0.07, 0.36, 0.07, 0.92, 2.12, 0.34 * side);
    tine.rotation.set(1.2 * side, 0, -0.2);
    g.add(tine);
    const top = part(antler, 0.07, 0.3, 0.07, 0.72, 2.25, 0.36 * side);
    top.rotation.set(0.9 * side, 0, 0.7);
    g.add(top);
  }
  g.add(part('#f2efe6', 0.12, 0.14, 0.14, -0.66, 1.15, 0));
  return g;
}

/**
 * Santa's sleigh round a car of these measures (its nose along +x, the ground at y = 0), with two reindeer in front:
 * red sides with a gold edge, a high back, a front that curls up, gold runners curled at their front ends.
 */
function sleigh(len: number, wid: number): Group {
  const g = new Group();
  const red = '#b3141f';
  const gold = '#e2b84e';
  const deer: Deer = { legs: [] };
  // the sides wide enough to show red from above, with a gold edge along the outside
  const side = wid / 2 + 0.2;
  for (const z of [side, -side]) {
    const out = Math.sign(z);
    g.add(part(red, len + 0.6, 0.85, 0.34, -0.1, 0.78, z));
    g.add(part(gold, len + 0.62, 0.09, 0.09, -0.1, 1.24, z + out * 0.15));
    // the runners, under the sides and on ahead, curled up at the front
    g.add(part(gold, len + 1.6, 0.08, 0.1, 0.3, 0.06, z));
    const curl = part(gold, 0.6, 0.08, 0.1, len / 2 + 1.15, 0.3, z);
    curl.rotation.z = 1.1;
    g.add(curl);
    for (const x of [-len / 3, len / 3]) g.add(part(gold, 0.08, 0.32, 0.08, x, 0.2, z));
  }
  // the back, higher than the sides; the front, leaning forward as a sleigh's does
  g.add(part(red, 0.3, 1.15, wid + 0.74, -len / 2 - 0.45, 0.92, 0));
  g.add(part(gold, 0.09, 0.09, wid + 0.76, -len / 2 - 0.62, 1.52, 0));
  const front = part(red, 0.14, 0.75, wid + 0.74, len / 2 + 0.38, 0.72, 0);
  front.rotation.z = -0.5;
  g.add(front);
  // two reindeer in front, harnessed to it
  const ahead = len / 2 + 2.3;
  for (const [z, rudolph] of [[0.62, true], [-0.62, false]] as const) {
    const d = reindeer(rudolph, deer);
    d.position.set(ahead, 0, z);
    g.add(d);
    g.add(part('#3a2a20', 1.45, 0.05, 0.05, len / 2 + 1.0, 0.95, z));
  }
  g.userData.deer = deer;
  return g;
}

/** A little sled pulled behind someone on foot: red, on gold runners. Its foot at the origin, pointing +x. */
function footSled(): Group {
  const g = new Group();
  g.add(part('#b3141f', 1.1, 0.22, 0.55, 0, 0.3, 0));
  g.add(part('#b3141f', 0.1, 0.4, 0.55, -0.55, 0.5, 0));
  for (const z of [0.25, -0.25]) {
    g.add(part('#e2b84e', 1.3, 0.06, 0.06, 0.1, 0.1, z));
    const curl = part('#e2b84e', 0.3, 0.06, 0.06, 0.78, 0.2, z);
    curl.rotation.z = 1.0;
    g.add(curl);
  }
  return g;
}

/** How high above the road the roof of a car is (m): where a load lies on it. */
export function roofHeight(car: Pick<Car, 'kind' | 'spec' | 'look' | 'colour'>): number {
  if (bodiesOn()) return carRoof(car);
  const base = 0.35 + car.spec.body;
  if (car.kind === 'bus' || car.kind === 'tram' || car.kind === 'train') return base + 0.05;
  if (car.kind === 'van') return base + 0.02;
  if (car.look === 'truck') return base + 0.75;
  if (car.look === 'convertible' || car.look === 'roadster') return base + 0.42;
  return base + 0.6;
}

/**
 * A Christmas run's load on the car it rides in, to hang on the car's mesh (nose along +x, the ground at y = 0):
 * the tree lying on the roof, a present on the roof, or the car in Santa's sleigh.
 */
export function carLoad(gift: Gift, car: Pick<Car, 'kind' | 'spec' | 'look' | 'colour'>): Group {
  if (gift === 'sled') return sleigh(car.spec.len, car.spec.wid);
  const roof = roofHeight(car);
  if (gift === 'tree') {
    const t = lyingTree();
    t.position.set(-0.25, roof + LYING_UP, 0);
    return t;
  }
  const p = present(car.colour);
  p.position.set(-0.25, roof, 0);
  return p;
}

/** The load carried by someone on foot, to hang on the figure (facing +x): the tree on the shoulder, the present in the arms, the sled behind. */
export function footLoad(gift: Gift): Group {
  if (gift === 'sled') {
    const s = footSled();
    s.position.set(-1.3, 0, 0);
    return s;
  }
  if (gift === 'tree') {
    const t = lyingTree();
    t.scale.setScalar(0.6);
    t.position.set(0.1, 1.45, 0.42);
    return t;
  }
  const p = present();
  p.scale.setScalar(0.4);
  p.position.set(0.42, 0.85, 0);
  return p;
}

/** The reindeer trot: their legs swing as far as the speed (m/s) asks, `t` the trot's own clock. Nothing for another load. */
export function trot(load: Group, t: number, speed: number): void {
  const deer = load.userData.deer as Deer | undefined;
  if (!deer) return;
  const swing = Math.min(0.55, speed * 0.06);
  for (const hip of deer.legs) hip.rotation.z = Math.sin(t + (hip.userData.k as number) * Math.PI) * swing;
}
