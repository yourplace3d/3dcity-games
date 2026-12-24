/**
 * Players from before the haulage opening: who is one, what they answered, and when they are asked how it was.
 * Rules only, no screen: the cards are `returningUi.ts`. On with the opening itself (`openingTrial.ts`: with no word
 * in the address since 24 December 2026); with the opening off nothing here is read or written.
 *
 * The owner, 24 December 2026: "Choice tree like this, not a first time seen player or with save game existing
 * before date of release. Either continue play as is or learn about the story (enter story mode restart fresh or
 * take your riches in your save game and continue ) when missions played feedback request on those come back
 * players". The full card comes once, then a light reminder at every load. Feedback: "Both when first time not
 * given follow up on restart".
 *
 * There is no trustworthy date in a save, so none is compared: a browser is sorted the first time it opens a build
 * with the opening, from what the game had kept before that moment, and the answer is written down. The key's name
 * is outside `3da-` for the reason the opening's own is (`opening.ts`): saves online stay as they are. Before the
 * opening goes live this record has to travel in the save (`docs/opening-returning-review.md`, Codex).
 */
import { readSaved } from './bank';
import { readGarage } from './garage';
import { readHomes } from './homes';
import { begun as openingBegun, KEY as OPENING_KEY, readRecord } from './opening';
import { readSkill } from './skill';
import { readStory } from './story';
import { readPlayerSave } from '../playerSave';
import { readTrophies } from '../trophies';

export const KEY = 'haulage-returning';

/** `new`: a newcomer, for whom nothing changes. `seen`: was here, played nothing. `played`: has a game. */
export type Kind = 'new' | 'seen' | 'played';
/**
 * What was answered. `asis`: carry on as before. `later`: "See the story", then "Not now". `story`: the story, by
 * someone with nothing to bring. `bring`, `fresh`: the second card's two ways. None yet: the first card is due.
 */
export type Choice = 'asis' | 'later' | 'story' | 'bring' | 'fresh';
/** When the feedback card comes: after the first job following the opening, at the next visit, once more later. */
export type Moment = 'job' | 'visit' | 'again';

export interface Returning {
  v: 1;
  kind: Kind;
  choice?: Choice;
  /** the moments the feedback card was shown at */
  asked?: Moment[];
  /** the server said it has the text */
  sent?: true;
  /** the Discord was opened from the card: not the same as something written */
  discord?: true;
}

export type Read = (key: string) => string | null;

const KINDS: Kind[] = ['new', 'seen', 'played'];
const CHOICES: Choice[] = ['asis', 'later', 'story', 'bring', 'fresh'];
const MOMENTS: Moment[] = ['job', 'visit', 'again'];

/** The record a kept text holds, or null for none or anything that cannot be read. */
export function readReturning(raw: string | null): Returning | null {
  try {
    const r = JSON.parse(raw ?? 'null') as Partial<Returning> | null;
    if (!r || typeof r !== 'object' || r.v !== 1 || !KINDS.includes(r.kind as Kind)) return null;
    const asked = Array.isArray(r.asked) ? MOMENTS.filter((m) => r.asked!.includes(m)) : [];
    return {
      v: 1,
      kind: r.kind as Kind,
      ...(CHOICES.includes(r.choice as Choice) ? { choice: r.choice } : {}),
      ...(asked.length ? { asked } : {}),
      ...(r.sent === true ? { sent: true as const } : {}),
      ...(r.discord === true ? { discord: true as const } : {}),
    };
  } catch {
    return null;
  }
}

/**
 * What a browser's keys say of who is there. A language or a way of playing alone is a newcomer's: the page keeps
 * those at a touch of a button before anything was played, and the visit's day is the mark of having been here.
 */
export function evidence(get: Read): Kind {
  const save = readPlayerSave(get('drive-it-3d'));
  const story = readStory(get('3da-story'));
  const garage = readGarage(get('3da-garage'));
  const has = (k: string): boolean => !!get(k);
  if (
    save.cash > 0 || save.delivered > 0 ||
    readHomes(get('3da-homes')).homes.length > 0 || readSaved(get('3da-bank')) > 0 ||
    garage.owned.length > 0 || garage.cars.length > 0 ||
    // (the first chapter opens by itself on a first visit)
    story.open > 1 || Object.keys(story.done).length > 0 ||
    Object.keys(readTrophies(get('3da-trophies')).got).length > 0 || readSkill(get('3da-skill')).total > 0 ||
    has('3da-scores') || has('3da-save-code')
  ) return 'played';
  if (has('3da-visit-day') || get('3da-coached') === '1' || has('drive-it-3d') || has('3da-story') || has('3da-homes')) return 'seen';
  return 'new';
}

