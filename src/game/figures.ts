/**
 * People as people: small blocky figures with legs, arms, a body, a head and hair, in the same plain boxes
 * as the cars (the owner, 5 December 2026: "right now people are only dots"). Seen from above a figure
 * reads by its shoulders, its hair and its arms and legs swinging as it walks.
 *
 * The people on the pavements are drawn all at once (`Crowd`): one instanced mesh for each part, so 60
 * figures cost five draws, as one does. The player on foot is a figure of their own (`figureGroup`), made
 * of the same parts and moved the same way (`poseFigure`).
 *
 * A figure faces +x and stands on y = 0 (the cars' way), in metres before `FIGURE_SCALE`.
 */

import { BoxGeometry, Color, Euler, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type BufferGeometry } from 'three';
import { drawnAfterRoads } from './roadMesh';

/** people are drawn larger than life, so you can see them from the air */
export const FIGURE_SCALE = 1.75;
/** metres walked (before the scale) for one whole step of both legs */
const STRIDE = 1.5;

export const SHIRTS = ['#d9534f', '#3f7fbf', '#e8c547', '#5aa469', '#8e6bbf', '#e07b39', '#f2f2f2', '#3a3f47', '#4fb3bf', '#d87ca8'];
const TROUSERS = ['#2b3a55', '#3a3f47', '#5b4a3a', '#22252b', '#6b7380', '#7d6a4f', '#3d5a80', '#2f4f3a'];
const SKIN = ['#f3d6bb', '#e6bd98', '#c99168', '#9a6544', '#6b4530'];
const HAIR = ['#2a1d15', '#4a3020', '#7a4a22', '#d9b56c', '#1c1c1c', '#b8b2a8', '#a8452a', '#3b2a20'];

/** What a figure wears. */
export interface Look {
  shirt: string;
  trousers: string;
  skin: string;
  hair: string;
}

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** Someone in the street: a shirt (given, or any), and the rest at random. */
export function randomLook(shirt?: string): Look {
  return { shirt: shirt ?? pick(SHIRTS), trousers: pick(TROUSERS), skin: pick(SKIN), hair: pick(HAIR) };
}

/** Someone made from a number, the same each time: the people waiting at a door (`doorbell.ts`) keep their look. */
export function lookOf(n: number): Look {
  const at = <T>(list: T[], k: number): T => list[Math.floor(Math.abs(n) / k) % list.length];
  return { shirt: at(SHIRTS, 1), trousers: at(TROUSERS, 11), skin: at(SKIN, 131), hair: at(HAIR, 1543) };
}

/** A police officer: blue, with a dark blue cap where the hair would be. */
export function officerLook(): Look {
  return { shirt: '#1d3f8f', trousers: '#1a2233', skin: pick(SKIN), hair: '#16234a' };
}

// ---------------------------------------------------------------- the parts

/** a box of w (along x), h, d (along z), moved so that (ox, oy, oz) is at the origin: the joint it turns on */
function box(w: number, h: number, d: number, x: number, y: number, z: number): BoxGeometry {
  const g = new BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}

/** a leg hanging from the hip */
const legGeo = box(0.18, 0.75, 0.19, 0, -0.375, 0);
/** an arm hanging from the shoulder, a sleeve and a hand in one (the hand takes the shirt's colour too) */
const armGeo = box(0.15, 0.6, 0.15, 0, -0.28, 0);
/** shoulders wider than the body is deep, so that from above it is a person and not a post */
const torsoGeo = box(0.3, 0.6, 0.56, 0, 0.3, 0);
const headGeo = box(0.34, 0.34, 0.34, 0.01, 0.17, 0);
/** the top of the head: what is seen of a person from above. The head is big on purpose, as toys have them: from
 * the air it is what tells a person from a post */
const hairGeo = box(0.38, 0.12, 0.38, -0.01, 0.36, 0);

const HIP_Y = 0.75;
const HIP_Z = 0.1;
const SHOULDER_Y = 1.32;
const SHOULDER_Z = 0.36;
const NECK_Y = 1.36;

type Colour = keyof Look | 'skinPart';
interface Part {
  geo: BufferGeometry;
  colour: Colour;
  /** where the part's joint is on the figure */
  at: [number, number, number];
  /** how it swings with the step: +1, -1, or 0 for not at all */
  swing: number;
}

