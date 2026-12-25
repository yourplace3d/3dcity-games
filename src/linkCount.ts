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
 * The haulage opening and the pump (`count_play`, kinds "opening", "otto" and "pump"; the owner, 23 December 2026:
 * "Yes build the counts in"). The game sends them wherever it sends any count, which is the live game; the
 * database drops these three kinds, and the word "40m" of the kind "duration", until
 * `docs/supabase/play_counts_opening.sql` is applied on the owner's word. Their words are listed and explained
 * where they are sent, at the end of this file. With them, and dropped by the database until the same change: a
 * driving level reached (kind "skill"; the owner, 24 December 2026: "Yes add the three counts with the opening").
 * And three more words of the kind "opening" (`OPENING_BENCH`; the owner, 24 December 2026: "Yes approved, pass it
 * to the builder"): where a new opening stands when its first list is finished and paid for.
 *
 * A preview and the dev server send nothing. There, each word that would have been counted is kept in a list
 * in the page's memory with the active minute and second it happened at (`notSent`), and the developer console
 * shows it as "Counts (not sent)".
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

/** Seconds of active play on this page: the clock `countTime` keeps (driving or walking, not paused, not on a card). */
let active = 0;
export const activeSeconds = (): number => active;

/** A word that would have been counted, and when on the active clock. Kept in memory only, never sent. */
export interface NotSent {
  kind: string;
  detail: string;
  minute: number;
  second: number;
}
const tally: NotSent[] = [];
/** What a preview or the dev server would have counted on this page, oldest first. */
export const notSent = (): readonly NotSent[] => tally;
const TALLY_MOST = 500;

/** In a preview or on the dev server: the word goes on the list instead of to the database. No network. */
function keep(kind: string, detail: string): void {
  if (!isPreview() && !import.meta.env.DEV) return;
  const s = Math.floor(active);
  tally.push({ kind, detail, minute: Math.floor(s / 60), second: s % 60 });
  if (tally.length > TALLY_MOST) tally.shift();
}

function send(kind: string, detail = ''): void {
  if (quiet()) return keep(kind, detail);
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
 * Only active game frames advance this clock. No session identifier is needed.
 * "40m" since 24 December 2026 (the owner, asked whether to add it: "If u say we need them"): a longer band beside
 * "20m", counted the same way. The database drops it until `docs/supabase/play_counts_opening.sql` is applied. */
export const DURATION = ['touched', '1m', '5m', '20m', '40m'] as const;
export function countTime(
  touch = person,
  record: (kind: 'time' | 'duration', detail: string) => void = (kind, detail) => send(kind, detail),
): (dt: number) => void {
  let seconds = 0;
  let next = 0;
  const thresholds = [0, 60, 300, 1200, 2400];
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
    active = seconds;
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

/**
 * Whether this is the first time in this browser for the key: it is noted in the browser's list, which no count
 * carries. The list is a `3da-` key, so it is part of a game saved online under a name (`cloud.ts`).
 */
function firstTime(key: string, here = false): boolean {
  let before = countedHere.has(key);
  countedHere.add(key);
  if (here) return !before;
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(COUNTED) ?? '[]');
    const list = Array.isArray(kept) ? kept.filter((v): v is string => typeof v === 'string') : [];
    before ||= list.includes(key);
    if (!before) localStorage.setItem(COUNTED, JSON.stringify([...list, key].slice(-200)));
  } catch {
    /* nothing kept in this browser: once for this page */
  }
  return !before;
}

/** A step on the way to a first home. The card's showing is "offered": a second showing is sent as "again". */
export function countFirstHome(step: Exclude<FirstHomeStep, 'again'>): void {
  if (step === 'bought' || step === 'otherflat') journey.mark('keys');
  if (step === 'repaired') journey.mark('repair');
  if (step === 'later') return send('firsthome', step);
  if (firstTime(`firsthome:${step}`)) send('firsthome', step);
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

// ---------------------------------------------------------------- the haulage opening, Otto and the pump

/**
 * Built on the owner's word of 23 December 2026 ("Yes build the counts in") and not switched on: the database
 * drops the kinds "pump", "opening" and "otto" until `docs/supabase/play_counts_opening.sql` is applied, which
 * waits for his word. A "once a browser" word sent before that is noted in the browser all the same and is not
 * sent again: the database change belongs before the deploy. What they are for: `docs/opening-counts.md`. Counts only, as everywhere: a word and a
 * number for the day. The word lists below are the ones the database lists (`tests/playCounts.test.ts`).
 */

/**
 * The repair at a pump, kind "pump", each counted every time:
 * - "shown": the card with the repair on the screen;
 * - "free": the opening's first repair, which costs nothing; "paid": a repair paid for;
 * - "short": refused for lack of money; "closed": the card left without a repair;
 * - "paid-job" and "short-job": the same two during a job, should a repair be allowed there.
 * The price is not sent: each price and its date belong in the devlog.
 */
export const PUMP = ['shown', 'free', 'paid', 'short', 'closed', 'paid-job', 'short-job'] as const;
export type PumpWord = (typeof PUMP)[number];
export function countPump(word: PumpWord): void {
  send('pump', word);
}

/** The stages of the haulage opening, in order: each once a browser. */
export const OPENING_STAGES = ['begin', 'lawyer', 'bank', 'home', 'delivered', 'pump', 'repaired', 'done'] as const;
/** How long it took to the home, in active minutes: under 3, 3 to 5, 5 to 8, over 8. Once a browser. */
export const OPENING_HOME_TIME = ['home-u3', 'home-3to5', 'home-5to8', 'home-over8'] as const;
/** The van's harm: slow and smoking for the first time on this page (under 35), and wrecked. Once a page load. */
export const OPENING_HARM = ['limp', 'wrecked'] as const;
/** Here again after the opening was finished: on the next day, and within a week. Once a browser. */
export const OPENING_BACK = ['back-next', 'back-week', 'back-sameday'] as const;
/**
 * A day's list of orders finished (Home, after the opening), with how many orders it had: 5 on the first day, one
 * more each day up to 10. Every time a list is completed. The owner, 24 December 2026, asked whether to add it:
 * "If u say we need them".
 */
export const OPENING_LIST = ['list5', 'list6', 'list7', 'list8', 'list9', 'list10'] as const;
/**
 * Where a new opening stands as its first day's list of five is finished and paid for: "belowcash" with cash under
 * `BENCH_CASH`; "cashonly" with that much or more at driving level 1; "cashandskill" with that much or more at
 * driving level `BENCH_LEVEL` or higher (the level the player reads: `skill.ts` counts from 0 and the game shows
 * one more). One word for each new opening; an opening that sent "belowcash" sends once more, "cashonly" or
 * "cashandskill", at the first later list it finishes and is paid for with `BENCH_CASH` or more. So two at most.
 * The owner, 24 December 2026, asked "Do you approve the three new words, with the second sending at the first
 * later list that ends at $1,500 or more?": "Yes approved, pass it to the builder".
 *
 * $1,500 AND LEVEL 2 ARE BENCHMARKS FOR RESEARCH ONLY: they fix no price and no rule of the business tree.
 */
export const OPENING_BENCH = ['belowcash', 'cashonly', 'cashandskill'] as const;
export const OPENING_DAY_WORDS = ['jobwhileout'] as const;
/** the benchmark's cash ($) and driving level (as shown, from 1): for research only, no price and no rule */
export const BENCH_CASH = 1500;
export const BENCH_LEVEL = 2;
/** Every word of the kind "opening": the six lists above, written out so that a build without a caller drops it. */
export const OPENING = [
  'begin', 'lawyer', 'bank', 'home', 'delivered', 'pump', 'repaired', 'done',
  'home-u3', 'home-3to5', 'home-5to8', 'home-over8', 'limp', 'wrecked', 'back-next', 'back-week', 'back-sameday',
  'list5', 'list6', 'list7', 'list8', 'list9', 'list10',
  'belowcash', 'cashonly', 'cashandskill',
  'jobwhileout',
] as const;
export type OpeningStage = (typeof OPENING_STAGES)[number];

/**
 * The day the opening was finished, kept in the browser like `3da-visit-day`. No count carries it; as a `3da-`
 * key it is part of a game saved online under a name (`cloud.ts`).
 */
const OPENING_DAY = '3da-opening-day';

/**
 * Where nothing is sent (a preview, the dev server, a test browser) the opening and Otto are counted for the
 * page alone: nothing of them is read from or written to the browser, so a play there leaves no `3da-` key of
 * the counts behind. In the live game, which sends its counts, `3da-counted`, `3da-opening-day` and
 * `3da-otto-asks` are kept, and as `3da-` keys they are part of a game saved online (`cloud.ts`).
 */
const pageOnly = (): boolean => quiet();

/** A stage of the opening reached, once a browser. "done" also keeps the day, for `countOpeningBack`. */
export function countOpening(stage: OpeningStage): void {
  if (!firstTime(`opening:${stage}`, pageOnly())) return;
  if (stage === 'done' && !pageOnly()) {
    try {
      localStorage.setItem(OPENING_DAY, today());
    } catch {
      /* nothing kept: no return is counted for this browser */
    }
  }
  send('opening', stage);
}

/** The band a time to the home falls in. What is sent is the band, never the time. */
export function homeTimeBand(seconds: number): (typeof OPENING_HOME_TIME)[number] {
  return seconds < 180 ? 'home-u3' : seconds < 300 ? 'home-3to5' : seconds < 480 ? 'home-5to8' : 'home-over8';
}

/**
 * The home reached: how long it took, as a band, once a browser. The time is the active clock of this page
 * (`activeSeconds`), so a page loaded again on the way counts only what came after: the caller may pass its own.
 */
export function countOpeningHomeTime(seconds = activeSeconds()): void {
  if (firstTime('opening:home-time', pageOnly())) send('opening', homeTimeBand(seconds));
}

const harmed = new Set<string>();
/** The van under 35 ("limp") or wrecked, once a page load. */
export function countOpeningHarm(what: (typeof OPENING_HARM)[number]): void {
  if (harmed.has(what)) return;
  harmed.add(what);
  send('opening', what);
}

/** The word for a finished list of `orders` orders, or null for a length the game never asks for (streets that yielded fewer than five). */
export function listWord(orders: number): (typeof OPENING_LIST)[number] | null {
  const word = `list${orders}`;
  return (OPENING_LIST as readonly string[]).includes(word) ? (word as (typeof OPENING_LIST)[number]) : null;
}

/**
 * A day's list of orders is finished, whoever drove its last order: counted every time, with its length. A list
 * shorter than five (thin streets) is not counted: there is no word for it.
 */
export function countOpeningList(orders: number): void {
  const word = listWord(orders);
  if (word) send('opening', word);
}

/**
 * What an opening has sent of the benchmark's words so far: '' nothing, 'below' "belowcash" (one more may follow),
 * 'done' nothing more. Kept in the opening's own record (`game/opening.ts`, `bench`), never sent.
 */
export type BenchState = '' | 'below' | 'done';

/**
 * The benchmark's word for a list finished and paid for, and what the opening has sent after it. `cash`: the
 * player's cash at that moment; `level`: the driving level as shown (from 1); `state`: what was sent before.
 * Null where nothing is sent: all was sent ('done'), or "belowcash" was and the cash is still under `BENCH_CASH`.
 * Whether the list is one that is judged at all (the first day's, or a later one) is the caller's
 * (`benchDue` in `game/opening.ts`). For research only: no price and no rule hangs on it.
 */
export function benchWord(cash: number, level: number, state: BenchState): { word: (typeof OPENING_BENCH)[number] | null; state: BenchState } {
  if (state === 'done' || !Number.isFinite(cash)) return { word: null, state };
  if (cash < BENCH_CASH) return state === 'below' ? { word: null, state } : { word: 'belowcash', state: 'below' };
  return { word: level >= BENCH_LEVEL ? 'cashandskill' : 'cashonly', state: 'done' };
}

/**
 * A list that is judged was finished and is paid for: its word is sent, if it has one, and what the opening has
 * sent after it comes back, for the caller to keep in the opening's record. The count is the word alone: not the
 * cash, not the level, nothing that says who. In a preview and on the dev server the word goes on the list of
 * what was not sent, as every count does there.
 */
export function countOpeningBench(cash: number, level: number, state: BenchState): BenchState {
  const next = benchWord(cash, level, state);
  if (next.word) send('opening', next.word);
  return next.state;
}

/** Whole days from one YYYY-MM-DD to another, on this device's calendar; NaN where either is not a day. */
function daysBetween(from: string, to: string): number {
  const at = (day: string): number => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
    return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : NaN;
  };
  return Math.round((at(to) - at(from)) / 86400000);
}

/**
 * A browser that finished the opening is here again: "back-next" on the day after, "back-week" on any of the
 * seven days after (so the day after counts as both), each once a browser. It undercounts: a browser that
 * keeps nothing, or another device, is not seen. To be called as a visit begins.
 */
export function countOpeningBack(): void {
  if (pageOnly()) return;
  let done: string | null = null;
  try {
    done = localStorage.getItem(OPENING_DAY);
  } catch {
    return;
  }
  if (!done) return;
  const days = daysBetween(done, today());
  if (!(days >= 1 && days <= 7)) return;
  if (days === 1 && firstTime('opening:back-next')) send('opening', 'back-next');
  if (firstTime('opening:back-week')) send('opening', 'back-week');
}

/** When the page was last in sight in this browser (ms), and the day "back-sameday" was last counted. Never sent. */
const SEEN_AT = '3da-seen-at';
const AGAIN_DAY = '3da-again-day';
/** A break this long makes the next look at the game a return rather than a reload or a glance elsewhere. */
export const SAME_DAY_GAP_MS = 30 * 60 * 1000;

function localDay(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** The page is in sight (again): counts the return where it is one, and keeps the moment. */
function seenNow(): void {
  try {
    const now = Date.now();
    const at = Number(localStorage.getItem(SEEN_AT));
    const day = today();
    if (
      localStorage.getItem(OPENING_DAY) &&
      at > 0 &&
      now - at >= SAME_DAY_GAP_MS &&
      localDay(at) === day &&
      localStorage.getItem(AGAIN_DAY) !== day
    ) {
      localStorage.setItem(AGAIN_DAY, day);
      send('opening', 'back-sameday');
    }
    localStorage.setItem(SEEN_AT, String(now));
  } catch {
    /* nothing kept in this browser: not counted */
  }
}

function seenLast(): void {
  try {
    localStorage.setItem(SEEN_AT, String(Date.now()));
  } catch {
    /* not kept */
  }
}

let watchingSameDay = false;

/**
 * "back-sameday": a browser that finished the opening has the game in sight again on the same day (its own
 * calendar day), half an hour or more after it last had: the page opened again, or a tab left open looked at
 * again. Once a day for each browser. It is the "before" for Otto's later batches, which are meant to bring a
 * player back within the day (the owner, 25 December 2026). The moment the page was last in sight stays in the
 * browser (`3da-seen-at`) and is never sent; like `3da-visit-day` it is no part of a saved game. To be called
 * once as a visit begins.
 */
export function countSameDayBack(): void {
  if (pageOnly()) return;
  seenNow();
  if (watchingSameDay) return;
  watchingSameDay = true;
  addEventListener('pagehide', seenLast);
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? seenLast() : seenNow()));
}

