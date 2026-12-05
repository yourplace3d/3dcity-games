/**
 * The player's own car (the owner, 4 December 2026; `docs/brainstorm-story.md`, section 24, round 8).
 *
 * - "The first car is free it travels with you so it can actually stay with you always which ever home (like
 *   in the real worl if you would move it the next day) whereas the cars you need to park longer it s where
 *   the garage steps in": one car goes where the player goes, for nothing; a garage is for the cars beyond it.
 * - Which car: "Like now, the random car you get or steal". None is chosen and none is special: the car the
 *   player last drove is theirs.
 * - Left in the street at the end of a visit, it stands beside them at the start of the next ("Yes"), if it
 *   was whole. A car wrecked or sunk is gone, and the next visit begins beside a plain car, as a first one does.
 * - A hidden gem is no exception: left for another car it is gone, and nothing warns of it ("No warning").
 *
 * Not the player's own: a car kept in a garage that was taken out (it is in the garage again), and a
 * customer's car. This file holds the rules alone, with no screen; `garageUi.ts` watches the cars.
 *
 * Kept in the browser under `3da-car`, so saving online carries it along.
 */

import type { CarKind, CarLook } from './cars';
import { canKeep, type KeptKind, type Make } from './garage';
import { isSpecial, special } from './specials';

const STORE = '3da-car';

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The car as it was written down; null where there is none, or it cannot be read. */
export function readMyCar(raw: string | null): Make | null {
  try {
    const c = JSON.parse(raw ?? 'null') as Partial<Make> | null;
    if (!c || typeof c !== 'object' || !canKeep(c.kind as CarKind) || typeof c.colour !== 'string' || !/^#[0-9a-f]{6}$/i.test(c.colour)) return null;
    return {
      kind: c.kind as KeptKind,
      colour: c.colour.toLowerCase(),
      ...(num(c.top) && c.top > 0 && c.top < 100 ? { top: c.top } : {}),
      ...(num(c.acc) && c.acc > 0 && c.acc < 50 ? { acc: c.acc } : {}),
      ...(num(c.dent) && c.dent > 0 && c.dent < 10 ? { dent: c.dent } : {}),
      ...(c.painted === true && c.kind === 'bus' ? { painted: true } : {}),
      ...(isSpecial(c.special) && special(c.special).kind === c.kind ? { special: c.special } : {}),
    };
  } catch {
    return null;
  }
}

export function loadMyCar(): Make | null {
  try {
    return readMyCar(localStorage.getItem(STORE));
  } catch {
    return null;
  }
}

export function storeMyCar(make: Make | null): void {
  try {
    if (make) localStorage.setItem(STORE, JSON.stringify({ v: 1, ...make }));
    else localStorage.removeItem(STORE);
  } catch {
    /* private window: for this visit only */
  }
}

export const sameMake = (a: Make | null, b: Make | null): boolean => JSON.stringify(a) === JSON.stringify(b);

/** What is known of the car the player last drove on this visit. */
export interface Driven {
  /** wrecked or sunk */
  lost: boolean;
  /** a kept car taken out of a garage: it is in the garage again */
  kept: boolean;
  /** a customer's car, or the car of a mission not yet won */
  customers: boolean;
  /** the car as a garage would write it down; null for one that cannot be kept (on rails) */
  make: Make | null;
}

/**
 * The player's own car after this moment, from the one written down (`before`) and the car they last drove on
 * this visit (`car`; null where they have driven none yet).
 */
export function myCarNow(before: Make | null, car: Driven | null): Make | null {
  // nothing driven yet: the car they came with still stands where the visit began
  if (!car) return before;
  // someone else's car is not theirs, and says nothing of their own
  if (car.customers) return before;
  if (car.lost || car.kept) return null;
  return car.make;
}

/** How a car is stood in the world from what was written down of it (`Game.place`). */
export function standAs(m: Make): { kind: KeptKind; colour: string; top?: number; acc?: number; dent?: number; len?: number; look: CarLook } {
  if (m.special) {
    const s = special(m.special);
    return { kind: s.kind, colour: s.colour, top: s.top, acc: s.acc, dent: s.dent, len: s.len, look: s.look };
  }
  return { kind: m.kind, colour: m.colour, top: m.top, acc: m.acc, dent: m.dent, look: m.painted ? 'painted' : '' };
}