/** legs and arms swing in turn, each arm with the other side's leg */
const PARTS: Part[] = [
  { geo: legGeo, colour: 'trousers', at: [0, HIP_Y, HIP_Z], swing: 1 },
  { geo: legGeo, colour: 'trousers', at: [0, HIP_Y, -HIP_Z], swing: -1 },
  { geo: armGeo, colour: 'shirt', at: [0, SHOULDER_Y, SHOULDER_Z], swing: -1 },
  { geo: armGeo, colour: 'shirt', at: [0, SHOULDER_Y, -SHOULDER_Z], swing: 1 },
  { geo: torsoGeo, colour: 'shirt', at: [0, HIP_Y, 0], swing: 0 },
  { geo: headGeo, colour: 'skinPart', at: [0, NECK_Y, 0], swing: 0 },
  { geo: hairGeo, colour: 'hair', at: [0, NECK_Y, 0], swing: 0 },
];

const colourOf = (look: Look, c: Colour): string => (c === 'skinPart' ? look.skin : look[c]);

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
  const a = p.swing ? Math.sin(pose.phase) * pose.swing * p.swing : 0;
  // a little bob with each step: the body is highest when the legs pass each other
  const bob = p.swing ? 0 : Math.abs(Math.cos(pose.phase)) * pose.swing * 0.05;
  tmpQ.setFromEuler(tmpE.set(0, 0, a));
  return out.compose(tmpV.set(p.at[0], p.at[1] + bob, p.at[2]), tmpQ, ONE);
}

// ---------------------------------------------------------------- the player

/** One figure of plain meshes, for the player. Its limbs are moved by `poseFigure`. */
export function figureGroup(look: Look): Group {
  const g = new Group();
  const body = new Group();
  body.scale.setScalar(FIGURE_SCALE);
  body.name = 'figure';
  for (const p of PARTS) {
    const m = new Mesh(p.geo, new MeshStandardMaterial({ color: colourOf(look, p.colour), roughness: 0.8 }));
    m.castShadow = true;
    m.matrixAutoUpdate = false;
    body.add(m);
  }
  g.add(body);
  poseFigure(g, { phase: 0, swing: 0 });
  return g;
}

const tmpM = new Matrix4();

/** Puts a `figureGroup`'s limbs in their place for this point of the step. */
export function poseFigure(g: Group, pose: Pose): void {
  const body = g.getObjectByName('figure');
  if (!body) return;
  body.children.forEach((m, i) => {
    m.matrix.copy(partMatrix(PARTS[i], pose, tmpM));
    m.matrixWorldNeedsUpdate = true;
  });
}

// ---------------------------------------------------------------- the crowd

/** Everyone in the street, drawn together: a slot for each person, each part one instanced mesh. */
export class Crowd {
  readonly group = new Group();
  private readonly meshes: InstancedMesh[];
  private readonly used: boolean[];
  /** what the figure in each slot wears (corner mode tells the other phone) */
  readonly looks: Array<Look | null> = [];
  private readonly hidden = new Matrix4().makeScale(0, 0, 0);
  private top = 0;

  constructor(readonly max: number) {
    this.used = new Array(max).fill(false);
    this.meshes = PARTS.map((p) => {
      const m = new InstancedMesh(p.geo, new MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), max);
      m.castShadow = true;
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

  /** A slot for a new person in these clothes, or -1 when the crowd is full. */
  add(look: Look): number {
    const i = this.used.indexOf(false);
    if (i < 0) return -1;
    this.used[i] = true;
    this.looks[i] = look;
    this.meshes.forEach((m, k) => {
      m.setColorAt(i, tmpC.set(colourOf(look, PARTS[k].colour)));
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
    if (i < 0) return;
    tmpQ.setFromEuler(tmpE.set(0, th, down ? Math.PI / 2 : 0));
    base.compose(tmpV.set(x, y + (down ? 0.3 : 0), z), tmpQ, tmpS.setScalar(FIGURE_SCALE));
    const still = down ? rest : pose;
    this.meshes.forEach((m, k) => {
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
const tmpS = new Vector3();
const base = new Matrix4();
const out = new Matrix4();
const rest: Pose = { phase: 0, swing: 0 };
