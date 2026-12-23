/**
 * Cars: how they look (a few boxes), how they move (speed along the car, grip across it) and how
 * they bump into walls and each other. The player and the traffic drive the same car.
 */

import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { ScreenDetail } from './screenDetail';
import { bodiesOn, carBody, carMaterial, type TrafficLook } from './carBody';
import { drawnAfterRoads } from './roadMesh';
import type { PathState } from './roads';
import type { World } from './world';

export type CarKind = 'sedan' | 'sport' | 'van' | 'police' | 'bus' | 'tram' | 'train';
/** `staff`: one of the player's drivers, on a route (`staff.ts`): steered by `Game.pilotTo`, and not to be taken */
export type Driver = 'none' | 'ai' | 'cop' | 'player' | 'staff';
/**
 * A look of its own: `painted`, a bus in its own paint, not the yellow of the town's buses (`game/garage.ts`);
 * `funicular`, the one short car of a funicular (`FUNICULAR`); the others are the special cars a garage has
 * delivered (`game/specials.ts`), which no car in traffic looks like.
 */
export type CarLook = '' | 'painted' | 'funicular' | 'convertible' | 'coupe' | 'limo' | 'round' | 'truck' | 'roadster' | TrafficLook;

interface Spec {
  len: number;
  wid: number;
  body: number;
  top: number;
  acc: number;
}

export const SPECS: Record<CarKind, Spec> = {
  sedan: { len: 4.3, wid: 1.8, body: 0.75, top: 27, acc: 8 },
  sport: { len: 4.4, wid: 1.85, body: 0.6, top: 38, acc: 12 },
  van: { len: 5.3, wid: 2.05, body: 1.35, top: 22, acc: 6 },
  police: { len: 4.5, wid: 1.85, body: 0.75, top: 35, acc: 11 },
  bus: { len: 11, wid: 2.5, body: 2.3, top: 16, acc: 4 },
  tram: { len: 19, wid: 2.4, body: 2.5, top: 14, acc: 3.5 },
  train: { len: 25, wid: 2.9, body: 3, top: 24, acc: 3 },
};

/**
 * The measures of traffic's other bodies (`carBody.ts`, `carRegions.ts`), where they are not their kind's: a car's
 * length and width are what it collides as. Each drives as its kind does, with these few numbers its own.
 */
export const LOOK_SPECS: Partial<Record<TrafficLook, Partial<Spec>>> = {
  hatch: { len: 3.95, wid: 1.75 },
  estate: { len: 4.65, wid: 1.8 },
  suv: { len: 4.6, wid: 1.9, body: 0.88, top: 30, acc: 8 },
  pickup: { len: 5.4, wid: 1.95, body: 0.95, top: 28, acc: 7 },
  kei: { len: 3.4, wid: 1.48, body: 0.72, top: 24, acc: 6.5 },
  scooter: { len: 1.9, wid: 0.75, body: 0.4, top: 20, acc: 7 },
  cab: { len: 4.55, wid: 1.9, body: 0.78 },
  boxvan: { len: 6.2, wid: 2.1, body: 1.3, top: 22, acc: 5 },
  ambulance: { len: 6.0, wid: 2.1, body: 1.3, top: 30, acc: 6 },
  fire: { len: 8.2, wid: 2.45, body: 1.6, top: 20, acc: 4.5 },
};

/**
 * A funicular's car, run as a train on its track: short and slow, after Lisbon's (the owner, 11 December 2026, of the
 * Peak Tram drawn as the game's 25 m train at train speed: "funiculars in general … should get shorter cars maybe you
 * can be inspired by Lisboa?"). The Glória's and the Bica's cars are about this long; a funicular runs at walking to
 * cycling pace (the Peak Tram's newest cars at up to 6 m/s, Lisbon's slower). Its pull is a tram's or less, but well
 * over the rolling's 0.4 m/s²: at 0.8 a car that had stopped at the end of its track never set off again (a step's
 * gain under 0.02 m/s is taken for standing still), and on the way it ran at under 2 m/s.
 */