/**
 * Otto's offer, kind "otto":
 * - "offered": his card shown for the first time in this browser; "again": each later showing;
 * - "no": each time he is turned down;
 * - "yes1", "yes2", "yes3plus": the yes, with the showing it came on (the first, the second, a later one),
 *   once a browser.
 * How often the card was shown is a number kept in the browser (`3da-otto-asks`); the count carries only the
 * word. As a `3da-` key the number is part of a game saved online under a name (`cloud.ts`).
 */
export const OTTO = ['offered', 'again', 'no', 'yes1', 'yes2', 'yes3plus', 'batch1', 'batch2', 'daylimit', 'collect-sameday'] as const;
export const OTTO_DAY_WORDS = ['batch1', 'batch2', 'daylimit', 'collect-sameday'] as const;

const DAY_COUNTED = '3da-day-counted';
let dayCountedHere: { day: string; words: string[] } = { day: '', words: [] };
function firstToday(word: string): boolean {
  const day = today();
  if (dayCountedHere.day !== day) dayCountedHere = { day, words: [] };
  let before = dayCountedHere.words.includes(word);
  if (!before) dayCountedHere.words.push(word);
  if (pageOnly()) return !before;
  try {
    const kept = JSON.parse(localStorage.getItem(DAY_COUNTED) ?? 'null') as { day?: unknown; words?: unknown } | null;
    const words = kept && kept.day === day && Array.isArray(kept.words) ? kept.words.filter((v): v is string => typeof v === 'string') : [];
    before ||= words.includes(word);
    if (!before) localStorage.setItem(DAY_COUNTED, JSON.stringify({ day, words: [...words, word].slice(-20) }));
  } catch {
  }
  return !before;
}