/**
 * Who is here, decided once: the kept answer; else someone who began the opening before there was a card is in it
 * already and gets none; else what the browser's keys say.
 */
export function sorted(get: Read): Returning {
  const kept = readReturning(get(KEY));
  if (kept) return kept;
  if (openingBegun(readRecord(get(OPENING_KEY))) || get('3da-opening-day')) return { v: 1, kind: 'new' };
  return { v: 1, kind: evidence(get) };
}

/**
 * The Christmas run is asked for in the address itself (`?try=christmas`). With the haulage opening's trial on, a run
 * begins as a Christmas run only from a link: this one, a friend's wish or a friend's run. "The old players don t Play
 * Christmas runs anymore ... New players only via Christmas links", the owner, 24 December 2026.
 */
export const asksChristmas = (search: string): boolean => (new URLSearchParams(search).get('try') ?? '').split(',').includes('christmas');

/**
 * Whether this address has a start of its own, so that the card waits for the next plain visit: a friend's run, a
 * party, a city to guess, an invitation or a wish, the card that makes one, the films. A place after the `#` is
 * plain: every reload of a game being played has one.
 */
export function ownStart(search: string): boolean {
  const q = new URLSearchParams(search);
  return ['c', 'p', 'g', 'bday', 'xmas', 'party', 'wish', 'invite', 'einladen', 'films'].some((k) => q.has(k)) || asksChristmas(search);
}

/** The first card is due: someone from before who has not answered it. */
export const cardDue = (r: Returning): boolean => r.kind !== 'new' && !r.choice;
/** The opening may take the place about to be loaded: a newcomer's, or one of someone who chose the story. */
export const inStory = (r: Returning): boolean => r.kind === 'new' || r.choice === 'story' || r.choice === 'bring' || r.choice === 'fresh';
/** Someone from before, whatever they answered: today's story of twelve chapters is over for them. */
export const fromBefore = (r: Returning): boolean => r.kind !== 'new';
/** The light reminder: they answered, and not with the story. */
export const reminds = (r: Returning): boolean => fromBefore(r) && !!r.choice && !inStory(r);

/**
 * The company of chapter 11 takes nobody on any more: no first driver, no new depot, no new property team. The owner,
 * 24 December 2026: "it had no sense yet so i d say it s gone for good". Not for someone who has not answered the
 * first card (a link with a start of its own holds it back: today's game whole until then), nor with the switch off.
 * What a player has of it stays theirs: drivers at work go on and can be called back (`companyUi.ts`).
 */
export const companyGone = (r: Returning | null): boolean => !!r && !cardDue(r);

/**
 * Whether to ask how the new beginning was, and as which of the three moments. Only someone from before who played
 * the story, and only until they wrote or went to the Discord. `doneBefore`: the opening was over as the page
 * opened, so this is a later visit; `job`: a job was done since it ended. A page asks once at most (its caller's
 * part), so the first job of the next visit is not a second question in the same sitting.
 */
export function askDue(r: Returning, at: { doneBefore: boolean; job: boolean }): Moment | null {
  if (!fromBefore(r) || !inStory(r) || r.sent || r.discord) return null;
  const had = (m: Moment): boolean => !!r.asked?.includes(m);
  if (at.doneBefore) return !had('visit') ? 'visit' : !had('again') ? 'again' : null;
  return at.job && !had('job') ? 'job' : null;
}

export function loadReturning(): Returning | null {
  try {
    return readReturning(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/** Whether it was kept. Where it was not (a private window) the card comes again, and nothing else is lost. */
export function storeReturning(r: Returning): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
    return true;
  } catch {
    return false;
  }
}

/** Another game took this one's place (a link from another device), or the trial begins again. */
export function clearReturning(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing was kept */
  }
}
