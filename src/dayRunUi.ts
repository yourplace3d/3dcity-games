/**
 * Today's run on the screen (`dayRun.ts`: what it is, what is sent, and that it is a trial): a few lines in the
 * result of a run and under "Scoreboard", in a well-known city.
 *
 *   a run of three ends      how the city's run of today stands ("Today's run in Berlin: 12 runs, best …") and a
 *                            button to play it. Where the day has none yet: a run of the game's own from the
 *                            city's start can be made it ("Make it today's run"), else a button to set one
 *   the day's run ends       it is sent, and its place is said ("3rd of 12 in Berlin today") over the day's best
 *   under "Scoreboard"       the same lines for the city last played, and the button
 *
 * Nothing shows until the server has answered, and nothing at all where it does not answer or does not know the
 * two functions: no error, the game as it is. Nor for a player who has never delivered anything (a newcomer's
 * first minutes are their own), on a friend's run (its result is about the friend), at "Where I am" or in a
 * Where am I? round (`placed`).
 *
 * A run is sent only after a press on one of the buttons, each with the line under it that says what is sent
 * (`dayRunNote`): the brief was to send the first run of a day unasked, and this asks first, so that nothing but
 * a city's name leaves the browser without a button.
 *
 * A name, if the player wants one on the board (the owner, 19 December 2026: "Names can be entered self"): a field
 * over each of those buttons, optional, which begins with the name they gave their own runs, so that nobody is
 * asked twice, and can be changed or emptied. What it holds at the press goes with that run and nothing else
 * does; with a name in it the line under the button says that everyone who opens the city's run that day sees
 * it (`dayRunNoteName`). A name is written into the page as text, never as markup, and only after it has been
 * through `cleanDayName` here, whatever the server sent.
 *
 * Which run can become a day's course: a plain run of three of the game's own (`plainRun`: not a Christmas run,
 * which is the tree, the presents and the sled to one home), in a place loaded as the city itself (`ownStart`),
 * and not one that held the player's first deliveries, whose first leg is a short one (`firstDelivery.ts`): the
 * day's run is a run of three as on any other day.
 */

import type { Challenge } from './challenge';
import { ahead, cityStart, cleanDayName, dayCity, DAY_LEGS, DAY_NAME_MAX, dayName, dayStanding, keepCity, keepDayName, lastCity, ownStart, packCourse, plainRun, possible, runMs, sendDayRun, unpackCourse, type DayTime, type Sent, type Standing } from './dayRun';
import type { Course } from './game/game';
import type { LngLat } from './geo/projection';
import { T } from './i18n';

export interface DayRunHost {
  /** the places of the start screen's city buttons: a city's own start, where it has a button */
  starts: readonly LngLat[];
  /** how many deliveries the player has ever made (`Game.delivered`, or the saved number before a place is loaded) */
  delivered: () => number;
  /**
   * Load the place and play a course from its start, as a run someone sent is played but with nobody's name to
   * beat; a course without deliveries is a plain run of the game's own from there. The run that began (the
   * game's `run`, to know it by when it ends), or null where the place did not load.
   */
  play: (city: string, course: Course) => Promise<object | null>;
  money: (n: number) => string;
  time: (seconds: number) => string;
  /** the name the player gave their own runs (`lastName` in `scores.ts`), '' if none: what the name field begins with */
  name: () => string;
  /** a new name sent with a run of the day is kept for their own runs too (`keepName`) */
  keepName: (name: string) => void;
  toast: (text: string) => void;
  /** what is on the screen changed: null for nothing to show */
  paint: (view: DayView | null) => void;
  /** the server, for the tests to stand in for */
  standing?: typeof dayStanding;
  send?: typeof sendDayRun;
}

