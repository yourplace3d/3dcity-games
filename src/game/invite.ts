/**
 * A birthday wish (the owner, 29 November 2026, and 3 December: "about wishing someone happy birthday… the
 * person opens it, gets in the car and picks up the pizza for their own party"): the one who opens the link
 * is the birthday person, at the address given, with Happy Birthday on the car radio.
 *
 * The link is the game's address with `?bday=` (the birthday person's name, may be empty) and `from=` (who
 * invites, may be left out), and the place after `#`, as any link to a place: coordinates, or an address
 * that is looked up (`#Jungfernstieg 1, Hamburg`). Whoever opens it starts there, and a party starts at once:
 * fetch the pizza from a restaurant near it and bring it back to the door before it gets cold. While the
 * pizza is being fetched and brought, the car radio plays Happy Birthday (`HAPPY_BIRTHDAY`, played by
 * `Sound.song`). Nothing is paid and nothing is counted, as for any party link.
 *
 * The other way round, a party invitation (the owner, 30 November): "the location and what's planned, and send
 * it to friends". `?party=` carries what is planned (may be empty) and `from=` who invites; the place after `#`
 * is the party. Whoever opens it starts a few hundred metres away, fetches drinks and snacks on the way, and
 * brings them to the party; the card at the end says what is planned. `bring=` names what this guest brings
 * ("Kartoffelsalat"): the host makes a link for each guest, and each fetches their own thing on the way.
 *
 * Such a link can be made without code: the address with `?wish=birthday` (or `?invite=birthday`, `?einladen`) shows a small card to
 * fill in (`inviteUi.ts`).
 */

/** the longest name a link carries */
const NAME_MAX = 20;
/** the longest plan a link carries ("Grillen im Garten, ab 18 Uhr") */
const PLAN_MAX = 80;
/** the longest thing to bring a link carries ("Kartoffelsalat") */
const BRING_MAX = 30;

export interface Invite {
  /**
   * a birthday (start at the party, fetch the pizza), a party (come from further off, bring drinks), or a
   * Christmas wish (the owner, 8 December: "On the end of the run the player gets a send merry Christmas to... as
   * an invite link"): start beside a car with a tree on its roof and bring it home (`christmasUi.ts`)
   */
  kind: 'bday' | 'party' | 'xmas';
  /** whose birthday it is, or whom the Christmas wish is for ('' for none given; always '' for a party) */
  name: string;
  /** who invites ('' for none given) */
  from: string;
  /** what is planned, for a party ('' for none given) */
  plan: string;
  /** what this guest brings, picked up on the way ("Kartoffelsalat"); '' for drinks and snacks, as the place has */
  bring?: string;
  /** a Christmas wish: the place in the link is the friend's own address, and the tree goes home there */
  home?: boolean;
}

const clean = (s: string | null, max = NAME_MAX) => Array.from((s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, max).join('').trim();

/** The invitation in a link's query, or null when there is none. */
export function readInvite(q: URLSearchParams): Invite | null {
  if (q.has('bday')) return { kind: 'bday', name: clean(q.get('bday')), from: clean(q.get('from')), plan: '' };
  if (q.has('xmas')) return { kind: 'xmas', name: clean(q.get('xmas')), from: clean(q.get('from')), plan: '', ...(q.has('home') ? { home: true } : {}) };
  if (q.has('party')) {
    const bring = clean(q.get('bring'), BRING_MAX);
    return { kind: 'party', name: '', from: clean(q.get('from')), plan: clean(q.get('party'), PLAN_MAX), ...(bring ? { bring } : {}) };
  }
  return null;
}

/**
 * Which card that makes a link the address asks for, if any: `?wish=christmas` the Christmas wish's (8 December),
 * `?wish=birthday` (or `?wish` alone) the birthday
 * wish's (the owner, 3 December: the one who opens it is the birthday person, fetching the pizza for their own
 * party), `?invite=party` the party invitation's. `?invite=birthday` and `?invite` alone still open the birthday's. The links given out are these English ones (the owner, 30 November); the
 * German `?einladen=party`, `?einladen=geburtstag` and `?einladen` still work the same. Two cards of their own,
 * each reached only by its own link: the game shows no button for either.
 */
export function wantsMaker(q: URLSearchParams): 'bday' | 'party' | 'xmas' | null {
  // a wish: a Christmas one with `wish=christmas` (or `weihnachten`), else the birthday one, whatever follows `wish=`
  if (q.has('wish')) return /^(christmas|xmas|weihnachten)$/i.test((q.get('wish') ?? '').trim()) ? 'xmas' : 'bday';
  const v = q.get('einladen') ?? q.get('invite');
  if (v === null) return null;
  return v.trim().toLowerCase() === 'party' ? 'party' : 'bday';
}

/** The link to send: `base` is the game's address (no query, no `#`); `at` coordinates. */
export function inviteLink(base: string, inv: Invite, at: { lat: number; lon: number }): string {
  const q = new URLSearchParams();
  if (inv.kind === 'party') q.set('party', clean(inv.plan, PLAN_MAX));
  else q.set(inv.kind === 'xmas' ? 'xmas' : 'bday', clean(inv.name));
  if (clean(inv.from)) q.set('from', clean(inv.from));
  if (inv.kind === 'xmas' && inv.home) q.set('home', '1');
  if (inv.kind === 'party' && clean(inv.bring ?? '', BRING_MAX)) q.set('bring', clean(inv.bring ?? '', BRING_MAX));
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

/**
 * A tune for the car radio (`Sound.song`): its notes (semitones from the key's C, and beats), the chord under each
 * bar (its root's semitones from C, from the beat it starts at), how many beats it lasts, and the beats to a bar
 * (3, as Happy Birthday's, unless it says otherwise).
 */
export interface Tune {
  notes: ReadonlyArray<readonly [number, number]>;
  chords: ReadonlyArray<readonly [number, number]>;
  beats: number;
  meter?: number;
}

export const HAPPY_BIRTHDAY_TUNE: Tune = { notes: HAPPY_BIRTHDAY, chords: HAPPY_BIRTHDAY_CHORDS, beats: HAPPY_BIRTHDAY_BEATS };
