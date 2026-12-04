/**
 * The story (the owner, 26 November 2026; `docs/brainstorm-story.md`): eight chapters that put what the
 * game has in order, from a parked car to a whole building. This file holds the rules alone, with no
 * screen: which chapter is open, when the next one opens, and what each says. `storyUi.ts` shows it.
 *
 * The rules:
 * - Chapters 1 to 3 open one after another, on any day: a first visit plays straight through to the first
 *   flat ("free to the flat"). From chapter 4 on, one new chapter on each new day you play: the next opens
 *   once the one before is done, and not on the day the one before opened.
 * - The story never locks what the game allows: what a chapter asks may be done before it opens, and it
 *   counts when the chapter comes. Only the scenes wait for their day.
 * - Chapter 5 is the one that cannot be done before it opens: it is where the people at the stations are
 *   met, and they write on its day. A job counts for someone who has written; the others' count from
 *   the day they write.
 * - A chapter is done only when it is played (the owner, 2 December 2026: "they read as done but I never
 *   actively played them"): what it asks counts from the moment it became the next chapter, never from what
 *   the player had before (`Base`). A player who is further on still has what they hold ticked at once,
 *   silently, so nothing the story unlocks is taken away; but those chapters show as not played, and the
 *   story starts them at chapter 1 like anyone else.
 * - The story is played in order (the owner, 3 December 2026: "if I try to play the story in the row it
 *   doesn't work"): the chapter open is always the first one not played (`current`), worked out again
 *   each time the story is read and moved on, never kept apart from what was played. A played chapter can
 *   be picked on the Story tab and played again (`pick`): the current one comes back once it is done.
 *   Chapters ahead of the current one wait for it, whatever the player holds.
 * - Chapter 8 is the tenants' dispute (`dispute.ts`): it happens in the home town, at a home there, and is
 *   done once it is settled, whichever way.
 *
 * Kept in the browser under `3da-story`, so saving online carries it along.
 */

import type { JobKind } from './services';
import type { Names } from './names';
import type { Stage } from './events';
import { FIXER_MIN } from './renovation';
import { money, T } from '../i18n';
import type { Case } from '../lang/en';

const STORE = '3da-story';

export const CHAPTERS: readonly string[] = T.chapters;
/** chapters there are */
export const ALL = CHAPTERS.length;
/** chapters built so far: the rest come in an update */
export const BUILT = 10;
/**
 * chapters that open as soon as the one before is done, on any day: all of them (the owner, 3 December 2026:
 * "the whole per day thing must be rethought": the story plays through in one sitting, held back only by
 * what each chapter asks; only rent, the daily home point and the scenes that come round stay tied to days)
 */
export const FREE = BUILT;
/** the chapter where the people at the stations are met: it cannot be done before it opens */
export const MEET = 5;
/** messages kept for the menu */
export const INBOX_MAX = 24;
/** people's messages waiting to be shown, kept so that a closed page loses none */
export const PENDING_MAX = 12;
/** lines kept for "The story so far" */
export const SOFAR_MAX = 20;
/** scenes kept as shown */
export const SAID_MAX = 200;

/** Who speaks: the game itself, or a person, each with a look of their own. */
export type Who = 'game' | 'pump' | 'flame' | 'shield' | 'neighbour' | 'friends' | 'tenants';
export type Person = Exclude<Who, 'game'>;
/**
 * A person's message waiting to be shown. `from`: who it is from, where the story's names don't say it (the
 * tenants of a home); `anywhere`: shown wherever the player is (a dispute's notes, which belong to a home
 * in the part of town being played), not only in the home town.
 */
export interface Pending {
  who: Person;
  text: string;
  from?: string;
  anywhere?: boolean;
}

/** The people at the stations, by the job their station hands out. */
export const PERSON_OF: Record<Exclude<JobKind, 'plain'>, Person> = { supply: 'pump', rush: 'flame', clean: 'shield' };
export const STATION_JOBS: Array<Exclude<JobKind, 'plain'>> = ['supply', 'rush', 'clean'];

export interface Message {
  who: Who;
  /** who it is from, as shown ("Mira · the pump"); for the friends, the friend's name */
  from: string;
  text: string;
  /** the day it came (YYYY-MM-DD) */
  day: string;
}

/**
 * What the player had when a chapter became the next one: what it asks counts from there (the owner, 2 December
 * 2026), so nothing done before, and nothing the player simply holds, plays it for them.
 */
export interface Base {
  delivered: number;
  homes: number;
  buildings: number;
  settled: number;
  /** times money was paid in at a bank (`Story.tally`) */
  paidIn: number;
  /** parties thrown at a home of the player's (`Story.tally`) */
  parties: number;
  /** the first-home mission's stage then: a mission under way counts as played on */
  reno: Snapshot['reno'];
  /** customers' cars found, garages owned and cars kept in them (chapters 9 and 10); none in a base kept before */
  finds?: number;
  garages?: number;
  kept?: number;
  /** runs of three finished in a city new to the player, and runs that scored the round's sum (missions 1 and 2 in a round) */
  newRuns?: number;
  bigRuns?: number;
}

/**
 * A round of the missions that come round again (the owner, 4 December 2026: "the ten main missions come round
 * again, over and over"): once the story is played through, each mission of `MISSIONS` once, in an order drawn
 * by chance, any of them pickable instead. `n` is 2 for the first round after the story.
 */
export interface Round {
  n: number;
  /** the missions still to play this round, the next one first */
  deck: number[];
  /** the missions played this round, in order */
  done: number[];
  /** the cities played in before the open mission opened: mission 1 asks for a new one */
  seen: string[];
}

