/**
 * The workshop trial (`?try=works` on a preview; the owner, 22 December 2026: "we'll need a crafting tree and
 * need to limit but as well set up the buildings and not take real ones", "turn buildings you bought into
 * something you need for the next step up", and about a friend's help: "accept the mission let know ...
 * mission done reward let know link buttons"). This file holds the rules alone, with no screen: `worksUi.ts`
 * shows them.
 *
 * - One of the player's own homes is set up as a workshop: a bakery (flour → bread) or a roastery (green
 *   coffee → roasted coffee), the first steps of the chains tried in the multiplayer prototypes.
 * - A workshop needs loads. A load is a mission: fetch the good at a place in town and bring it to the
 *   workshop. The player drives it, asks a friend, or gives it to a driver.
 * - A friend is asked by a link, and lets the player know by a link: "accepted" and "done". No server: all of
 *   it travels in the links, as a run to beat does (`challenge.ts`). What a link says is whatever the sender's
 *   browser wrote there, so a link only ever changes the game of whoever opens it.
 * - The last load to arrive makes the product. Nothing runs on a clock, and nothing made is sold.
 *
 * Kept in the browser under `3da-works`, so saving online carries it along.
 */

import { kmBetween } from './bank';
import { PLACE_KINDS, type PlaceKind } from './cargo';

export const STORE = '3da-works';

/** What a workshop makes. */
export type Make = 'bakery' | 'roastery';
export const MAKES: readonly Make[] = ['bakery', 'roastery'];
/** The good a workshop takes in. */
export type Good = 'flour' | 'beans';
export const GOOD_OF: Record<Make, Good> = { bakery: 'flour', roastery: 'beans' };
/** The kinds of place a good is fetched at, the likeliest first. A town without any gets a stop in the street. */
export const SOURCES: Record<Good, readonly PlaceKind[]> = {
  flour: ['supermarket', 'bakery'],
  beans: ['supermarket', 'cafe', 'post'],
};

/** loads that make one product */
export const LOADS = 2;
/** the shortest and longest way of a load, as the crow flies (km): far enough to be a drive, near enough to lie in the part of town loaded */
export const LOAD_MIN_KM = 0.15;
export const LOAD_MAX_KM = 1.2;
/** what a friend is paid, in their own game, for a load brought (a proposal: the pay of a passenger relay) */
export const FRIEND_PAY = 120;
/** what a driver takes for a load (a proposal) */
export const DRIVER_FEE = 40;
/** mission codes remembered, so that a link opened twice counts once */
const CODES_MAX = 60;
const NAME_MAX = 16;
const PLACE_MAX = 40;

export interface Spot {
  lat: number;
  lon: number;
}

/** The player's workshop: one of their homes, by `homeKey`, and where it stands. */
export interface Shop extends Spot {
  home: string;
  make: Make;
  /** the day it was set up */
  since: string;
}

/** A load on its way. */
export interface Mission {
  /** its code: what the links carry */
  id: string;
  good: Good;
  /** where it is fetched, and what kind of place that is (none: a stop in the street) */
  from: Spot & { kind?: PlaceKind };
  /** where it goes: the street at the workshop's door */
  to: Spot;
  /** 'open' until the player has chosen; a friend's mission stays 'friend' until it is done or taken back */
  how: 'open' | 'self' | 'friend';
  /** the friend who said they took it */
  by?: string;
}

export interface Works {
  shop: Shop | null;
  /** loads standing in the workshop, fewer than `LOADS` */
  loads: number;
  /** products made in all */
  made: number;
  mission: Mission | null;
  /** codes of missions that are over, the newest last: a "done" link for one of these changes nothing */
  over: string[];
  /** codes of friends' missions this player was paid for: a second drive pays nothing */
  paid: string[];
}

