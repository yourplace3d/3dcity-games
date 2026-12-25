/**
 * Two games in one browser, one of them played: "Start fresh" puts a player's old game aside and begins one from
 * zero, and the menu leads back and forth ("Your old game is kept, and the menu takes you back to it", 24 December
 * 2026). Part of the haulage opening's trial. It moves a player's real save, so everything here is about not
 * losing one (Codex's review, `docs/opening-returning-review.md`, "Before offering a switch"):
 *
 * - Nothing is moved while the game runs. A tap writes down what is wanted and loads the page again; the move is
 *   made as the next page starts (`slotsStart.ts`), before anything reads the store. The leaving page saves its
 *   game as it goes, into its own keys, as always.
 * - The game that goes is copied whole into one entry, and the copy read back and compared. Only then is a journal
 *   written, and only with the journal in place is a key of the game played touched. The one that comes is read
 *   back and compared too, and only then is its put-aside copy let go. At every moment each game is whole in at
 *   least one place.
 * - A page that dies half-way leaves the journal, and the next start goes on from it, to the end or back.
 * - A copy that is there is never written over: with a game put aside, "Start fresh" is not offered.
 * - What saving online keeps (its code, name, time and mark) and the code homes are owned under belong to their
 *   game and go aside with it. The server is told nothing: nothing is deleted, no home is given up, and the new
 *   game starts with saving off.
 * - Another tab with the other game still open writes nothing more once this happened (`guard`), and starts again.
 *
 * The rules take any store, so that the tests can fill it up or break it off at each step.
 */
export type Slot = 'old' | 'new';
export type Store = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;
type Keys = Record<string, string>;

/** Which game is played, and how often games were changed here. None: the one there always was. */
export const SLOT = 'haulage-slot';
/** What a tap asked for, until the next start. */
export const SWITCH = 'haulage-switch';
/** A move under way. */
export const JOURNAL = 'haulage-journal';
export const aside = (slot: Slot): string => `haulage-game-${slot}`;

/** What belongs to the device or its player and not to a game: it stays where it is. */
const DEVICE = new Set([
  '3da-lang', '3da-sound', '3da-mode', '3da-route', '3da-turnview', '3da-turnview-touch', '3da-minimap-corner', '3da-name-tags', '3da-windows',
  '3da-rooms', '3da-name', '3da-no-saving', '3da-try-saving', '3da-full-key', '3da-counted', '3da-discord', '3da-visit-day', '3da-opening-day', '3da-seen-at', '3da-again-day', '3da-day-counted',
  '3da-otto-asks', '3da-guess-seen', '3da-dev-report',
]);
/** How far a game's story is, and what its player answered on the first card: named outside `3da-`, and part of the game. */
export const STORY = ['haulage-opening', 'haulage-returning'];
/** What goes with a game: all the game keeps but the above, and how far its story and its cards are. */
export const ofGame = (k: string): boolean =>
  k === 'drive-it-3d' || STORY.includes(k) || (k.startsWith('3da-') && !k.startsWith('3da-film-') && !DEVICE.has(k));

/** A new game from zero, as the store knows it: its player was here before and chose this. */
export const FROM_ZERO: Keys = { 'haulage-returning': JSON.stringify({ v: 1, kind: 'played', choice: 'fresh' }) };

export function played(s: Store): Keys {
  const out: Keys = {};
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k && ofGame(k)) out[k] = s.getItem(k) ?? '';
  }
  return out;
}
export const same = (a: Keys, b: Keys): boolean => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};