export interface Story {
  /** the chapter open now, or the next one waiting for its day; `BUILT + 1` once every chapter built is done */
  open: number;
  /** what the player had as `open` became the next chapter; none in a story kept before this was */
  base?: Base;
  /** the round of missions under way, once the story is played through */
  round?: Round;
  /** the cities played in, by name (`nearCity`), for mission 1 in a round; the newest last */
  cities?: string[];
  /** a played chapter picked on the Story tab interrupted the current one, open since `opened` ('' if it never opened): it comes back when the picked one is done */
  resume?: { n: number; opened: string; base?: Base };
  /** what the game doesn't keep a count of itself, counted by the story */
  tally: { paidIn: number; parties: number; finds?: number; newRuns?: number; bigRuns?: number };
  /** the day `open` opened; '' while it waits for a new day */
  opened: string;
  /** the day the last chapter opened */
  last: string;
  /** chapters done, with the day; `silent`: ticked at once from what the player had, not played */
  done: Record<number, { day: string; silent?: boolean }>;
  /** the first day of the story */
  first: string;
  /**
   * kinds of station job delivered, for chapter 5: before it opens, since the story began; from then on,
   * those of the people met by then and those delivered since
   */
  kinds: JobKind[];
  /** the scenes already shown, each once */
  said: string[];
  /** the messages, newest last */
  inbox: Message[];
  /** the people's messages still to be shown: they wait for a quiet moment, and for the home town */
  pending: Pending[];
  /** the friends' messages shown so far: the three take turns */
  turn: number;
  /** the people's names, drawn once from the home town */
  names?: Names;
  /** "The story so far": each choice made, and how it went, newest last */
  sofar: Array<{ day: string; text: string }>;
  /** the people's scenes offered, with the last day each was: offered once a day until played */
  offered: Record<string, string>;
  /** the scenes that come round again, with the day each was last played */
  played: Record<string, string>;
}

/** What the game holds, as the story reads it. */
export interface Snapshot {
  /** deliveries ever made */
  delivered: number;
  homes: number;
  /** the first-home mission's stage, or null */
  reno: 'find' | 'flat' | 'buy' | 'rest' | 'paint' | 'done' | null;
  /** money in the bank */
  saved: number;
  /** a party has been thrown */
  partied: boolean;
  /** a whole building is owned */
  building: boolean;
  /** the first home is a whole building: the house the neighbour lives in */
  firstWhole?: boolean;
  /** tenants' disputes settled, in all */
  settled: number;
  /** where the open dispute stands, if one is open */
  dispute: Stage | null;
  /** a court's order has brought new tenants to a home */
  moved?: boolean;
  /** whole buildings owned */
  buildings?: number;
  /** times paid in at a bank, and parties thrown, as `Story.tally` counts them */
  paidIn?: number;
  parties?: number;
  /** customers' cars found and handed over (or wrecked on the way), as `Story.tally` counts them */
  finds?: number;
  /** garages owned, and cars kept in them */
  garages?: number;
  kept?: number;
  /** as `Story.tally` counts them: runs of three in a new city, and runs that scored the round's sum */
  newRuns?: number;
  bigRuns?: number;
}

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const WHO: Who[] = ['game', 'pump', 'flame', 'shield', 'neighbour', 'friends', 'tenants'];
const JOBS: JobKind[] = ['plain', 'supply', 'rush', 'clean'];

/** A story that has not begun. */
export function none(): Story {
  return { open: 0, opened: '', last: '', done: {}, tally: { paidIn: 0, parties: 0, finds: 0 }, first: '', kinds: [], said: [], inbox: [], pending: [], turn: 0, sofar: [], offered: {}, played: {} };
}

