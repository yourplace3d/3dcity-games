import { describe, expect, it } from 'vitest';
import { LAST_STEP, deliveryCardTime, tourMove, type TourFacts } from '../src/tourSteps';

const facts = (f: Partial<TourFacts> = {}): TourFacts => ({ inCar: false, job: false, ...f });

/** What is counted over a visit: each step reached once, and the first package lost once, as the game counts them. */
function counted(visit: TourFacts[], from = 0): string[] {
  const out: string[] = [];
  const once = (w: string) => void (out.includes(w) || out.push(w));
  let step = from;
  for (const f of visit) {
    const m = tourMove(step, f);
    for (const n of m.reached) once(String(n + 1));
    if (m.late) once('late');
    step = m.step;
  }
  return out;
}

describe("the tour's steps, as counted", () => {
  it('keeps the first delivery confirmation readable through a slow frame or police lights', () => {
    expect(deliveryCardTime(2, 0, 0, 5)).toBe(0);
    expect(deliveryCardTime(LAST_STEP, 1, 0, 5)).toBe(1.25);
    expect(deliveryCardTime(LAST_STEP, 1, 1, 0.1)).toBe(1);
    expect(deliveryCardTime(LAST_STEP, 1, 0, 0.1)).toBeCloseTo(1.1);
  });
  it('a plain run: in a car, a package on board, the first delivery, one after the other', () => {
    expect(tourMove(0, facts())).toEqual({ step: 0, reached: [], late: false });
    expect(tourMove(0, facts({ inCar: true }))).toEqual({ step: 1, reached: [1], late: false });
    expect(tourMove(1, facts({ inCar: true, job: true }))).toEqual({ step: 2, reached: [2], late: false });
    expect(tourMove(2, facts({ inCar: true, job: false, outcome: 'delivered' }))).toEqual({ step: LAST_STEP, reached: [3], late: false });
    expect(counted([facts(), facts({ inCar: true }), facts({ inCar: true, job: true }), facts({ inCar: true, outcome: 'delivered' })])).toEqual(['2', '3', '4']);
  });

  it('at Christmas the tree is on board the moment the player is in the car: "in a car" is counted all the same', () => {
    // before, only the card shown was counted, and at Christmas the second card never is
    expect(tourMove(0, facts({ inCar: true, job: true }))).toEqual({ step: 2, reached: [1, 2], late: false });
    expect(counted([facts(), facts({ inCar: true, job: true }), facts({ inCar: true, outcome: 'delivered' })])).toEqual(['2', '3', '4']);
  });

  it('the first package ran out of time: back to fetching one, counted once, and its steps are not counted twice', () => {
    expect(tourMove(2, facts({ inCar: true, job: false, outcome: 'late' }))).toEqual({ step: 1, reached: [], late: true });
    const visit = [
      facts({ inCar: true }),
      facts({ inCar: true, job: true }),
      // the clock ran out
      facts({ inCar: true, outcome: 'late' }),
      facts({ inCar: true, job: true }),
      // and again
      facts({ inCar: true, outcome: 'late' }),
      facts({ inCar: true, job: true }),
      facts({ inCar: true, outcome: 'delivered' }),
    ];
    expect(counted(visit)).toEqual(['2', '3', 'late', '4']);
  });

  it('the tour skipped at the first card: what the player goes on to do is still counted', () => {
    // skipped on foot, then: in a car, a package, a delivery
    expect(counted([facts({ inCar: true }), facts({ inCar: true, job: true }), facts({ inCar: true, outcome: 'delivered' })], 0)).toEqual(['2', '3', '4']);
    // skipped with the package on board: the delivery is still counted
    expect(counted([facts({ inCar: true, job: true }), facts({ inCar: true, outcome: 'delivered' })], 2)).toEqual(['4']);
  });

  it.each(['caught', 'offence', 'wrecked', 'dropped', 'dented', undefined] as const)('retries after %s without claiming a timeout or delivery', (outcome) => {
    expect(tourMove(2, facts({ outcome }))).toEqual({ step: 1, reached: [], late: false });
    expect(counted([facts({ outcome }), facts({ inCar: true, job: true }), facts({ outcome: 'delivered' })], 2)).toEqual(['3', '4']);
  });

  it('nothing moves once the first delivery is made, or with no tour at all', () => {
    expect(tourMove(LAST_STEP, facts({ inCar: true }))).toEqual({ step: LAST_STEP, reached: [], late: false });
    expect(tourMove(-1, facts({ inCar: true, job: true }))).toEqual({ step: -1, reached: [], late: false });
  });

  it('out of the car with the package on board, the step stays: the delivery is what comes next', () => {
    expect(tourMove(2, facts({ inCar: false, job: true }))).toEqual({ step: 2, reached: [], late: false });
  });
});
