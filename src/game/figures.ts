/**
 * People as people: small figures with legs, arms, a body, a head and hair (the owner, 5 December 2026: "right
 * now people are only dots"). Seen from above a figure reads by its shoulders, its head and its arms and legs
 * swinging as it walks.
 *
 * Their second go (the owner, 13 December 2026, once the cars had theirs: "We need another enhancement of the
 * people as well"). They were seven plain boxes: a square of hair on a cross of shirt. Now, in the same few
 * flat colours:
 *   a round head with a face     the hair leaves the forehead and the nose free, so one sees which way they look
 *   round shoulders              a body that narrows to the waist, and turns a little with each step
 *   hands and shoes              skin at the end of a sleeve, dark at the end of a leg: what shows of a step
 *   hair of several kinds        cut short, long down the back, tied up, or none
 *   things worn and carried      a cap; a rucksack; a shopping bag in one hand; and while snow lies, woolly hats
 *                                with a bobble, scarves and coats in darker colours
 *   tall, short, broad, slight   a little of each
 * Everyone is grown up: people get knocked over in this game, and no child is.
 *
 * The people on the pavements are drawn all at once (`Crowd`): one instanced mesh for each part, so 50 figures
 * cost as many draws as one does. The player on foot and the callers at a door are figures of their own
 * (`figureGroup`), made of the same parts and moved the same way (`poseFigure`).
 *
 * A figure faces +x and stands on y = 0 (the cars' way), its right side at +z, in metres before `FIGURE_SCALE`.
 */