export const FUNICULAR: Spec = { len: 9, wid: 2.3, body: 2.4, top: 5, acc: 2.5 };
/** the steepest a funicular's car is tilted (radians, about 30°): the Peak Tram's track is 27° at its steepest */
const FUNICULAR_PITCH = 0.53;

export const PAINT = ['#c8362e', '#2f6fb5', '#e8e6df', '#2d2f33', '#e0a526', '#3f8f5a', '#8a8f96', '#7a3f8f', '#d9703a', '#5fa8b8'];
const box = new BoxGeometry(1, 1, 1);
const mats = new Map<string, MeshStandardMaterial>();
function mat(colour: string, emissive = false): MeshStandardMaterial {
  const k = colour + (emissive ? '!' : '');
  let m = mats.get(k);
  if (!m) {
    m = new MeshStandardMaterial({ color: colour, roughness: 0.55, metalness: 0.1, emissive: emissive ? colour : '#000', emissiveIntensity: emissive ? 1.4 : 0 });
    mats.set(k, m);
  }
  return m;
}

function part(colour: string, sx: number, sy: number, sz: number, x: number, y: number, z: number, emissive = false): Mesh {
  const m = new Mesh(box, mat(colour, emissive));
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

/**
 * A car's mesh, nose along +x, to the measures of `s`: its body in one piece (`carBody.ts`), and a police car's two
 * lamps on the roof as parts of their own, to blink. `?try=boxcars` builds it of boxes, as before.
 */
function buildMesh(kind: CarKind, colour: string, look: CarLook, s: Spec): { group: Group; lights: Mesh[] } {
  if (!bodiesOn()) return boxMesh(kind, colour, look, s);
  const tries = typeof location === 'undefined' ? [] : new URLSearchParams(location.search).get('try')?.split(',') ?? [];
  const fleet = tries.includes('fleet') || (import.meta.env.VITE_PREVIEW === 'pr-130' &&
    typeof location !== 'undefined' && !tries.includes('coach') && !tries.includes('standard'));
  // Keep the original special bodies, scooters, emergency lights and inclined funicular.
  const road = (kind === 'sedan' && ['', 'taxi', 'taxi2', 'cab', 'hatch', 'estate', 'kei', 'suv', 'pickup'].includes(look))
    || (kind === 'sport' && !look) || (kind === 'van' && (!look || look === 'boxvan'));
  const rail = (kind === 'tram' || kind === 'train') && !look;
  const bus = kind === 'bus' && s.len === SPECS.bus.len;
  if ((bus && tries.includes('coach')) || (fleet && (road || rail || bus))) {
    const group = new Group();
    // Use the short dimension for long transit vehicles. For cars use most of their visible length.
    const lod = new ScreenDetail(road ? s.len * 0.85 : s.body + 0.44, carMaterial(),
      level => carBody(kind, look, colour, s, level).geometry,
      bus || (kind === 'sedan' && ['', 'taxi', 'taxi2', 'cab'].includes(look)));
    group.add(lod);
    group.addEventListener('removed', () => lod.release());
    return { group, lights: [] };
  }
  const body = carBody(kind, look, kind === 'police' ? '#f2f2ee' : colour, s);
  const g = new Group();
  const m = new Mesh(body.geometry, carMaterial());
  m.castShadow = true;
  g.add(m);
  const lights: Mesh[] = [];
  if (body.bar) {
    const [x, y, z] = body.bar;
    const red = part('#ff2a2a', 0.3, 0.14, 0.6, x, y, -z, true);
    const blue = part('#2a6bff', 0.3, 0.14, 0.6, x, y, z, true);
    red.material = (red.material as MeshStandardMaterial).clone();
    blue.material = (blue.material as MeshStandardMaterial).clone();
    lights.push(red, blue);
    g.add(red, blue);
  }
  return { group: g, lights };
}

/** How high a car's roof is (m): where a load lies on it (`christmasLoads.ts`). */
export function carRoof(car: { kind: CarKind; spec: Spec; look: CarLook; colour: string }): number {
  return carBody(car.kind, car.look, car.kind === 'police' ? '#f2f2ee' : car.colour, car.spec).roof;
}

/** A car of boxes, as the cars were until December 2026 (`?try=boxcars`). */
function boxMesh(kind: CarKind, colour: string, look: CarLook, s: Spec): { group: Group; lights: Mesh[] } {
  const g = new Group();
  const lights: Mesh[] = [];
  if (kind === 'bus' || kind === 'tram' || kind === 'train') {
    // a long box with a band of windows and a pale roof; the tram has a joint in the middle
    const paint = kind === 'bus' ? (look === 'painted' ? colour : '#e8b923') : look === 'funicular' ? '#f2b705' : kind === 'train' ? '#2f5d8a' : '#e9e6df';
    const stripe = kind === 'bus' ? '#20242b' : kind === 'train' ? '#e9e6df' : '#c8362e';
    g.add(part(paint, s.len, s.body, s.wid, 0, 0.35 + s.body / 2, 0));
    g.add(part('#20242b', s.len - 0.6, 0.7, s.wid + 0.04, 0, 0.35 + s.body * 0.68, 0));
    g.add(part(stripe, s.len, 0.25, s.wid + 0.05, 0, 0.35 + s.body * 0.25, 0));
    g.add(part(kind === 'bus' ? '#f4f2ec' : stripe, s.len - 1.2, 0.08, kind === 'bus' ? s.wid - 1.1 : 0.7, 0, 0.35 + s.body + 0.04, 0));
    if (kind === 'tram') g.add(part('#3a3d44', 0.7, s.body + 0.1, s.wid - 0.2, 0, 0.35 + s.body / 2, 0));
    for (const z of [-1, 1]) {
      g.add(part('#fff6c8', 0.08, 0.2, 0.45, s.len / 2, 0.9, z * (s.wid / 2 - 0.35), true));
      g.add(part('#c01818', 0.08, 0.2, 0.45, -s.len / 2, 0.9, z * (s.wid / 2 - 0.35), true));
    }
    return { group: g, lights };
  }
  const paint = kind === 'police' ? '#f2f2ee' : colour;
  g.add(part(paint, s.len, s.body, s.wid, 0, 0.35 + s.body / 2, 0));
  if (look === 'convertible') {
    // open to the sky: a windscreen, two seats, the folded top behind them, and chrome at both ends
    g.add(part('#20242b', 0.12, 0.42, s.wid * 0.86, 0.55, 0.35 + s.body + 0.21, 0));
    for (const z of [-1, 1]) g.add(part('#7a2f24', 0.7, 0.3, 0.6, -0.35, 0.35 + s.body + 0.1, z * 0.42));
    g.add(part('#3a2a22', 0.5, 0.16, s.wid * 0.84, -1.15, 0.35 + s.body + 0.08, 0));
    for (const x of [-1, 1]) g.add(part('#d9dde2', 0.1, 0.14, s.wid + 0.06, x * (s.len / 2 + 0.02), 0.35 + s.body * 0.3, 0));
  } else if (look === 'round') {
    // a small round old car: a cab like a dome, in steps, a sloping tail, and a pale mudguard over each wheel
    g.add(part('#20242b', 1.9, 0.4, s.wid * 0.84, -0.2, 0.35 + s.body + 0.2, 0));
    g.add(part(paint, 1.5, 0.16, s.wid * 0.76, -0.25, 0.35 + s.body + 0.48, 0));
    g.add(part(paint, 0.9, 0.1, s.wid * 0.6, -0.3, 0.35 + s.body + 0.61, 0));
    g.add(part(paint, 0.6, 0.22, s.wid * 0.7, -s.len / 2 + 0.5, 0.35 + s.body + 0.11, 0));
    for (const z of [-1, 1]) for (const x of [-1, 1]) g.add(part('#efe6c8', 0.95, 0.12, 0.3, x * (s.len / 2 - 0.85), 0.35 + s.body * 0.55, z * (s.wid / 2 + 0.03)));
  } else if (look === 'roadster') {
    // a light open two-seater: a low windscreen, one dark seat well, a roll bar, and a black nose
    g.add(part('#20242b', 0.1, 0.3, s.wid * 0.8, 0.35, 0.35 + s.body + 0.15, 0));
    g.add(part('#2b2f36', 1.0, 0.08, s.wid * 0.7, -0.3, 0.35 + s.body + 0.04, 0));
    g.add(part('#c9ced6', 0.1, 0.34, s.wid * 0.72, -0.9, 0.35 + s.body + 0.17, 0));
    g.add(part('#17181a', 0.5, 0.03, s.wid * 0.9, s.len / 2 - 0.3, 0.35 + s.body + 0.015, 0));
  } else if (look === 'truck') {
    // a rubbish truck: a pale cab in front with its windscreen, a tall grey drum behind it, and the loader at the tail
    g.add(part('#f2f2ee', 1.5, 0.5, s.wid * 0.96, s.len / 2 - 0.8, 0.35 + s.body + 0.25, 0));
    g.add(part('#20242b', 0.1, 0.45, s.wid * 0.86, s.len / 2 - 0.04, 0.35 + s.body + 0.22, 0));
    g.add(part('#8d949c', s.len - 2.6, 0.75, s.wid * 0.9, -0.55, 0.35 + s.body + 0.37, 0));
    g.add(part('#5c626a', 0.7, 0.45, s.wid * 0.98, -s.len / 2 + 0.4, 0.35 + s.body + 0.22, 0));
  } else if (kind === 'van') {
    g.add(part('#20242b', 0.9, 0.5, s.wid * 0.92, s.len / 2 - 0.9, 0.35 + s.body + 0.02, 0));
  } else {
    // a limousine's cab runs most of its length; a coupé has a pale roof
    const cab = look === 'limo' ? s.len - 2.6 : kind === 'sport' ? 1.7 : 2.1;
    g.add(part('#20242b', cab, 0.55, s.wid * 0.86, -0.25, 0.35 + s.body + 0.27, 0));
    g.add(part(look === 'coupe' ? '#efe6c8' : paint, cab - 0.7, 0.06, s.wid * 0.8, -0.25, 0.35 + s.body + 0.57, 0));
  }
  if (kind === 'police') {
    g.add(part('#1d3f8f', 1.5, s.body + 0.02, s.wid + 0.02, 0.1, 0.35 + s.body / 2, 0));
    const red = part('#ff2a2a', 0.3, 0.16, 0.6, -0.25, 0.35 + s.body + 0.68, -0.36, true);
    const blue = part('#2a6bff', 0.3, 0.16, 0.6, -0.25, 0.35 + s.body + 0.68, 0.36, true);
    red.material = (red.material as MeshStandardMaterial).clone();
    blue.material = (blue.material as MeshStandardMaterial).clone();
    lights.push(red, blue);
    g.add(red, blue);
  }
  if (look === 'coupe') for (const z of [-0.28, 0.28]) g.add(part('#efe6c8', s.len * 0.92, 0.02, 0.16, 0, 0.35 + s.body + 0.01, z));
  else if (kind === 'sport') g.add(part('#f5f5f0', s.len * 0.9, 0.02, 0.32, 0, 0.35 + s.body + 0.01, 0));
  // a silver line along a limousine's sides
  if (look === 'limo') for (const z of [-1, 1]) g.add(part('#c9ced6', s.len - 0.5, 0.05, 0.03, 0, 0.35 + s.body * 0.78, z * (s.wid / 2 + 0.01)));
  for (const z of [-1, 1]) {
    g.add(part('#fff6c8', 0.08, 0.18, 0.4, s.len / 2, 0.35 + s.body * 0.6, z * (s.wid / 2 - 0.3), true));
    g.add(part('#c01818', 0.08, 0.18, 0.4, -s.len / 2, 0.35 + s.body * 0.6, z * (s.wid / 2 - 0.3), true));
    for (const x of [-1, 1]) g.add(part('#17181a', 0.7, 0.66, 0.26, x * (s.len / 2 - 0.85), 0.33, z * (s.wid / 2 - 0.05)));
  }
  return { group: g, lights };
}

export interface Controls {
  /** 1 full ahead … -1 brake, then reverse */
  throttle: number;
  /** 1 full left … -1 full right */
  steer: number;
  handbrake: boolean;
}

/** the speed below which a hill never stops a car under power (m/s, about 13 km/h) */
export const CRAWL = 3.6;
/**
 * what is left to climb with below that, besides rolling (m/s², about 1.1 net with the rolling's 0.4). It must
 * be well over 0.6: from a standstill, a speed under 0.02 m/s after a step is taken for standing still.
 */
const CLIMB = 1.5;
/** the least share of a hill's pull that is always felt, so a light touch on the throttle does not cancel it */
const HILL_FLOOR = 0.3;

/** how fast the handbrake swings the car you drive round, at full lock and 6 m/s or more (radians a second) */
export const HANDBRAKE_YAW = 3;

export class Car {
  x = 0;
  y = 0;
  th = 0;
  vx = 0;
  vy = 0;
  hp = 100;
  driver: Driver = 'none';
  path: PathState | null = null;
  /**
   * A tram or train: where its front bogie is on the rails, the square that is in, and where the front
   * has been (newest last), which the back bogie follows (`Game.onRails`).
   */
  rail: { p: PathState; world: World; trail: Array<[number, number]> } | null = null;

  /** A tram or train: the lines its driver's look ahead (`path`) went along, newest last, for its front to follow. */
  ahead: number[] = [];

  /** A tram or train the game holds on its rails: driven by the game, not wrecked. */
  get onRails(): boolean {
    return !!this.rail && this.driver === 'ai' && this.hp > 0;
  }
  readonly controls: Controls = { throttle: 0, steer: 0, handbrake: false };
  readonly spec: Spec;
  readonly mesh: Group;
  readonly lights: Mesh[];
  /** radius of the two circles the car collides as, and how far each sits from the middle */
  readonly r: number;
  readonly a: number;
  /** where along the car its collision circles sit, as shares of `a`: more of them on a long vehicle */
  readonly offs: number[];
  readonly mass: number;
  /** seconds left of waiting at a stop, and the stop last served */
  dwell = 0;
  lastStop = -1;
  /** seconds the driver has wanted to move without moving, and seconds left of backing out */
  stuck = 0;
  backing = 0;
  /** seconds of ignoring what's ahead, to get out of a jam */
  pushy = 0;
  /** seconds a police car has sat far from you without moving */
  stale = 0;
  /** the hardest knock this step (m/s), for sounds, damage and the law */
  knock = 0;
  /** carrying a heavy load: slower away, slower to stop, and held back more by a hill; 1 a full load, 0.5 half as much, 0 none */
  heavy = 0;
  /** how much of a knock becomes damage: 1 for an ordinary car, less for a sturdy one */
  dent = 1;
  gone = false;
  /** how far the car has gone down into water (m) */
  sink = 0;
  /** down in a tunnel (`tunnels.ts`): out of sight, and out of reach of anything up on the ground */
  under = false;
  /** A dispatched employee advances once per frame on the road graph. */
  guided = false;

  constructor(readonly kind: CarKind, readonly colour = PAINT[Math.floor(Math.random() * PAINT.length)], tune?: { top?: number; acc?: number; len?: number }, readonly look: CarLook = '') {
    // a car of its own make: the looks of its kind, with its own top speed, pull and length
    const own = look === 'funicular' ? FUNICULAR : (LOOK_SPECS as Partial<Record<string, Partial<Spec>>>)[look];
    this.spec = tune || own ? { ...SPECS[kind], ...own, ...tune } : SPECS[kind];
    const m = buildMesh(kind, colour, look, this.spec);
    this.mesh = m.group;
    drawnAfterRoads(this.mesh);
    this.lights = m.lights;
    this.r = this.spec.wid / 2 + 0.05;
    this.a = this.spec.len / 2 - this.r;
    this.mass = this.spec.len * this.spec.wid * (kind === 'train' ? 12 : this.spec.len > 7 ? 2 : 1);
    this.offs = this.spec.len > 7 ? [1, 0.5, 0, -0.5, -1] : [1, -1];
  }

  /** A bus given new paint at a garage: it shows `colour`, where a bus otherwise shows the town's yellow. */
  get painted(): boolean {
    return this.look === 'painted';
  }

  get speed(): number {
    return Math.hypot(this.vx, this.vy);
  }

  /** Speed along the car: negative when rolling backwards. */
  get forward(): number {
    return this.vx * Math.cos(this.th) + this.vy * Math.sin(this.th);
  }

  get asleep(): boolean {
    return this.driver === 'none' && this.vx === 0 && this.vy === 0;
  }

  step(dt: number, world: World): void {
    if (this.guided && this.driver === 'staff') {
      world.tunnels?.step(this);
      return;
    }
    const c = this.controls;
    const dead = this.hp <= 0;
    let fx = Math.cos(this.th);
    let fy = Math.sin(this.th);
    const v0 = this.vx * fx + this.vy * fy;
    // steering: the faster, the less the wheels turn (about 2 g sideways at most)
    const maxSteer = Math.min(0.55, Math.atan(57 / Math.max(1, v0 * v0)));
    let yaw = (v0 * Math.tan(c.steer * maxSteer)) / 2.6;
    // the handbrake locks the back wheels: the car you drive swings round on its nose, on past sideways and
    // round, so a handbrake 180 can be done (the owner, 28 November: "180?"). Without it the turn follows the
    // speed along the car, which runs out at sideways, and a slide stopped at about 110°.
    if (c.handbrake && this.driver === 'player') {
      const swing = HANDBRAKE_YAW * c.steer * Math.min(1, Math.hypot(this.vx, this.vy) / 6);
      if (Math.abs(swing) > Math.abs(yaw)) yaw = swing;
    }
    this.th += yaw * dt;
    fx = Math.cos(this.th);
    fy = Math.sin(this.th);
    let vf = this.vx * fx + this.vy * fy;
    let vl = this.vx * fy - this.vy * fx;
    const load = this.heavy;
    const top = this.spec.top * (this.hp < 35 ? 0.7 : 1) * (1 - 0.15 * load);
    const pulls = 1 - 0.28 * load;
    if (c.throttle > 0 && !dead) {
      if (vf < top) vf += this.spec.acc * pulls * c.throttle * dt * (1 - 0.55 * Math.max(0, vf) / top);
    } else if (c.throttle < 0) {
      if (vf > 0.4) vf = Math.max(0, vf + (20 - 7 * load) * c.throttle * dt);
      else if (!dead) vf = Math.max(-8, vf + 6 * c.throttle * dt);
    }
    // hills, for the car you drive: uphill holds it back, downhill carries it, never so much that a
    // hill can't be climbed. Standing still with your foot off, it stays where it is.
    // (a tunnel runs level, whatever the hill above it does)
    if (this.driver === 'player' && !this.under && (Math.abs(vf) > 0.6 || c.throttle !== 0)) {
      const slope = (world.groundY(this.x + fx * 2.5, this.y + fy * 2.5) - world.groundY(this.x - fx * 2.5, this.y - fy * 2.5)) / 5;
      if (Math.abs(slope) > 0.025) {
        let pull = Math.min((21 + 9 * load) * Math.abs(slope), this.spec.acc * (0.62 - 0.02 * load));
        // uphill under power, below a crawl the hill takes less than the engine gives: slow, never stuck.
        // On a touch screen the throttle is how far the stick is pushed, and less in a bend, so without
        // this a steep bend with a heavy load stopped the car (Salvador, 23 November).
        // A light touch still feels the hill: it never takes less than `HILL_FLOOR` of its pull.
        if (slope > 0 && c.throttle > 0 && !dead && vf < CRAWL) {
          const drive = this.spec.acc * pulls * c.throttle * (1 - (0.55 * Math.max(0, vf)) / top);
          pull = Math.min(pull, Math.max(drive - CLIMB, pull * HILL_FLOOR));
        }
        // backing up a hill (facing downhill): the same, with reverse's drive
        if (slope < 0 && c.throttle < 0 && !dead && vf <= 0.4 && vf > -CRAWL) {
          const drive = 6 * -c.throttle;
          pull = Math.min(pull, Math.max(drive - CLIMB, pull * HILL_FLOOR));
        }
        vf -= Math.sign(slope) * pull * dt;
        vf = Math.min(vf, top * 1.3);
      }
    }
    const roll = (c.throttle === 0 || dead ? 2.2 : 0.4) + (c.handbrake ? 9 : 0);
    vf -= vf * 0.12 * dt;
    vf -= Math.sign(vf) * Math.min(Math.abs(vf), roll * dt);
    vl *= Math.exp(-(c.handbrake ? 1.8 : 7.5) * dt);
    if (Math.abs(vf) < 0.02 && Math.abs(vl) < 0.02) {
      vf = 0;
      vl = 0;
    }
    this.vx = fx * vf + fy * vl;
    this.vy = fy * vf - fx * vl;
    const x0 = this.x;
    const y0 = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    // the water's edge is railed for traffic: other drivers bounce off it. The player's car goes in, and sinks.
    // in or out of a tunnel, and kept between its walls; in one, no water and no houses
    const railed = this.driver === 'ai' && (this.kind === 'train' || this.kind === 'tram');
    if (!railed) world.tunnels?.step(this);
    if (this.driver !== 'player' && !this.under && world.inWater(this.x, this.y)) {
      if (!world.inWater(x0, y0)) {
        this.x = x0;
        this.y = y0;
        this.hit(this.speed * 0.5);
        this.vx *= -0.3;
        this.vy *= -0.3;
      }
    }

    // walls: push the two circles out, then stand the car between them again
    const front = { x: this.x + fx * this.a, y: this.y + fy * this.a };
    const rear = { x: this.x - fx * this.a, y: this.y - fy * this.a };
    // a train or tram on its rails goes where they go: into the station hall, under the depot roof
    const hf = railed || this.under ? null : world.solids.push(front, this.r);
    const hr = railed || this.under ? null : world.solids.push(rear, this.r);
    if (hf || hr) {
      this.x = (front.x + rear.x) / 2;
      this.y = (front.y + rear.y) / 2;
      this.th = Math.atan2(front.y - rear.y, front.x - rear.x);
      for (const h of [hf, hr]) {
        if (!h) continue;
        const vn = this.vx * h.nx + this.vy * h.ny;
        if (vn < 0) {
          this.vx -= 1.15 * vn * h.nx;
          this.vy -= 1.15 * vn * h.ny;
          this.hit(-vn);
        }
      }
      this.vx *= 0.99;
      this.vy *= 0.99;
    }
    const edge = world.half - 4;
    if (Math.abs(this.x) > edge) {
      this.x = Math.sign(this.x) * edge;
      this.vx = 0;
    }
    if (Math.abs(this.y) > edge) {
      this.y = Math.sign(this.y) * edge;
      this.vy = 0;
    }
  }

  /** A knock of `dv` m/s: dents above a hard bump. */
  hit(dv: number): void {
    this.knock = Math.max(this.knock, dv);
    // a train takes no harm from what it runs into
    if (dv > 8 && this.kind !== 'train') this.hp = Math.max(0, this.hp - (dv - 8) * 2 * this.dent);
  }

  place(world: World): void {
    // in a tunnel it is out of sight (the game draws its shadow over the ground instead)
    this.mesh.visible = !this.under;
    this.mesh.position.set(this.x, world.groundY(this.x, this.y) - this.sink, -this.y);
    this.mesh.rotation.y = this.th;
    // going down nose first
    this.mesh.rotation.z = this.sink * 0.12;
    // a funicular's car lies along its track, up the hill: drawn level, one end would stand in the hillside and the
    // other over thin air (a car does not, being short and on roads that are seldom that steep)
    if (this.look === 'funicular') {
      const [lift, pitch] = alongSlope(world, this.x, this.y, this.th, this.spec.len);
      this.mesh.position.y += lift;
      // the ground's model is rougher than a track laid up a hill: steeper than any funicular, it is a viaduct or a cutting
      this.mesh.rotation.z = Math.max(-FUNICULAR_PITCH, Math.min(FUNICULAR_PITCH, pitch));
    }
  }
}

/**
 * How a car `len` long at (x, y), facing `th`, lies on the ground along it: how much higher its middle is than the
 * ground just under it (where its ends' ground is higher on average, as in a hollow), and its pitch (radians, nose up).
 * Measured where its wheels are, a little in from its ends.
 */
export function alongSlope(world: Pick<World, 'groundY'>, x: number, y: number, th: number, len: number): [number, number] {
  const a = len * 0.35;
  const c = Math.cos(th) * a;
  const s = Math.sin(th) * a;
  const front = world.groundY(x + c, y + s);
  const back = world.groundY(x - c, y - s);
  return [Math.max(0, (front + back) / 2 - world.groundY(x, y)), Math.atan2(front - back, 2 * a)];
}

/** Two cars that overlap are pushed apart and trade speed along the line between them. */
export function collideCars(p: Car, q: Car): number {
  const reach = p.a + p.r + q.a + q.r;
  if (Math.abs(p.x - q.x) > reach || Math.abs(p.y - q.y) > reach) return 0;
  let impact = 0;
  for (const sp of p.offs) {
    for (const sq of q.offs) {
      const pfx = Math.cos(p.th);
      const pfy = Math.sin(p.th);
      const qfx = Math.cos(q.th);
      const qfy = Math.sin(q.th);
      const dx = q.x + qfx * q.a * sq - (p.x + pfx * p.a * sp);
      const dy = q.y + qfy * q.a * sq - (p.y + pfy * p.a * sp);
      const d = Math.hypot(dx, dy);
      const overlap = p.r + q.r - d;
      if (overlap <= 0 || d < 1e-6) continue;
      const nx = dx / d;
      const ny = dy / d;
      // the heavier one gives way less; a tram or train held on its rails (`Game.onRails`) not at all
      const pFixed = p.onRails && !q.onRails;
      const qFixed = q.onRails && !p.onRails;
      const share = pFixed ? 0 : qFixed ? 1 : q.mass / (p.mass + q.mass);
      const h = overlap / 2;
      p.x -= nx * overlap * share;
      p.y -= ny * overlap * share;
      q.x += nx * overlap * (1 - share);
      q.y += ny * overlap * (1 - share);
      // a push at one end turns the car
      if (!pFixed) p.th += ((pfx * -ny - pfy * -nx) * h * sp * 0.35) / p.a / (p.offs.length > 2 ? 4 : 1);
      if (!qFixed) q.th += ((qfx * ny - qfy * nx) * h * sq * 0.35) / q.a / (q.offs.length > 2 ? 4 : 1);
      const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (rel < 0) {
        // by weight: a knock slows a tram or train a little too, along its rails
        const j = (-1.2 * rel) / (1 / p.mass + 1 / q.mass);
        p.vx -= (j / p.mass) * nx;
        p.vy -= (j / p.mass) * ny;
        q.vx += (j / q.mass) * nx;
        q.vy += (j / q.mass) * ny;
        impact = Math.max(impact, -rel);
      }
    }
  }
  if (impact > 0) {
    p.hit(impact * 0.8);
    q.hit(impact * 0.8);
  }
  return impact;
}
