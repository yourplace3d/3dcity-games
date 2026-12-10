/**
 * A tunnel's mouth and a subway's stairs, each in a few looks instead of one: the way the rocks are made
 * (`rocks.ts`). A look is put together from a fixed chain of steps, and which one stands where comes from the
 * place on the earth (`hash` on a grid in degrees, as the trees and the rocks), so it is the same on every visit
 * and in the next square.
 *
 * A tunnel's mouth (`roadMesh.ts` builds it):
 *  - its setting: in the open, where the ground rises behind it, the tunnel goes into **rock**: the bank over it
 *    is stone, and blocks of rock (the rocks' own shapes) stand over it and beside it. In a town, and where the
 *    land is flat, the bank stays earth, as it was.
 *  - its opening: square under a lintel, as it was, or under an **arch** (a tube not too wide).
 *  - its face: concrete, as it was, or **stone**, with a lighter coping along its top.
 *
 * A subway's stairs (`subwaySign.ts` builds them): a low wall on three sides, as it was; a **railing** on a kerb;
 * or the wall with a **glass roof** over the deep end.
 *
 * `?try=plain` gives every mouth and every stairwell the one look it had, to compare.
 */

import type { Projector } from '../geo/projection';
import { ROCK_SHAPES, type Rock } from './rocks';
import { hash } from './trees';

export function looksWanted(): boolean {
  try {
    return !(new URLSearchParams(location.search).get('try') ?? '').split(',').includes('plain');
  } catch {
    return true;
  }
}

/** a look is drawn by where the thing stands, on a grid this fine (°, about 50 m): both tubes of a tunnel take the same */
const CELL_DEG = 0.0005;
/** a number from 0 to 1 for a place on the earth */
function roll(proj: Projector, x: number, y: number, salt: number, cell = CELL_DEG): number {
  const { lon, lat } = proj.toLngLat(x, y);
  return hash(Math.floor(lon / cell), Math.floor(lat / cell), salt);
}

// ---------------------------------------------------------------------------------------------- a tunnel's mouth

/** A mouth as `roadMesh.ts` has it: its face at (x, y), the tunnel going in along (hx, hy), `half` its half width. */
export interface Mouth {
  x: number;
  y: number;
  hx: number;
  hy: number;
  half: number;
}

export interface PortalLook {
  /** into rock: a bank of stone, with blocks of rock over and beside it (else a bank of earth) */
  rock: boolean;
  /** the opening under an arch (else under a lintel) */
  arch: boolean;
  /** a face of stone with a coping (else of concrete) */
  stone: boolean;
}

export const PLAIN_PORTAL: PortalLook = { rock: false, arch: false, stone: false };

/** What a mouth's look needs to know about the square. */
export interface PortalSite {
  proj: Projector;
  /** half the square's width (m): what is built beyond it is not known */
  half: number;
  /** the game's ground (m) */
  ground(x: number, y: number): number;
  /** where the ground was calmed as a town's (`ground.ts`) */
  builtUp(x: number, y: number): boolean;
}

/** an arch spans no more than this (m, half): wider, and several tubes share the face */
const ARCH_HALF = 6.5;
/**
 * the ground must rise this much (m) within `RISE_IN` behind the face for the tunnel to go into rock: a hillside.
 * A town's tunnel under a park or a river dips into flat ground, which rises a metre or two behind its mouth.
 */
const RISE_M = 3.5;
const RISE_IN = 24;
const P_ARCH = 0.45;
const P_STONE = 0.4;
/** into rock, a face is of stone more often: cut from what was blasted out */
const P_STONE_ROCK = 0.65;

