/**
 * A birthday invitation (the owner, 29 November 2026): "I'd send a link, the one who opens it is at the
 * address I give, invited to drive to pick up the pizza", with Happy Birthday on the car radio.
 *
 * The link is the game's address with `?bday=` (the birthday person's name, may be empty) and `from=` (who
 * invites, may be left out), and the place after `#`, as any link to a place: coordinates, or an address
 * that is looked up (`#Jungfernstieg 1, Hamburg`). Whoever opens it starts there, and a party starts at once:
 * fetch the pizza from a restaurant near it and bring it back to the door before it gets cold. While the
 * pizza is being fetched and brought, the car radio plays Happy Birthday (`HAPPY_BIRTHDAY`, played by
 * `Sound.song`). Nothing is paid and nothing is counted, as for any party link.
 *
 * Such a link can be made without code: the address with `?einladen` (or `?invite`) shows a small card to
 * fill in (`inviteUi.ts`).
 */

/** the longest name a link carries */
const NAME_MAX = 20;

export interface Invite {
  /** whose birthday it is ('' for none given) */
  name: string;
  /** who invites ('' for none given) */
  from: string;
}

const clean = (s: string | null) => Array.from((s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim()).slice(0, NAME_MAX).join('');

/** The invitation in a link's query, or null when there is none. */
export function readInvite(q: URLSearchParams): Invite | null {
  if (!q.has('bday')) return null;
  return { name: clean(q.get('bday')), from: clean(q.get('from')) };
}

/** Whether the link asks for the card that makes an invitation. */
export function wantsMaker(q: URLSearchParams): boolean {
  return q.has('einladen') || q.has('invite');
}

/** The link to send: `base` is the game's address (no query, no `#`); `at` coordinates. */
export function inviteLink(base: string, inv: Invite, at: { lat: number; lon: number }): string {
  const q = new URLSearchParams();
  q.set('bday', clean(inv.name));
  if (clean(inv.from)) q.set('from', clean(inv.from));
  return `${base}?${q.toString()}#${at.lat.toFixed(5)},${at.lon.toFixed(5)}`;
}

/**
 * Happy Birthday to You, the tune (Mildred and Patty Hill, 1893; free to use: its authors died in 1916 and
 * 1946). Played by the game's own synthesizer: no recording. Each note: semitones from the key's C, and
 * its length in beats (3/4 time, one bar of pick-up).
 */
export const HAPPY_BIRTHDAY: Array<[number, number]> = [
  // Happy birthday to you
  [7, 0.75], [7, 0.25], [9, 1], [7, 1], [12, 1], [11, 2],
  // Happy birthday to you
  [7, 0.75], [7, 0.25], [9, 1], [7, 1], [14, 1], [12, 2],
  // Happy birthday dear ...
  [7, 0.75], [7, 0.25], [19, 1], [16, 1], [12, 1], [11, 1], [9, 2],
  // Happy birthday to you
  [17, 0.75], [17, 0.25], [16, 1], [12, 1], [14, 1], [12, 3],
];

/** The chord under each bar: semitones of its root from C (C, G, F), by the beat it starts at (the tune's first note is beat 0). */
export const HAPPY_BIRTHDAY_CHORDS: Array<[number, number]> = [
  [0, 1], [7, 4], [7, 7], [0, 10], [0, 13], [5, 16], [0, 20], [7, 22], [0, 23],
];

/** How many beats the tune lasts. */
export const HAPPY_BIRTHDAY_BEATS = HAPPY_BIRTHDAY.reduce((n, [, b]) => n + b, 0);
