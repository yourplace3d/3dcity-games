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

/**
 * In a state that says so: how far the game's story is (`STORY_KEYS`: the haulage opening's record and the first
 * card's answer, as `gameSlots.ts` names a game's story) is replaced by the state's own, or by nothing. A saved
 * state and a report carry the story since 25 December 2026: until then both left it out, so that a report of a
 * game said nothing of its opening, and a state loaded kept the story of whatever game was there before. What
 * else the trial keeps under `haulage-` (a game put aside, the switch between games) is not a state's.
 */
export const STORY_MARK = 'dev-story-keys';
export const STORY_KEYS = ['haulage-opening', 'haulage-returning'];
const storyKey = (k: string): boolean => STORY_KEYS.includes(k);

type Store = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

/**
 * The keys of the game in a store, for a state or a report. `withCloud`: one's own game, whole, with the keys
 * of saving online and all the trial remembers (`TRIAL_KEYS`). Else without the keys of saving online, and with
 * the game's story (`STORY_MARK`).
 */
export function stateKeys(store: Store, withCloud: boolean): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    if (k && (withCloud ? gameKey(k) || trialKey(k) : (gameKey(k) && !CLOUD_KEYS.includes(k)) || storyKey(k))) out[k] = store.getItem(k) ?? '';
  }
  // one's own game goes back with what the haulage opening's trial knew of it, a game put aside too
  out[withCloud ? TRIAL_KEYS : STORY_MARK] = '1';
  return out;
}

/** A state's keys are put in place of the game's in a store (see `TRIAL_KEYS`, `STORY_MARK`). */
export function applyState(store: Store, keys: Record<string, string>): void {
  const mine = (k: string): boolean => gameKey(k) || (TRIAL_KEYS in keys && trialKey(k)) || (STORY_MARK in keys && storyKey(k));
  for (let i = store.length - 1; i >= 0; i--) {
    const k = store.key(i);
    if (k && mine(k)) store.removeItem(k);
  }
  for (const [k, v] of Object.entries(keys)) if (mine(k) && typeof v === 'string') store.setItem(k, v);
}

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
    applyState(localStorage, JSON.parse(raw) as Record<string, string>);
  }
} catch {
  /* a private window: the game starts as it is */
}
