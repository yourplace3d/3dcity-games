/**
 * The switch of the trial "the haulage opening" (`openingUi.ts`, `docs/opening-build.md`): `?try=haulage` in
 * the address, on a pull request's preview and on a developer's machine only, never in the live game. A second
 * word beside it, `?try=haulage,again`, forgets what the opening remembers as the page opens, so that it can be
 * played twice in one browser. With the switch off the game is as it was.
 */
import { isPreview } from './preview';

export interface OpeningTrial {
  /** the haulage opening takes the first minutes */
  on: boolean;
  /** and begins from its start, whatever this browser has played of it */
  again: boolean;
}

/** What an address asks for; `allowed`: a preview or the dev server. */
export function openingTrial(search: string, allowed: boolean): OpeningTrial {
  if (!allowed) return { on: false, again: false };
  const asked = (new URLSearchParams(search).get('try') ?? '').split(',');
  const on = asked.includes('haulage');
  return { on, again: on && asked.includes('again') };
}

/** Read once, as the page opens, before the address is tidied. */
export const OPENING_TRIAL: OpeningTrial = ((): OpeningTrial => {
  try {
    return openingTrial(location.search, isPreview() || !!import.meta.env.DEV);
  } catch {
    return { on: false, again: false };
  }
})();