export function readStory(raw: string | null): Story {
  try {
    const k = JSON.parse(raw ?? 'null') as Partial<Story> | null;
    if (!k || typeof k !== 'object') return none();
    const open = typeof k.open === 'number' && Number.isInteger(k.open) ? Math.max(0, Math.min(BUILT + 1, k.open)) : 0;
    const done: Story['done'] = {};
    if (k.done && typeof k.done === 'object') {
      for (const [n, d] of Object.entries(k.done)) {
        const c = Number(n);
        if (Number.isInteger(c) && c >= 1 && c <= ALL && d && isDay(d.day)) done[c] = d.silent ? { day: d.day, silent: true } : { day: d.day };
      }
    }
    const inbox = Array.isArray(k.inbox)
      ? k.inbox.flatMap((m) => (m && WHO.includes(m.who) && typeof m.text === 'string' && typeof m.from === 'string' && isDay(m.day) ? [{ who: m.who, from: m.from.slice(0, 80), text: m.text.slice(0, 400), day: m.day }] : [])).slice(-INBOX_MAX)
      : [];
    const pending = Array.isArray(k.pending)
      ? (k.pending as Array<{ who?: unknown; text?: unknown; from?: unknown; anywhere?: unknown } | null>)
          .flatMap((m): Pending[] =>
            m && typeof m.who === 'string' && m.who !== 'game' && WHO.includes(m.who as Who) && typeof m.text === 'string'
              ? [{ who: m.who as Person, text: m.text.slice(0, 400), ...(typeof m.from === 'string' && m.from ? { from: m.from.slice(0, 80) } : {}), ...(m.anywhere === true ? { anywhere: true } : {}) }]
              : [],
          )
          .slice(-PENDING_MAX)
      : [];
    const offered: Record<string, string> = {};
    if (k.offered && typeof k.offered === 'object') for (const [key, d] of Object.entries(k.offered)) if (isDay(d)) offered[key] = d;
    const played: Record<string, string> = {};
    if (k.played && typeof k.played === 'object') for (const [key, d] of Object.entries(k.played)) if (isDay(d)) played[key] = d;
    const sofar = Array.isArray(k.sofar) ? k.sofar.flatMap((l) => (l && isDay(l.day) && typeof l.text === 'string' ? [{ day: l.day, text: l.text.slice(0, 200) }] : [])).slice(-SOFAR_MAX) : [];
    const names = readNames(k.names);
    const base = readBase(k.base);
    const r = k.resume as Story['resume'] | undefined;
    const resume = r && typeof r === 'object' && Number.isInteger(r.n) && r.n >= 1 && r.n <= BUILT ? { n: r.n, opened: isDay(r.opened) ? r.opened : '', ...(readBase(r.base) ? { base: readBase(r.base)! } : {}) } : null;
    const t = (k.tally ?? {}) as Partial<Story['tally']>;
    const count = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : 0);
    const round = readRound(k.round);
    const cities = Array.isArray(k.cities) ? [...new Set(k.cities.filter((c): c is string => typeof c === 'string' && c.length > 0 && c.length < 80))].slice(-CITIES_MAX) : [];
    const story: Story = {
      open,
      ...(base ? { base } : {}),
      ...(resume ? { resume } : {}),
      ...(round ? { round } : {}),
      ...(cities.length ? { cities } : {}),
      tally: { paidIn: count(t.paidIn), parties: count(t.parties), finds: count(t.finds), ...(count(t.newRuns) ? { newRuns: count(t.newRuns) } : {}), ...(count(t.bigRuns) ? { bigRuns: count(t.bigRuns) } : {}) },
      opened: isDay(k.opened) ? k.opened : '',
      last: isDay(k.last) ? k.last : '',
      done,
      first: isDay(k.first) ? k.first : '',
      kinds: Array.isArray(k.kinds) ? [...new Set(k.kinds.filter((j): j is JobKind => JOBS.includes(j)))] : [],
      // the newest kept, like every other list: a scene just played is never the one forgotten
      said: Array.isArray(k.said) ? [...new Set(k.said.filter((s): s is string => typeof s === 'string'))].slice(-SAID_MAX) : [],
      inbox,
      pending,
      turn: typeof k.turn === 'number' && Number.isInteger(k.turn) && k.turn >= 0 ? k.turn % 3 : 0,
      ...(names ? { names } : {}),
      sofar,
      offered,
      played,
    };
    return settle((k as { v?: unknown }).v === VERSION ? story : fromV1(story));
  } catch {
    return none();
  }
}

/** the story's format: 2 since chapters count only when played */
const VERSION = 2;

/**
 * A story kept before chapters had to be played (version 1). There, what a player held ticked chapters as
 * they came up, not only as the story began: a chapter from 4 on done the same day as the one before it was
 * most likely ticked that way, so it shows as not played and can be played. Being wrong that way costs a
 * chapter played again; the other way is what the owner saw. A story that was through starts again at the
 * first chapter not played.
 */
function fromV1(story: Story): Story {
  const done = { ...story.done };
  // a version 1 story opened chapters 4 to 8 one a day
  for (let n = 4; n <= 8; n++) {
    const d = done[n];
    if (d && !d.silent && done[n - 1] && done[n - 1].day === d.day) done[n] = { day: d.day, silent: true };
  }
  const next: Story = { ...story, done };
  if (story.open > BUILT) {
    next.open = current(next);
    if (next.open <= BUILT) next.opened = '';
  }
  return next;
}

function readBase(v: unknown): Base | null {
  const b = v as Partial<Base> | null;
  if (!b || typeof b !== 'object') return null;
  const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
  const reno = (['find', 'flat', 'buy', 'rest', 'paint', 'done'] as const).find((r) => r === b.reno) ?? null;
  return { delivered: n(b.delivered), homes: n(b.homes), buildings: n(b.buildings), settled: n(b.settled), paidIn: n(b.paidIn), parties: n(b.parties), reno, finds: n(b.finds), garages: n(b.garages), kept: n(b.kept), newRuns: n(b.newRuns), bigRuns: n(b.bigRuns) };
}

function readRound(v: unknown): Round | null {
  const r = v as Partial<Round> | null;
  if (!r || typeof r !== 'object' || typeof r.n !== 'number' || !Number.isInteger(r.n) || r.n < 2) return null;
  const list = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((m): m is number => MISSIONS.includes(m as number)))] : []);
  const done = list(r.done);
  const deck = list(r.deck).filter((m) => !done.includes(m));
  // a mission built since the round was dealt joins it
  for (const m of MISSIONS) if (!deck.includes(m) && !done.includes(m)) deck.push(m);
  const seen = Array.isArray(r.seen) ? r.seen.filter((c): c is string => typeof c === 'string').slice(-CITIES_MAX) : [];
  return { n: Math.min(r.n, 9999), deck, done, seen };
}

/** What a chapter counts from: what the player has now. */
export function baseOf(s: Snapshot): Base {
  return { delivered: s.delivered, homes: s.homes, buildings: s.buildings ?? (s.building ? 1 : 0), settled: s.settled, paidIn: s.paidIn ?? 0, parties: s.parties ?? 0, reno: s.reno, finds: s.finds ?? 0, garages: s.garages ?? 0, kept: s.kept ?? 0, newRuns: s.newRuns ?? 0, bigRuns: s.bigRuns ?? 0 };
}

function readNames(v: unknown): Names | null {
  const n = v as Partial<Names> | null;
  const ok = (s: unknown): s is string => typeof s === 'string' && s.length > 0 && s.length < 40;
  if (!n || typeof n !== 'object' || !ok(n.pump) || !ok(n.flame) || !ok(n.shield) || !ok(n.neighbour) || !Array.isArray(n.friends) || n.friends.length !== 3 || !n.friends.every(ok)) return null;
  return { region: ok(n.region) ? n.region : 'shared', pump: n.pump, flame: n.flame, shield: n.shield, neighbour: n.neighbour, friends: [n.friends[0], n.friends[1], n.friends[2]] };
}

