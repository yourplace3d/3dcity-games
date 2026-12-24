/**
 * The switch of the repair at every pump (`pumpUi.ts`, `docs/pump-repair.md`). Until 24 December 2026 a trial
 * behind `?try=pump`, on a pull request's preview and on a developer's machine only. It comes with the haulage
 * opening, whose fifth drive ends at a pump, and so is on wherever that opening is (`openingTrial.ts`): in every
 * build, with no word in the address, except a build with its map shipped beside the page.
 *
 * Words in the address, read on a preview and on a developer's machine only, never in the live game:
 * - `?try=classic` turns it off with the opening: the game as it was before.
 * - `?try=classic,pump` is the repair alone in the game as it was before, as `?try=pump` was.
 * - `pumpjob` beside either (`?try=pumpjob`, `?try=classic,pump,pumpjob`) allows the repair while a job or an
 *   order is on. That is still a question (the owner, 23 December 2026, on a repair during a job: "Would not
 *   rule this out just yet."), so the live game does not allow it and does not read the word.
 */
import { BAKED } from './geo/mapCache';
import { CLASSIC, testWords, tries } from './openingTrial';

export interface PumpTrial {
  /** pumps repair */
  on: boolean;
  /** and during a job or an order too */
  jobs: boolean;
}

/** What an address gets; `words` and `baked` as in `openingTrial`. */
export function pumpTrial(search: string, words: boolean, baked = false): PumpTrial {
  const asked = words ? tries(search) : [];
  const on = (!baked && !asked.includes(CLASSIC)) || asked.includes('pump');
  return { on, jobs: on && asked.includes('pumpjob') };
}

/** Read once, as the page opens, before the address is tidied. Off where there is no page (the unit tests). */
export const PUMP_TRIAL: PumpTrial = ((): PumpTrial => {
  try {
    return pumpTrial(location.search, testWords(), !!BAKED);
  } catch {
    return { on: false, jobs: false };
  }
})();