export const none = (): Works => ({ shop: null, loads: 0, made: 0, mission: null, over: [], paid: [] });

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
function isSpot<T>(v: T): v is T & Spot {
  const s = v as Partial<Spot> | null;
  return !!s && num(s.lat) && num(s.lon) && Math.abs(s.lat) <= 85 && Math.abs(s.lon) <= 180;
}
const isCode = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9]{4,10}$/.test(v);
const codes = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isCode).slice(-CODES_MAX) : []);
const name = (v: unknown): string => (typeof v === 'string' ? v.trim().slice(0, NAME_MAX) : '');

export function readWorks(raw: string | null): Works {
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<Works> | null;
    if (!k || typeof k !== 'object') return none();
    const s = k.shop as Partial<Shop> | null | undefined;
    const shop: Shop | null =
      s && typeof s.home === 'string' && s.home && isSpot(s) && MAKES.includes(s.make as Make)
        ? { home: s.home.slice(0, 120), lat: s.lat, lon: s.lon, make: s.make as Make, since: typeof s.since === 'string' ? s.since.slice(0, 10) : '' }
        : null;
    // no workshop: the codes stay, or a link of the player's own, opened after closing, would read as a friend's
    if (!shop) return { ...none(), over: codes(k.over), paid: codes(k.paid) };
    const m = k.mission as Partial<Mission> | null | undefined;
    // the two ends as a link carries them: a mission kept from before they were stored so is judged as its link would be
    const mission: Mission | null =
      m && isCode(m.id) && m.good === GOOD_OF[shop.make] && isSpot(m.from) && isSpot(m.to) && inReach(fineSpot(m.to), fineSpot(m.from)) && (m.how === 'open' || m.how === 'self' || m.how === 'friend')
        ? {
            id: m.id,
            good: m.good,
            from: { ...fineSpot(m.from), ...(PLACE_KINDS.includes(m.from.kind as PlaceKind) ? { kind: m.from.kind } : {}) },
            to: fineSpot(m.to),
            how: m.how,
            ...(m.how === 'friend' && name(m.by) ? { by: name(m.by) } : {}),
          }
        : null;
    return {
      shop,
      loads: num(k.loads) ? Math.max(0, Math.min(LOADS - 1, Math.floor(k.loads))) : 0,
      made: num(k.made) ? Math.max(0, Math.min(9999, Math.floor(k.made))) : 0,
      mission,
      over: codes(k.over),
      paid: codes(k.paid),
    };
  } catch {
    return none();
  }
}

export function loadWorks(): Works {
  try {
    return readWorks(localStorage.getItem(STORE));
  } catch {
    return none();
  }
}

export function storeWorks(w: Works): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(w));
  } catch {
    /* a full or closed store: the workshop is as it was at the next visit */
  }
}

/** Set a home up as the workshop. One workshop for a player: null where there is one already. */
export function setUp(w: Works, home: string, at: Spot, make: Make, day: string): Works | null {
  if (w.shop || !home || !isSpot(at) || !MAKES.includes(make)) return null;
  return { ...w, shop: { home: home.slice(0, 120), lat: at.lat, lon: at.lon, make, since: day }, loads: 0, mission: null };
}

/** Whether a load can be fetched at `from` for the door at `to`: a drive, and one inside the part of town loaded. */
export function inReach(to: Spot, from: Spot): boolean {
  const km = kmBetween(to.lat, to.lon, from.lat, from.lon);
  return km >= LOAD_MIN_KM && km <= LOAD_MAX_KM;
}

/** The next load, to be fetched at `from` and brought to the street at the door, `to`. One at a time: null while another is on its way. */
export function plan(w: Works, id: string, at: Spot & { kind?: PlaceKind }, door: Spot): Works | null {
  if (!w.shop || w.mission || !isCode(id) || w.over.includes(id) || !isSpot(at) || !isSpot(door)) return null;
  // the two ends as a link carries them (`packAsk`), about a metre fine: a mission the player's game takes is
  // then one a friend's game takes too, also right at the shortest and the longest drive
  const from = { lat: fine(at.lat), lon: fine(at.lon) };
  const to = { lat: fine(door.lat), lon: fine(door.lon) };
  if (!inReach(to, from)) return null;
  return { ...w, mission: { id, good: GOOD_OF[w.shop.make], from: { ...from, ...(at.kind ? { kind: at.kind } : {}) }, to, how: 'open' } };
}

