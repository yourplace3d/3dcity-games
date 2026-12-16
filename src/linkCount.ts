/**
 * What the game counts. Each count is a word and a number per day; nothing about the player.
 *
 * Links (`count_link_at`): challenge links made, challenge links opened, and visitors who arrive by
 * the link under a video (`?ref=youtube`). Each says which part of the map the run is in, as a square
 * of one degree, roughly 100 km across. The line under the challenge button and the README say so.
 *
 * Play (`count_play`): a visit, once a day for each browser: "new" the first time, "back" after that,
 * with where it came from in one word (direct, youtube, search, challenge, link, or wish: the address that
 * opens the birthday-wish card, `?wish=birthday`, whoever sent it); a run of three
 * finished; a home bought (flat, house or building); rent collected on a return. Whether a browser
 * was here before is a date kept in it (`3da-visit-day`); that date is never sent.
 *
 * City (`count_play`, kind "city"): which city is being played, once for each city in a visit: the
 * well-known city the place lies in or beside, by name (the game's own list, `CITIES` in `places.ts`),
 * else the one-degree square of the place. Not what the visitor typed, nor the name the place search
 * gave. Not for "Where I am" (that is where the visitor is, which is never counted) and not for a
 * Where am I? round (a place they were not asked to pick).
 *
 * Invitations (`count_play`, kind "invite", `game/invite.ts`): a link made on the card that makes one, a link
 * opened, its delivery made, as "bday-made", "party-opened" and so on. Not the names, the plan, what is brought,
 * the place or the link (the owner, 30 November 2026: "how many parties get thrown and wishes are sent").
 *
 * What is sent is one word ("made", "opened" or "youtube") and that square, for example "53,10".
 * Not the link, not a name, not the street or the town. The tally is a number per day, word and
 * square. Nothing is kept in the player's browser for it, so a link opened twice is counted twice.
 * Like any request, it reaches the server from the sender's internet address, which the tally does
 * not keep. Where the visitor is plays no part: the square is the place on the map being played.
 */

import { nearCity } from './places';
import { isPreview } from './preview';

const TALLY = 'https://lecaoamodyjubwuvhpcq.supabase.co/rest/v1/rpc/count_link_at';
const PLAY = 'https://lecaoamodyjubwuvhpcq.supabase.co/rest/v1/rpc/count_play';

/** Tests are not counted: a browser driven by a program, a page from this computer, a test build or a preview. */
const quiet = (): boolean => typeof navigator === 'undefined' || navigator.webdriver || isPreview() || !!import.meta.env.VITE_TESTING || ['localhost', '127.0.0.1'].includes(location.hostname);
// the store's publishable key: meant to be public, it lets a browser add one to the tally and nothing else
const KEY = 'sb_publishable__R5VVIzkFXK-ozBm18IYjg_UTw7guWe';

interface Place {
  lat: number;
  lon: number;
}

/** The one-degree square a place lies in, named by its south-west corner: Hamburg is "53,9". */
export function square(at: Place): string {
  return `${Math.floor(at.lat)},${Math.floor(at.lon)}`;
}

function count(kind: 'made' | 'opened' | 'youtube', at?: Place): void {
  if (quiet()) return;
  // nothing waits for this and nothing depends on it
  void fetch(TALLY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ kind, cell: at ? square(at) : '' }),
    keepalive: true,
    signal: AbortSignal.timeout(8000),
  }).catch(() => undefined);
}

/**
 * Links posted in public are opened by machines as well: the checkers of the site they are posted
 * on load the page, run it, and leave. They do not touch it. So an opened link and an arrival are
 * counted only once the visitor has touched, clicked or pressed a key.
 */
const person = new Promise<void>((seen) => {
  const on = (e: Event): void => {
    if (!e.isTrusted) return;
    for (const k of ['pointerdown', 'keydown', 'touchstart']) removeEventListener(k, on, true);
    seen();
  };
  // (outside a browser, as in the tests, nobody touches anything)
  if (typeof addEventListener === 'function') for (const k of ['pointerdown', 'keydown', 'touchstart']) addEventListener(k, on, true);
});

// for as long as the page is open: a second press on the button for the same run is the same link
const made = new Set<string>();

/** A link was made for a run that starts at this place. Once for each different link while the page is open. */
export function countMade(code: string, at: Place): void {
  if (made.has(code)) return;
  made.add(code);
  count('made', at);
}

/** The game was opened by a challenge link for a run that starts at this place. */
export function countOpened(at: Place): void {
  void person.then(() => count('opened', at));
}

let arriving = false;
let played: Place | undefined;

/**
 * The game was opened by the link under a video. It is counted once, when the visitor first
 * touches the page: with the square of the place they are playing, or without one if they have
 * not played anywhere yet.
 */
export function cameByVideo(query: URLSearchParams): void {
  if (query.get('ref') !== 'youtube') return;
  arriving = true;
  void person.then(() => {
    // a moment, so that a place chosen by this very touch is known
    setTimeout(() => {
      arriving = false;
      count('youtube', played);
    }, 4000);
  });
}

