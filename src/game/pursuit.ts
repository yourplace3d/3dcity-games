/** The police simulation and the readout share these intervals, in game seconds. */
export const COOL_SECONDS = 13;
export const STOP_SECONDS = 1.3;
export const MAX_HEAT = 4;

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
  return { phase: seen ? 'seen' : 'hidden', level, seconds: seen ? 0 : heat * COOL_SECONDS, fraction: heat / Math.max(level, peak) };
}
