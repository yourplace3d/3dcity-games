/**
 * Which of two games this page plays (`gameSlots.ts`), settled before anything reads the store: imported right
 * after `devEarly.ts` and before `returningStart.ts`. In every build, the live game too, since the haulage opening is
 * the game's opening (24 December 2026): "Start fresh" writes down what is wanted and loads the page again, and here
 * is where it is done. A move cut off half-way is ended with or without the opening (`?try=classic` on a preview).
 * A browser in which no game was ever put aside reads two keys here and writes nothing.
 */
import { guard, lastPlace, putAside, settle, SLOT, slotNow, type Outcome } from './gameSlots';
import { OPENING_TRIAL } from './openingTrial';

let outcome: Outcome = 'none';
/** What became of a change of games as this page started. */
export const changed = (): Outcome => outcome;

if (typeof localStorage !== 'undefined') {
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
