/**
 * The first flat against the clock (the owner, 2 December 2026, after a look at Svrljig Auto Theft, where a
 * week and a thousand dinars are the goal from the first minute). Most visits are over in under five
 * minutes, and a first visit had a goal (the flat, `story.ts` chapter 3) but nothing to hurry for. Now a
 * player without a home sees, under the cash, how long is left of ten minutes of play to own one, and how
 * much of the flat's price they carry.
 *
 * Nothing is lost when the time is up: the line goes and the flat still waits. Made in time, it earns the
 * trophy "Moved in fast", and nothing else: no money changes hands for it.
 *
 * Only play counts (the game running, in a city of the story: not in Where am I? nor on a friend's link),
 * and it is kept in the browser under `3da-movein`, so a page closed and opened again goes on where it was.
 * A player who owned a home before this came is not shown it.
 */

/** the time to own the first flat (s): an estimate, to tune from play */
export const MOVE_IN_S = 600;
const STORE = '3da-movein';

export interface MoveIn {
  /** seconds played towards it */
  s: number;
  /** how it ended: in time, too late, or a home already owned when it began */
  end?: 'made' | 'missed' | 'before';
}

export function readMoveIn(raw: string | null): MoveIn {
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<MoveIn> | null;
    if (!k || typeof k !== 'object') return { s: 0 };
    const s = typeof k.s === 'number' && Number.isFinite(k.s) ? Math.max(0, k.s) : 0;
    return k.end === 'made' || k.end === 'missed' || k.end === 'before' ? { s, end: k.end } : { s };
  } catch {
    return { s: 0 };
  }
}

export function loadMoveIn(): MoveIn {
  try {
    return readMoveIn(localStorage.getItem(STORE));
  } catch {
    return { s: 0 };
  }
}

export function storeMoveIn(m: MoveIn): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ ...m, s: Math.round(m.s * 10) / 10 }));
  } catch {
    /* private window: for this visit only */
  }
}

/** What a step of play brings: nothing new, the flat owned in time, or the time up. */
export type MoveInStep = 'on' | 'made' | 'missed' | null;

/**
 * A step of `dt` seconds of play, with the homes owned now. Returns the new state and what happened: `on`
 * while the clock runs, `made` or `missed` once, and null when it is over (or never began).
 */
export function stepMoveIn(m: MoveIn, dt: number, homes: number): [MoveIn, MoveInStep] {
  if (m.end) return [m, null];
  if (homes > 0) {
    // a home already there before a second was played: this was never on
    if (m.s === 0) return [{ s: 0, end: 'before' }, null];
    return [{ s: m.s, end: 'made' }, 'made'];
  }
  const s = m.s + Math.max(0, dt);
  if (s >= MOVE_IN_S) return [{ s: MOVE_IN_S, end: 'missed' }, 'missed'];
  return [{ s }, 'on'];
}

/** Seconds left on the clock. */
export const moveInLeft = (m: MoveIn): number => Math.max(0, MOVE_IN_S - m.s);