export function loadStory(): Story {
  try {
    return readStory(localStorage.getItem(STORE));
  } catch {
    return none();
  }
}

export function storeStory(s: Story): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: VERSION, ...s }));
  } catch {
    /* private window: for this visit only */
  }
}

/**
 * Whether what chapter `n` asks is done: since the chapter became the next one (`Story.base`). Without a base,
 * as in a story kept before there was one, by what the player has; `StoryUi` gives every open chapter one.
 */
export function finished(n: number, s: Snapshot, story: Story): boolean {
  const b = story.base;
  if (inRound(story)) return roundPlayed(n, s, b ?? baseOf(s), story);
  if (b) return played(n, s, story, b);
  switch (n) {
    case 1:
      return s.delivered >= 1;
    case 2:
      return s.delivered >= 2;
    case 3:
      // a home, and the first flat repaired
      return s.homes >= 1 && s.reno !== 'find' && s.reno !== 'flat';
    case 4:
      return s.saved > 0;
    case 5:
      return STATION_JOBS.every((k) => story.kinds.includes(k));
    case 6:
      return s.partied;
    case 7:
      // a whole building, and nothing left to repair at the first one
      return s.building && (s.reno === null || s.reno === 'done');
    case 8:
      // a dispute settled, whichever way it went
      return s.settled >= 1;
    case 9:
      return (s.finds ?? 0) >= 1;
    case 10:
      return (s.garages ?? 0) >= 1 && (s.kept ?? 0) >= 1;
    default:
      return false;
  }
}

/** What chapter `n` asks, done since `b`: played, not held. */
function played(n: number, s: Snapshot, story: Story, b: Base): boolean {
  const mid = (r: Base['reno'], ...stages: Array<Base['reno']>) => stages.includes(r);
  switch (n) {
    case 1:
    case 2:
      return s.delivered > b.delivered;
    case 3:
      // a home bought (or the first flat, bought as the chapter came), and the first flat repaired
      return (s.homes > b.homes || mid(b.reno, 'find', 'flat')) && s.homes >= 1 && !mid(s.reno, 'find', 'flat');
    case 4:
      return (s.paidIn ?? 0) > b.paidIn;
    case 5:
      return STATION_JOBS.every((k) => story.kinds.includes(k));
    case 6:
      return (s.parties ?? 0) > b.parties;
    case 7:
      // a whole building bought (or the first one under way as the chapter came), with nothing left to repair
      return ((s.buildings ?? 0) > b.buildings || mid(b.reno, 'buy', 'rest', 'paint')) && s.building && (s.reno === null || s.reno === 'done');
    case 8:
      return s.settled > b.settled;
    case 9:
      return (s.finds ?? 0) > (b.finds ?? 0);
    case 10:
      // a car kept in a garage of the player's: one more than as the chapter came, or the first garage bought with one in it
      return (s.garages ?? 0) >= 1 && ((s.kept ?? 0) > (b.kept ?? 0) || ((s.garages ?? 0) > (b.garages ?? 0) && (s.kept ?? 0) >= 1));
    default:
      return false;
  }
}

/** Whether chapter `n` has been played: done, and not only ticked from what the player had. */
export const playedIt = (story: Story, n: number): boolean => !!story.done[n] && !story.done[n].silent;

/** The first chapter not played, or `BUILT + 1`: the story's current chapter. */
export function current(story: Story): number {
  for (let n = 1; n <= BUILT; n++) if (!playedIt(story, n)) return n;
  return BUILT + 1;
}

/**
 * The one rule that keeps the story in order: the chapter open is the current one (`current`), or a played
 * chapter picked to play again, with the current one to come back to. Anything else, such as a story kept
 * when it was through and more chapters have come since, or a chapter ahead reached by what the player held,
 * goes back to the current chapter, which opens afresh: what it asks counts from then (`StoryUi` gives it a
 * base). A story not begun is left as it is.
 */
export function settle(story: Story): Story {
  if (story.open === 0) return story;
  const now = current(story);
  // in a round: the mission open is one of the round's still to play, else the next one drawn
  if (story.round && now > BUILT) {
    const deck = story.round.deck;
    if (deck.includes(story.open) && !story.resume) return story;
    const next: Story = { ...story, open: deck[0] ?? BUILT + 1, opened: '' };
    delete next.resume;
    delete next.base;
    return next;
  }
  // a chapter built since the rounds began comes first: the round waits where it was
  if (story.round && story.open !== now) {
    const next: Story = { ...story, open: now, opened: '' };
    delete next.resume;
    delete next.base;
    return next;
  }
  if (story.open !== now && story.open <= BUILT && playedIt(story, story.open)) {
    // played again: the current chapter comes back after it
    if (story.resume?.n === now) return story;
    return { ...story, resume: { n: now, opened: '' } };
  }
  if (story.open === now && !story.resume) return story;
  const next: Story = { ...story, open: now };
  delete next.resume;
  if (story.open !== now) {
    next.opened = '';
    delete next.base;
  }
  return next;
}

/**
 * Whether chapter `n` can be picked on the Story tab: the current chapter, or one played, to play again.
 * Chapters ahead wait for the current one (the owner, 3 December 2026: the story in order).
 */
export const pickable = (story: Story, n: number): boolean =>
  inRound(story) ? story.round!.deck.includes(n) : n >= 1 && n <= BUILT && (n === current(story) || playedIt(story, n));

/**
 * Chapter `n` is picked on the Story tab: it opens now, to play or play again, whatever day it is; what it
 * asks counts from here. The chapter open before comes back once it is done (`advance`).
 */
