/** The police simulation and the readout share these intervals, in game seconds. */
export const COOL_SECONDS = 13;
export const STOP_SECONDS = 1.3;
export const MAX_HEAT = 4;

/**
 * One star is a light chase (the owner, 19 December 2026: "Level 1 must be almost as nothing happened: they will
 * follow you when they see you or try to stop you when you drive towards them, that's it"). The chase that one
 * star was until then starts at two. With one star the police cool off in this many seconds out of their sight,
 * and in this many while a patrol car still has you in view: they give up.
 */
export const LIGHT_COOL_SECONDS = 5;
export const LIGHT_SEEN_COOL_SECONDS = 20;

/** Whether a chase at this heat is the light one: a single star. */
export const oneStar = (heat: number): boolean => heat > 0 && heat <= 1;

/**
 * The heat after `dt` seconds: above one star it cools only out of the police's sight, a star in `COOL_SECONDS`;
 * the last star goes in `LIGHT_COOL_SECONDS` out of sight, or `LIGHT_SEEN_COOL_SECONDS` in it. Exact over a long
 * step that crosses from two stars into one.
 */
export function cooled(heat: number, dt: number, seen: boolean): number {
  if (heat > 1) {
    if (seen) return heat;
    const toOne = (heat - 1) * COOL_SECONDS;
    if (dt <= toOne) return heat - dt / COOL_SECONDS;
    dt -= toOne;
    heat = 1;
  }
  return Math.max(0, heat - dt / (seen ? LIGHT_SEEN_COOL_SECONDS : LIGHT_COOL_SECONDS));
}

/** Seconds out of sight until the police give up, at this heat. */
export function coolSeconds(heat: number): number {
  return Math.max(0, heat - 1) * COOL_SECONDS + Math.min(1, Math.max(0, heat)) * LIGHT_COOL_SECONDS;
}

/** Patrol cars sent in at this heat besides those already about: none for one star, then one more a star. */
export const sentFor = (heat: number): number => Math.max(0, Math.ceil(heat) - 1);

export type Pursuit = {
  phase: 'wrong' | 'warning' | 'seen' | 'hidden' | 'stopping';
  level: number;
  /** Time left under the current conditions. A new sighting suspends the escape clock. */
  seconds: number;
  fraction: number;
};

/** Read the same information as the police update, without a second search for patrol cars. */
export function pursuit({ heat, peak, soft, wrong, seen, stopping, stopped }: {
  heat: number; peak: number; soft: boolean; wrong: boolean; seen: boolean; stopping: boolean; stopped: number;
}): Pursuit {
  if (soft) return { phase: wrong ? 'wrong' : 'warning', level: 0, seconds: 0, fraction: heat };
  const level = Math.ceil(heat);
  if (stopping) {
    return { phase: 'stopping', level, seconds: Math.max(0, STOP_SECONDS - stopped), fraction: stopped / STOP_SECONDS };
  }
  return { phase: seen ? 'seen' : 'hidden', level, seconds: seen ? 0 : coolSeconds(heat), fraction: heat / Math.max(level, peak) };
}