/** What the lines say. */
export interface DayView {
  title: string;
  /** a line under it, where there is something to add */
  line: string;
  /** the day's best runs, best first; `name`: the one its player gave, '' for none; `you`: the player's own */
  best: Array<{ name: string; text: string; you: boolean }>;
  button: { text: string; act: 'play' | 'set' | 'make' } | null;
  /** what the name field over the button begins with; null where there is no button, and so no field */
  name: string | null;
  /** what a finished run of the day sends: with no name in the field, and with one */
  note: string;
  noteNamed: string;
}

/** A run of three that has just ended. */
export interface EndedRun {
  /** the game's `run`, as `play` gave it */
  run: object;
  score: number;
  seconds: number;
  course: Course;
  /** a run someone sent by a link */
  friend: boolean;
}

type State =
  | { kind: 'none' }
  /** how the day stands; `make`: the run just finished can be made the day's */
  | { kind: 'stands'; s: Standing; make: EndedRun | null }
  /** a run was sent: `run`, what it scored */
  | { kind: 'sent'; s: Sent; run: DayTime };

export class DayRunUi {
  /** the city of the place in play, and whether the place is the city itself; null where nothing is asked */
  private city: string | null = null;
  private own = false;
  /** a place has been loaded on this page */
  private placedHere = false;
  /** the run of the day in play: `packed` null for a plain run that is to set it; `name`: what the field held at the press */
  private playing: { run: object; city: string; day: string; packed: number[] | null; name: string } | null = null;
  /** the course a press on the button is starting, until its place is loaded (`starting`) */
  private startingCourse: Course | null = null;
  private state: State = { kind: 'none' };
  /** counts what was asked: an answer to an earlier question is dropped */
  private asked = 0;

  constructor(private readonly host: DayRunHost) {}

  private get standing(): typeof dayStanding {
    return this.host.standing ?? dayStanding;
  }
  private get send(): typeof sendDayRun {
    return this.host.send ?? sendDayRun;
  }

  /**
   * A place was loaded to play in. `hidden`: it is where the visitor is ("Where I am"), or a Where am I? round:
   * nothing is asked about it, not even its city, and the city kept from before is forgotten.
   */
  placed(at: LngLat, hidden: boolean): void {
    this.placedHere = true;
    this.city = hidden ? null : dayCity(at);
    this.own = !hidden && ownStart(at, this.host.starts);
    if (hidden) keepCity(null);
    else if (this.city) keepCity(this.city);
    this.set({ kind: 'none' });
  }

  /** Whether a run about to start is the one a press here asked for: it is played with nobody's name to beat. */
  starting(sent: Challenge | null): boolean {
    return !!sent && !!this.startingCourse && sent.course === this.startingCourse;
  }

  /** The course to play for a press here, wrapped as a run sent is; `play` in the host hands it on. */
  static asSent(city: string, course: Course): Challenge {
    return { name: '', score: 0, seconds: 0, place: city, course };
  }

  private set(state: State): void {
    this.asked++;
    this.state = state;
    this.host.paint(this.view());
  }

  /** A run of three has ended: its result is about to show. */
  ended(e: EndedRun): void {
    const mine = this.playing?.run === e.run ? this.playing : null;
    this.playing = null;
    this.set({ kind: 'none' });
    const city = this.city;
    // a friend's run is about the friend
    if (!city || e.friend) return;
    const ask = this.asked;
    const run: DayTime = { score: e.score, seconds: e.seconds };
    // the day's run, played from the button: sent, and its place said
    if (mine?.packed) {
      const { packed, day, name } = mine;
      void this.send(mine.city, day, packed, e.score, e.seconds, name).then((s) => {
        if (ask !== this.asked) return;
        if (s) this.set({ kind: 'sent', s, run });
        // not sent (it cannot have been) or no answer: how the day stands, if the server says
        else this.stands(city, null);
      });
      return;
    }
    const packed = this.canSet(e) ? packCourse(e.course) : null;
    void this.standing(city).then((s) => {
      if (ask !== this.asked || !s) return;
      if (s.packed || !packed) return this.set({ kind: 'stands', s, make: null });
      // a plain run played to set the day's: the button was pressed for it, so it is sent now
      if (mine) {
        void this.send(city, s.day, packed, e.score, e.seconds, mine.name).then((sent) => {
          if (ask !== this.asked) return;
          this.set(sent ? { kind: 'sent', s: sent, run } : { kind: 'stands', s, make: null });
        });
        return;
      }
      this.set({ kind: 'stands', s, make: e });
    });
  }