/** A place is being loaded to play in: where a visitor from the video link is counted. */
export function playingAt(at: Place): void {
  if (arriving) played = at;
}

// ---------------------------------------------------------------- play

function send(kind: string, detail = ''): void {
  if (quiet()) return;
  // nothing waits for this and nothing depends on it
  void fetch(PLAY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ kind, detail }),
    keepalive: true,
    signal: AbortSignal.timeout(8000),
  }).catch(() => undefined);
}

/** Where a visit came from, in one word. Nothing more of the address that sent it is kept. */
export function visitSource(query: URLSearchParams, referrer: string, here: string): string {
  if (query.get('ref') === 'youtube') return 'youtube';
  if (query.has('c')) return 'challenge';
  // the address that opens the birthday-wish card (`?wish=birthday`, or `?wish` alone, as `wantsMaker` reads it):
  // counted as that link, whoever sent it and wherever the click came from (the owner, 4 December 2026: "add
  // who comes via ?wish=birthday"). The address is read as the page opens, before the card takes `wish` off it.
  if (query.has('wish')) return 'wish';
  let host = '';
  try {
    host = referrer ? new URL(referrer).hostname : '';
  } catch {
    /* not an address */
  }
  // the game's old address forwards here (tools/site/forwarder.html): a bookmark or an old link, not a new site
  if (!host || host === here || host === 'yourplace3d.github.io') return 'direct';
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube';
  if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|ecosia\.org|search\.yahoo\.com|startpage\.com|qwant\.com|search\.brave\.com)$/.test(host)) return 'search';
  return 'link';
}

/** The day on this device, as YYYY-MM-DD. */
function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * A visit: counted once a day for each browser, once someone touches the page. "back" where this
 * browser was here on an earlier day (or has a game saved from before visits were counted).
 */
export function countVisit(query: URLSearchParams): void {
  const from = visitSource(query, document.referrer, location.hostname);
  // read as the page opens: the game saves its first state right after, which would look like an earlier visit
  let last: string | null = null;
  let before = false;
  try {
    last = localStorage.getItem('3da-visit-day');
    before = !!last || !!localStorage.getItem('drive-it-3d');
  } catch {
    return; // no store in this browser: not counted
  }
  void person.then(() => {
    try {
      const day = today();
      if (last === day || localStorage.getItem('3da-visit-day') === day) return;
      localStorage.setItem('3da-visit-day', day);
      send(before ? 'back' : 'new', from);
    } catch {
      /* not counted */
    }
  });
}

/**
 * Something in play: a run started (its first package on board) or finished, a home bought, rent
 * collected on a return, a round of Where am I? begun, or the first-time tour: "1" a city loaded (the
 * first frame of play), "2" in a car once the camera has landed, "3" a package on board, "4" the first
 * delivery, each once a page load; "skip1" to "skip3" the tour skipped, with the step it was at; "left1"
 * the page left while the first step's card was up. So of "1": "2" got in, "skip1" skipped, "left1" left
 * looking at the first card, and the rest left during the descent or sat there. (Until 29 November 2026
 * a skip was "skip", and "2" was counted from the moment of getting in, landed or not.) "story": the line "Continue
 * the story" as a visit begins with a run (`storyUi.ts`), "offered" when shown, then "go" or "town" (its button: the
 * way shown here, or the home town loaded) or "later" ("Not now").
 *
 * From the release that came with `docs/supabase/play_counts_firstminute.sql` (written 13 December 2026):
 * - every step of the tour passed is counted, also when its card never shows. At Christmas the tree is on board the
 *   moment the player is in the car, so "2" and "3" are counted together there; from 8 December until that release
 *   "2" was not counted at Christmas at all.
 * - after "Skip the tour" the steps go on being counted on that page load ("2" to "4"), without cards.
 * - tour "late": the first package was lost to its clock before any delivery, once a page load.
 * - "start" waits for the first package's clock to run: at Christmas that is when the car first moves with the tree,
 *   not the moment of getting in.
 * - "result": the result of a run on the screen ("shown"), then "again" ("New run" pressed on it) or "on" (the other
 *   way out of it: on with the story or the open jobs). An unobserved exit does not prove abandonment.
 */
export function countPlay(kind: 'start' | 'run' | 'home' | 'rent' | 'guess' | 'chapter' | 'tour' | 'invite' | 'story' | 'result', detail = ''): void {
  send(kind, detail);
}

/**
 * A click on the game's Discord invite (`discord.ts`): where it was, the chapter the card follows ("1" to "8")
 * or "menu". Once the page has been touched (the click itself is a touch).
 */
export function countDiscord(where: string): void {
  void person.then(() => send('discord', where));
}

/**
 * What a place is counted under: the well-known city it lies in or beside (the rule that names it on
 * the sign), else its one-degree square, as the links are. Never a name from the place search.
 */
export function cityOf(at: Place): string {
  return nearCity(at) ?? square(at);
}

