/**
 * The developer console's first step (`src/devConsole.ts`), run before anything else reads the browser's
 * store: it turns the console on or off from the address (`?dev`, `?dev=off`), and puts in place a game
 * state the console asked for just before the page started again. That is done here, not before leaving
 * the old page, as the old page saves its own game as it goes. For a player without the console this
 * reads two keys and does nothing.
 */

import { isPreview } from './preview';

/** Kept in this browser (not under `3da-`, so it is never saved online): the console is on. */
export const DEV_ON = 'dev-console';
/** In this tab only: the game's keys to put in place as the page starts. */
export const DEV_APPLY = 'dev-console-apply';
/** Keys of saving online that a state never carries, so a test state is never sent to a player's save. */
export const CLOUD_KEYS = ['3da-save-code', '3da-save-name', '3da-save-at', '3da-save-dirty', '3da-full-key'];

/**
 * In a state that says so: what the haulage opening's trial remembers (`haulage-…`: its record, the cards' answer,
 * a game put aside) is replaced by the state's own, or by nothing. Any other state leaves it.
 */
export const TRIAL_KEYS = 'dev-trial-keys';
const trialKey = (k: string): boolean => k.startsWith('haulage-');

/** The game's own keys, as saving online gathers them. */
export const gameKey = (k: string): boolean => k.startsWith('3da-') || k === 'drive-it-3d';

export function devOn(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('dev')) localStorage.setItem(DEV_ON, q.get('dev') === 'off' ? '0' : '1');
    const kept = localStorage.getItem(DEV_ON);
    // a pull request's preview starts with it on (the owner, 2 December); `?dev=off` turns it off there too
    return kept === null ? isPreview() : kept === '1';
  } catch {
    return false;
  }
}

try {
  const raw = sessionStorage.getItem(DEV_APPLY);
  if (raw) {
    sessionStorage.removeItem(DEV_APPLY);
    const keys = JSON.parse(raw) as Record<string, string>;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && (gameKey(k) || (TRIAL_KEYS in keys && trialKey(k)))) localStorage.removeItem(k);
    }
    for (const [k, v] of Object.entries(keys)) if ((gameKey(k) || (TRIAL_KEYS in keys && trialKey(k))) && typeof v === 'string') localStorage.setItem(k, v);
  }
} catch {
  /* a private window: the game starts as it is */
}
