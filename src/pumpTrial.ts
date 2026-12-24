/**
 * The switch of the trial "a repair at every pump" (`pumpUi.ts`, `docs/pump-repair.md`): `?try=pump` in the
 * address, on a pull request's preview and on a developer's machine only, never in the live game. A second
 * word beside it, `?try=pump,pumpjob`, allows the repair while a job or an order is on (the owner, 23 December
 * 2026, on a repair during a job: "Would not rule this out just yet."). With the switch off the game is as it
 * was.
 */
import { isPreview } from './preview';

export interface PumpTrial {
  /** pumps repair */
  on: boolean;
  /** and during a job or an order too */
  jobs: boolean;
}

/** What an address asks for; `allowed`: a preview or the dev server. */
export function pumpTrial(search: string, allowed: boolean): PumpTrial {
  if (!allowed) return { on: false, jobs: false };
  const asked = (new URLSearchParams(search).get('try') ?? '').split(',');
  const on = asked.includes('pump');
  return { on, jobs: on && asked.includes('pumpjob') };
}

/** Read once, as the page opens, before the address is tidied. */
export const PUMP_TRIAL: PumpTrial = ((): PumpTrial => {
  try {
    return pumpTrial(location.search, isPreview() || !!import.meta.env.DEV);
  } catch {
    return { on: false, jobs: false };
  }
})();
