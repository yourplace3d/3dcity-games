/**
 * The switch of the haulage opening (`openingUi.ts`, `docs/opening-build.md`). Until 24 December 2026 it was a
 * trial behind `?try=haulage`, on a pull request's preview and on a developer's machine only. Since the owner
 * decided that it replaces the opening there was ("1-3 yes", 24 December 2026, to "Should this go live?") it is
 * the game's opening: on in every build, with no word in the address, except a build with its map shipped
 * beside the page (`BAKED`, `geo/mapCache.ts`), which keeps the game as it was.
 *
 * Words in the address, read on a pull request's preview and on a developer's machine only, never in the live
 * game:
 * - `?try=classic` turns it off: the game as it was before, for checks and for comparison (also `pumpTrial.ts`).
 * - `?try=again` forgets what the opening remembers as the page opens, so that it can be played twice in one
 *   browser. The live game never reads it: a player's record is not cleared by an address.
 * - `?try=haulage`, the trial's old word, is still taken and changes nothing: old links to a preview go on working.
 */
import { BAKED } from './geo/mapCache';
import { isPreview } from './preview';

/** The word that turns the opening off, where words are read. */
export const CLASSIC = 'classic';

export interface OpeningTrial {
  /** the haulage opening takes the first minutes */
  on: boolean;
  /** and begins from its start, whatever this browser has played of it */
  again: boolean;
}

/** The words after `try=` in an address. */
export const tries = (search: string): string[] => (new URLSearchParams(search).get('try') ?? '').split(',');

/** Whether this build reads test words from the address at all: a preview or the dev server, never the live game. */
export const testWords = (): boolean => isPreview() || !!import.meta.env.DEV;

/**
 * What an address gets. `words`: this build reads test words (a preview or the dev server); `baked`: a build with
 * its map shipped beside the page.
 */
export function openingTrial(search: string, words: boolean, baked = false): OpeningTrial {
  const asked = words ? tries(search) : [];
  const on = !baked && !asked.includes(CLASSIC);
  return { on, again: on && asked.includes('again') };
}

/** Read once, as the page opens, before the address is tidied. Off where there is no page (the unit tests). */
export const OPENING_TRIAL: OpeningTrial = ((): OpeningTrial => {
  try {
    return openingTrial(location.search, testWords(), !!BAKED);
  } catch {
    return { on: false, again: false };
  }
})();