import {
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { drawnAfterRoads } from './roadMesh';

/** people are drawn larger than life, so you can see them from the air */
export const FIGURE_SCALE = 1.75;
/** metres walked (before the scale) for one whole step of both legs */
const STRIDE = 1.5;

export const SHIRTS = ['#d9534f', '#3f7fbf', '#e8c547', '#5aa469', '#8e6bbf', '#e07b39', '#f2f2f2', '#3a3f47', '#4fb3bf', '#d87ca8'];
/** coats, worn while snow lies: darker, as coats are */
const COATS = ['#3a3f47', '#5b4a3a', '#2b3a55', '#7a2f2f', '#2f4f3a', '#6b7380', '#b9a88c', '#4a3550'];
const TROUSERS = ['#2b3a55', '#3a3f47', '#5b4a3a', '#22252b', '#6b7380', '#7d6a4f', '#3d5a80', '#2f4f3a'];
const SKIN = ['#f3d6bb', '#e6bd98', '#c99168', '#9a6544', '#6b4530'];
const HAIR = ['#2a1d15', '#4a3020', '#7a4a22', '#d9b56c', '#1c1c1c', '#b8b2a8', '#a8452a', '#3b2a20'];
/** hats and scarves: bright, so that a dark coat still shows from the air */
const WOOL = ['#c0392b', '#e8c547', '#2a9d8f', '#f2f2f2', '#d35f8d', '#e07b39', '#5b8c5a', '#3f7fbf'];
const CAPS = ['#2b3a55', '#c0392b', '#f2f2f2', '#3a3f47', '#5aa469', '#e8c547'];
const RUCKSACKS = ['#3a3f47', '#7a4a22', '#b03a2e', '#2b3a55', '#5b8c5a', '#e07b39'];
const BAGS = ['#e8e2d5', '#c0392b', '#f2f2f2', '#b9a88c', '#2a9d8f', '#e8c547'];

export type Cut = 'short' | 'long' | 'bun' | 'bald';

/** What a figure looks like. The first four are all a figure needs; the rest is left out for the plainest one. */
export interface Look {
  shirt: string;
  trousers: string;
  skin: string;
  hair: string;
  /** the hair: cut short (the usual), long down the back, tied up in a bun, or none */
  cut?: Cut;
  /** a hat over it: a woolly one with a bobble, or a cap with a peak */
  hat?: { kind: 'beanie' | 'cap'; colour: string };
  /** a scarf, of this colour */
  scarf?: string;
  /** what they carry: a rucksack on the back, or a shopping bag in one hand */
  carry?: { kind: 'rucksack' | 'bag'; colour: string };
  /** how tall and how broad, against the usual (1) */
  tall?: number;
  broad?: number;
}

const pick = <T>(list: readonly T[], rnd: () => number = Math.random): T => list[Math.floor(rnd() * list.length)];

/** how many in ten wear their hair which way */
const CUTS: Cut[] = ['short', 'short', 'short', 'short', 'short', 'long', 'long', 'long', 'bun', 'bald'];

/**
 * Someone in the street: a shirt (given, or any), and the rest at random. `winter`: snow lies, so every other one
 * is in a coat, and most have a woolly hat or a scarf on.
 */
export function randomLook(shirt?: string, winter = false, rnd: () => number = Math.random): Look {
  const look: Look = {
    shirt: shirt ?? (winter && rnd() < 0.5 ? pick(COATS, rnd) : pick(SHIRTS, rnd)),
    trousers: pick(TROUSERS, rnd),
    skin: pick(SKIN, rnd),
    hair: pick(HAIR, rnd),
    cut: pick(CUTS, rnd),
    tall: 0.93 + rnd() * 0.14,
    broad: 0.9 + rnd() * 0.22,
  };
  if (winter) {
    const wool = pick(WOOL, rnd);
    if (rnd() < 0.55) look.hat = { kind: 'beanie', colour: wool };
    // a scarf to match the hat as often as not
    if (rnd() < 0.45) look.scarf = rnd() < 0.5 ? wool : pick(WOOL, rnd);
  } else if (rnd() < 0.14) look.hat = { kind: 'cap', colour: pick(CAPS, rnd) };
  const carries = rnd();
  if (carries < 0.16) look.carry = { kind: 'rucksack', colour: pick(RUCKSACKS, rnd) };
  else if (carries < (winter ? 0.36 : 0.28)) look.carry = { kind: 'bag', colour: pick(BAGS, rnd) };
  return look;
}

/** Someone made from a number, the same each time: the people waiting at a door (`doorbell.ts`) keep their look. */
export function lookOf(n: number): Look {
  const at = <T>(list: readonly T[], k: number): T => list[Math.floor(Math.abs(n) / k) % list.length];
  const look: Look = { shirt: at(SHIRTS, 1), trousers: at(TROUSERS, 11), skin: at(SKIN, 131), hair: at(HAIR, 1543), cut: at(CUTS, 7), tall: 0.94 + at([0, 0.05, 0.1, 0.03, 0.12], 17), broad: 0.92 + at([0.06, 0, 0.16, 0.1], 29) };
  if (Math.floor(Math.abs(n) / 5) % 6 === 0) look.hat = { kind: 'cap', colour: at(CAPS, 37) };
  return look;
}

/** A police officer: blue, with a dark blue cap. */
export function officerLook(): Look {
  return { shirt: '#1d3f8f', trousers: '#1a2233', skin: pick(SKIN), hair: pick(HAIR), cut: pick(['short', 'short', 'long', 'bun'] as Cut[]), hat: { kind: 'cap', colour: '#16234a' } };
}

// ---------------------------------------------------------------- the parts

/**
 * Every corner of a shape given one shade: 1 for the part's colour as it is, less for darker (a shoe under a
 * trouser leg, the turn-up of a woolly hat). A part has one colour for each figure, and the shade is what makes
 * two of it.
 */
function shade<G extends BufferGeometry>(g: G, v = 1): G {
  g.setAttribute('color', new BufferAttribute(new Float32Array(g.getAttribute('position').count * 3).fill(v), 3));
  return g;
}

/** a box of w (along x), h, d (along z), its middle at (x, y, z) from the joint the part turns on */
const box = (w: number, h: number, d: number, x: number, y: number, z: number): BufferGeometry => new BoxGeometry(w, h, d).translate(x, y, z);
/** a ball, in as few faces as still look round from the air */
const ball = (r: number, x: number, y: number, z: number, round = 8, high = 6): BufferGeometry => new SphereGeometry(r, round, high).translate(x, y, z);
/** a limb: round, `top` wide where it hangs from and `bottom` at its end, its middle at (x, y, z) */
const limb = (top: number, bottom: number, h: number, x: number, y: number, z: number, round = 6): BufferGeometry => new CylinderGeometry(top, bottom, h, round).translate(x, y, z);
/** the top of a ball down to `down` (0 to 1: 0.5 is half of it), tipped back by `tip` so that its front edge rises */
const dome = (r: number, down: number, tip: number, x: number, y: number, z: number): BufferGeometry =>
  new SphereGeometry(r, 10, 5, 0, Math.PI * 2, 0, Math.PI * down).rotateZ(tip).translate(x, y, z);
/** several shapes as one part; a shape with no shade of its own gets the part's colour as it is */
function join(...shapes: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(shapes.map((s) => (s.getAttribute('color') ? s : shade(s))));
  if (!g) throw new Error('a figure’s part could not be put together');
  return g;
}

const HIP_Y = 0.84;
const HIP_Z = 0.1;
const SHOULDER_Y = 1.4;
const SHOULDER_Z = 0.3;
const NECK_Y = 1.46;
/** the middle of the head, above the neck */
const HEAD_Y = 0.19;
const HEAD_R = 0.165;

/** a leg hanging from the hip, and its shoe */
const legGeo = join(limb(0.095, 0.07, 0.76, 0, -0.38, 0), shade(box(0.27, 0.09, 0.14, 0.06, -0.795, 0), 0.3));
/** an arm hanging from the shoulder: the sleeve */
const armGeo = join(limb(0.078, 0.062, 0.5, 0, -0.25, 0));
/** and the hand at its end, turning on the same shoulder */
const handGeo = join(ball(0.07, 0, -0.55, 0, 6, 4));
/** shoulders wider than the body is deep, so that from above it is a person and not a post; round, and narrower at the waist */
const torsoGeo = join(
  new CylinderGeometry(1, 0.8, 0.56, 10).scale(0.15, 1, 0.27).translate(0, 0.28, 0),
  new SphereGeometry(1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.15, 0.07, 0.27).translate(0, 0.56, 0),
);
/** the head is big on purpose, as toys have them: from the air it is what tells a person from a post. With a nose,
 * which is what shows of a face from above */
const headGeo = join(ball(HEAD_R, 0, HEAD_Y, 0, 10, 8), limb(0.06, 0.07, 0.1, 0, 0, 0), box(0.07, 0.05, 0.06, HEAD_R + 0.01, HEAD_Y - 0.02, 0));
/** hair cut short: over the top and the back of the head, off the forehead */
const crop = (): BufferGeometry => dome(HEAD_R + 0.017, 0.5, 0.95, -0.012, HEAD_Y, 0);
const shortGeo = join(crop());
/** long: the same, and down the back to the shoulder blades */
const longGeo = join(crop(), new SphereGeometry(1, 8, 6).scale(0.115, 0.23, 0.175).translate(-0.135, HEAD_Y - 0.13, 0));
/** tied up: the same, and a knot at the back */
const bunGeo = join(crop(), ball(0.08, -0.18, HEAD_Y + 0.11, 0, 6, 5));
/** a woolly hat pulled down over the ears, its turn-up a shade darker, a bobble on top */
const beanieGeo = join(
  dome(HEAD_R + 0.03, 0.5, 0.3, -0.005, HEAD_Y + 0.01, 0),
  shade(new CylinderGeometry(HEAD_R + 0.034, HEAD_R + 0.034, 0.06, 10).rotateZ(0.3).translate(-0.005, HEAD_Y + 0.02, 0), 0.72),
  ball(0.062, -0.05, HEAD_Y + 0.21, 0, 6, 5),
);
/** a cap: its peak is what shows which way they look */
const capGeo = join(dome(HEAD_R + 0.025, 0.5, 0.35, -0.008, HEAD_Y + 0.01, 0), shade(box(0.17, 0.025, 0.22, HEAD_R + 0.075, HEAD_Y + 0.05, 0), 0.8));
/** a scarf: thick round the neck, one end over the back */
const scarfGeo = join(new CylinderGeometry(0.2, 0.225, 0.1, 10).translate(0.01, 0, 0), box(0.24, 0.05, 0.1, -0.28, -0.03, 0.08));
/** a rucksack on the back, its lid a shade darker */
const rucksackGeo = join(box(0.19, 0.4, 0.34, -0.235, 0.33, 0), shade(box(0.2, 0.07, 0.3, -0.235, 0.555, 0), 0.72));
/** a shopping bag, hanging from the hand of the arm it turns with */
const bagGeo = join(box(0.26, 0.26, 0.1, 0, -0.76, 0), shade(box(0.2, 0.03, 0.03, 0, -0.62, 0), 0.6));

/** an arm swings a little less than a leg */
const ARM = 0.8;
/** how far the shoulders turn with a step, as a share of the swing (radians for each radian) */
const TWIST = 0.22;

interface Part {
  name: string;
  geo: BufferGeometry;
  /** its colour on a figure of this look, or null where this figure has no such part */
  colour: (look: Look) => string | null;
  /** where the part's joint is on the figure */
  at: [number, number, number];
  /** how it swings with the step: with the right leg (+), against it (-), or 0 for not at all */
  swing: number;
  /** whether it turns with the shoulders */
  twist: boolean;
  /** whether it throws a shadow: the small things do not, and nobody misses it */
  shadow: boolean;
}

const HEAD: [number, number, number] = [0.02, NECK_Y, 0];
const RIGHT: [number, number, number] = [0, SHOULDER_Y, SHOULDER_Z];
const LEFT: [number, number, number] = [0, SHOULDER_Y, -SHOULDER_Z];
const cutOf = (l: Look): Cut => l.cut ?? 'short';

/** legs and arms swing in turn, each arm with the other side's leg */
const PARTS: Part[] = [
  { name: 'leg', geo: legGeo, colour: (l) => l.trousers, at: [0, HIP_Y, HIP_Z], swing: 1, twist: false, shadow: true },
  { name: 'leg', geo: legGeo, colour: (l) => l.trousers, at: [0, HIP_Y, -HIP_Z], swing: -1, twist: false, shadow: true },
  { name: 'arm', geo: armGeo, colour: (l) => l.shirt, at: RIGHT, swing: -ARM, twist: true, shadow: true },
  { name: 'arm', geo: armGeo, colour: (l) => l.shirt, at: LEFT, swing: ARM, twist: true, shadow: true },
  { name: 'hand', geo: handGeo, colour: (l) => l.skin, at: RIGHT, swing: -ARM, twist: true, shadow: false },
  { name: 'hand', geo: handGeo, colour: (l) => l.skin, at: LEFT, swing: ARM, twist: true, shadow: false },
  { name: 'torso', geo: torsoGeo, colour: (l) => l.shirt, at: [0, HIP_Y, 0], swing: 0, twist: true, shadow: true },
  { name: 'head', geo: headGeo, colour: (l) => l.skin, at: HEAD, swing: 0, twist: false, shadow: true },
  // a hat hides hair cut short or tied up; long hair shows under it, down the back
  { name: 'short', geo: shortGeo, colour: (l) => (!l.hat && cutOf(l) === 'short' ? l.hair : null), at: HEAD, swing: 0, twist: false, shadow: false },
  { name: 'long', geo: longGeo, colour: (l) => (cutOf(l) === 'long' ? l.hair : null), at: HEAD, swing: 0, twist: false, shadow: false },
  { name: 'bun', geo: bunGeo, colour: (l) => (!l.hat && cutOf(l) === 'bun' ? l.hair : null), at: HEAD, swing: 0, twist: false, shadow: false },
  { name: 'beanie', geo: beanieGeo, colour: (l) => (l.hat?.kind === 'beanie' ? l.hat.colour : null), at: HEAD, swing: 0, twist: false, shadow: false },
  { name: 'cap', geo: capGeo, colour: (l) => (l.hat?.kind === 'cap' ? l.hat.colour : null), at: HEAD, swing: 0, twist: false, shadow: false },
  { name: 'scarf', geo: scarfGeo, colour: (l) => l.scarf ?? null, at: [0, NECK_Y - 0.03, 0], swing: 0, twist: true, shadow: false },
  { name: 'rucksack', geo: rucksackGeo, colour: (l) => (l.carry?.kind === 'rucksack' ? l.carry.colour : null), at: [0, HIP_Y, 0], swing: 0, twist: true, shadow: false },
  { name: 'bag', geo: bagGeo, colour: (l) => (l.carry?.kind === 'bag' ? l.carry.colour : null), at: RIGHT, swing: -ARM, twist: true, shadow: false },
];

/** The names of a figure's parts, in the order they are drawn (`Crowd.group`'s meshes, one each). */
export const PART_NAMES: readonly string[] = PARTS.map((p) => p.name);

/** The parts a figure of this look is made of, by their names: two legs, two arms, and so on. */
export function partsOf(look: Look): string[] {
  return PARTS.filter((p) => p.colour(look) !== null).map((p) => p.name);
}

const material = (colour: string): MeshStandardMaterial => new MeshStandardMaterial({ color: colour, roughness: 0.8, vertexColors: true });

/** How a figure stands just now. */
export interface Pose {
  /** the step: grows with the distance walked (`stepAlong`) */
  phase: number;
  /** how far the limbs swing (radians); 0 standing */
  swing: number;
}

/** The step after walking `metres` (on the map, scale included) at `speed` m/s. */
export function stepAlong(pose: Pose, metres: number, speed: number): void {
  pose.phase = (pose.phase + (metres / FIGURE_SCALE / STRIDE) * Math.PI * 2) % (Math.PI * 2);
  // a stroll swings a little, a run a lot; standing still the limbs come back to rest
  const want = speed > 0.2 ? Math.min(0.85, 0.3 + speed * 0.1) : 0;
  pose.swing += (want - pose.swing) * Math.min(1, 0.25 + metres);
}

const tmpQ = new Quaternion();
const tmpE = new Euler();
const tmpV = new Vector3();
const ONE = new Vector3(1, 1, 1);

/** The matrix of one part, on the figure (before it is placed in the world). */
function partMatrix(p: Part, pose: Pose, out: Matrix4): Matrix4 {
  const step = Math.sin(pose.phase) * pose.swing;
  const a = step * p.swing;
  // the shoulder of the arm that swings forward goes forward with it
  const turn = p.twist ? -step * TWIST : 0;
  // a little bob with each step: the body is highest when the legs pass each other
  const bob = p.name === 'leg' ? 0 : Math.abs(Math.cos(pose.phase)) * pose.swing * 0.05;
  const [x, y, z] = p.at;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  tmpQ.setFromEuler(tmpE.set(0, turn, a));
  return out.compose(tmpV.set(x * c + z * s, y + bob, z * c - x * s), tmpQ, ONE);
}

/** how big a figure of this look is drawn: across, up, across */
const sizeOf = (look: Look, out: Vector3): Vector3 => out.set(FIGURE_SCALE * (look.broad ?? 1), FIGURE_SCALE * (look.tall ?? 1), FIGURE_SCALE * (look.broad ?? 1));

// ---------------------------------------------------------------- the player, and the callers at a door

/** One figure of plain meshes. Its limbs are moved by `poseFigure`. */
export function figureGroup(look: Look): Group {
  const g = new Group();
  const body = new Group();
  sizeOf(look, body.scale);
  body.name = 'figure';
  PARTS.forEach((p, k) => {
    const colour = p.colour(look);
    if (colour === null) return;
    const m = new Mesh(p.geo, material(colour));
    m.castShadow = p.shadow;
    m.matrixAutoUpdate = false;
    m.userData.part = k;
    body.add(m);
  });
  g.add(body);
  poseFigure(g, { phase: 0, swing: 0 });
  return g;
}

const tmpM = new Matrix4();

/** Puts a `figureGroup`'s limbs in their place for this point of the step. */
export function poseFigure(g: Group, pose: Pose): void {
  const body = g.getObjectByName('figure');
  if (!body) return;
  for (const m of body.children) {
    m.matrix.copy(partMatrix(PARTS[m.userData.part as number], pose, tmpM));
    m.matrixWorldNeedsUpdate = true;
  }
}

// ---------------------------------------------------------------- the crowd

/** Everyone in the street, drawn together: a slot for each person, each part one instanced mesh. */
export class Crowd {
  readonly group = new Group();
  private readonly meshes: InstancedMesh[];
  private readonly used: boolean[];
  /** what the figure in each slot wears (corner mode tells the other phone) */
  readonly looks: Array<Look | null> = [];
  /** for each slot, which parts its figure has, and how big it is drawn */
  private readonly worn: boolean[][];
  private readonly size: Vector3[];
  private readonly hidden = new Matrix4().makeScale(0, 0, 0);
  private top = 0;

  constructor(readonly max: number) {
    this.used = new Array(max).fill(false);
    this.worn = Array.from({ length: max }, () => PARTS.map(() => false));
    this.size = Array.from({ length: max }, () => new Vector3(FIGURE_SCALE, FIGURE_SCALE, FIGURE_SCALE));
    this.meshes = PARTS.map((p) => {
      const m = new InstancedMesh(p.geo, material('#ffffff'), max);
      m.name = p.name;
      m.castShadow = p.shadow;
      // the instances move about the whole square: never left out for a bounding sphere worked out once
      m.frustumCulled = false;
      m.count = 0;
      for (let i = 0; i < max; i++) {
        m.setMatrixAt(i, this.hidden);
        m.setColorAt(i, white);
      }
      return m;
    });
    this.group.add(...this.meshes);
    // feet on the pavement, not cut off by it
    drawnAfterRoads(this.group);
  }

  /** A slot for a new person of this look, or -1 when the crowd is full. */
  add(look: Look): number {
    const i = this.used.indexOf(false);
    if (i < 0) return -1;
    this.used[i] = true;
    this.looks[i] = look;
    sizeOf(look, this.size[i]);
    this.meshes.forEach((m, k) => {
      const colour = PARTS[k].colour(look);
      this.worn[i][k] = colour !== null;
      m.setMatrixAt(i, this.hidden);
      m.instanceMatrix.needsUpdate = true;
      if (colour === null) return;
      m.setColorAt(i, tmpC.set(colour));
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
    this.top = Math.max(this.top, i + 1);
    for (const m of this.meshes) m.count = this.top;
    return i;
  }

  /** Gives back a person's slot: they are no longer drawn. */
  remove(i: number): void {
    if (i < 0 || !this.used[i]) return;
    this.used[i] = false;
    for (const m of this.meshes) {
      m.setMatrixAt(i, this.hidden);
      m.instanceMatrix.needsUpdate = true;
    }
    while (this.top > 0 && !this.used[this.top - 1]) this.top--;
    for (const m of this.meshes) m.count = this.top;
  }

  /** Gives back every slot. */
  clear(): void {
    for (let i = 0; i < this.max; i++) this.remove(i);
  }

  /**
   * Puts a person in the world: standing at (x, groundY, z) in scene terms, turned `th` about the up axis;
   * `down`: knocked over, lying on their side.
   */
  place(i: number, x: number, y: number, z: number, th: number, pose: Pose, down: boolean): void {
    if (i < 0 || !this.used[i]) return;
    tmpQ.setFromEuler(tmpE.set(0, th, down ? Math.PI / 2 : 0));
    base.compose(tmpV.set(x, y + (down ? 0.3 : 0), z), tmpQ, this.size[i]);
    const still = down ? rest : pose;
    const worn = this.worn[i];
    this.meshes.forEach((m, k) => {
      if (!worn[k]) return;
      m.setMatrixAt(i, out.multiplyMatrices(base, partMatrix(PARTS[k], still, tmpM)));
      m.instanceMatrix.needsUpdate = true;
    });
  }

  dispose(): void {
    for (const m of this.meshes) {
      m.dispose();
      (m.material as MeshStandardMaterial).dispose();
    }
  }
}

const white = new Color('#ffffff');
const tmpC = new Color();
const base = new Matrix4();
const out = new Matrix4();
const rest: Pose = { phase: 0, swing: 0 };