  /** Whether a finished run can become a day's course (the header: which run). */
  private canSet(e: EndedRun): boolean {
    if (e.friend || !this.own || !plainRun(e.course) || this.host.delivered() <= DAY_LEGS) return false;
    const packed = packCourse(e.course);
    return !!packed && possible(packed, e.score, runMs(e.seconds));
  }

  private stands(city: string, make: EndedRun | null): void {
    const ask = this.asked;
    void this.standing(city).then((s) => {
      if (ask === this.asked && s) this.set({ kind: 'stands', s, make });
    });
  }

  /** The scoreboard is opened with no run just ended: the city last played, asked afresh. */
  board(): void {
    this.set({ kind: 'none' });
    const city = this.placedHere ? this.city : lastCity();
    if (!city || this.host.delivered() === 0) return;
    this.stands(city, null);
  }

  /**
   * The button under the lines. `typed`: what the name field over it holds now. That name, cleaned, goes with the
   * run this press sends or starts, and no other does; it is kept for the next time, also when the field was
   * emptied, and for the player's own runs where it is a name they did not have there already.
   */
  async press(typed?: string): Promise<void> {
    const st = this.state;
    const view = this.view();
    if (!view?.button || st.kind === 'none') return;
    const name = cleanDayName(typed ?? view.name ?? '');
    keepDayName(name);
    if (name && name !== cleanDayName(this.host.name())) this.host.keepName(name);
    const { s } = st;
    const act = view.button.act;
    if (act === 'make' && st.kind === 'stands' && st.make) {
      const e = st.make;
      const packed = packCourse(e.course);
      if (!packed) return;
      const ask = this.asked;
      const sent = await this.send(s.city, s.day, packed, e.score, e.seconds, name);
      if (ask !== this.asked) return;
      // no answer: the lines go, rather than a button that does nothing
      this.set(sent ? { kind: 'sent', s: sent, run: { score: e.score, seconds: e.seconds } } : { kind: 'none' });
      return;
    }
    // the day's course at its start; or, where the day has none, a plain run from the city's own start
    const start = cityStart(s.city, this.host.starts);
    const course: Course | null = s.packed ? unpackCourse(s.packed) : start ? { start, legs: [] } : null;
    if (!course) return;
    this.startingCourse = course;
    let run: object | null = null;
    try {
      run = await this.host.play(s.city, course);
    } finally {
      this.startingCourse = null;
    }
    if (!run) return;
    this.playing = { run, city: s.city, day: s.day, packed: s.packed, name };
    this.host.toast(s.packed ? T.dayRunToast(T.cityNames[s.city] ?? s.city) : T.dayRunSetToast(T.cityNames[s.city] ?? s.city));
  }