const parse = <T>(raw: string | null): Partial<T> | null => {
  try {
    const v = JSON.parse(raw ?? 'null') as Partial<T> | null;
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
};
const isSlot = (v: unknown): v is Slot => v === 'old' || v === 'new';

export function slotNow(s: Pick<Store, 'getItem'>): { gen: number; slot: Slot } {
  const v = parse<{ gen: number; slot: Slot }>(s.getItem(SLOT));
  return v && typeof v.gen === 'number' && isSlot(v.slot) ? { gen: v.gen, slot: v.slot } : { gen: 0, slot: 'old' };
}
/** The game put aside under this name, or null for none or one that cannot be read. */
export function putAside(s: Pick<Store, 'getItem'>, slot: Slot): Keys | null {
  const v = parse<{ v: number; keys: Keys }>(s.getItem(aside(slot)));
  return v?.v === 1 && v.keys && typeof v.keys === 'object' && Object.values(v.keys).every((x) => typeof x === 'string') ? v.keys : null;
}

interface Journal {
  v: 1;
  from: Slot;
  to: Slot;
  gen: number;
  /** the game that comes is a new one, from zero */
  zero: boolean;
}
function journal(s: Store): Journal | null {
  const j = parse<Journal>(s.getItem(JOURNAL));
  return j?.v === 1 && isSlot(j.from) && isSlot(j.to) && typeof j.gen === 'number' ? (j as Journal) : null;
}

/** Puts these keys in the place of the game played, and makes sure of it. */
function install(s: Store, keys: Keys): void {
  // first what goes, which makes the room
  for (const k of Object.keys(played(s))) if (keys[k] === undefined) s.removeItem(k);
  for (const [k, v] of Object.entries(keys)) if (s.getItem(k) !== v) s.removeItem(k);
  for (const [k, v] of Object.entries(keys)) if (s.getItem(k) !== v) s.setItem(k, v);
  if (!same(played(s), keys)) throw new Error('not as written');
}

/**
 * `done`: the other game is in place. `failed`: it could not be (a full store), and everything is as it was.
 * `stuck`: the store stopped taking anything half-way: both games are kept, and the next start goes on.
 */
export type Outcome = 'none' | 'done' | 'failed' | 'stuck';

function finish(s: Store, j: Journal): Outcome {
  const tidy = (...keys: string[]): void => {
    try {
      for (const k of keys) s.removeItem(k);
    } catch {
      /* the journal is still there: the next start does it */
    }
  };
  if (slotNow(s).gen === j.gen) {
    // in place and compared before the page died: only its copy was left
    tidy(aside(j.to), JOURNAL);
    return 'done';
  }
  const from = putAside(s, j.from);
  if (!from) {
    // the way back was finished, or the way there never begun: the game played is whole
    tidy(JOURNAL);
    return 'failed';
  }
  try {
    const to = j.zero ? FROM_ZERO : putAside(s, j.to);
    if (!to) throw new Error('nothing to put in place');
    install(s, to);
    s.setItem(SLOT, JSON.stringify({ gen: j.gen, slot: j.to }));
  } catch {
    try {
      install(s, from);
    } catch {
      return 'stuck';
    }
    tidy(aside(j.from), JOURNAL);
    return 'failed';
  }
  tidy(aside(j.to), JOURNAL);
  return 'done';
}

function change(s: Store, to: Slot): Outcome {
  const { gen, slot: from } = slotNow(s);
  if (to === from) return 'none';
  const zero = to === 'new' && s.getItem(aside('new')) === null;
  if (!zero && !putAside(s, to)) return 'failed';
  const now = played(s);
  const left = s.getItem(aside(from));
  // a copy of the very game being played is one a page left as it died, before anything was moved
  if (left !== null) {
    const was = putAside(s, from);
    if (!was || !same(was, now)) return 'failed';
  }
  const j: Journal = { v: 1, from, to, gen: gen + 1, zero };
  try {
    const text = JSON.stringify({ v: 1, keys: now });
    if (left === null) s.setItem(aside(from), text);
    const back = putAside(s, from);
    if (!back || !same(back, now)) throw new Error('not as written');
    s.setItem(JOURNAL, JSON.stringify(j));
    if (!journal(s)) throw new Error('not as written');
  } catch {
    try {
      s.removeItem(JOURNAL);
      s.removeItem(aside(from));
    } catch {
      /* the game played was not touched, and is found to be the same as its copy at the next change */
    }
    return 'failed';
  }
  return finish(s, j);
}

/** As a page starts: a move that was cut off is ended, then what a tap asked for is done, once. */
export function settle(s: Store): Outcome {
  const j = journal(s);
  if (j) return finish(s, j);
  const asked = parse<{ to: Slot; gen: number }>(s.getItem(SWITCH));
  if (s.getItem(SWITCH) === null) return 'none';
  // away first: whatever happens now, it is not asked for a second time
  s.removeItem(SWITCH);
  if (!asked || !isSlot(asked.to) || asked.gen !== slotNow(s).gen) return 'none';
  return change(s, asked.to);
}

/** Where the game that just ended, or the one that just came, was last played. */
export function lastPlace(keys: Keys | null): string | null {
  const at = parse<{ at: { lat: number; lon: number } }>(keys?.['drive-it-3d'] ?? null)?.at;
  return at && Number.isFinite(at.lat) && Number.isFinite(at.lon) ? `${at.lat.toFixed(5)},${at.lon.toFixed(5)}` : null;
}

// ---------------------------------------------------------------- the page

/** the count of changes this page started with; null: nothing is guarded here */
let mine: number | null = null;
let frozen = false;

/** Another tab changed games since this page started, or the store broke down half-way: nothing of a game is written. */
export function stale(s: Pick<Store, 'getItem'> = localStorage): boolean {
  if (mine === null) return false;
  try {
    return frozen || slotNow(s).gen !== mine || s.getItem(JOURNAL) !== null;
  } catch {
    return false;
  }
}

/** From here on this page writes to the game it started with, or to none. */
export function guard(outcome: Outcome): void {
  const store = localStorage;
  mine = slotNow(store).gen;
  frozen = outcome === 'stuck';
  // a preview's store is an object of its own (`tools/preview-storage.js`); the browser's keeps what is set on it
  // as an entry, so there the methods all stores share are the ones to change
  const on = (Object.prototype.hasOwnProperty.call(store, 'setItem') && typeof store.setItem === 'function' && !(store instanceof Storage) ? store : Storage.prototype) as Storage;
  const { setItem, removeItem } = on;
  const held = (self: unknown, k: string): boolean => self === store && (ofGame(k) || k.startsWith('haulage-')) && stale(store);
  on.setItem = function (this: Storage, k: string, v: string) {
    if (!held(this, k)) setItem.call(this, k, v);
  };
  on.removeItem = function (this: Storage, k: string) {
    if (!held(this, k)) removeItem.call(this, k);
  };
  if (frozen) return;
  // the other game is the one played now: this page shows it too, from its start
  const look = (): void => {
    if (!stale(store)) return;
    frozen = true;
    location.reload();
  };
  addEventListener('storage', look);
  addEventListener('pageshow', look);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && look());
}

/** The other game, where one is put aside. */
export function other(): Slot | null {
  if (mine === null) return null;
  try {
    const to: Slot = slotNow(localStorage).slot === 'old' ? 'new' : 'old';
    return putAside(localStorage, to) ? to : null;
  } catch {
    return null;
  }
}

/** A game from zero can be offered: none is put aside, under either name, and the old one is the one played. */
export function canStartFresh(): boolean {
  if (mine === null || stale()) return false;
  try {
    return slotNow(localStorage).slot === 'old' && localStorage.getItem(aside('new')) === null && localStorage.getItem(aside('old')) === null;
  } catch {
    return false;
  }
}

let asked = false;
/** Asks for the other game and loads the page again. False: it could not even be written down, and nothing happens. */
export function changeGame(to: Slot): boolean {
  if (asked) return true;
  if (!stale()) {
    try {
      const text = JSON.stringify({ to, gen: slotNow(localStorage).gen });
      localStorage.setItem(SWITCH, text);
      if (localStorage.getItem(SWITCH) !== text) return false;
    } catch {
      return false;
    }
  }
  asked = true;
  location.reload();
  return true;
}
