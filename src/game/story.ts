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
 * - A player who is further on starts where they are: what the browser already holds ticks chapters at
 *   once, silently (they are not counted as played).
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
export const BUILT = 8;
/** chapters that open as soon as the one before is done, on any day */
export const FREE = 3;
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

export interface Story {
  /** the chapter open now, or the next one waiting for its day; `BUILT + 1` once every chapter built is done */
  open: number;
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
}

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const WHO: Who[] = ['game', 'pump', 'flame', 'shield', 'neighbour', 'friends', 'tenants'];
const JOBS: JobKind[] = ['plain', 'supply', 'rush', 'clean'];

/** A story that has not begun. */
export function none(): Story {
  return { open: 0, opened: '', last: '', done: {}, first: '', kinds: [], said: [], inbox: [], pending: [], turn: 0, sofar: [], offered: {}, played: {} };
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
    return {
      open,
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
  } catch {
    return none();
  }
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
    localStorage.setItem(STORE, JSON.stringify({ v: 1, ...s }));
  } catch {
    /* private window: for this visit only */
  }
}

/** Whether what chapter `n` asks is done. */
export function finished(n: number, s: Snapshot, story: Story): boolean {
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
    default:
      return false;
  }
}

/** The first chapter not done, or `BUILT + 1`. */
function nextOf(story: Story): number {
  for (let n = 1; n <= BUILT; n++) if (!story.done[n]) return n;
  return BUILT + 1;
}

/**
 * The story begins: what the player has done already is ticked at once, silently, and the first chapter
 * not done opens.
 */
export function begin(s: Snapshot, today: string): Story {
  const story = none();
  story.first = today;
  for (let n = 1; n <= BUILT; n++) if (finished(n, s, story)) story.done[n] = { day: today, silent: true };
  story.open = nextOf(story);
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
}

/** Move the story on: chapters done, and the next one opened when its day has come. */
export function advance(before: Story, s: Snapshot, today: string): Step {
  const story: Story = { ...before, done: { ...before.done } };
  const done: number[] = [];
  const early: number[] = [];
  let opened: number | null = null;
  let changed = false;
  for (let guard = 0; guard < ALL + 2 && story.open >= 1 && story.open <= BUILT; guard++) {
    const n = story.open;
    // the chapter where the people are met waits for its day: they write then, and their jobs count from there
    if ((n !== MEET || story.opened) && finished(n, s, story)) {
      // done, whether it had opened or was waiting for its day: what a chapter asks may be done before it opens
      story.done[n] = { day: today };
      done.push(n);
      if (!story.opened) early.push(n);
      story.open = nextOf(story);
      story.opened = '';
      changed = true;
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
      if (n === MEET) story.kinds = metKinds(story);
    }
    break;
  }
  // nothing moved: the same story, so nothing is written again
  return { story: changed ? story : before, finished: done, early, opened };
}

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
  way: 'bank' | 'station' | 'home' | 'flats' | null;
}

export interface GoalState extends Snapshot {
  /** the home town's name, once there is a first home */
  town: string;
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
  switch (n) {
    case 1:
      return { text: T.goal1, way: null };
    case 2:
      return { text: T.goal2, way: null };
    case 3:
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
  const met5 = story.done[MEET];
  if (!met5 || met5.day === today || !said(story, REGULARS) || story.offered[FIND_SCENE] === today) return false;
  const last = story.played[FIND_SCENE];
  if (said(story, FIND_SCENE) && last && daysFrom(last, today) < FIND_EVERY_DAYS) return false;
  return !(story.open <= BUILT && story.opened === today);
}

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