/** The workshop is given up, or its home is gone. The codes stay known, the open mission's with them: its link is over. */
export function shut(w: Works): Works {
  return { ...none(), over: w.mission ? [...w.over, w.mission.id].slice(-CODES_MAX) : w.over, paid: w.paid };
}

/** The player says how the load comes: they drive it, or a friend is asked. Taking it back from a friend is `choose(w, 'open')`. */
export function choose(w: Works, how: Mission['how']): Works | null {
  if (!w.mission) return null;
  const { id, good, from, to } = w.mission;
  return { ...w, mission: { id, good, from, to, how } };
}

/** What a load's arrival did. */
export interface Arrival {
  works: Works;
  /** true where it was the last load and a product was made */
  made: boolean;
}

/** The load with this code has arrived, however it came. Once only: null for a code that is not the open mission. */
export function arrive(w: Works, id: string): Arrival | null {
  if (!w.shop || !w.mission || w.mission.id !== id) return null;
  const full = w.loads + 1 >= LOADS;
  return {
    works: { ...w, loads: full ? 0 : w.loads + 1, made: w.made + (full ? 1 : 0), mission: null, over: [...w.over, id].slice(-CODES_MAX) },
    made: full,
  };
}

/** A friend's word, from a link. */
export interface Note {
  id: string;
  /** 'a' accepted, 'd' done */
  state: 'a' | 'd';
  /** the friend's name, as their browser wrote it */
  name: string;
}

/** What a friend's word did to the player's game. */
export type Heard =
  | { kind: 'accepted'; works: Works; name: string }
  | { kind: 'done'; works: Works; name: string; made: boolean }
  /** a mission that is over already (driven by the player or a driver meanwhile, or this link opened before) */
  | { kind: 'late'; name: string }
  /** a code this game never gave out: someone else's link */
  | { kind: 'unknown' };

/**
 * Take a friend's word. "Done" brings the load in whichever way the mission was to come: a friend may have been
 * sent the link and the player then chose to drive, and the friend was faster. "Accepted" only writes the name.
 */
export function hear(w: Works, n: Note): Heard {
  if (w.over.includes(n.id)) return { kind: 'late', name: n.name };
  if (!w.mission || w.mission.id !== n.id) return { kind: 'unknown' };
  if (n.state === 'a') {
    const { id, good, from, to } = w.mission;
    return { kind: 'accepted', name: n.name, works: { ...w, mission: { id, good, from, to, how: 'friend', ...(n.name ? { by: n.name } : {}) } } };
  }
  const a = arrive(w, n.id);
  return a ? { kind: 'done', name: n.name, works: a.works, made: a.made } : { kind: 'unknown' };
}

/** As a friend: the pay for a mission brought, once for each code. */
export function payFriend(w: Works, id: string): { works: Works; pay: number } {
  if (!isCode(id) || w.paid.includes(id)) return { works: w, pay: 0 };
  return { works: { ...w, paid: [...w.paid, id].slice(-CODES_MAX) }, pay: FRIEND_PAY };
}

/** A mission as a friend is sent it. */
export interface Ask {
  id: string;
  /** who asks */
  name: string;
  /** the town, as the asker's game called it */
  place: string;
  make: Make;
  from: Spot & { kind?: PlaceKind };
  to: Spot;
}

const E5 = 1e5;
/** a latitude or longitude as a link carries it: five decimals, about a metre */
export const fine = (v: number): number => Math.round(v * E5) / E5;
const fineSpot = (s: Spot): Spot => ({ lat: fine(s.lat), lon: fine(s.lon) });