/** The look of the mouth at a place. */
export function portalLook(m: Mouth, site: PortalSite): PortalLook {
  const { x, y, hx, hy, half } = m;
  const [nx, ny] = [-hy, hx];
  // a town's: built-up ground anywhere within 40 m of the face (so no house within 160 m: `ground.ts`); at the
  // square's edge that is not known, and the mouth stays as it was
  let town = Math.max(Math.abs(x), Math.abs(y)) > site.half - 60;
  for (let c = -40; c <= 40 && !town; c += 20) for (let o = -40; o <= 40 && !town; o += 20) town = site.builtUp(x + hx * c + nx * o, y + hy * c + ny * o);
  // or more than three tenths of the ground within 300 m (a lone house in the mountains takes up one tenth)
  if (!town) {
    let [built, all] = [0, 0];
    for (let c = -300; c <= 300; c += 50)
      for (let o = -300; o <= 300; o += 50) {
        if (Math.max(Math.abs(x + c), Math.abs(y + o)) > site.half) continue;
        all++;
        if (site.builtUp(x + c, y + o)) built++;
      }
    town = built > all * 0.3;
  }
  const road = site.ground(x, y);
  let rise = 0;
  for (const c of [RISE_IN / 3, (RISE_IN * 2) / 3, RISE_IN]) for (const o of [-half, 0, half]) rise = Math.max(rise, site.ground(x + hx * c + nx * o, y + hy * c + ny * o) - road);
  const rock = !town && rise >= RISE_M;
  return {
    rock,
    arch: half <= ARCH_HALF && roll(site.proj, x, y, 71) < P_ARCH,
    stone: roll(site.proj, x, y, 72) < (rock ? P_STONE_ROCK : P_STONE),
  };
}

/** What the rocks at a mouth must keep off. */
export interface PortalRockSite extends PortalSite {
  onRoad(x: number, y: number): boolean;
  /** in a building, in water, on a deck */
  blocked(x: number, y: number): boolean;
}

/**
 * The blocks of rock at a mouth that goes into rock: one or two either side of its face, beyond the pillars, and
 * two or three over the tunnel behind it. None in front of the face, on another road, in a house or in water.
 * They are rocks as any (`rockMesh`): solid, under snow at Christmas, and a tree gives way to one.
 */
export function portalRocks(mouths: Mouth[], site: PortalRockSite): Rock[] {
  const out: Rock[] = [];
  for (const m of mouths) {
    if (!portalLook(m, site).rock) continue;
    const { x, y, hx, hy, half } = m;
    const [nx, ny] = [-hy, hx];
    const way = Math.atan2(hy, hx);
    let k = 0;
    const r = () => roll(site.proj, x, y, 80 + k++);
    const put = (c: number, o: number, w: number, tall: number, turn: number) => {
      const [px, py] = [x + hx * c + nx * o, y + hy * c + ny * o];
      const [shape, tone, pick] = [Math.floor(r() * ROCK_SHAPES), r(), r()];
      if (site.onRoad(px, py) || site.blocked(px, py) || site.builtUp(px, py)) return;
      out.push({ x: px, y: py, kind: 'block', shape, w, tall, turn, tone, wet: false, shade: 0, pick: pick * 0.2 });
    };
    // beside the face: the long side along the tunnel, the inner edge at the pillar
    for (const s of [-1, 1]) {
      const w = 6 + r() * 3;
      put(2 + r() * 2, s * (half + 1.6 + w * 0.3), w, 1 + r() * 0.3, way + (r() - 0.5) * 0.5);
      // a second, further in and further out, where the first is small
      const w2 = 5 + r() * 3;
      if (r() < 0.6) put(8 + r() * 4, s * (half + 1 + w2 * 0.3 + r() * 2), w2, 0.9 + r() * 0.3, way + (r() - 0.5) * 0.9);
    }
    // over the tunnel, behind the face: across it, tall enough to stand out of the bank
    const n = half > 5 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const w = Math.min(12, 7 + r() * 3 + half * 0.3);
      const o = ((i / (n - 1)) * 2 - 1) * half * 0.7 + (r() - 0.5) * 1.5;
      put(5.5 + r() * 3 + (i % 2) * 2.5, o, w, 1.15 + r() * 0.25, way + Math.PI / 2 + (r() - 0.5) * 0.6);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------- a subway's stairs

export type EntranceStyle = 'wall' | 'rail' | 'roof';

/** The look of the stairs at a place: a wall for four in ten, a railing for a third, a glass roof for the rest. */
export function entranceStyle(proj: Projector, x: number, y: number): EntranceStyle {
  // by the stairs' own spot, on a finer grid: two sets of stairs at one crossing may differ, as they do
  const v = roll(proj, x, y, 91, 0.0001);
  return v < 0.4 ? 'wall' : v < 0.74 ? 'rail' : 'roof';
}
