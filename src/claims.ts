/**
 * One owner per home (the owner's decision of 5 December 2026): a house, a flat or a whole building one
 * player buys can't be bought by anyone else. The server keeps who has claimed which building
 * (`docs/supabase/home_claims.sql`); this asks it before a purchase, reads which homes of others stand in
 * the part of the map being played, and sends the player's homes once a visit.
 *
 * The player is known only by a long random owner code made in this browser at the first purchase. It is
 * kept as `3da-owner`, so an online save carries it (and the homes with it) to another device.
 *
 * Until the server has these functions, the game finds them missing and buys homes as before, each player
 * in their own copy of the world. A preview reads the homes of others but claims nothing.
 */

import { call, CallError, newCode, savedName } from './cloud';
import { isPreview } from './preview';
import type { Home } from './game/homes';

const OWNER = '3da-owner';
/** '1': the player chose to show their name on their homes */
export const SHOW_NAME = '3da-owner-show';

/** Another player's claim on a building, as `homes_taken` answers. */
export interface Taken {
  /** 'house' or 'building': one player has it all; 'flats': some flats are taken */
  kind: 'house' | 'building' | 'flats';
  /** the flats others hold (1 for a house or building) */
  others: number;
  /** its owner's paint colour, for a house or a whole building */
  colour: string | null;
  /** its owner's name, where they chose to show it */
  name: string | null;
  /** when it was bought (ms) */
  since: number;
}

/** 'unknown' until the server has answered once; 'off': it has no claims yet (the functions are missing). */
let state: 'unknown' | 'on' | 'off' = 'unknown';

const store = {
  get(k: string): string | null {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string): void {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private window: claims can't be made here */
    }
  },
};

function owner(make: boolean): string | null {
  const have = store.get(OWNER);
  if (have && /^[A-Za-z0-9]{32,64}$/.test(have)) return have;
  if (!make) return null;
  store.set(OWNER, newCode());
  return store.get(OWNER);
}

/** The server answered that it has no such function: one owner per home is not switched on. */
const missing = (e: unknown): boolean => e instanceof CallError && (e.status === 404 || /could not find the function/i.test(e.message));

/** Whether a purchase of this building must be claimed first. */
export function mustClaim(building: string): boolean {
  return state !== 'off' && !isPreview() && building !== '';
}

/** Whether the game knows that one owner per home is on. */
export const claimsOn = (): boolean => state === 'on';

/** Whether the player chose to show their name on their homes. */
export const showsName = (): boolean => store.get(SHOW_NAME) === '1';

/**
 * The homes of other players in a box of the map, by the map's number for the building. Null when the
 * server can't be reached or has no claims.
 */
export async function takenNear(s: number, w: number, n: number, e: number): Promise<Map<string, Taken> | null> {
  if (state === 'off') return null;
  type Row = { building: string; kind: Taken['kind']; others: number; colour: string | null; name: string | null; since: string };
  try {
    const rows = await call<Row[]>('homes_taken', { code: owner(false) ?? '', s, w, n, e }, false, 8000);
    state = 'on';
    const out = new Map<string, Taken>();
    for (const r of rows ?? []) {
      out.set(r.building, { kind: r.kind, others: r.others, colour: r.colour, name: r.name, since: Date.parse(r.since) || 0 });
    }
    return out;
  } catch (err) {
    if (missing(err)) state = 'off';
    return null;
  }
}

/**
 * Claim a home being bought. 'ok': it is the player's; 'taken': someone else has it; 'limit': too many
 * today; 'offline': the server could not be reached (the purchase waits); 'free': no claim is needed (one
 * owner per home is not on, a preview, or a building the map has no number for).
 */
export async function claim(building: string, kind: Home['kind'], units: number, lat: number, lon: number): Promise<'ok' | 'taken' | 'limit' | 'offline' | 'free'> {
  if (!mustClaim(building)) return 'free';
  const code = owner(true);
  if (!code) return 'offline';
  try {
    const got = await call<string>('home_claim', { code, building, kind, units, lat, lon }, false, 10000);
    state = 'on';
    return got === 'ok' || got === 'taken' || got === 'limit' ? got : 'offline';
  } catch (err) {
    if (missing(err)) {
      state = 'off';
      return 'free';
    }
    return 'offline';
  }
}

/**
 * Send the player's homes as the game has them, with the name switch. Answers the map numbers of homes
 * lost to someone who bought them first, [] when none, and null when nothing was sent (no server, no
 * homes and no owner code yet, a preview).
 */
export async function sync(homes: Home[]): Promise<string[] | null> {
  if (state === 'off' || isPreview()) return null;
  const mine = homes.filter((h) => h.id !== '');
  const code = owner(mine.length > 0);
  if (!code) return null;
  // a home does not keep the flats in its building: a flat is sent as one of many, so it never counts as one too many
  const list = mine.slice(0, 2000).map((h) => ({ b: h.id, k: h.kind, u: h.kind === 'flat' ? 400 : 1, la: h.lat, lo: h.lon, c: h.colour ?? null, t: h.at }));
  try {
    const lost = await call<string[]>('homes_sync', { code, name: savedName(), show: showsName(), homes: list }, false, 15000);
    state = 'on';
    return Array.isArray(lost) ? lost.filter((b) => typeof b === 'string') : [];
  } catch (err) {
    if (missing(err)) state = 'off';
    return null;
  }
}

/** For tests: what the server is taken to have said. */
export function claimsState(s: 'unknown' | 'on' | 'off'): void {
  state = s;
}