export function pick(before: Story, n: number, s: Snapshot, today: string): Story {
  if (!pickable(before, n) || (n === before.open && before.opened)) return before;
  // in a round: the one picked comes first, and the one drawn goes back among the rest
  if (inRound(before)) {
    const r = before.round!;
    const story: Story = { ...before, open: n, opened: today, last: today, base: baseOf(s), round: { ...r, deck: [n, ...r.deck.filter((m) => m !== n)], seen: before.cities ?? [] } };
    if (n === MEET) story.kinds = [];
    return story;
  }
  // back to the current chapter from one played again: as it was when it was left
  const back = before.resume?.n === n ? before.resume : null;
  const story: Story = { ...before, open: n, opened: back?.opened || today, base: back?.base ?? baseOf(s) };
  delete story.resume;
  // the current one it interrupts, as it stands; a second pick keeps the first one's
  const now = current(before);
  if (n !== now) story.resume = before.resume ?? (before.open === now ? { n: now, opened: before.opened, ...(before.base ? { base: before.base } : {}) } : { n: now, opened: '' });
  // the people at the stations: a job for each, from now
  if (n === MEET && !back) story.kinds = [];
  if (!story.first) story.first = today;
  return settle(story);
}

/**
 * The story begins: what the player has done already is ticked at once, silently, and the first chapter
 * not done opens.
 */
export function begin(s: Snapshot, today: string): Story {
  const story = none();
  story.first = today;
  for (let n = 1; n <= BUILT; n++) if (finished(n, s, story)) story.done[n] = { day: today, silent: true };
  // ticked, not played: the story starts at the first chapter all the same, counting from now
  story.open = current(story);
  story.base = baseOf(s);
  if (story.open <= BUILT) {
    story.opened = today;
    story.last = today;
  }
  return story;
}

export interface Step {
  story: Story;
  /** chapters finished in play just now, in order */
  finished: number[];
  /** of those, the ones done while they still waited for their day: they never opened, so nothing was said of them */
  early: number[];
  /** the chapter that opened just now, if one did */
  opened: number | null;
  /** for each of `finished`: the round it was played in, or 0 for a chapter of the story */
  rounds?: number[];
}

/** Move the story on: chapters done, and the next one opened when its day has come. */
export function advance(before: Story, s: Snapshot, today: string, rand: () => number = Math.random): Step {
  let story: Story = { ...before, done: { ...before.done } };
  const done: number[] = [];
  const early: number[] = [];
  let opened: number | null = null;
  let changed = false;
  const rounds: number[] = [];
  // the story played through: the first round of the missions begins (the owner, 4 December 2026)
  if (story.open > 0 && !story.round && current(story) > BUILT && MISSIONS.length) {
    story = deal(story, 2, 0, rand);
    changed = true;
  }
  for (let guard = 0; guard < ALL + 2 && story.open >= 1 && story.open <= BUILT; guard++) {
    const n = story.open;
    // a mission of a round: done, the next one drawn opens at once; the last of a round deals the next round
    if (inRound(story)) {
      if (story.opened && finished(n, s, story)) {
        const r = story.round!;
        done.push(n);
        rounds.push(r.n);
        const deck = r.deck.filter((m) => m !== n);
        story = deck.length ? { ...story, round: { ...r, deck, done: [...r.done, n] } } : deal(story, r.n + 1, n, rand);
        story.open = story.round!.deck[0];
        story.opened = '';
        changed = true;
        continue;
      }
      if (story.opened) break;
      story.opened = today;
      story.last = today;
      story.base = baseOf(s);
      story.round = { ...story.round!, seen: story.cities ?? [] };
      if (n === MEET) story.kinds = [];
      opened = n;
      changed = true;
      break;
    }
    // the chapter where the people are met waits for its day: they write then, and their jobs count from there
    if ((n !== MEET || story.opened) && finished(n, s, story)) {
      // done, whether it had opened or was waiting for its day: what a chapter asks may be done before it opens
      story.done[n] = { day: today };
      done.push(n);
      rounds.push(0);
      if (!story.opened) early.push(n);
      story.open = current(story);
      story.opened = '';
      story.base = baseOf(s);
      // a chapter picked on the Story tab is done: the one it interrupted comes back as it was
      const back = story.resume;
      delete story.resume;
      if (back && back.n === story.open) {
        story.opened = back.opened;
        if (back.base) story.base = back.base;
      }
      changed = true;
      // the last chapter of the story: the first round begins with the next look
      if (story.open > BUILT && !story.round && MISSIONS.length) story = deal(story, 2, 0, rand);
      continue;
    }
    if (story.opened) break;
    // waiting: the first chapters open at once; later ones on a day after the last one opened
    if (n <= FREE || today !== story.last) {
      story.opened = today;
      story.last = today;
      opened = n;
      changed = true;
      // the people met so far keep the job done for them; the others write now, and theirs is still to do
      // (once played or ticked, the chapter is played again: every job from now)
      if (n === MEET) story.kinds = story.done[MEET] ? [] : metKinds(story);
    }
    break;
  }
  // nothing moved: the same story, so nothing is written again
  return { story: changed ? settle(story) : before, finished: done, early, opened, rounds };
}

// ---------------------------------------------------------------- the rounds

/**
 * The missions that come round in each round, by chapter (the owner, 4 December 2026; the proposal "Story
 * missions that come round again"). 3, 4, 7 and 10 join as their round versions are built. Chapter 11 and any
 * later one is played once, in the story.
 */
export const MISSIONS: readonly number[] = [1, 2, 5, 6, 8, 9];
/** the round from which a mission gets no harder: only the place, the car and the words change */
export const STEP_TOP = 5;
/** cities kept for mission 1 */
export const CITIES_MAX = 100;
/** what a mission of a round pays when it is done, in round 2; 10 % more each round up to `STEP_TOP` */
export const ROUND_PAY = 150;
/** what a run of three must score for mission 2 in a round, and how much more each step */
export const RUN_SUM = 1200;
export const RUN_SUM_STEP = 200;

