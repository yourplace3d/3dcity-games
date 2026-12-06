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
 *
 * A building is its map number and its place (`docs/supabase/home_claims_positions.sql`, 6 December 2026): the
 * map gives one number to a group of buildings (133 around Times Square share one), so a claim is put on the
 * nearest building with its number, as a home is (`homesIn`). Before, one claim took the whole group.
 */

import { call, CallError, newCode, savedName } from './cloud';
import { isPreview } from './preview';
import type { Home } from './game/homes';

const OWNER = '3da-owner';
/** '1': the player chose to show their name on their homes */
export const SHOW_NAME = '3da-owner-show';

/** Another player's claims on a building, as the game puts them together (`claimsIn`). */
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

/** Another player's claim, as `homes_taken_at` answers it: one a claim, with the place of its building. */
export interface Claim {
  /** the map's number for the building */
  building: string;
  kind: 'flat' | 'house' | 'building';
  lat: number;
  lon: number;
  colour: string | null;
  name: string | null;
  /** when it was bought (ms) */
  since: number;
}

/** A home of the player's that someone else bought first: its map number and its place. */
export interface Lost {
  id: string;
  lat: number;
  lon: number;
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
 * The claims of other players in a box of the map, each with its building's place. Null when the server can't
 * be reached or has no claims (nor the reading by place: no grey signs then rather than wrong ones).
 */
export async function takenNear(s: number, w: number, n: number, e: number): Promise<Claim[] | null> {
  if (state === 'off') return null;
  type Row = { building: string; kind: Claim['kind']; lat: number; lon: number; colour: string | null; name: string | null; since: string };
  try {
    const rows = await call<Row[]>('homes_taken_at', { code: owner(false) ?? '', s, w, n, e }, false, 8000);
    state = 'on';
    return (rows ?? [])
      .filter((r) => typeof r.building === 'string' && Number.isFinite(r.lat) && Number.isFinite(r.lon) && ['flat', 'house', 'building'].includes(r.kind))
      .map((r) => ({ building: r.building, kind: r.kind, lat: r.lat, lon: r.lon, colour: r.colour ?? null, name: r.name ?? null, since: Date.parse(r.since) || 0 }));
  } catch {
    return null;
  }
}

/**
 * Which building each claim is on, in a square: the nearest building with the claim's map number within
 * 30 m, or failing that (the map has redrawn it under a new number) the nearest within 4 m of its place, as
 * a home is found (`homesIn`). Several claims on one building are its flats held by others; a house or a
 * whole building is one player's.
 */
export function claimsIn<L extends { id: string; x: number; y: number }>(claims: Claim[], lots: L[], toLocal: (lon: number, lat: number) => [number, number]): Map<L, Taken> {
  const byId = new Map<string, L[]>();
  for (const l of lots) {
    if (!l.id) continue;
    const list = byId.get(l.id);
    if (list) list.push(l);
    else byId.set(l.id, [l]);
  }
  const out = new Map<L, Taken>();
  for (const c of claims) {
    const [cx, cy] = toLocal(c.lon, c.lat);
    let lot: L | null = null;
    let best = 30;
    for (const l of byId.get(c.building) ?? []) {
      const d = Math.hypot(l.x - cx, l.y - cy);
      if (d < best) {
        lot = l;
        best = d;
      }
    }
    if (!lot) {
      best = 4;
      for (const l of lots) {
        const d = Math.hypot(l.x - cx, l.y - cy);
        if (d < best) {
          lot = l;
          best = d;
        }
      }
    }
    if (!lot) continue;
    const t = out.get(lot);
    const whole = c.kind !== 'flat';
    if (!t) {
      out.set(lot, { kind: c.kind === 'flat' ? 'flats' : c.kind, others: 1, colour: whole ? c.colour : null, name: whole ? c.name : null, since: c.since });
      continue;
    }
    t.others++;
    t.since = Math.min(t.since, c.since);
    // a whole building goes before a house, and either before flats
    if (whole && (t.kind === 'flats' || c.kind === 'building')) Object.assign(t, { kind: c.kind, colour: c.colour, name: c.name });
  }
  return out;
}

/** Metres between two places a few metres apart. */
export function metresApart(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const k = 111195;
  return Math.hypot((lat1 - lat2) * k, (lon1 - lon2) * k * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180));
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
 * Send the player's homes as the game has them, with the name switch. Answers the homes lost to someone who
 * bought them first, each by its number and place, [] when none, and null when nothing was sent (no server,
 * no homes and no owner code yet, a preview). A home is never let go by its number alone: the number may be
 * that of many buildings.
 */
export async function sync(homes: Home[]): Promise<Lost[] | null> {
  if (state === 'off' || isPreview()) return null;
  const mine = homes.filter((h) => h.id !== '');
  const code = owner(mine.length > 0);
  if (!code) return null;
  // a home does not keep the flats in its building: a flat is sent as one of many, so it never counts as one too many
  const list = mine.slice(0, 2000).map((h) => ({ b: h.id, k: h.kind, u: h.kind === 'flat' ? 400 : 1, la: h.lat, lo: h.lon, c: h.colour ?? null, t: h.at }));
  try {
    const lost = await call<unknown[]>('homes_sync', { code, name: savedName(), show: showsName(), homes: list }, false, 15000);
    state = 'on';
    const out: Lost[] = [];
    for (const l of Array.isArray(lost) ? lost : []) {
      const o = l as { b?: unknown; la?: unknown; lo?: unknown };
      if (o && typeof o === 'object' && typeof o.b === 'string' && typeof o.la === 'number' && typeof o.lo === 'number') out.push({ id: o.b, lat: o.la, lon: o.lo });
    }
    return out;
  } catch (err) {
    if (missing(err)) state = 'off';
    return null;
  }
}

/** For tests: what the server is taken to have said. */
export function claimsState(s: 'unknown' | 'on' | 'off'): void {
  state = s;
}
