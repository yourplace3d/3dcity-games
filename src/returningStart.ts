/**
 * Who is here, decided as the page opens (`game/returning.ts`): imported right after `devEarly.ts` and before
 * anything of the game, as the game writes its own keys as soon as a visit is counted or a place starts, and a
 * newcomer would then look like someone from before. With the opening off (`openingTrial.ts`: `?try=classic` on a
 * preview, a build with its map beside the page) nothing is read or written. In the live game every browser is
 * sorted at its first visit after the release, and `?try=again` is not read there: no address clears a record. After
 * `slotsStart.ts`: a change of games is made first, and this record is the one of the game that is played now.
 */
import { clearRecord } from './game/opening';
import { clearReturning, sorted, storeReturning, type Returning } from './game/returning';
import { OPENING_TRIAL } from './openingTrial';

/** Null with the switch off: every question about it is then answered as the game always was. */
let now: Returning | null = null;

export const returning = (): Returning | null => now;

/** Something was answered or shown: kept at once, and true from here on whether it could be kept or not. */
export function note(change: Partial<Omit<Returning, 'v'>>): void {
  if (!now) return;
  now = { ...now, ...change };
  storeReturning(now);
  // "again" in the address has been obeyed: a reload goes on from here, as it does without the word
  const q = new URLSearchParams(location.search);
  const tries = (q.get('try') ?? '').split(',');
  if (!tries.includes('again')) return;
  q.set('try', tries.filter((w) => w !== 'again').join(','));
  history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
}

let code: string | null = null;

/**
 * The game kept here was just replaced by one saved online (`cloud.ts`, `arrive`), and the page starts again. A
 * newer copy of the same game keeps what was answered; for another game its player is sorted anew.
 */
export function gameReplaced(): void {
  if (!now || localStorage.getItem('3da-save-code') === code) return;
  clearRecord();
  clearReturning();
}

if (OPENING_TRIAL.on && typeof localStorage !== 'undefined') {
  if (OPENING_TRIAL.again) {
    clearRecord();
    clearReturning();
  }
  try {
    code = localStorage.getItem('3da-save-code');
    now = sorted((k) => localStorage.getItem(k));
    storeReturning(now);
  } catch {
    // no store at all: nothing says this player was here before
    now = { v: 1, kind: 'new' };
  }
}