/** Whether a round is under way: the story is played through, and every chapter built has been. */
export const inRound = (story: Story): boolean => !!story.round && current(story) > BUILT;

/** How much harder than the story a mission is: 0 in the story, 1 in round 2, up to `STEP_TOP - 1`. */
export const stepOf = (story: Story): number => (story.round ? Math.min(story.round.n, STEP_TOP) - 1 : 0);

/** What a mission of the round pays when done. */
export const roundPay = (n: number): number => Math.round((ROUND_PAY * (1 + 0.1 * (Math.min(n, STEP_TOP) - 1))) / 10) * 10;

/** What a run of three must score for mission 2, at a step. */
export const runSum = (step: number): number => RUN_SUM + RUN_SUM_STEP * Math.max(0, step - 1);

/** How much further a car to find is parked (mission 9), at a step: a factor on its distance. */
export const findStretch = (step: number): number => 1 + 0.08 * step;

/** How much longer the legs of a run of three are (mission 1), at a step. */
export const runStretch = (step: number): number => 1 + 0.1 * step;

/** How much shorter a party's clock is (mission 6), at a step. */
export const partyClockOf = (step: number): number => Math.max(0.75, 1 - 0.05 * step);

/** A round is dealt: every mission once, by chance, not beginning with `last`, the one just played. */
function deal(story: Story, n: number, last: number, rand: () => number): Story {
  const deck = [...MISSIONS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck.length > 1 && deck[0] === last) [deck[0], deck[1]] = [deck[1], deck[0]];
  const next: Story = { ...story, round: { n, deck, done: [], seen: story.cities ?? [] }, open: deck[0], opened: '' };
  delete next.resume;
  delete next.base;
  return next;
}

/** What a mission asks in a round, done since `b`. */
function roundPlayed(n: number, s: Snapshot, b: Base, story: Story): boolean {
  switch (n) {
    case 1:
      return (s.newRuns ?? 0) > (b.newRuns ?? 0);
    case 2:
      return (s.bigRuns ?? 0) > (b.bigRuns ?? 0);
    case 5:
      // one job for each of the three again: the kinds count from the mission's opening
      return STATION_JOBS.every((k) => story.kinds.includes(k));
    case 6:
      return (s.parties ?? 0) > b.parties;
    case 8:
      return s.settled > b.settled;
    case 9:
      return (s.finds ?? 0) > (b.finds ?? 0);
    default:
      return false;
  }
}

/** A city was played in: kept for mission 1, newest last. */
export function sawCity(story: Story, city: string): Story {
  const had = story.cities ?? [];
  if (had[had.length - 1] === city) return story;
  return { ...story, cities: [...had.filter((c) => c !== city), city].slice(-CITIES_MAX) };
}

/** Whether a city is new for the open mission 1: not played in before it opened. */
export const newCity = (story: Story, city: string): boolean => !(story.round?.seen ?? story.cities ?? []).includes(city);

/** The kinds of station job done for someone who has written: what chapter 5 counts as it opens. */
function metKinds(story: Story): JobKind[] {
  const seen = met(story);
  return story.kinds.filter((k) => k !== 'plain' && seen.includes(PERSON_OF[k]));
}

/** A station's job was delivered: its kind is kept, for chapter 5. */
export function noteJob(story: Story, kind: JobKind): Story {
  return story.kinds.includes(kind) ? story : { ...story, kinds: [...story.kinds, kind] };
}

/** People's messages are kept until they have been shown. */
export function addPending(story: Story, lines: Array<[Who, string]>): Story {
  const add = lines.flatMap(([who, text]) => (who === 'game' ? [] : [{ who, text }]));
  return add.length ? { ...story, pending: [...story.pending, ...add].slice(-PENDING_MAX) } : story;
}

/** A note from a person who isn't one of the story's names (the tenants), or that shows anywhere. */
export function addNote(story: Story, p: Pending): Story {
  return { ...story, pending: [...story.pending, p].slice(-PENDING_MAX) };
}

/** A line for "The story so far". */
export function record(story: Story, text: string, day: string): Story {
  return { ...story, sofar: [...story.sofar, { day, text }].slice(-SOFAR_MAX) };
}

/** A person's message has been shown: it no longer waits. */
export function shown(story: Story, who: Person, text: string): Story {
  const i = story.pending.findIndex((m) => m.who === who && m.text === text);
  return i < 0 ? story : { ...story, pending: story.pending.filter((_, j) => j !== i) };
}

/** A scene is shown once: whether it has been. */
export const said = (story: Story, key: string): boolean => story.said.includes(key);
export const say = (story: Story, key: string): Story => (said(story, key) ? story : { ...story, said: [...story.said, key] });

/** A message is kept for the menu. */
export function keep(story: Story, m: Message): Story {
  return { ...story, inbox: [...story.inbox, m].slice(-INBOX_MAX) };
}

/** The people met: those who have written, or whose message waits to be shown. */
export function met(story: Story): Who[] {
  return [...new Set([...story.inbox.map((m) => m.who), ...story.pending.map((m) => m.who)].filter((w) => w !== 'game'))];
}

// ---------------------------------------------------------------- what the story says

/** "Mira · the pump" */
export function sender(who: Who, names: Names | undefined): string {
  if (!names || who === 'game') return '';
  switch (who) {
    case 'pump':
      return T.senderPump(names.pump);
    case 'flame':
      return T.senderFlame(names.flame);
    case 'shield':
      return T.senderShield(names.shield);
    case 'neighbour':
      return T.senderNeighbour(names.neighbour);
    case 'friends':
      return T.yourFriends;
    case 'tenants':
      return T.yourTenants;
  }
}