  /** What the lines say now; null for nothing. */
  view(): DayView | null {
    const st = this.state;
    if (st.kind === 'none') return null;
    const { host } = this;
    const { s } = st;
    const city = T.cityNames[s.city] ?? s.city;
    const say = (t: DayTime): string => `${host.money(t.score)} · ${host.time(t.seconds)}`;
    const same = (a: DayTime, b: DayTime): boolean => !ahead(a, b) && !ahead(b, a);
    // the player's own among the best: the first that is level with theirs, at their place
    const at = s.mine && s.rank !== null && s.rank <= s.best.length && same(s.best[s.rank - 1], s.mine) ? s.rank - 1 : -1;
    const best = s.best.map((t, i) => ({ name: t.name, text: say(t), you: i === at }));
    /** the lines with a button, and so with the name field over it, or with neither */
    const lines = (title: string, line: string, button: DayView['button']): DayView => ({ title, line, best, button, name: button ? dayName(host.name()) : null, note: T.dayRunNote, noteNamed: T.dayRunNoteName });
    const play = { text: s.mine ? T.dayRunAgain : T.dayRunPlay, act: 'play' as const };
    const setIt = { text: T.dayRunSetBtn, act: 'set' as const };
    const stands = s.packed && s.best.length ? T.dayRunStands(city, s.runs, host.money(s.best[0].score), host.time(s.best[0].seconds)) : '';
    if (st.kind === 'sent') {
      const { taken, set, why } = st.s;
      if (taken && s.mine && s.rank !== null) {
        // a run that did not better their own of today: that one stays
        const stays = ahead(s.mine, st.run) ? T.dayRunBestStays(host.money(s.mine.score), host.time(s.mine.seconds)) : '';
        return lines(set ? T.dayRunSet(city) : T.dayRank(s.rank, s.runs, city), stays, play);
      }
      const title = why === 'day' ? T.dayRunNewDay : why === 'full' ? T.dayRunFull(city) : T.dayRunFirst(city);
      return s.packed ? lines(title, stands, why === 'full' ? null : play) : lines(title, T.dayRunSetText, setIt);
    }
    if (!s.packed) return st.make ? lines(T.dayRunNone(city), T.dayRunMakeText, { text: T.dayRunMake, act: 'make' }) : lines(T.dayRunNone(city), T.dayRunSetText, setIt);
    return lines(s.mine && s.rank !== null ? T.dayRunMine(city, s.rank, s.runs) : stands, '', play);
  }
}

/**
 * The lines in the page: a title, a line, the day's best, and with a button the name field over it and the note
 * under it. Everything is written as text (`textContent`, a field's `value`): a name is never read as markup.
 * `press`: the button was pressed, with what the name field held.
 */
export function paintDayRun(el: HTMLElement, view: DayView | null, press: (name: string) => void): void {
  el.hidden = !view;
  el.replaceChildren();
  if (!view) return;
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, text: string, cls = ''): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag);
    e.textContent = text;
    if (cls) e.className = cls;
    el.append(e);
    return e;
  };
  add('b', view.title, 'day-title');
  if (view.line) add('p', view.line, 'small');
  if (view.best.length) {
    const ol = add('ol', '');
    for (const b of view.best) {
      const li = document.createElement('li');
      // the name in a box of its own direction: one written from right to left does not turn the numbers after it
      const who = document.createElement('bdi');
      who.textContent = b.name || T.noName;
      who.className = b.name ? 'who' : 'who anon';
      const what = document.createElement('b');
      what.textContent = b.text;
      li.append(who, what);
      if (b.you) {
        li.className = 'mine';
        const you = document.createElement('small');
        you.textContent = T.dayRunYou;
        li.append(you);
      }
      ol.append(li);
    }
  }
  if (view.button) {
    const name = document.createElement('input');
    name.type = 'text';
    name.maxLength = DAY_NAME_MAX;
    name.placeholder = T.yourNameOpt;
    name.autocomplete = 'off';
    name.enterKeyHint = 'done';
    name.setAttribute('aria-label', T.yourNameOpt);
    name.value = view.name ?? '';
    el.append(name);
    const b = add('button', view.button.text);
    b.type = 'button';
    b.dataset.act = view.button.act;
    b.addEventListener('click', () => {
      b.disabled = true;
      press(name.value);
    });
    // what is sent, by whether a name will go with it
    const note = add('p', '', 'small');
    const say = (): void => {
      note.textContent = cleanDayName(name.value) ? view.noteNamed : view.note;
    };
    name.addEventListener('input', say);
    say();
  }
}
