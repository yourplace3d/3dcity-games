/**
 * Repairs, without a screen: the one the player's own garage does for nothing (`garageUi.ts`), and the one
 * every pump sells (`pumpUi.ts`; the owner, 23 December 2026: "Every pump as a rule", "pumps do not repair
 * for free i just meant every pump can do the job", "repair costs 40", "Short of cash it is refused", "The
 * first repair is free as part of the story"). The pump's repair comes with the haulage opening
 * (`pumpTrial.ts`: on with no word in the address since 24 December 2026). Notes: `docs/pump-repair.md`.
 */

/** what a repair at a pump costs, whatever is broken (the owner, 23 December 2026: "repair costs 40") */
export const PUMP_PRICE = 40;
/** how near the road spot beside a pump, or its symbol, counts as "at the pump" for a repair (m): as the garage's symbol */
export const PUMP_M = 14;
/**
 * Standing: slower than this (m/s) for `PUMP_WAIT` seconds on end. The garage's 1.2 m/s with no wait let the
 * card come up over a car still rolling past, and the pump's spot is on the road itself: a trial's numbers.
 */
export const PUMP_STOP = 0.5;
export const PUMP_WAIT = 0.5;

/** Make a car whole. Whether it did: false where nothing was broken. */
export function makeWhole(car: { hp: number }): boolean {
  if (car.hp >= 100) return false;
  car.hp = 100;
  return true;
}

/** What a pump has to go by, as plain values. */
export interface PumpCase {
  /** the trial's switch (`?try=pump`) */
  on: boolean;
  /** its second word (`pumpjob`): a repair while a job or an order is on */
  jobs: boolean;
  /** in a car, within `PUMP_M` of a pump (`Game.pumpHere`) */
  atPump: boolean;
  /** slower than `PUMP_STOP` for `PUMP_WAIT` seconds */
  stopped: boolean;
  /** the condition of the car driven, 100 down to 0; null on foot */
  hp: number | null;
  /** a card, a menu or a map is up, the tour, a guessed city, a friend's run, the game held, the arrival, a doorbell, a search, a chase, a party, a recovery */
  busy: boolean;
  /** a job or an order is on */
  job: boolean;
  /** a customer's car: the garage's, on its delivery or left on the street, or the car found and just handed back. Never repaired here */
  customer: boolean;
  /** this car has had its answer at this stop: not again until the pump is left */
  asked: boolean;
  /** the story's first repair, which costs nothing, is still to be had */
  free: boolean;
  /** what the player can spend here */
  cash: number;
}

/**
 * What the pump does now: `nothing`; `offer` the repair on a card; `short`, say that the money does not
 * reach, and take nothing; `free`, the story's first repair.
 */
export function pumpDoes(c: PumpCase): 'nothing' | 'offer' | 'short' | 'free' {
  if (!c.on || !c.atPump || !c.stopped || c.asked || c.busy || c.customer) return 'nothing';
  // a wreck is past repair, and a whole car needs none
  if (c.hp === null || c.hp <= 0 || c.hp >= 100) return 'nothing';
  if (c.job && !c.jobs) return 'nothing';
  if (c.free) return 'free';
  return c.cash >= PUMP_PRICE ? 'offer' : 'short';
}