/** A person by name and station, for the game's own lines: "Theo at the fire station". */
export function atStation(kind: Exclude<JobKind, 'plain'>, names: Names | undefined): string {
  const who = names ? { supply: names.pump, rush: names.flame, clean: names.shield }[kind] : '';
  return T.atStation(kind, who);
}

export interface Goal {
  /** what to do, in a line */
  text: string;
  /** where the arrow can lead, if anywhere: `flats` is the part of town with the worn-down flats */
  way: 'bank' | 'station' | 'home' | 'flats' | 'find' | 'garage' | null;
}

export interface GoalState extends Snapshot {
  /** the home town's name, once there is a first home */
  town: string;
  /** mission 1 in a round: a city not played yet, to suggest; and whether the one played now is new */
  newCity?: string;
  cityNew?: boolean;
  /** played away from the home town: the people of the stations are at home */
  away?: boolean;
  /** homes it takes before whole buildings are for sale */
  buildingsAfter: number;
  /** the home of the open dispute, as the lines name it: "your flat on Königstraße", in the case asked */
  disputeAt?: (c: Case) => string;
  /** chapter 3, before the first flat is offered: what the offer still waits for (too little cash; a run of three to end) */
  flatWaits?: 'cash' | 'run';
  /** chapter 8, before the tenants have written: a home here that waits to be renovated first, as the lines name it */
  renovateFirst?: string;
}

/** What the open chapter asks, as it stands. */
export function goal(n: number, s: GoalState, story: Story): Goal {
  // a mission of a round: what it asks this time, where that differs from the story's
  if (inRound(story)) {
    const step = stepOf(story);
    if (n === 1) return { text: s.cityNew ? T.roundGoal1Here : T.roundGoal1(s.newCity ?? ''), way: null };
    if (n === 2) return { text: T.roundGoal2(money(runSum(step))), way: null };
    if (n === 6) return { text: T.roundGoal6(s.homes > 1), way: 'home' };
    if (n === 9) return { text: T.roundGoal9, way: 'find' };
  }
  switch (n) {
    case 1:
      return { text: T.goal1, way: null };
    case 2:
      return { text: T.goal2, way: null };
    case 3:
      // played again, or after it was ticked: another home to buy, once the first flat is repaired
      if (s.homes && story.done[3] && s.reno !== 'flat') return { text: T.goal3More, way: null };
      if (s.homes) return { text: T.goal3Repair, way: 'station' };
      // shown where already: the arrow leads there
      if (s.reno === 'find') return { text: T.goal3Find, way: 'flats' };
      if (s.flatWaits === 'cash') return { text: T.goal3Cash(money(FIXER_MIN)), way: null };
      if (s.flatWaits === 'run') return { text: T.goal3Run, way: null };
      return { text: T.goal3Next, way: null };
    case 4:
      return { text: T.goal4(s.town || T.yourHomeTown), way: 'bank' };
    case 5: {
      const kinds = STATION_JOBS.filter((k) => !story.kinds.includes(k));
      if (!kinds.length) return { text: T.goal5Done, way: null };
      // away, their stations are elsewhere, but a job at any station counts
      if (s.away) return { text: T.goal5Away(T.list(kinds.map((k) => T.aStation[k]))), way: 'station' };
      return { text: T.goal5(T.list(kinds.map((k) => atStation(k, story.names)))), way: 'station' };
    }
    case 6:
      // a party at any home counts: a house or a building as well as the first flat
      return { text: T.goal6(s.homes > 1), way: 'home' };
    case 7:
      // the first building, step by step: each line says the next step, and its way leads to it
      if (s.reno === 'buy') return { text: T.goal7Buy, way: 'home' };
      if (s.reno === 'rest') return { text: T.goal7Rest, way: 'station' };
      if (s.reno === 'paint') return { text: T.goal7Paint, way: 'station' };
      // played again, or after it was ticked: another whole building
      if (s.building && story.done[7]) return { text: T.goal7More, way: null };
      return s.homes >= s.buildingsAfter
        ? { text: T.goal7Own, way: null }
        : { text: T.goal7Wait(s.buildingsAfter), way: null };
    case 8: {
      const at = s.disputeAt || ((_c: Case) => T.yourHome);
      const text = T.goal8(s.dispute ?? '', at, s.town || T.yourHomeTown, s.renovateFirst ?? '');
      switch (s.dispute) {
        case 'talk':
          return { text, way: 'home' };
        case 'insist':
        case 'accept':
        case 'court':
        case 'replace':
          return { text, way: 'station' };
        case 'moving':
          return { text, way: null };
        default:
          // one thing at a time in a part of town: a home being renovated here comes first, and the tenants write after
          return { text, way: s.renovateFirst ? 'station' : 'home' };
      }
    }
    case 9:
      return { text: T.goal9, way: 'find' };
    case 10:
      return (s.garages ?? 0) >= 1 ? { text: T.goal10Park, way: 'garage' } : { text: T.goal10Buy, way: 'garage' };
    default:
      return { text: T.goalLater, way: null };
  }
}

/** "Chapter 5 of 8 · The regulars" */
export const heading = (n: number): string => T.heading(n, ALL, CHAPTERS[n - 1]);

/** How each person at the stations says hello, by the job their station hands out. */
export const HELLO: Record<Exclude<JobKind, 'plain'>, string> = { supply: T.hello.supply, rush: T.hello.rush, clean: T.hello.clean };

/** The people at the stations have said hello (the scene's key): on chapter 5's day, or later to a player whose chapter 5 was ticked before they wrote. */
export const REGULARS = 'regulars';