// the cities counted in this visit; nothing is kept in the browser for it
const citiesSeen = new Set<string>();

/**
 * A city was loaded to play in: counted once for each city in a visit, and once the page has been
 * touched (a link opened by a checker that never touches anything is not a player).
 */
export function countCity(at: Place): void {
  const city = cityOf(at);
  if (citiesSeen.has(city)) return;
  citiesSeen.add(city);
  void person.then(() => send('city', city));
}

/** How long a visit played, as one of four spans: what is sent is the span, not the time. */
export function timeSpan(seconds: number): string {
  return seconds < 60 ? 'under1' : seconds < 300 ? '1to5' : seconds < 1200 ? '5to20' : 'over20';
}

/** Each threshold once per touched page, across app switches and bfcache restores.
 * Only active game frames advance this clock. No session identifier is needed. */
export const DURATION = ['touched', '1m', '5m', '20m'] as const;
export function countTime(
  touch = person,
  record: (kind: 'time' | 'duration', detail: string) => void = (kind, detail) => send(kind, detail),
): (dt: number) => void {
  let seconds = 0;
  let next = 0;
  const thresholds = [0, 60, 300, 1200];
  const advance = () => {
    while (next < thresholds.length && seconds >= thresholds[next]) record('duration', DURATION[next++]);
  };
  void touch.then(advance);
  // Keep the historical first-hide series compatible with existing dashboards.
  let sent = false;
  const leave = (): void => {
    if (sent || !next) return;
    sent = true;
    record('time', timeSpan(seconds));
  };
  if (typeof addEventListener === 'function') {
    addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && leave());
  }
  return (dt) => {
    seconds += dt;
    if (next && next < thresholds.length && seconds >= thresholds[next]) advance();
  };
}

// ---------------------------------------------------------------- the way to a first home

/**
 * The steps of a new player's way to a first home (`homesUi.ts`), sent as kind "firsthome" with the step as
 * its word, so that the counts show where new players stop between the second delivery and the repaired flat:
 * - "offered": the card "Private mission: your first home" shown for the first time in this browser;
 * - "again": the card shown once more, after a "Later" (on the same visit or a later one);
 * - "yes" ("Show me the place") and "later": its answers;
 * - "arrived": the car among the marked worn-down flats;
 * - "bought": one of them bought; "otherflat": a first flat bought that is not one of them;
 * - "repaired": the worn-down flat repaired by a station's package (with it, the story's chapter 3).
 * "again" and "later" are counted each time, the others once a browser: what was counted is kept in it
 * (`3da-counted`, as "firsthome:offered") and never sent. Counts only: the word and a number for the day.
 * The database drops a word it does not list (`docs/supabase/play_counts_firsthome.sql`,
 * `tests/playCounts.test.ts`).
 */
export const FIRST_HOME = ['offered', 'again', 'yes', 'later', 'arrived', 'bought', 'otherflat', 'repaired'] as const;
export type FirstHomeStep = (typeof FIRST_HOME)[number];

const COUNTED = '3da-counted';
/** counted on this page, for a browser that keeps nothing */
const countedHere = new Set<string>();

/** A step on the way to a first home. The card's showing is "offered": a second showing is sent as "again". */
export function countFirstHome(step: Exclude<FirstHomeStep, 'again'>): void {
  if (step === 'bought' || step === 'otherflat') journey.mark('keys');
  if (step === 'repaired') journey.mark('repair');
  if (step === 'later') return send('firsthome', step);
  const key = `firsthome:${step}`;
  let before = countedHere.has(key);
  countedHere.add(key);
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(COUNTED) ?? '[]');
    const list = Array.isArray(kept) ? kept.filter((v): v is string => typeof v === 'string') : [];
    before ||= list.includes(key);
    if (!before) localStorage.setItem(COUNTED, JSON.stringify([...list, key].slice(-200)));
  } catch {
    /* nothing kept in this browser: once for this page */
  }
  if (!before) send('firsthome', step);
  else if (step === 'offered') send('firsthome', 'again');
}

/** One anonymous sequence per page starting the local tutorial. No saved identifier. */
export const JOURNEY = ['begin','moving','steer','map','timeout','retry','first','second','keys','repair','story','jobs'] as const;
type Milestone = typeof JOURNEY[number];
export function newJourney(report: (word: Milestone) => void) {
  const seen = new Set<Milestone>();
  function mark(word: Milestone) {
    if (seen.has(word) || (word !== 'begin' && !seen.has('begin'))) return;
    if (seen.has('first') && ['moving','steer','map','timeout','retry'].includes(word)) return;
    if (word === 'repair' && !seen.has('keys')) return;
    // Record which continuation was presented at the first result accepted.
    if ((word === 'story' || word === 'jobs') && (seen.has('story') || seen.has('jobs'))) return;
    seen.add(word);
    report(word);
  }
  return { start: () => mark('begin'), mark, delivery: () => mark(seen.has('first') ? 'second' : 'first') };
}
export const journey = newJourney(word => send('journey', word));