function pack(a: unknown[]): string {
  let bin = '';
  for (const b of new TextEncoder().encode(JSON.stringify(a))) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unpack(text: string): unknown[] | null {
  try {
    if (text.length > 400) return null;
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)))) as unknown;
    return Array.isArray(a) ? a : null;
  } catch {
    return null;
  }
}

/** The player's open mission as a friend is sent it. */
export function askOf(w: Works, name: string, place: string): Ask | null {
  if (!w.shop || !w.mission) return null;
  return { id: w.mission.id, name, place, make: w.shop.make, from: w.mission.from, to: w.mission.to };
}

/** The text that stands for a mission in a link: letters, digits, `-` and `_` only. */
export function packAsk(a: Ask): string {
  const lat0 = Math.round(a.from.lat * E5);
  const lon0 = Math.round(a.from.lon * E5);
  return pack([
    1,
    a.id,
    a.name.slice(0, NAME_MAX),
    a.place.slice(0, PLACE_MAX),
    a.make === 'bakery' ? 'b' : 'r',
    a.from.kind ? PLACE_KINDS.indexOf(a.from.kind) : -1,
    lat0,
    lon0,
    Math.round(a.to.lat * E5) - lat0,
    Math.round(a.to.lon * E5) - lon0,
  ]);
}

/** A mission from a link, or null when the text is not one. */
export function readAsk(text: string): Ask | null {
  const a = unpack(text);
  if (!a || a.length !== 10 || a[0] !== 1) return null;
  const [, id, who, place, make, kind, lat0, lon0, dLat, dLon] = a;
  if (!isCode(id) || typeof who !== 'string' || typeof place !== 'string' || (make !== 'b' && make !== 'r')) return null;
  if (![kind, lat0, lon0, dLat, dLon].every((n) => num(n) && Number.isInteger(n))) return null;
  const from = { lat: (lat0 as number) / E5, lon: (lon0 as number) / E5 };
  const to = { lat: ((lat0 as number) + (dLat as number)) / E5, lon: ((lon0 as number) + (dLon as number)) / E5 };
  if (!isSpot(from) || !isSpot(to)) return null;
  // a link is only as good as its two ends: the same rule the asker's game went by
  if (!inReach(to, from)) return null;
  const k = PLACE_KINDS[kind as number];
  return { id, name: name(who), place: place.trim().slice(0, PLACE_MAX), make: make === 'b' ? 'bakery' : 'roastery', from: { ...from, ...(k ? { kind: k } : {}) }, to };
}

/** The text that stands for a friend's word in a link. */
export function packNote(n: Note): string {
  return pack([1, n.id, n.state, n.name.slice(0, NAME_MAX)]);
}

/** A friend's word from a link, or null when the text is not one. */
export function readNote(text: string): Note | null {
  const a = unpack(text);
  if (!a || a.length !== 4 || a[0] !== 1) return null;
  const [, id, state, who] = a;
  if (!isCode(id) || (state !== 'a' && state !== 'd') || typeof who !== 'string') return null;
  return { id, state, name: name(who) };
}

/** A new mission code: six letters and digits. */
export function newCode(rand: () => number = Math.random): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(rand() * 36) % 36];
  return s;
}

/** The place among `places` to fetch a good at for the door at `to`: the nearest of the likeliest kind in reach. */
export function sourceFor<P extends Spot & { kind: PlaceKind }>(to: Spot, good: Good, places: readonly P[]): P | null {
  for (const kind of SOURCES[good]) {
    let best: P | null = null;
    let bestKm = Infinity;
    for (const p of places) {
      if (p.kind !== kind || !inReach(to, p)) continue;
      const km = kmBetween(to.lat, to.lon, p.lat, p.lon);
      if (km < bestKm) [best, bestKm] = [p, km];
    }
    if (best) return best;
  }
  return null;
}
