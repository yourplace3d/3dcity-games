/**
 * Which of two games this page plays (`gameSlots.ts`), settled before anything reads the store: imported right
 * after `devEarly.ts` and before `returningStart.ts`. A move cut off half-way is ended with or without the trial's
 * switch in the address, on the builds that have the trial at all; the live game reads and writes nothing here.
 */
import { guard, lastPlace, putAside, settle, SLOT, slotNow, type Outcome } from './gameSlots';
import { OPENING_TRIAL } from './openingTrial';
import { isPreview } from './preview';

let outcome: Outcome = 'none';
/** What became of a change of games as this page started. */
export const changed = (): Outcome => outcome;

if ((isPreview() || import.meta.env.DEV) && typeof localStorage !== 'undefined') {
  try {
    outcome = settle(localStorage);
    if (outcome === 'done') {
      // a game from zero starts where the old one was; the old one goes on where it was left
      const place = lastPlace(slotNow(localStorage).slot === 'new' && !localStorage.getItem('drive-it-3d') ? putAside(localStorage, 'old') : { 'drive-it-3d': localStorage.getItem('drive-it-3d') ?? '' });
      if (place) history.replaceState(null, '', `${location.pathname}${location.search}#${place}`);
    }
    if (OPENING_TRIAL.on || localStorage.getItem(SLOT) !== null || outcome === 'stuck') guard(outcome);
  } catch {
    /* no store at all: there is one game, and it is not kept */
  }
}