/** The scenes: what each person says, and when. Keys are kept in `Story.said`, so each is said once. */
export const SCENES = {
  /** the first flat is bought */
  neighbourWelcome: (worn: boolean): Array<[Who, string]> => [
    ['neighbour', T.neighbourWelcome(worn)],
  ],
  /** the first package for the flat is taken: the person of that station, met for the first time */
  firstRepair: (kind: Exclude<JobKind, 'plain'>): Array<[Who, string]> =>
    [
      {
        supply: ['pump', T.firstRepair.supply] as [Who, string],
        rush: ['flame', T.firstRepair.rush] as [Who, string],
        clean: ['shield', T.firstRepair.clean] as [Who, string],
      }[kind],
    ],
  /** chapter 5: the people not yet met, who say hello */
  regulars: (story: Story): Array<[Who, string]> => {
    // not someone who has written (or whose message waits): the one who brought the first flat's repair
    const seen = met(story);
    return STATION_JOBS.flatMap((k): Array<[Who, string]> => (seen.includes(PERSON_OF[k]) ? [] : [[PERSON_OF[k], HELLO[k]]]));
  },
  /** a first job done for a person in chapter 5; `dented`: the car took harm on the way */
  thanks: (kind: Exclude<JobKind, 'plain'>, dented = false): Array<[Who, string]> =>
    [
      {
        supply: ['pump', T.thanksSupply(dented)] as [Who, string],
        rush: ['flame', T.thanksRush] as [Who, string],
        clean: ['shield', T.thanksClean] as [Who, string],
      }[kind],
    ],
  /** chapter 6 opens */
  housewarming: (): Array<[Who, string]> => [
    ['friends', T.housewarming1],
    ['friends', T.housewarming2],
  ],
  /** chapter 6 is done */
  partyThanks: (): Array<[Who, string]> => [['friends', T.partyThanks]],
  /** chapter 7 opens */
  building: (s: Snapshot): Array<[Who, string]> => [
    s.reno === 'buy' || s.reno === 'rest' || s.reno === 'paint'
      ? ['neighbour', T.buildingRest]
      : ['neighbour', T.buildingAny],
  ],
  /** chapter 7 is done; `own`: by the house the neighbour lives in, not by a building bought elsewhere */
  buildingThanks: (own = true): Array<[Who, string]> => [['neighbour', T.buildingThanks(own)]],
  /** Mira's scene: what she asks, with the car in words ("a pink van") */
  findAsk: (car: string, garage: boolean): string => T.findAsk(car, garage),
  findThanks: (): Array<[Who, string]> => [['pump', T.findThanks]],
  findWrecked: (): Array<[Who, string]> => [['pump', T.findWrecked]],
};

// ---------------------------------------------------------------- the people's scenes

/** Mira's first scene: a customer's car to find and drive to the garage (`find.ts`; the owner, 27 November). */
export const FIND_SCENE = 'find-car';
/** it comes round again this many days after it was played (the owner, 29 November: "once per 5 days") */
export const FIND_EVERY_DAYS = 5;

/** Whole days from one calendar day to another; 0 where either is no day. */
export function daysFrom(from: string, to: string): number {
  const ms = (d: string) => {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d);
    return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : NaN;
  };
  const n = Math.round((ms(to) - ms(from)) / 86400000);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Whether the pump's scene may be offered today: once chapter 5 is done and its people have said hello
 * (Mira is met), from the day after, once a day until it is played, and not while a chapter that opened
 * today is still to do: the day's chapter comes first (the brainstorm, section 13, point 6). A chapter left
 * open from an earlier day doesn't hold it.
 *
 * Played, it comes round again `FIND_EVERY_DAYS` later (the owner, 29 November: "should become a repetitive
 * one / once per 5 days"), offered once a day from then until it is played again. A story that played it
 * before it came round holds no day for it: there it is due at once.
 */
export function findDue(story: Story, today: string): boolean {
  if (!story.done[MEET] || !said(story, REGULARS) || story.offered[FIND_SCENE] === today) return false;
  // chapter 9 is the scene itself: asked as it opens (the owner, 3 December 2026: no day to wait for)
  if (story.open === FIND_CHAPTER && story.opened) return true;
  // otherwise only once the story is through, and again `FIND_EVERY_DAYS` after it was played
  if (story.open <= BUILT) return false;
  const last = story.played[FIND_SCENE];
  return !(said(story, FIND_SCENE) && last && daysFrom(last, today) < FIND_EVERY_DAYS);
}

/** the chapter that is the pump's scene: a customer's car to find */
export const FIND_CHAPTER = 9;

/**
 * Whether the car to find can be started at a garage today (the owner, 29 November: "the job would also start
 * from there not only from a pump"): until it has been played once, and again `FIND_EVERY_DAYS` after each
 * time. No chapter is waited for and no town: a garage asks whoever stops there.
 */
export function findOpen(story: Story, today: string): boolean {
  const last = story.played[FIND_SCENE];
  return !said(story, FIND_SCENE) || !last || daysFrom(last, today) >= FIND_EVERY_DAYS;
}

/** A scene that comes round again was played today. */
export const playedOn = (story: Story, key: string, today: string): Story => ({ ...say(story, key), played: { ...story.played, [key]: today } });

/**
 * Whether the people at the stations are due to say hello (`SCENES.regulars`): once, when chapter 5 has
 * opened. Also in a story kept from the first live days, where a job of each kind done before the chapter's
 * day ticked it unseen, or where someone whose kind of job was done got no hello: they say it now.
 */
export const hellosDue = (story: Story): boolean => !said(story, REGULARS) && (!!story.done[MEET] || (story.open === MEET && !!story.opened));

/** The scene was offered today. */
export const offer = (story: Story, key: string, today: string): Story => ({ ...story, offered: { ...story.offered, [key]: today } });

/** Which friend says a friends' message: the first, the second, the third, in turn. */
export function friendFor(story: Story): number {
  return story.turn % 3;
}
