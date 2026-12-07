/**
 * The doorbell (the owner, 6 December 2026): someone rings at one of the player's homes, and a mission that
 * fits begins at its door. "You need to be rung... someone waiting at your door. You drive there, the message is
 * there. It's an additional mission step": an opening for the missions that start with someone coming to you,
 * never a step after one.
 *
 * - The bell is a symbol that pops up over the game, with a chime. It may ring while anything else is on (a
 *   run, a package on board): nothing starts until the player is at the door ("it really only starts when
 *   driven home").
 * - Tapping it is the pre-mission: whatever was on is put down, and from that moment the arrow leads to the
 *   door and nowhere else (the owner: "Important that we tie the arrow to it from the moment the reminder is
 *   clicked"). Driving there without tapping does the same.
 * - At the door the callers stand in a ring. Stopped there, their message comes on their own paper, and then
 *   the mission's card.
 *
 * Who rings, for now: the tenants of a home whose dispute begins (they want to talk), and friends, for a
 * party (from the story's chapter 6, once a day while a party still pays its home points).
 *
 * Kept in the browser under `3da-bell`, so saving online carries it along.
 */

const STORE = '3da-bell';

/** who rings: a home's tenants (their dispute's talk), or friends (a party) */
export type Caller = 'tenants' | 'friends';

/** seconds of play on a visit before the friends may ring: after the place's name, the rent and a first delivery */
export const FRIENDS_AFTER_S = 150;
/** seconds of play on a visit before a bell that still waits rings again */
export const AGAIN_AFTER_S = 8;
/** at the door: stopped in the car this near it (m), or on foot this near */
export const DOOR_CAR_M = 30;
export const DOOR_FOOT_M = 5;
/** stopped in the car this near (m), but further than `DOOR_CAR_M`: a word to get out and walk to the door */
export const DOOR_WALK_M = 75;
/** stopped: slower than this (m/s) */
export const STOPPED = 1.5;
/** the bell shows while its door is this near (m): in the home's town, not in another one */
export const TOWN_M = 6000;
/** the player has left the door, and coming back to it counts as arriving again (m) */
export const LEFT_M = 40;

export interface Ring {
  who: Caller;
  /** the home, as `homeKey` names it */
  home: string;
  /** the day it rang (YYYY-MM-DD, as `dayOf` gives it) */
  day: string;
  /** the door, where the callers stand: kept once found, so the arrow can lead there from the next part of town too */
  door?: { lat: number; lon: number };
  /** the bell was tapped: the arrow leads to the door, and whatever was on was put down */
  answered?: boolean;
  /** the day they were met at the door and put off ("Not now"): the bell is quiet until the next day */
  met?: string;
}

export interface Bell {
  ring: Ring | null;
  /** the last day the friends rang */
  friends: string;
}

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isCoord = (v: unknown, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= max;

export function readBell(raw: string | null): Bell {
  const none: Bell = { ring: null, friends: '' };
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<Bell> | null;
    if (!k || typeof k !== 'object') return none;
    const r = k.ring as Partial<Ring> | null | undefined;
    let ring: Ring | null = null;
    if (r && typeof r === 'object' && (r.who === 'tenants' || r.who === 'friends') && typeof r.home === 'string' && r.home && isDay(r.day)) {
      ring = { who: r.who, home: r.home, day: r.day };
      if (r.door && isCoord(r.door.lat, 90) && isCoord(r.door.lon, 180)) ring.door = { lat: r.door.lat, lon: r.door.lon };
      if (r.answered === true) ring.answered = true;
      if (isDay(r.met)) ring.met = r.met;
    }
    return { ring, friends: isDay(k.friends) ? k.friends : '' };
  } catch {
    return none;
  }
}

export function loadBell(): Bell {
  try {
    return readBell(localStorage.getItem(STORE));
  } catch {
    return readBell(null);
  }
}

export function storeBell(b: Bell): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: 1, ...b }));
  } catch {
    /* private window: for this visit only */
  }
}

/** Whether the bell shows: someone rang, and was not put off today. */
export function rings(r: Ring | null, today: string): boolean {
  return !!r && r.met !== today;
}

/** Whether a ring is over by itself: the friends came for one evening, and go home at the end of the day. */
export function lapsed(r: Ring, today: string): boolean {
  return r.who === 'friends' && r.day !== today;
}

export interface FriendsNow {
  /** today (YYYY-MM-DD) */
  today: string;
  /** seconds played on this visit */
  playedS: number;
  /** deliveries made on this visit */
  deliveredHere: number;
  /** the story has come to its chapter 6, the housewarming, where the friends first come round */
  chapter: boolean;
  /** a party today would still pay its home points */
  pays: boolean;
  /** a home in this part of town where a party can be thrown */
  homeHere: boolean;
}

/** Whether the friends may ring now: once a day, from chapter 6, while a party still pays, a while into a visit. */
export function friendsDue(b: Bell, n: FriendsNow): boolean {
  if (b.ring || b.friends === n.today) return false;
  if (!n.chapter || !n.pays || !n.homeHere) return false;
  return n.playedS >= FRIENDS_AFTER_S && n.deliveredHere >= 1;
}

/**
 * Whether the player is at the door: on foot within `DOOR_FOOT_M`, or stopped in the car within `DOOR_CAR_M`
 * ('here'); stopped in the car a little further off, where the door is up a lane or in a yard ('walk': a word
 * to get out). Null otherwise.
 */
export function atDoor(metres: number, car: boolean, speed: number): 'here' | 'walk' | null {
  if (!car) return metres < DOOR_FOOT_M ? 'here' : null;
  if (speed >= STOPPED) return null;
  if (metres < DOOR_CAR_M) return 'here';
  return metres < DOOR_WALK_M ? 'walk' : null;
}

/** A small number from a text, the same each time. */
export function seed(s: string): number {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