export function countOttoBatch(handed: number): void {
  const word = handed === 1 ? 'batch1' : handed === 2 ? 'batch2' : null;
  if (word && firstToday(`otto:${word}`)) send('otto', word);
}
export function countOttoDay(word: 'daylimit' | 'collect-sameday'): void {
  if (firstToday(`otto:${word}`)) send('otto', word);
}
export function countJobWhileOut(): void {
  if (firstToday('opening:jobwhileout')) send('opening', 'jobwhileout');
}
const OTTO_ASKS = '3da-otto-asks';
/** shown on this page, for a browser that keeps nothing */
let ottoAsksHere = 0;

function ottoAsks(): number {
  if (pageOnly()) return ottoAsksHere;
  try {
    const n = Number(localStorage.getItem(OTTO_ASKS) ?? '0');
    return Math.max(ottoAsksHere, Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
  } catch {
    return ottoAsksHere;
  }
}

/** Otto's card shown, or its answer. */
export function countOtto(what: 'shown' | 'no' | 'yes'): void {
  if (what === 'no') return send('otto', 'no');
  if (what === 'shown') {
    const asks = ottoAsks() + 1;
    ottoAsksHere = asks;
    try {
      if (!pageOnly()) localStorage.setItem(OTTO_ASKS, String(asks));
    } catch {
      /* nothing kept in this browser: counted for this page */
    }
    return send('otto', asks === 1 ? 'offered' : 'again');
  }
  if (!firstTime('otto:yes', pageOnly())) return;
  const asks = ottoAsks();
  send('otto', asks <= 1 ? 'yes1' : asks === 2 ? 'yes2' : 'yes3plus');
}

// ---------------------------------------------------------------- a driving level reached

/**
 * A driving level reached (`game/skill.ts`), kind "skill": "level2" to "level6", and "level7plus" for level 7
 * and every level after it. The number in the word is the one the player reads on the banner ("Level 2"); the
 * game's own count of levels begins at 0, so its level 1 is "level2". Each word once a browser, sent as the
 * level is reached while playing. No backfill: a level a browser holds already is never counted. Where one
 * bank of points passes two levels, each level passed is counted (`levelsPassed`). Not part of the opening: counted for every player
 * of the live game. The owner, 24 December 2026, asked whether three more counts go in with the opening's
 * database change: "Yes add the three counts with the opening" (the other two: a finished list and "40m").
 * The database drops the kind until `docs/supabase/play_counts_opening.sql` is applied.
 */
export const SKILL = ['level2', 'level3', 'level4', 'level5', 'level6', 'level7plus'] as const;

/**
 * The word for a level reached, from the game's count of it (`levelUp` of `game/skill.ts`: 0 for the level the
 * player reads as 1). Null for the first level, which nobody reaches, and for what is no level.
 */
export function levelWord(level: number): (typeof SKILL)[number] | null {
  if (!Number.isInteger(level) || level < 1) return null;
  return level >= 6 ? 'level7plus' : (`level${level + 1}` as (typeof SKILL)[number]);
}

/**
 * A level reached, once a browser for each word. Where nothing is sent (a preview, the dev server, a test
 * browser) it is counted for the page alone, like the opening's: nothing is read from or written to the browser.
 */
export function countLevel(level: number, from = level - 1): void {
  // a jump over a level counts each level passed, not only the one landed on
  for (const l of levelsPassed(from, level)) {
    const word = levelWord(l);
    if (word && firstTime(`skill:${word}`, pageOnly())) send('skill', word);
  }
}
/** The levels reached on the way from `from` (held already, not counted) up to `to`. */
export function levelsPassed(from: number, to: number): number[] {
  if (!Number.isInteger(to) || to < 1) return [];
  const start = Number.isInteger(from) && from >= 0 && from < to ? from : to - 1;
  return Array.from({ length: to - start }, (_, i) => start + 1 + i);
}
