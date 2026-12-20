import type { JobOutcome } from './game/game';

/**
 * How far a new player has come in the first-time tour, from what they have done: the steps are counted
 * (`linkCount.ts`: tour 1 to 4), so that the owner can see where new players leave.
 *
 * 0: a city loaded, the camera down, the first card up ("get in")
 * 1: in a car ("drive to a ring")
 * 2: a package on board ("deliver it")
 * 3: the first delivery made (the last card)
 *
 * Before this (written 13 December 2026) only the step whose card was shown was counted. At Christmas the tree is on
 * the car the player starts beside, so getting in went from the first card straight to the third, and "in a car"
 * was never counted: from 8 December the counts read as if nobody got into the car. Now every step passed on the
 * way is counted, in order.
 */

/** the last step: the first delivery made */
export const LAST_STEP = 3;

/** Time since the first delivery. The frame that delivered the parcel predates the card.
 * Keep long pauses out of its reading time, just as for queued HUD messages. */
export function deliveryCardTime(previousStep: number, elapsed: number, heat: number, dt: number): number {
  if (previousStep !== LAST_STEP) return 0;
  return heat ? elapsed : elapsed + Math.min(dt, 0.25);
}

export interface TourFacts {
  /** in a car now */
  inCar: boolean;
  /** a package on board now */
  job: boolean;
  /** A missing job by itself can also mean a city or mode change. */
  outcome?: JobOutcome;
}

export interface TourMove {
  /** the step the player is at now */
  step: number;
  /** the steps newly reached on the way there, in order */
  reached: number[];
  /** the first package expired before any delivery */
  late: boolean;
}

/** Where the tour goes from `step`, given what the player has done. */
export function tourMove(step: number, f: TourFacts): TourMove {
  const done = [f.inCar, f.job, !f.job];
  const reached: number[] = [];
  let late = false;
  while (step >= 0 && step < LAST_STEP && done[step]) {
    if (step === 2 && f.outcome !== 'delivered') {
      step = 1;
      late = f.outcome === 'late';
      break;
    }
    step++;
    reached.push(step);
  }
  return { step, reached, late };
}
