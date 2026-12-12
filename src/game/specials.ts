/**
 * Special cars, and the garage's own job that brings them: the car delivery (the owner, 28 November 2026:
 * "one more mission where the clean run is not a clean one by the police but a nice car which is not
 * allowed to have a dent during the mission. Maybe that's how we could also introduce some special cars").
 * The rules alone, with no screen: `garageUi.ts` offers the job, `game.ts` plays it (`Game.startCare`).
 *
 * - A garage hands out its own kind of job, as each station does: a car that looks like no other stands
 *   there, the player drives it to its owner, and a new dent on the way ends the job.
 * - There is no clock: the care is the test. (A clock at the higher levels is for later.)
 * - Each delivery done well is one level up, to `CARE_TOP`: the way gets longer and the pay a little
 *   better, never above what a job pays. Failing loses nothing, and the level stays.
 * - A special car delivered without a dent is for sale at the garages from then on: driven first, bought
 *   after. Bought, it takes one of the city's spots like any kept car.
 * - No makes and no names of real cars: plain words, and looks built from boxes like every car.
 */

import type { CarLook } from './cars';
import { JOB_MAX } from './services';

/** a hidden gem: a car that driving skill opens and its own mission wins (below) */
export type GemId = 'round' | 'truck' | 'roadster';
export type SpecialId = 'convertible' | 'coupe' | 'limo' | GemId;

export interface Special {
  id: SpecialId;
  /** the kind of car it drives as */
  kind: 'sedan' | 'sport' | 'van';
  look: Exclude<CarLook, '' | 'painted' | 'funicular'>;
  colour: string;
  /** top speed (m/s) and pull (m/s²) */
  top: number;
  acc: number;
  /** how much of a knock becomes damage: above 1, it dents more easily than an ordinary car */
  dent: number;
  /** its length (m), where it is not its kind's */
  len?: number;
  /** the level of the job from which it is among the cars to deliver */
  from: number;
  /** what it costs at the garage once delivered (estimates, to tune from play) */
  price: number;
}

export const SPECIALS: Special[] = [
  // slow, and the one that dents most easily: the gentlest drive, the hardest to keep whole
  { id: 'convertible', kind: 'sedan', look: 'convertible', colour: '#efe6c8', top: 24, acc: 7, dent: 1.6, from: 0, price: 2000 },
  // long: slow round a corner, and its tail swings wide
  { id: 'limo', kind: 'sedan', look: 'limo', colour: '#1b1d21', top: 26, acc: 6.5, dent: 1.2, len: 6.2, from: 2, price: 3000 },
  // the fastest car in the game, which is its own temptation
  { id: 'coupe', kind: 'sport', look: 'coupe', colour: '#1f4d3a', top: 42, acc: 13, dent: 1.2, from: 4, price: 4000 },
];

/**
 * Hidden gems (the owner, 28 and 29 November 2026: "Driving skills which in future will open up different
 * vehicles hidden gems"). A gem is not bought and not sold. A level of driving skill opens its mission at a
 * garage of the player's own; the mission is driven in the gem and is the work that car is made for; passing
 * it wins the car. Won, it has to be driven to the garage and parked: "if not put in the garage it s also
 * gone again", and "lost is lost for now". A mission that failed can be tried again.
 *
 * The first ones are humble, not racing cars ("some gems more unpopular with racing at the beginning"). The
 * ladder the owner agreed to has seven; they are built one at a time, and this list holds those built.
 */
export interface Gem extends Special {
  id: GemId;
  /** the level of driving skill that opens its mission, as the player reads it (the first level is 1) */
  level: number;
  /**
   * its mission, the work the car is made for, never with a dent (the numbers are estimates):
   * `near`, so many near misses on the way to the ring; `stops`, a round of so many rings, stopped at each;
   * `clock`, to the ring against a clock, `n` being the pace the way by road has to be driven at (m/s)
   */
  task: GemTask;
  /** how far the ring is, or the first of a round, as the crow flies (m, from, to) */
  way: [number, number];
}

export interface GemTask {
  what: 'near' | 'stops' | 'clock';
  n: number;
}

/** The clock of a gem's mission over `metres` of road at a pace of `pace` m/s: a few seconds to get going, then the way. */
export const gemClock = (metres: number, pace: number): number => Math.round(8 + metres / pace);

/** how far it is from one stop of a round to the next, as the crow flies (m, from, to) */
export const STOP_WAY: [number, number] = [150, 350];

export const GEMS: Gem[] = [
  // small and slow: its mission is the squeeze through traffic, which a small car is made for
  { id: 'round', kind: 'sedan', look: 'round', colour: '#9cc3d5', top: 21, acc: 6, dent: 1, len: 3.7, from: Infinity, price: 0, level: 3, task: { what: 'near', n: 5 }, way: [700, 1100] },
  // heavy and slow, and long for a street: its mission is its round, a bin at each stop, nothing touched
  { id: 'truck', kind: 'van', look: 'truck', colour: '#d9782d', top: 16, acc: 4, dent: 1, len: 6.9, from: Infinity, price: 0, level: 6, task: { what: 'stops', n: 5 }, way: [200, 400] },
  // the teaser (the owner, 29 November: "as a teaser bring in a fast car which is destroyed easily as number 3
  // already"): light and quick, a taste of speed among the humble ones, and a knock does it two and a half
  // times the harm it does a car
  { id: 'roadster', kind: 'sport', look: 'roadster', colour: '#e8c21a', top: 40, acc: 12, dent: 2.5, from: Infinity, price: 0, level: 9, task: { what: 'clock', n: 12 }, way: [900, 1400] },
];

const ALL: Special[] = [...SPECIALS, ...GEMS];
const IDS = ALL.map((s) => s.id);
export const isSpecial = (v: unknown): v is SpecialId => typeof v === 'string' && (IDS as string[]).includes(v);
export const special = (id: SpecialId): Special => ALL.find((s) => s.id === id)!;
export const isGem = (v: unknown): v is GemId => typeof v === 'string' && GEMS.some((g) => g.id === v);
export const gem = (id: GemId): Gem => GEMS.find((g) => g.id === id)!;
/** Whether a gem's mission is open at this level of driving skill (as the player reads it, from 1). */
export const gemOpen = (id: GemId, level: number): boolean => level >= gem(id).level;

/** the highest level of the job: from here on only the car, the place and the way change */
export const CARE_TOP = 8;

/** The level of the job after `done` deliveries done well. */
export const careLevel = (done: number): number => Math.max(0, Math.min(CARE_TOP, Math.floor(done)));

/** How far the owner lives, as the crow flies (m, from, to): a little further at each level. */
export function careWay(level: number): [number, number] {
  const l = careLevel(level);
  return [450 + l * 80, 800 + l * 100];
}

/** What a delivery pays: $15 more at each level ($215, $230, …), and never more than a job pays. */
export const carePay = (level: number): number => Math.min(JOB_MAX, 200 + careLevel(level) * 15);

/**
 * The car to deliver at a level: of those that have come in by then, one not yet delivered comes first (the
 * owner, 29 November: "Yes"), so a new car is seen when it comes in; after that, chance.
 */
export function careCar(level: number, shown: readonly SpecialId[] = [], rand = Math.random): Special {
  const open = SPECIALS.filter((s) => s.from <= careLevel(level));
  const fresh = open.find((s) => !shown.includes(s.id));
  return fresh ?? open[Math.min(open.length - 1, Math.floor(rand() * open.length))];
}

/** What a special car sells for, once bought and kept: two fifths of its price. A gem is not sold. */
export const resale = (id: SpecialId): number => Math.round((special(id).price * 0.4) / 10) * 10;
