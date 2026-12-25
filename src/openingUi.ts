/**
 * The haulage opening, on screen: the game's first few minutes. Built as a trial behind `?try=haulage`; since
 * 24 December 2026 it is on with no word in the address (`openingTrial.ts`), and `?try=classic` on a preview or
 * the dev server turns it off. Not live until the owner deploys it. With the switch off this does nothing at all: it
 * pushes no tick, wraps nothing, and reads and writes nothing. The rules are in `game/opening.ts`, the plan in
 * `docs/opening-build.md`, the lines in `docs/opening-lines.md`.
 *
 * The owner, 23 December 2026: the player inherits an uncle's small haulage company ("Just use the word
 * uncle"): a flat, an old delivery van, a tenant, Otto. Five drives: to the lawyer, to the bank, the van home,
 * one delivery, to the pump. The loan is a gag ("it s just a gag at this point so it must not necessarily be
 * accounted"): at the bank the cash shows a minus, the bank explains it in one phrase, and Otto at the gate says
 * his saved-up rent settles it ("Yes as a line Otto says, no sums shown"); rent is by the day. Otto gives the
 * one delivery ("He does offer the delivery and starts the tutorial doesn t he?"). "The damage physics should
 * start only later." "Follow rule complexity slowly built up. commit to this".
 *
 * After the delivery the van breaks down, and at the pump "The first repair is free as part of the story";
 * afterwards every pump repairs at its price. Then Otto offers to drive, and a no costs nothing: "the task stays
 * same until the offer is accepted besides that nothing it is the tutorial"; he asks again.
 *
 * RULES OF THE TRIAL, built so that it can be played, NOT decisions of the owner's:
 * - no fines and no police chase until the opening is done (`Game.lawOff`);
 * - no knock becomes harm to the car the player drives (`Car.dent = 0`) until the free repair is had; the
 *   breakdown after the delivery is the story's (`LIMP_HP`), and the van is repaired at once at the pump;
 * - at the bank the player is put into the van when the card closes, and a van that is gone stands beside
 *   them again; the drive home, the breakdown and the free repair are the van's: in another car, or on foot,
 *   the home is not reached and the pump repairs nothing for nothing. A visit that starts on the drive home (a
 *   page loaded again) starts in the van at the bank;
 * - the home is the spot the visit starts at: no home, tenant or garage record is made, saves stay as they are;
 * - Otto's ask at the gate has one button; the delivery cannot be lost: too late or put down, it begins again
 *   from where the player is;
 * - Otto's offer is made at home, in Home, as one fixed step (since 25 December 2026; until then a card at the
 *   pump): at the pump he says one line, the way leads home (a sixth drive), and there one tap on his card
 *   gives him one of two orders (`openOffer`; the owner's words there);
 * - Otto takes one of two deliveries and the player drives the other; his is not shown on the road, and he is
 *   hired nowhere: his yes is a flag in the opening's record and a line. After a yes his rent stops (his line
 *   says so); what his delivery brings (`OTTO_BRINGS`) is paid as he reports at home, once (`brought`);
 * - after a no the player drives one delivery, and Otto asks again at home after it, whatever its outcome;
 * - the delivery the player drives after a yes cannot be lost either: too late or put down, it begins again;
 * - after a delivery of the opening's the next card waits a beat (`FEEDBACK_S`), so that the game's own
 *   "Delivered +$X" is seen: the line at the top, the sum at the ring, the sound and the cash's blink. For that
 *   beat the opening's task box says the same ("Delivered +$X") and not yet the next thing: the owner was "not
 *   sure if the j9bs were actually done". Nothing else is added (the game's one word across the middle is the
 *   red "Busted"); whether a delivery should get a stronger sign is the owner's to say;
 * - THE END IS AT HOME. The owner drove the preview on 23 December: "Nothing came after. You delivered yours
 *   and the game just went on with no word from Otto and no next step." And, relayed by Codex the same evening:
 *   "After the shared delivery I d go Home, see what Otto and I earned and what orders are available. Police
 *   jobs can stay optional." So after the player's own delivery the way leads home (in any car, or on foot).
 *   Until 24 December ONE card in Otto's voice closed the opening there. The owner then, after driving it:
 *   "This is after the split run. Really good gameplay until there. Now we need to either do the next run
 *   (already possible) or look into the Homebase see Otto s card and address tasks ... starting with maybe the
 *   one we already delegated we could use that as a set up example." And to the proposal: "Yes do it
 *   accordingly, in the trial the menu, dialogue hand t had the new design yet. Check if there s already
 *   something available that fits." So that card is now THE FIRST VISIT TO HOME (`openingHome.ts`, the plan
 *   `docs/opening-home.md`): a screen with two things only, Otto's card (his delivery of the opening as the
 *   example, done: $96 for the player against $72 rent) and the list of the day's orders. The player taps one
 *   for Otto and one for themselves and drives; or "Just drive". The opening is counted done as that screen
 *   is closed, by either button, and the trial's own rules (no fines, the menu, the banner) end there; Otto's
 *   share is paid there, once (`brought`, written with `done` in one go);
 * - THE LOOP AFTER IT (stage `done`, the record's `board`), all of it rules of the trial and none a decision:
 *   one shared list; Otto drives one order at a time, unseen, for as long as a real drive of its distance
 *   takes (`ottoTripS`, minutes of the game's own time; Home says how many are left), and is paid as Home is
 *   closed at home; the player's order is the game's own (`Game.startOrder`) and can be lost, then
 *   it is open again; a day is one list, and a completed list makes the next one order longer, five to ten;
 *   Home opens by itself when the player stops at the home after having been `HOME_AWAY_M` away, and from the
 *   house button (`homeButton`), which is the Home button in the trial; away from home it can only be read;
 * - the opening's own orders are not a station's job: the place the last one was taken at (often a pump) is
 *   forgotten as the first visit closes (`Game.forgetLast`). A police station's job card is kept back only
 *   over the first metres from the home after it (`POLICE_AFTER_M`), so that none comes up unasked where the
 *   screen was closed: "Police jobs can stay optional", and after those metres they can be taken;
 * - a van that is gone stands beside the player again, and it is ONE van: the one left behind goes as the new
 *   one comes. Not on the way home, which is made in any car or on foot;
 * - while the switch is on and the opening was begun, a home's package from a save carried into the trial
 *   (`Game.special`: the windows for a flat the player owns in today's game) is not offered: the owner was led
 *   by one to a pump and a heavy load right after the opening. With the switch on, today's story (the first
 *   flat, its chapters) stays quiet after it too (`main.ts`, `storyQuiet`);
 * - at the bank, as the van is handed over, the film "The Keys" is offered once (`films.ts`, which decides
 *   whether it plays; the opening goes on whatever becomes of it);
 * - while it runs the menu offers no run of three, and no level banner and no driving-skill row is shown;
 * - THE FREE REPAIR WAITS FOR ITS BUTTON (`askRepair`): at the pump the van stays as it is until "Repair for
 *   free" is tapped on a card that shows its condition as a bar and the price struck out, as the approved study
 *   draws it. Until 24 December the van was repaired as it stopped and a card said so after. Asked whether it
 *   should wait for the button and show the bar, the owner said that day: "Do we have enough space especially
 *   on phones if not leave it". It was measured and fits (`docs/opening-home.md`), so it is built; the free
 *   repair itself, and that it is the first one, is his ("The first repair is free as part of the story");
 * - where the map has no pump in reach, the repair is done at a made-up spot by the opening itself, behind the
 *   same card;
 * - the amounts (`DEBT`, `OTTO_RENT`, `OTTO_BRINGS`, `DELIVERY_PAY`, `LIMP_HP`).
 *
 * The stages: `lawyer`, `bank`, `home` and `gate` (Otto's two cards), then `delivery` (an order of the game's
 * own, `Game.startOrder`), `pump` (`repairDue()` and `repaired()` are the pump's hooks, `pumpUi.ts`: `free`,
 * `freeUsed`), `offer`, after a yes `shared` (the player's own delivery of the two) and `back` (the way home),
 * and `done`.
 */
import type { Car } from './game/cars';
import { wayToFace } from './game/firstDelivery';
import { MAX_CASH, type Game } from './game/game';
import {
  ARRIVE_M, ARRIVE_SPEED, arrived, assign, begun, benchDue, benchPaid, clearRecord, dayOver, debtText, DELIVERY_HOLD, DELIVERY_PAY, DEMAND_START, demandAfter, dropFor, EDGE_M, FEEDBACK_S, firstBoard, fresh,
  HOME_AWAY_M, HOME_NEAR_M, homeView, inVan, LIMP_HP, listDone, loadRecord, makeOrders, mineDelivered, mineLost, minutesLeft, nextDay, ORDER, ORDER_LIST, ORDER_MORE, noCue, ottoAfter, ottoAway, ottoTick, OTTO_RENT, REPORT_SAY_S, reportShown, reportStep, type ReportCue,
  pickPlaces, PLACES, PUMP_NEAR_M, settle, storeRecord, tap, type Board, type BoardOrder, type HomeView, type OpeningRecord, type Picks, type Places, type Stage,
  homeStage, offerView, taxiDue, taxiSpent,
} from './game/opening';
import type { LngLat } from './geo/projection';
import { makeWhole, PUMP_M, PUMP_PRICE } from './game/repair';
import { RING } from './game/services';
import { startSpot } from './game/startSpot';
import { metres, money, T } from './i18n';
import { countOpening, countOpeningBench, countOpeningHarm, countOpeningHomeTime, countOpeningList, countOtto, countPump } from './linkCount';
import type { OpeningTrial } from './openingTrial';

export interface OpeningHost {
  game: Game;
  /** the switch, as the address set it */
  trial: OpeningTrial;
  /** a card the game waits behind; an empty `no` leaves one button */
  card: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /** another card, a menu, the map, a result */
  blocked: () => boolean;
  /** the starting car ringed and the Get in button pulsing, as in the tour's first step */
  firstStep: (on: boolean) => void;
  /** the player's name for the company, '' where none is kept */
  name: () => string;
  touch: () => boolean;
  /** the boxes on the screen changed size: the arrow keeps clear of them */
  invalidate: () => void;
  /** the one line of the first seconds (how to get in, how to drive), or null for none */
  coach: (html: string | null) => void;
  /** the line under the cash while the minus shows, or null for none */
  caption: (text: string | null) => void;
  /** the cash was paid into: it blinks, as after any delivery */
  paid: () => void;
  /** the film "The Keys" is offered (`films.ts`); it plays or not, and the game goes on after it either way */
  film: () => void;
  /** the player had a game before the opening (`game/returning.ts`) and brought it: what is theirs is back once it is done */
  before?: () => boolean;
  /** the homes hand the stations the package they wait for, if any, again */
  packages?: () => void;
  /** the game waits behind a screen of the opening's own (Home), as behind a card, or goes on */
  hold: (on: boolean) => void;
  /** Home is shown as given and reports what is tapped (`openingHome.ts`); null takes it away */
  home: (shown: HomeShown | null, act?: (a: HomeAct) => void) => void;
  /**
   * "Drive a taxi" on Otto's card: the game's own way to a fare, as its "Pick up a passenger" button begins one
   * (`CompanyUi.drive`), which answers whether a fare began (none in an empty town: the game says so itself).
   * Absent: the button is not offered.
   */
  taxi?: () => boolean;
  /**
   * The card just shown is one of the opening's, and this is its painting (`OpeningLook`). The look only
   * (`styles.css`, `body.haulage #mission[data-opening]`): nothing of the game hangs on it.
   */
  look?: (which: OpeningLook, facts?: OpeningFact[]) => void;
}

/**
 * One fact under a card's line, as the study draws them at the pump: a label and what holds for it; `struck`: a
 * sum struck out before it (the price of the free repair); `bar`: a condition bar under the row, 0 to 100 (the van's).
 */
export interface OpeningFact {
  label: string;
  struck?: string;
  now: string;
  bar?: number;
}

/**
 * Which painted look a card of the opening's gets (the plan's B3, `docs/opening-home.md`): the approved study
 * `Home.html` (the owner, 23 December 2026: "Yes that s good let s go with this. Menu looks good too"). `offer`
 * is Otto at the pump, `otto` the same question asked again away from it. `pump` is the pump with the van in
 * need of repair (the paid repair's card, asked before the repair), `free` the same painting for the free
 * repair's card, which is asked before the repair too since 24 December (until then it was said after it, over
 * the van whole), `repair` the plain band (a paid repair for a car that is not the van: until the reviews of
 * 24 December every car got the uncle's van).
 */
export type OpeningLook = 'lawyer' | 'bank' | 'gate' | 'customer' | 'breakdown' | 'pump' | 'free' | 'repair' | 'offer' | 'otto';

/**
 * Home as the screen gets it: every word written out, and the facts beside them as plain values for the
 * screen's data attributes. The screen (`openingHome.ts`) renders this and decides nothing.
 */
export interface HomeShown {
  first: boolean;
  /** the first visit, Otto's offer: one fixed step, two orders and nothing to choose among them (`offerView`) */
  offer: boolean;
  atHome: boolean;
  title: string;
  sub: string;
  /** Otto's card: his name, which line it is, the line, and the day's tally ('' for none) */
  otto: {
    name: string; line: HomeView['otto']['line'] | 'offer' | 'again' | 'given'; says: string; today: string;
    /** while he is out: how much of his delivery is behind him, 0 to 1, as a bar; null for none */
    bar: number | null;
    /** the one button on his card, or null: `give` (the first visit: he gets one of the two), `taxi` (once a game, while he is out) */
    act: { kind: 'give' | 'taxi'; label: string } | null;
  };
  /**
   * the player's cash now, a plain row as the approved study draws it: Home covers the money at the top of the
   * screen. The owner, 24 December 2026, asked whether Home should show it: "I guess so i m not sure what you mean"
   */
  cash: { label: string; sum: string };
  /** "Orders today · 3 of 5 open" */
  heading: string;
  /** the player's own result, '' for none */
  own: string;
  /** whom the next tap is for and the words for it; '' where nothing can be tapped */
  step: { who: 'otto' | 'you' | 'busy' | ''; text: string };
  /** said in place of the rows where the day has no orders, else '' */
  none: string;
  rows: Array<{ id: string; what: string; pay: string; who: string; mark: 'otto' | 'you' | 'out' | ''; can: boolean }>;
  go: { kind: 'drive' | 'send' | 'way'; label: string; on: boolean } | null;
  /** `self`: on the first visit, "I'll drive myself" (the no to Otto's offer; also ×, Escape and P) */
  skip: { kind: 'just' | 'back' | 'self'; label: string };
}
/** What Home reports: a row tapped, the button on Otto's card, the yellow button, the second button (also ×, Escape and P). */
export type HomeAct = { kind: 'tap'; id: string } | { kind: 'otto' } | { kind: 'go' } | { kind: 'skip' };

/** What the opening puts on the page itself: the first seconds' line in the tour's box, the line under the cash, and the cash's blink. */
export function openingPage(): Pick<OpeningHost, 'coach' | 'caption' | 'paid'> {
  const el = (id: string): HTMLElement => document.getElementById(id)!;
  let coaching = false;
  let said = '';
  let note: HTMLElement | null = null;
  return {
    coach(html) {
      if (html === null) {
        if (!coaching) return;
        coaching = false;
        said = '';
        el('coach').hidden = true;
        el('coach-n').hidden = el('coach-skip').hidden = false;
        return;
      }
      coaching = true;
      // the tour's own box and words, with neither its count nor its skip: this is not the tour
      el('coach-n').hidden = el('coach-skip').hidden = true;
      delete el('coach').dataset.phase;
      if (said !== html) el('coach-text').innerHTML = said = html;
      el('coach').hidden = false;
    },
    caption(text) {
      if (text && !note) {
        note = document.createElement('small');
        note.id = 'opening-debt';
        el('cash').after(note);
      }
      if (note) {
        note.textContent = text ?? '';
        note.hidden = !text;
      }
      el('cash').classList.toggle('debt', !!text);
    },
    paid() {
      const cash = el('cash');
      cash.classList.remove('paid');
      requestAnimationFrame(() => cash.classList.add('paid'));
    },
  };
}

/** driven this far (m), the first seconds' line goes */
const DRIVEN_M = 30;
/** the record is written this often while the opening runs (s): its active time */
const KEEP_S = 5;
/** the home is in the loaded streets where one of them runs this near it (m) */
const HOME_STREET_M = 40;
/** after the first visit to Home a police station's job card waits until this far is driven (m): none unasked at the home */
const POLICE_AFTER_M = 60;

/** A sum or a distance whose number and unit stay on one line ("930 $", "730 m"): the card broke between them at 320 px. */
const whole = (s: string): string => s.replace(/ /g, '\u00a0');

export class OpeningUi {
  private record: OpeningRecord = fresh();
  /** this visit's place is the opening's (`wanted`) */
  private owns = false;
  /** and its places are laid out in the loaded square (`begin`) */
  private laid = false;
  /** a card of the opening's is up */
  private asking = false;
  /** the square the local spots below were worked out in */
  private world: unknown = null;
  private spots: Record<(typeof PLACES)[number], { x: number; y: number }> | null = null;
  private ring: { remove: () => void; at: { x: number; y: number } } | null = null;
  /** the cars whose knocks do no harm for now, to be given back as they were */
  private readonly spared = new Set<Car>();
  /** the player's own car, left at the bank */
  private own: Car | null = null;
  private driven = 0;
  private marked = false;
  private noted = false;
  private keep = KEEP_S;
  /** lines waiting to be said, one card after another: the customer's, the breakdown, the pump man's */
  private readonly lines: Array<{ kicker: string; text: string; look: OpeningLook }> = [];
  /** what the opening last set as the way (`Game.teamTarget` or `Game.guide`) */
  private led: { x: number; y: number } | null = null;
  /** after a no: the player drives a delivery, and Otto asks again at its end. Not kept: a page loaded again asks at once */
  private driving = false;
  /** the arrival at the pump was counted on this page */
  private atPump = false;
  /** this visit's place yielded no places for the opening: the visit is today's, tour and all */
  private failed = false;
  /** seconds the next card still waits after a delivery, so that the game's own "Delivered" is seen (`FEEDBACK_S`) */
  private beat = 0;
  /** what the delivery just made paid: the task box says so for the beat */
  private justPaid = 0;
  /** the van the player last drove, or the one last stood beside them: the one that goes when another comes */
  private mine: Car | null = null;
  /** "Show the way home" was pressed: the way leads to the home, where it lies in the loaded square. Not kept */
  private next: { at: { x: number; y: number } } | null = null;
  /** Otto has something to report: where the beat before the way leads home stands (`reportStep`). Not kept */
  /** the ring at the home while the way leads there after the opening (`after`) */
  private homeRing: { remove: () => void; at: { x: number; y: number } } | null = null;
  private cue: ReportCue = noCue();
  /** the way was set home for his report since the player was last free: not set again over a way the player asks for. Not kept */
  private ledWay = false;
  /** this visit's place is a plain one (no city to guess, friend's run, party, invitation, demo or baked place): Home is for it */
  private plain = false;
  /** Home is up: whether it was opened at the home, the rows marked, and how many orders the day completed as it opened had */
  private homeOpen: {
    atHome: boolean; picks: Picks; turned: number | null; busy: boolean;
    /** the first visit, Otto's offer: whether he was given one, and where the player's own goes */
    offer?: { given: boolean; drop: LngLat; km: number };
    /** Otto's line about the taxi is on his card in this visit (`taxiDue`) */
    taxi?: boolean;
  } | null = null;
  /** the player's order of the list was just delivered: the way leads home once nothing is on board. Not kept */
  private homeward = false;
  /** the player has been `HOME_AWAY_M` from the home since Home was last closed: stopping there opens it. Not kept */
  private armed = false;
  /** metres driven since the first visit to Home was closed, while the police's card is kept back; null otherwise. Not kept */
  private policeM: number | null = null;
  /** the home in the loaded square, worked out once a square */
  private homeSpot: { world: unknown; at: { x: number; y: number } | null } | null = null;

  constructor(private readonly host: OpeningHost) {
    if (!host.trial.on) return;
    if (host.trial.again) clearRecord();
    this.record = loadRecord();
    // Otto's trip went on while the game was closed (`ottoAway`): the time since the record was last written
    // is taken off his delivery. Nothing is paid here: he reports at Home
    this.caughtUp();
    const { game } = host;
    game.ticks.push((dt) => this.tick(dt));
    // a station's job card waits while the opening runs (the later stages lead by `guide`, where packages lie again)
    const before = game.offerWait;
    // (and right after it the police's, over the first metres from the home: none comes up unasked where the
    // closing card was closed. "Police jobs can stay optional": after those metres they can be taken)
    game.offerWait = (kind) => this.running() || (kind === 'clean' && this.policeM !== null) || !!before?.(kind);
    // a delivery of the opening's is at the door: the game's own order, seen as any delivery is
    game.events.push((e) => {
      if (e.kind !== 'delivered' || !e.order) return;
      if (e.order === ORDER || e.order === ORDER_MORE) this.delivered(e.order, e.cash ?? 0);
      // an order of Home's list, driven by the player: done, and what the game paid is their own result
      else if (e.order.startsWith(ORDER_LIST) && this.record.stage === 'done' && this.record.board) {
        const was = this.record.board;
        this.record.board = mineDelivered(was, e.order, e.cash ?? 0);
        storeRecord(this.record);
        this.listCounted(was);
        // "come home, see what both earned": the way leads home from here (`after`). A rule of the trial
        if (this.record.board !== was) this.homeward = true;
      }
    });
  }

  /**
   * Whether the place about to be loaded is the opening's: asked once for each place, before it is loaded.
   * `other`: the player is from before the opening and has not chosen the story (`game/returning.ts`).
   */
  wanted(v: { other?: boolean; guess: boolean; sent: boolean; party: boolean; invite: boolean; demo: boolean; baked: boolean }): boolean {
    this.leave();
    this.endNext();
    this.laid = false;
    this.failed = false;
    this.armed = false;
    this.homeward = false;
    this.plain = this.host.trial.on && !v.other && !v.guess && !v.sent && !v.party && !v.invite && !v.demo && !v.baked;
    this.owns = this.plain && this.record.stage !== 'done';
    return this.owns;
  }

  /** This place is the opening's, and it is not done. */
  running(): boolean {
    return this.owns && this.record.stage !== 'done';
  }

  /** The opening was begun in this browser, or finished: the tour is not for it while the switch is on. */
  begun(): boolean {
    return this.host.trial.on && !this.failed && begun(this.record);
  }

  /** The car a reload starts beside is the van. */
  inVan(): boolean {
    return inVan(this.record.stage);
  }

  stage(): Stage {
    return this.record.stage;
  }

  /**
   * The place is loaded: lay the places out, or keep those of a visit before where they lie in this square.
   * False where none can be laid out (a thin map): the visit is then today's. Asked before the visit's way of
   * playing is chosen (`main.ts`), so that such a visit gets its Christmas run or its run of three as today;
   * until 23 December it was asked once the place was shown, when open play had already been chosen for it.
   */
  lay(): boolean {
    if (!this.running()) return false;
    if (this.laid) return true;
    const { game } = this.host;
    const w = game.world;
    const kept = this.record.places;
    const here = (p: Places): boolean => PLACES.every((k) => {
      const [x, y] = w.proj.toLocal(p[k].lon, p[k].lat);
      return Math.max(Math.abs(x), Math.abs(y)) <= w.half - (k === 'home' ? 0 : EDGE_M / 2);
    });
    if (!kept || !here(kept)) {
      const [x, y] = game.pos();
      const places = pickPlaces(w, { x, y });
      if (!places) {
        this.owns = false;
        this.failed = true;
        return false;
      }
      this.record.places = places;
      // a list written at the first visit to Home belongs to the home it was made at: with a new home (another
      // town chosen while that screen was still to be closed) it is made again there. Nothing of it was given
      // out or paid yet: that happens as the screen closes, which also ends this stage. Until the reviews of
      // 24 December the old list was kept, with doors 250 km away that could not be delivered or put down
      delete this.record.board;
    }
    this.laid = true;
    this.world = null;
    this.driven = 0;
    storeRecord(this.record);
    if (this.record.stage === 'home') this.atBank();
    return true;
  }

  /** The place is shown: the opening leads from here. False where no places could be laid out. */
  begin(): boolean {
    if (!this.lay()) return false;
    countOpening('begin');
    return true;
  }

  /**
   * A visit that starts on the drive home (a page loaded again, another town chosen) starts where that drive
   * starts: in the van at the bank, as the bank's card left the player. The visit's start is the home, so
   * without this the third drive was over before it began, and counted. A trial rule, not a decision.
   */
  private atBank(): void {
    const { game } = this.host;
    const bank = this.local().bank;
    const spot = this.kerb(bank.x, bank.y);
    if (!spot) return;
    const [px, py] = game.pos();
    // the van the visit started beside is the one that stands at the bank
    for (const c of game.cars) if (c.kind === 'van' && !c.gone && c.driver === 'none' && Math.hypot(c.x - px, c.y - py) < 30) game.remove(c);
    game.seat(game.place('van', spot.x, spot.y, spot.th));
  }

  /** The line under the place's name as the visit starts. */
  arriveLine(): string {
    const s = this.record.stage;
    return s === 'lawyer' ? T.openingGoal : s === 'bank' ? T.openingToBank : s === 'home' ? T.openingToHome : s === 'pump' ? T.openingToPump : s === 'back' || s === 'offer' ? T.openingBackHome : this.company();
  }

  /** The company's name: the player's, or a plain one where no name is kept. */
  company(): string {
    const name = this.host.name().trim();
    return name ? T.openingCompany(name) : T.openingCompanyNone;
  }

  /** The cash with the uncle's debt on it, or null for the cash as it is. Display only: `game.cash` is not touched. */
  cashText(cash: number): string | null {
    return this.running() ? debtText(this.record, cash, money) : null;
  }

  /** What an order of the opening's is called in the task line (the game's own names are a supply run's), or null for another order. */
  orderName(id: string): string | null {
    return this.host.trial.on && (id === ORDER || id === ORDER_MORE || id.startsWith(ORDER_LIST)) ? T.openingDelivery : null;
  }

  /** The order on board is Otto's one delivery, whose clock is held: no countdown is shown for it. */
  held(id: string): boolean {
    return this.running() && id === ORDER;
  }

  /** The task in sight on the way to a place; `far`: how far it is, as the game writes it. */
  taskLine(far: string): string | null {
    // "Show the way home" was pressed in Home, or "Drive home" in the pause menu: where Otto is back with
    // something to report, the line says why (`reportLine`)
    if (this.next) return (this.report().lead ? T.openingOttoNews : T.openingHome) + far;
    if (!this.running() || !this.laid) return null;
    // a delivery was just made: the box says so for the beat, and the next thing after it
    if (this.beat > 0 && this.justPaid > 0) return `${T.delivered}  +${money(this.justPaid)}`;
    const s = this.record.stage;
    const line = s === 'lawyer' ? T.openingGoal : s === 'bank' ? T.openingToBank : s === 'home' ? T.openingToHome : s === 'pump' ? T.openingToPump
      : s === 'back' || (s === 'offer' && !this.driving) ? T.openingBackHome : null;
    return line && line + far;
  }

  /** The story's free repair at the pump is due (the owner: "The first repair is free as part of the story"). */
  repairDue(): boolean {
    return this.running() && this.laid && this.record.stage === 'pump' && !this.record.free && this.host.game.car?.kind === 'van';
  }

  /**
   * The free repair is asked for on a card of the opening's own, and `repair` does it as the card's one button
   * is tapped: the pump's own screen asks here before it repairs for nothing (`pumpUi.ts`, `freeAsk`), and so
   * does the opening at a made-up pump. False where no free repair is due: nothing is shown then.
   *
   * The card is the approved study's "First repair": "At the pump" over "Repair", the pump man's line, the
   * van's condition as a bar, the price struck out with "On the house", and one yellow button, "Repair for
   * free". Nothing is changed or written until that button: a page loaded again with the card up comes back
   * to a van still in need of repair on the way to the pump, and the card again; after the button the record
   * says so at once (`repaired`), so the repair is neither lost nor had twice.
   */
  askRepair(repair: () => void): boolean {
    if (!this.repairDue()) return false;
    const { host } = this;
    const hp = host.game.car?.hp ?? LIMP_HP;
    this.asking = true;
    host.coach(null);
    host.card(T.openingRepair, T.openingPumpSays, T.openingRepairFree, '', () => {
      this.asking = false;
      repair();
    }, T.openingAtPump);
    host.look?.('free', [
      { label: T.openingVan, now: hp <= LIMP_HP ? T.openingThirdLeft : `${Math.round(hp)} / 100`, bar: Math.max(0, Math.min(100, hp)) },
      { label: T.openingPrice, struck: whole(money(PUMP_PRICE)), now: T.openingOnHouse },
    ]);
    return true;
  }

  /**
   * And it was had: knocks are harm from here on, and Otto's offer follows. True where it was the opening's
   * (the pump then says nothing of its own: its man's line was on the card with the button).
   */
  repaired(): boolean {
    if (!this.repairDue()) return false;
    const r = this.record;
    r.free = true;
    for (const c of [...this.spared]) this.unspare(c);
    if (!this.atPump) countOpening('pump');
    this.atPump = true;
    countOpening('repaired');
    // Otto's one line at the pump, no choice: his offer is made at home, in Home (the owner, 25 December 2026)
    this.lines.push({ kicker: 'Otto', text: T.openingOttoComeHome, look: 'offer' });
    this.go('offer');
    return true;
  }

  /** The places in the loaded square (local metres), for the browser check. */
  places(): Record<string, { x: number; y: number }> | null {
    return this.running() && this.laid ? this.local() : null;
  }

  private local(): NonNullable<OpeningUi['spots']> {
    const w = this.host.game.world;
    if (this.world !== w || !this.spots) {
      this.world = w;
      const p = this.record.places!;
      const at = (k: (typeof PLACES)[number]) => {
        const [x, y] = w.proj.toLocal(p[k].lon, p[k].lat);
        return { x, y };
      };
      this.spots = { lawyer: at('lawyer'), bank: at('bank'), home: at('home'), customer: at('customer'), pump: at('pump') };
      this.ring?.remove();
      this.ring = null;
    }
    return this.spots;
  }

  /** Where a car fits at the kerb near a spot, facing the way its street goes. */
  private kerb(x: number, y: number): { x: number; y: number; th: number } | null {
    const w = this.host.game.world;
    const n = w.roads.nearest(x, y, 80, 'traffic') ?? w.roads.nearest(x, y, 80, 'drive');
    if (!n) return null;
    const at = startSpot(w.roads, (fx, fy, r) => w.free(fx, fy, r), { line: n.line, s: n.s, dir: wayToFace(w.roads, n.line, n.s) });
    const [cx, cy] = w.roads.lanePoint(at.place, at.side);
    const [hx, hy] = w.roads.heading(at.place);
    return { x: cx, y: cy, th: Math.atan2(hy, hx) };
  }

  /** A car's knocks are harm again. */
  private unspare(c: Car): void {
    if (this.spared.delete(c)) c.dent = 1;
  }

  /** The van, with the player in it: where their car stands, or at the kerb beside them. Game magic. */
  private intoVan(): void {
    const { game } = this.host;
    const car = game.car;
    const [px, py] = game.pos();
    // at the kerb two cars' lengths on from the car they came in; on foot, beside them
    const spot = car ? this.kerb(px + Math.cos(car.th) * 10, py + Math.sin(car.th) * 10) : this.kerb(px, py);
    if (car && (!spot || Math.hypot(spot.x - car.x, spot.y - car.y) < 8)) {
      // no room there: the van stands where their car stood
      const van = game.place('van', car.x, car.y, car.th);
      this.unspare(car);
      game.remove(car);
      game.seat(van);
      return;
    }
    if (!spot) return;
    this.own = car;
    game.seat(game.place('van', spot.x, spot.y, spot.th));
  }

  /** One step of `dt` seconds: public for the tests. */
  tick(dt: number): void {
    const { host } = this;
    const { game } = host;
    // a home's package from a save carried into the trial is not offered while the switch is on and the opening
    // was begun (a trial rule, see the header): the stations' rings stay their own colour and their jobs ordinary.
    // A player who brought their game has it back once the opening is done (`shutHome`)
    if (game.special && !this.failed && begun(this.record) && (this.running() || !host.before?.())) game.special = null;
    if (!this.running() || !this.laid) {
      this.leave();
      return this.after(dt);
    }
    const r = this.record;
    r.s += dt;
    this.keep -= dt;
    if (this.keep <= 0) {
      this.keep = KEEP_S;
      storeRecord(r);
    }
    // trial rules, not decisions: no fines and no chase; and until the free repair is had no knock becomes
    // harm to the car driven ("The damage physics should start only later.")
    game.lawOff = true;
    const car = game.car;
    /** the van, where it is the car driven: the drives from the bank on are the van's */
    const van = car?.kind === 'van' ? car : null;
    if (!r.free) {
      if (car && !this.spared.has(car)) {
        this.spared.add(car);
        car.dent = 0;
      }
    } else {
      for (const c of [...this.spared]) this.unspare(c);
      // after the repair harm is real: these two are counted on the drives after a no only
      if (car && car.hp <= 0) countOpeningHarm('wrecked');
      else if (car && car.hp < 35) countOpeningHarm('limp');
    }
    const spots = this.local();
    const stage = r.stage;
    // the breakdown: the van driven is slow and smokes until the pump has had it, over a reload and a change of car
    // (the van alone: another car the player took is neither broken down nor repaired for the uncle's van)
    if (stage === 'pump' && !r.free && van && van.hp > LIMP_HP) van.hp = LIMP_HP;
    const [px, py] = game.pos();
    // (a delivery driven alone after a no to Otto ended, or was lost: the way leads home again, where he asks again)
    if (this.driving && !game.order && !game.job) this.driving = false;
    const to = stage === 'lawyer' ? spots.lawyer : stage === 'bank' ? spots.bank : homeStage(stage, this.driving) ? spots.home : stage === 'pump' ? spots.pump : null;
    // the way there, as a shared job leads (`teamDrive.ts`): no package is laid out or offered meanwhile, and
    // the square is held. Put back each step: a new place and a new square drop it. At a pump of the map the
    // last metres are led by `guide` instead: a shared job's way keeps the pump's own screen quiet
    const made = !!r.places!.pump.made;
    const near = stage === 'pump' && !made && Math.hypot(spots.pump.x - px, spots.pump.y - py) <= PUMP_NEAR_M;
    this.lead(near ? null : to, near ? to : null);
    const ringed = !!to && stage !== 'gate' && Math.max(Math.abs(to.x), Math.abs(to.y)) <= game.world.half;
    if (this.ring && (!ringed || this.ring.at !== to)) {
      this.ring.remove();
      this.ring = null;
    }
    if (ringed && !this.ring) this.ring = { ...game.ring(RING.home, to!.x, to!.y), at: to! };
    const minus = this.cashText(game.cash) !== null;
    if (minus !== this.noted) {
      this.noted = minus;
      host.caption(minus ? T.openingDebt : null);
      host.invalidate();
    }
    if (!game.landed) return host.coach(null);
    const busy = this.asking || host.blocked();
    this.firstSeconds(dt, busy);
    // a van that is gone (sunk, left far behind, lost with a square) stands beside the player again. One van:
    // the one left behind goes as the new one comes (on foot a new one was placed every 80 m walked). Not on
    // the way home, which is made in any car or on foot
    if (van) this.mine = van;
    if (inVan(stage) && stage !== 'back' && !game.car && !game.recovering && !busy) {
      if (!game.cars.some((c) => c.kind === 'van' && !c.gone && c.hp > 0 && c.driver === 'none' && Math.hypot(c.x - px, c.y - py) < 80)) {
        const spot = this.kerb(px, py);
        if (spot) {
          const left = this.mine;
          if (left && !left.gone && left.driver === 'none') game.remove(left);
          this.mine = game.place('van', spot.x, spot.y, spot.th);
        }
      }
    }
    // the one delivery's clock is the game's own and does not run out: it is the first, and it cannot be lost
    const job = game.job;
    if (job && job.order === ORDER && job.left < DELIVERY_HOLD) job.left = DELIVERY_HOLD;
    if (busy) return;
    // a delivery was just made: the game's own "Delivered +$X" is seen before the next card covers it
    if (this.beat > 0) {
      this.beat -= dt;
      return;
    }
    const line = this.lines.shift();
    if (line) return this.say(line.kicker, line.text, T.gotIt, () => undefined, line.look);
    if (stage === 'gate') return this.gate();
    if (stage === 'delivery') {
      // too late or put down, and after a page loaded again: it begins again from where the player is
      if (!game.order && !game.job) this.deliver(ORDER, r.places!.customer);
      return;
    }
    if (stage === 'offer' && this.driving) return;
    if (stage === 'shared') {
      // as the first one: too late or put down, and after a page loaded again, it begins again from where the player is
      if (!game.order && !game.job) this.deliver(ORDER_MORE, this.further());
      return;
    }
    if (!to) return;
    const d = Math.hypot(to.x - px, to.y - py);
    if (stage === 'pump') {
      // at a pump of the map the pump's own screen repairs (`repairDue`, `repaired`); at a made-up one, the opening
      // (the opening's own pump, in the van: another station of the map on the way is not the arrival)
      if (!this.atPump && van && (made ? d <= PUMP_M : d <= PUMP_NEAR_M && game.pumpHere())) {
        this.atPump = true;
        countOpening('pump');
      }
      // (behind the same card and button as at a pump of the map: nothing is repaired before it is tapped)
      if (made && van && arrived(d, game.speed(), false) && van.hp < 100) {
        this.askRepair(() => {
          if (!makeWhole(van)) return;
          countPump('free');
          this.repaired();
        });
      }
      return;
    }
    if (!arrived(d, game.speed(), false)) return;
    if (stage === 'lawyer') {
      countOpening('lawyer');
      this.say(T.openingLawyer, T.openingLawyerSays, T.gotIt, () => this.go('bank'), 'lawyer');
    } else if (stage === 'bank') {
      countOpening('bank');
      // the minus shows while the bank's one phrase is read; it is kept once the card is closed
      r.debt = true;
      this.say(T.openingBank, T.openingBankSays, T.gotIt, () => {
        this.intoVan();
        this.go('home');
        // the van is handed over: "The Keys", once (the player decides whether a film plays, `films.ts`)
        host.film();
      }, 'bank');
    } else if (stage === 'home') {
      // the van home: in the player's own car, or on foot, the drive is not made
      if (!van) return;
      countOpening('home');
      countOpeningHomeTime(r.s);
      this.ownCarHome(spots.home);
      this.go('gate');
    } else if (stage === 'offer') {
      // home from the pump, in the van or not: Otto's offer, in Home
      this.openOffer();
    } else if (stage === 'back') {
      // home again, in the van or not: the first visit to Home with the day's list
      this.openHome();
    }
  }

  /**
   * The home in the loaded square (local metres), or null where its street is not among the loaded ones. Not
   * "inside the square": the game loads the next square around the player while they drive their own delivery
   * (no way is led then), and the home can lie beyond its edge, on streets that are loaded all the same. Seen
   * in the browser check: the home at 894 m in a square of 750 m each way, and Home did not open there.
   */
  private homeAt(): { x: number; y: number } | null {
    const w = this.host.game.world;
    if (this.homeSpot?.world !== w) {
      const p = this.record.places?.home;
      let at: { x: number; y: number } | null = null;
      if (p) {
        const [x, y] = w.proj.toLocal(p.lon, p.lat);
        if (w.roads.nearest(x, y, HOME_STREET_M, 'traffic') ?? w.roads.nearest(x, y, HOME_STREET_M, 'drive')) at = { x, y };
      }
      this.homeSpot = { world: w, at };
    }
    return this.homeSpot.at;
  }

  /**
   * The house button is the Home button: null where it is today's (the switch off, the opening not begun in
   * this browser, a visit that is not a plain one). Else whether it shows (hidden until the first visit to
   * Home is closed, and where the home's street is not among the loaded ones) and its badge: Otto's deliveries to report.
   */
  homeButton(): { show: boolean; badge: number } | null {
    if (!this.host.trial.on || this.failed || !this.plain || !begun(this.record)) return null;
    const r = this.record;
    return { show: r.stage === 'done' && !!this.homeAt(), badge: this.report().badge };
  }

  /**
   * Otto is back with something to report (`reportShown` in `game/opening.ts`, with the owner's words of 25
   * December 2026): the Home button's number, and whether the task line and the pause menu lead home. Nothing of
   * it where Home is not this visit's (the switch off, a visit that is not a plain one, the opening not done, the
   * home's street not among the loaded ones).
   */
  private report(): { badge: number; lead: boolean; d: number } {
    const none = { badge: 0, lead: false, d: 0 };
    if (!this.host.trial.on || this.failed || !this.plain || this.record.stage !== 'done') return none;
    const home = this.homeAt();
    // (the home's street is not among the loaded ones: the number is kept, and nothing leads there)
    if (!home) return { ...none, badge: reportShown(this.record, { idle: false, atHome: false, homeOpen: false }).badge };
    const { game } = this.host;
    const [px, py] = game.pos();
    const d = Math.hypot(home.x - px, home.y - py);
    // (nothing of the player's own on, and nothing else the game leads to: a door someone rang at, a fare to
    // pick up again, a way of a shared job)
    const idle = this.idle() && !game.bell && !game.retryFare && !game.teamTarget;
    return { ...reportShown(this.record, { idle, atHome: d <= HOME_NEAR_M, homeOpen: !!this.homeOpen }), d };
  }

  /**
   * The task "Drive home: Otto has news", for the task box and the pause menu's first line, or null. `far`
   * writes a distance as the game does; it is the straight line to the home (while the way home is shown the
   * task box has the way's own, by road: `taskLine`). It asks for nothing: no card, the game is not held, and a
   * job the player begins has its own task in the box until it ends.
   */
  reportLine(far: (metres: number) => string): string | null {
    const r = this.report();
    // (not during the beat and Otto's line before it: `reportBeat`)
    return r.lead && this.cue.led ? T.openingOttoNews + far(r.d) : null;
  }

  /** The same words for the pause menu's first line, there from the moment he is back (the beat is the road's), or null. */
  reportMenu(far: (metres: number) => string): string | null {
    const r = this.report();
    return r.lead ? T.openingOttoNews + far(r.d) : null;
  }

  /** The player asked about Otto's report themselves (the Home button, "Drive home"): no beat, and no line of his on the road after it. */
  private asked(): void {
    if (this.report().badge > 0) this.cue = { ...this.cue, said: true, led: true };
  }

  /**
   * The beat before the way leads home for Otto's report (`reportStep` in `game/opening.ts`, with the owner's
   * words of 25 December 2026): some seconds of free driving, then his line on the road, once, as the game says
   * its short lines (no card, the game is not held), then the task line and the way home, which then agree. A
   * job taken has its own way; after it the way leads home again at once.
   */
  private reportBeat(dt: number, home: { x: number; y: number }): void {
    const { host } = this;
    const { game } = host;
    const r = this.report();
    const step = reportStep(this.cue, dt, { due: r.badge > 0, free: r.lead && !this.asking && !host.blocked(), skip: !!this.next });
    this.cue = step.cue;
    if (step.say) game.onToast(`Otto: ${T.openingOttoAway}`, 'info', REPORT_SAY_S * 1000 + 2000);
    if (!step.lead) {
      this.ledWay = false;
      return;
    }
    if (this.ledWay) return;
    this.ledWay = true;
    game.guide = home;
    this.next = { at: home };
    this.armed = true;
  }

  /**
   * "Drive home" in the pause menu: the way leads home, as "Show the way home" in Home does, and Home opens by
   * itself as the player stops there. A way asked for before (a bank's, on the big map) gives way to it.
   */
  wayHome(): void {
    if (!this.report().lead) return;
    const home = this.homeAt()!;
    const { game } = this.host;
    this.asked();
    this.ledWay = true;
    game.guide = home;
    this.next = { at: home };
    this.armed = true;
  }

  /**
   * This visit is Home's: the opening is done in this browser, the switch is on and the place is a plain one.
   * Such a visit begins in open play (`main.ts`), with no run of three and no Christmas run, so that the loop
   * goes on where it stood. Asked once the place is known (`wanted`). A rule of the trial, not a decision.
   */
  homeVisit(): boolean {
    return this.host.trial.on && this.plain && !this.failed && this.record.stage === 'done';
  }

  /** Nothing is on: no job, no order, no party, no car looked for, no run of three. */
  private idle(): boolean {
    const { game } = this.host;
    return !game.job && !game.order && !game.party && !game.find && (game.run?.over ?? true);
  }

  /** The Home button was tapped: Home opens, wherever the player is. */
  tapHome(): void {
    if (!this.homeButton()?.show || this.homeOpen || this.asking || this.host.blocked()) return;
    this.asked();
    this.openHome();
  }

  /**
   * After the opening (stage `done`): Otto's clock, the player's order of the list, the way home where it was
   * asked for, and Home opening by itself as the player stops at the home. Rules of the trial, not decisions.
   */
  private after(dt: number): void {
    const { host } = this;
    const { game } = host;
    const r = this.record;
    if (!host.trial.on || !this.plain || this.failed || r.stage !== 'done') return this.noRing();
    if (this.homeOpen) return;
    if (this.policeM !== null) {
      this.policeM += game.speed() * dt;
      if (this.policeM >= POLICE_AFTER_M) this.policeM = null;
    }
    // Otto drives while the player drives: his delivery runs with the game's own clock, wherever the player
    // is, and stands while a card or Home holds the game in an open page. While the page is closed or out of
    // sight it goes on (`away`, `ottoAway`). Nothing is shown or paid on the road: he reports at home
    if (r.board?.out) {
      const was = r.board;
      r.board = ottoTick(was, dt);
      this.keep -= dt;
      if (!r.board.out || this.keep <= 0) {
        this.keep = KEEP_S;
        storeRecord(r);
      }
      this.listCounted(was);
    }
    // the player's order of the list was lost (too late, put down, wrecked): it is open again, and is not begun again by itself
    const mine = r.board?.orders.find((o) => o.at === 'mine');
    if (mine && game.order?.id !== mine.id && game.job?.order !== mine.id) {
      r.board = mineLost(r.board!, mine.id);
      storeRecord(r);
    }
    const home = this.homeAt();
    if (!home) return this.endNext();
    const [px, py] = game.pos();
    const d = Math.hypot(home.x - px, home.y - py);
    // (a browser that finished the opening before Home existed has its first visit still to come: it opens
    // where such a visit starts, at the home. Until the reviews of 24 December it never came)
    if (d > HOME_AWAY_M || !r.visited) this.armed = true;
    // the player's order of the list is delivered: the way leads home, as "Show the way home" leads. Until the
    // reviews of 24 December nothing said so, and the game's own arrow led to a station
    if (this.homeward && !game.job && !game.order) {
      this.homeward = false;
      if (d > HOME_NEAR_M) this.next = { at: home };
    }
    this.reportBeat(dt, home);
    this.leadNext(home, d);
    // a ring at the home whenever the way leads there (the owner, 25 December 2026: "maybe the ring of home was
    // missing?"), and none otherwise
    const ringed = !!this.next && Math.max(Math.abs(home.x), Math.abs(home.y)) <= game.world.half;
    if (this.homeRing && (!ringed || this.homeRing.at !== home)) this.noRing();
    if (ringed && !this.homeRing) this.homeRing = { ...game.ring(RING.home, home.x, home.y), at: home };
    if (!game.landed) return;
    // coming home shows the result: stopped at the home with nothing on, once for each time away
    if (this.armed && this.idle() && arrived(d, game.speed(), this.asking || host.blocked())) this.openHome();
  }

  /**
   * Home opens. At the home (within `HOME_NEAR_M`) it hands out orders and settles as it closes: the day's
   * list is made there where there is none, and the next day's where every order of this one is delivered.
   * Anywhere else it is the same two cards to read. The game waits behind it, as behind a card. Nothing is
   * paid and no stage changes while it is open: a page loaded again shows the same list and pays once.
   */
  private openHome(): void {
    const { host } = this;
    const { game } = host;
    const r = this.record;
    const home = this.homeAt();
    if (!home || this.homeOpen) return;
    const [px, py] = game.pos();
    const atHome = Math.hypot(home.x - px, home.y - py) <= HOME_NEAR_M;
    let turned: number | null = null;
    const make = (day: number, n: number): BoardOrder[] => makeOrders(game.world, home, day, n);
    // the first list is made around the home wherever Home is first read (a record older than Home, the button
    // tapped on the road: until the reviews of 24 December it read "0 of 0 open")
    if (!r.board) {
      r.board = firstBoard(make(1, DEMAND_START));
      storeRecord(r);
    } else if (atHome) {
      if (dayOver(r.board)) {
        // the day is one list: all of it delivered, the next begins, one order longer ("demand rises")
        turned = r.board.orders.length;
        r.board = nextDay(r.board, make(r.board.day + 1, demandAfter(r.board.demand)));
        storeRecord(r);
      } else if (!r.board.orders.length) {
        // these streets yielded no order last time: tried again
        const orders = make(r.board.day, r.board.demand);
        if (orders.length) {
          r.board = { ...r.board, orders };
          storeRecord(r);
        }
      }
    }
    // something that is not an order of the list is on (a station's job, a run of three; Home does not open by
    // itself then, the button does): Otto can be sent and paid, the player takes none. Until the reviews of
    // 24 December "Drive" began an order over it and dropped it without a word
    const mine = r.board.orders.some((o) => o.at === 'mine');
    this.homeOpen = { atHome, picks: { otto: null, me: null }, turned, busy: !mine && !this.idle() };
    // Home shows Otto out with nothing on the player's board: his line about the taxi, once a game. The record
    // keeps it as Home closes (`shutHome`, `taxiSpent`), not here: a tap that finds no passenger leaves the offer
    if (host.taxi && taxiDue(r, homeView(r, atHome, this.homeOpen.picks, turned, this.homeOpen.busy).otto.line, this.idle())) this.homeOpen.taxi = true;
    this.ledWay = false;
    this.asking = true;
    host.coach(null);
    host.hold(true);
    this.showHome();
  }

  /** The time the page was closed or out of sight is taken off Otto's delivery (`ottoAway`), and the record written. */
  private caughtUp(): void {
    const r = this.record;
    if (r.stage !== 'done' || !r.board?.out) return;
    const was = r.board;
    r.board = ottoAway(was, Date.now());
    storeRecord(r);
    this.listCounted(was);
  }

  /**
   * The board was just changed from `was` and written: where that completed the day's list (its last order
   * delivered, by the player or by Otto, also while the page was closed), the list is counted with its length,
   * once: the record holds the finished list from here on.
   */
  private listCounted(was: Board): void {
    const r = this.record;
    const n = r.board ? listDone(was, r.board) : null;
    if (n === null) return;
    countOpeningList(n);
    // the benchmark's word waits until the list is paid for whole (`benchCounted`)
    const due = benchDue(r, r.board!.day, n);
    if (due !== r) {
      Object.assign(r, due);
      storeRecord(r);
    }
    this.benchCounted();
  }

  /**
   * A list that is judged for the benchmark (`benchDue`) is finished and paid for whole (`benchPaid`): its word is
   * counted with the cash and the driving level of this moment, and the record keeps what was sent. Asked at the
   * two moments that pay: the player's own delivery of the last order (the game has paid it; this counts where
   * Otto is owed nothing), and Home closed at the home after Otto was paid (`shutHome`). $1,500 and level 2 are
   * benchmarks for research only: nothing of the game hangs on this.
   */
  private benchCounted(): void {
    const r = this.record;
    if (!benchPaid(r)) return;
    const { game } = this.host;
    const state = countOpeningBench(game.cash, game.payLevel(), r.bench ?? '');
    delete r.benchDue;
    if (state) r.bench = state;
    storeRecord(r);
  }

  /**
   * The page goes out of sight or is closed (`gone`), or is seen again. Otto's trip goes on meanwhile (the
   * owner, 24 December 2026, to "Let his trip go on while the game is closed, paid when you come back": "Yes"):
   * as it goes the moment is written with his clock, and as it is seen again the time between is taken off his
   * delivery. In a page that is open and in sight his clock is the game's own and stands while a card or Home
   * holds the game: that is seconds, and what Home says of him does not change under the player's eyes.
   */
  away(gone: boolean): void {
    if (!this.host.trial.on || !this.plain || this.failed) return;
    const r = this.record;
    if (r.stage !== 'done' || !r.board?.out) return;
    if (gone) storeRecord(r);
    else {
      this.caughtUp();
      this.showHome();
    }
  }

  /** Home as it stands now, written out for the screen. */
  private showHome(): void {
    const h = this.homeOpen;
    if (!h) return;
    if (h.offer) return this.showOffer(h.offer);
    const v = homeView(this.record, h.atHome, h.picks, h.turned, h.busy);
    // Otto's line about the taxi, once a game (`taxiDue`, `openHome`), for as long as this visit shows him out
    const taxi = !!h.taxi && v.otto.line === 'out';
    const sum = (n: number): string => whole(money(n));
    const o = v.otto;
    // (while he is out Home says how long he still is, in minutes of play: his line and his row)
    const says = o.line === 'first' ? T.openingOttoFirst(sum(o.sum), sum(o.rent)) : o.line === 'back' ? T.openingOttoBack(sum(o.sum)) : o.line === 'out' ? taxi ? T.openingOttoTaxi : T.openingOttoOut(minutesLeft(o.left))
      : o.line === 'away' ? T.openingOttoAway : o.line === 'ready' ? T.openingOttoReady
      // off for the day, after what he may still have to report
      : o.line === 'off' ? (o.sum > 0 ? T.openingOttoBrought(sum(o.sum)) + ' ' : '') + T.openingOttoOff
      // the visit that turns the day: what he still has to report first, then the day
      : (o.sum > 0 ? T.openingOttoBrought(sum(o.sum)) + ' ' : '') + (o.line === 'newDay' ? T.openingOttoNewDay(o.done, o.next) : T.openingOttoFull(o.done));
    this.host.home({
      first: v.first, offer: false, atHome: v.atHome, title: T.openingHome, sub: T.openingHomeSub,
      otto: {
        name: 'Otto', line: o.line, says, today: v.today ? T.openingOttoToday(v.today.n, sum(v.today.sum)) : '',
        // (the bar of the delivery he is out on: the owner, 25 December 2026, "you can see a progress bar in home menu?")
        bar: o.left > 0 ? o.part : null,
        act: taxi ? { kind: 'taxi', label: T.openingTaxi } : null,
      },
      cash: { label: T.openingCash, sum: sum(Math.floor(this.host.game.cash)) },
      heading: T.openingOrders(v.open, v.of),
      own: !v.own ? '' : v.own.kind === 'earned' ? T.openingYouEarned(sum(v.own.sum)) : T.openingOwn(sum(v.own.sum)),
      step: { who: v.step ?? '', text: v.step === 'otto' ? T.openingPickOtto : v.step === 'you' ? T.openingPickYou : v.step === 'busy' ? T.openingPickBusy : '' },
      none: v.of ? '' : T.openingOrdersNoneToday,
      rows: v.rows.map((row) => ({
        id: row.id, what: T.openingOrderRow(whole(metres(row.km * 1000))), pay: sum(row.pay), mark: row.mark ?? '', can: row.can,
        // (both parts of the order's pay, so that the two sums of the row add up)
        who: row.mark === 'otto' ? T.openingForOtto(sum(row.share), sum(row.keeps)) : row.mark === 'you' ? T.openingForYou : row.mark === 'out' ? T.openingOutRow(minutesLeft(row.left ?? 0)) : '',
      })),
      go: v.go && { kind: v.go.kind, on: v.go.on, label: v.go.kind === 'way' ? T.openingWayHome : v.go.kind === 'send' ? T.openingSendOtto : T.openingDrive },
      skip: { kind: v.skip, label: v.skip === 'just' ? T.openingJustDrive : T.openingBackToDriving },
    }, (a) => this.homeAct(a));
  }

  /** A tap in Home. A tap on a row marks it and writes nothing; the buttons close the screen. */
  private homeAct(a: HomeAct): void {
    const h = this.homeOpen;
    if (!h) return;
    if (a.kind === 'otto') {
      // the button on Otto's card: on the first visit he is given one of the two, later it is the taxi's
      if (h.offer) {
        if (h.offer.given) return;
        h.offer.given = true;
        return this.showHome();
      }
      if (h.taxi) this.shutHome('taxi');
      return;
    }
    if (h.offer) {
      if (a.kind === 'skip') this.shutOffer(false);
      else if (a.kind === 'go' && h.offer.given) this.shutOffer(true);
      return;
    }
    if (a.kind === 'tap') {
      if (!h.atHome || !this.record.board) return;
      h.picks = tap(this.record.board, h.picks, a.id, h.busy);
      return this.showHome();
    }
    if (a.kind === 'skip') return this.shutHome('skip');
    const go = homeView(this.record, h.atHome, h.picks, h.turned, h.busy).go;
    if (go?.on) this.shutHome(go.kind === 'way' ? 'way' : 'go');
  }

  /**
   * Home closes. At the home, by either button: what Otto has to report is paid, once (`settle`; on the first
   * visit his delivery of the opening, and the opening is done and counted there), and with the yellow button
   * the marked orders are given out: Otto's runs from now, the player's is an order of the game's own from
   * where they stand. The sum is said after the screen is gone, so that it is seen arriving on the street.
   * Away from home nothing is paid or given out; the yellow button there leads home.
   */
  private shutHome(how: 'go' | 'skip' | 'way' | 'taxi'): void {
    const { host } = this;
    const { game } = host;
    const r = this.record;
    const h = this.homeOpen;
    if (!h) return;
    this.homeOpen = null;
    this.asking = false;
    this.armed = false;
    host.home(null);
    host.hold(false);
    // the taxi's line was on his card and Home is closed by another button: the offer is used up (`taxiSpent`)
    if (h.taxi && taxiSpent(how === 'taxi', false)) r.taxi = true;
    if (!h.atHome) {
      const home = this.homeAt();
      if (how === 'way' && home) {
        this.next = { at: home };
        this.armed = true;
      }
      if (r.taxi && h.taxi) storeRecord(r);
      if (how === 'taxi') this.askTaxi();
      return;
    }
    const first = r.stage !== 'done';
    const paid = settle(r);
    Object.assign(r, paid.record);
    const got = paid.pay ? this.take(paid.pay) : 0;
    // Otto's share is in the cash: a finished list that waited for it is paid for whole
    this.benchCounted();
    // the order given to the player NOW, and no other: one already on board is left as it is. Until the reviews
    // of 24 December any order that was theirs was begun again here, with a new clock, at every visit
    let mine: BoardOrder | null = null;
    if (how === 'go' && r.board) {
      const me = h.busy || r.board.orders.some((o) => o.at === 'mine') ? null : h.picks.me;
      r.board = assign(r.board, h.picks.otto, me);
      mine = me === null ? null : r.board.orders.find((o) => o.id === me && o.at === 'mine') ?? null;
    }
    if (first) {
      countOpening('done');
      // the opening is done: the law and the harm are as in any play
      this.go('done');
      // the opening's orders were no station's job: the pump one was taken at hands its package out as any other
      game.forgetLast();
      this.policeM = 0;
      if (host.before?.()) host.packages?.();
    } else storeRecord(r);
    if (paid.pay) {
      game.onSave();
      // his delivery, said as a delivery: "Otto delivered: +$96"
      // (the sum and its unit on one line: in German at 320 px "+96" and "$" stood on two)
      if (got) game.onToast(T.openingOttoPaid(whole(money(got))), 'good');
      game.onSound('deliver');
      host.paid();
    }
    if (mine) {
      const [px, py] = game.pos();
      game.startOrder({ id: mine.id, pick: game.world.proj.toLngLat(px, py), drop: mine.drop, pay: mine.pay, fixed: true, say: '' });
    }
    // "Drive a taxi" on Otto's card: Home is closed as by its second button, then the game's own way to a fare
    if (how === 'taxi') this.askTaxi();
  }

  /**
   * The game is asked for a fare. Only one that began uses the offer up (`taxiSpent`): with no passenger to be
   * found the game says so in its own words ("No connected route here. Try another street."), and his line is there at the
   * next visit.
   */
  private askTaxi(): void {
    const started = !!this.host.taxi?.();
    if (!taxiSpent(true, started)) return;
    this.record.taxi = true;
    storeRecord(this.record);
  }

  /** "Show the way home": the way leads to the home until the player is there, has a job, or asks for another way. */
  private leadNext(home: { x: number; y: number }, d: number): void {
    const n = this.next;
    if (!n) return;
    const { game } = this.host;
    if (n.at !== home) {
      // another square: the home where it lies in this one
      if (game.guide === n.at) game.guide = null;
      n.at = home;
    }
    if (game.job || game.order || (d <= ARRIVE_M && game.speed() < ARRIVE_SPEED)) return this.endNext();
    // another way was asked for (the big map's "way to" a bank or the police): that is the way now
    if (game.guide && game.guide !== n.at) return this.endNext();
    game.guide = n.at;
  }

  /** The ring at the home on the way there after the opening is taken away. */
  private noRing(): void {
    this.homeRing?.remove();
    this.homeRing = null;
  }

  private endNext(): void {
    this.noRing();
    const n = this.next;
    if (!n) return;
    this.next = null;
    if (this.host.game.guide === n.at) this.host.game.guide = null;
  }

  /** The way: as a shared job's (`team`), or as a way asked for (`guide`); what the opening set before is taken back. */
  private lead(team: { x: number; y: number } | null, guide: { x: number; y: number } | null): void {
    const { game } = this.host;
    const mine = (p: { x: number; y: number } | null): boolean => p !== null && p === this.led;
    if (game.teamTarget !== team && (team || mine(game.teamTarget))) game.teamTarget = team;
    if (game.guide !== guide && (guide || mine(game.guide))) game.guide = guide;
    this.led = team ?? guide;
  }

  /** The first seconds: how to get into the car, then how to drive it, in the tour's words, until a little way is driven. */
  private firstSeconds(dt: number, busy: boolean): void {
    const { host } = this;
    const { game } = host;
    const stage = this.record.stage;
    const on = (stage === 'lawyer' || stage === 'bank') && this.driven < DRIVEN_M;
    const mark = on && !game.car;
    if (mark !== this.marked) {
      this.marked = mark;
      host.firstStep(mark);
    }
    if (!on || busy) return host.coach(null);
    if (game.car) this.driven += game.speed() * dt;
    const touch = host.touch();
    host.coach(game.car ? (touch ? T.firstDrive.drag : T.firstDrive.driveKeys) : touch ? T.tourGetInTouch : T.tourGetInKeys);
  }

  /** "It is when needed at the house no explanation game magic": the player's own car stands at home, the one left at the bank is gone. */
  private ownCarHome(home: { x: number; y: number }): void {
    const { game } = this.host;
    const left = this.own;
    this.own = null;
    if (!left || left.gone || left === game.car) return;
    const w = game.world;
    const n = w.roads.nearest(home.x, home.y, 80, 'traffic');
    if (!n) return;
    // a car's length or two along the street from the gate, where that is clear of the van
    const len = w.roads.lines[n.line].len;
    const s = n.s + 14 <= len ? n.s + 14 : n.s - 14;
    if (s < 0) return;
    const [sx, sy] = w.roads.point(n.line, s);
    const spot = this.kerb(sx, sy);
    const [px, py] = game.pos();
    if (!spot || Math.hypot(spot.x - px, spot.y - py) < 8) return;
    this.unspare(left);
    game.remove(left);
    game.place('sedan', spot.x, spot.y, spot.th);
  }

  /** Otto at the gate: his line (the minus goes as he speaks; today's rent is handed over as it is closed, once), then the one delivery. */
  private gate(): void {
    const r = this.record;
    if (!r.rent) {
      // "that settles the bank": the own amount is back as he starts to speak, not when his card is closed (the
      // drawing accepted on 24 December). Under the card the steps stand still, so the line under the cash goes here
      r.debt = this.noted = false;
      this.host.caption(null);
      this.host.invalidate();
      storeRecord(r);
      this.say('Otto', T.openingOttoGate, T.gotIt, () => {
        r.rent = true;
        this.take(OTTO_RENT);
        this.host.game.onSave();
        storeRecord(r);
      }, 'gate');
      return;
    }
    // one button: it cannot be refused (a trial rule)
    this.say('Otto', T.openingOttoDelivery, T.takeJob, () => this.afterGate(), 'gate');
  }

  /** Otto's delivery was taken: the stage `delivery` begins, and the order with its next step. */
  private afterGate(): void {
    this.go('delivery');
  }

  /**
   * Otto hands over `n`: what fits under the most cash there is (`MAX_CASH`), as the game's own pay is. Returns what
   * did, and says so where nothing or not all of it could be taken: the game says it only as the limit is reached.
   */
  private take(n: number): number {
    const { game } = this.host;
    const had = game.cash;
    game.cash += n;
    const got = game.cash - had;
    if (got < n && had >= MAX_CASH) game.onToast(T.maxCash(money(MAX_CASH)), 'good');
    return got;
  }

  /** An order of the game's own, from where the player is to `drop`: the goods are on board at once. */
  private deliver(id: string, drop: LngLat): void {
    const { game } = this.host;
    const [px, py] = game.pos();
    game.startOrder({ id, pick: game.world.proj.toLngLat(px, py), drop, pay: DELIVERY_PAY, fixed: true, say: '' });
  }

  /**
   * A delivery of the opening's is at the door and was paid `cash`: it is summed for the closing card, and the
   * next card waits a beat, so that the game's own "Delivered +$X" is seen. Otto's one delivery: the customer's
   * line, and the van breaks down on the spot. The one driven after a yes: the way leads home. After a no:
   * Otto asks again.
   */
  private delivered(id: string, cash: number): void {
    if (!this.running() || !this.laid) return;
    const r = this.record;
    const stage = r.stage;
    if (!(id === ORDER ? stage === 'delivery' : stage === 'shared' || (stage === 'offer' && this.driving))) return;
    r.earned = (r.earned ?? 0) + cash;
    this.beat = FEEDBACK_S;
    this.justPaid = cash;
    if (id === ORDER) {
      countOpening('delivered');
      // (the breakdown is the game's word, not a person's: its label is the van's, `openingVan`)
      this.lines.push({ kicker: T.openingCustomer, text: T.openingCustomerSays, look: 'customer' }, { kicker: T.openingVan, text: T.openingBreakdown, look: 'breakdown' });
      this.go('pump');
    } else if (stage === 'shared') {
      this.go('back');
    } else storeRecord(r);
  }

  /**
   * Otto's offer, at home and in Home, as one fixed step (`offerView`; the owner, 25 December 2026: "i thought
   * we established these actions should take place in the home s/business menu"). Until then it was a card at
   * the pump with two buttons. Two orders: one tap on his card gives him one and the player the other; "Drive"
   * is the yes, "I'll drive myself" (also ×, Escape and P) the no. Counted as the card was: shown, yes, no.
   * Nothing is written until one of the two buttons: a page loaded again asks again, and counts it shown again.
   */
  private openOffer(): void {
    const { host } = this;
    const { game } = host;
    if (this.homeOpen) return;
    const drop = this.further();
    const [px, py] = game.pos();
    const [dx, dy] = game.world.proj.toLocal(drop.lon, drop.lat);
    countOtto('shown');
    this.homeOpen = { atHome: true, picks: { otto: null, me: null }, turned: null, busy: false, offer: { given: false, drop, km: Math.hypot(dx - px, dy - py) / 1000 } };
    this.asking = true;
    host.coach(null);
    host.hold(true);
    this.showHome();
  }

  /** Otto's offer as it stands, written out for the screen. */
  private showOffer(o: { given: boolean; km: number }): void {
    const r = this.record;
    const v = offerView(r, o.given, o.km);
    const sum = (n: number): string => whole(money(n));
    this.host.home({
      first: true, offer: true, atHome: true, title: T.openingHome, sub: T.openingHomeSub,
      otto: {
        name: 'Otto', line: v.line, today: '', bar: null,
        // (given one, he says what it means: his rent stops; nothing is written before "Drive")
        says: v.line === 'given' ? T.openingOttoGiven : v.line === 'again' ? T.openingOttoGiveAgain : T.openingOttoGive,
        act: v.give ? { kind: 'give', label: T.openingGiveOtto } : null,
      },
      cash: { label: T.openingCash, sum: sum(Math.floor(this.host.game.cash)) },
      heading: T.openingOrders(v.rows.filter((row) => !row.mark).length, v.rows.length),
      own: (r.earned ?? 0) > 0 ? T.openingYouEarned(sum(r.earned!)) : '',
      step: { who: '', text: '' },
      none: '',
      rows: v.rows.map((row) => ({
        id: row.id, what: T.openingOrderRow(whole(metres(row.km * 1000))), pay: sum(row.pay), mark: row.mark ?? '', can: false,
        who: row.mark === 'otto' ? T.openingForOtto(sum(row.share), sum(row.keeps)) : row.mark === 'you' ? T.openingForYou : '',
      })),
      go: { kind: 'drive', label: T.openingDrive, on: v.go },
      skip: { kind: 'self', label: T.openingOttoNo },
    }, (a) => this.homeAct(a));
  }

  /**
   * Otto's offer is answered and Home closes. A yes ("Drive", after he was given one): he drives one and his
   * rent stops (`ottoAfter`; nothing is paid here: his delivery is reported and paid at home, `shutHome`). A no:
   * nothing but the count of his asks changes, he says so in one line on the road, and he asks again at home
   * after the delivery. Either way the player's own of the two begins from where they stand.
   */
  private shutOffer(yes: boolean): void {
    const { host } = this;
    const { game } = host;
    const r = this.record;
    const o = this.homeOpen?.offer;
    if (!o) return;
    this.homeOpen = null;
    this.asking = false;
    host.home(null);
    host.hold(false);
    countOtto(yes ? 'yes' : 'no');
    Object.assign(r, ottoAfter(r, yes));
    storeRecord(r);
    if (!yes) {
      this.driving = true;
      game.onToast(`Otto: ${T.openingOttoAfterNo}`, 'info');
    }
    this.deliver(ORDER_MORE, o.drop);
  }

  /** Where the delivery the player drives of Otto's two goes: a road spot some way off, else the farthest of the opening's places. */
  private further(): LngLat {
    const { game } = this.host;
    const [x, y] = game.pos();
    const drop = dropFor(game.world, { x, y });
    if (drop) return drop;
    const p = this.record.places!;
    const spots = this.local();
    const far = (k: (typeof PLACES)[number]): number => Math.hypot(spots[k].x - x, spots[k].y - y);
    return p[[...PLACES].sort((a, b) => far(b) - far(a))[0]];
  }

  private say(speaker: string, text: string, yes: string, then: () => void, look: OpeningLook): void {
    this.asking = true;
    this.host.coach(null);
    const [title, kicker] = this.heads(speaker, look);
    this.host.card(title, text, yes, '', () => {
      this.asking = false;
      then();
    }, kicker);
    this.host.look?.(look);
  }

  /**
   * A card's title and the small label over it: the company and who speaks; at the pump, as the approved study
   * has Otto's offer, who speaks and "At the pump" (until the reviews of 24 December "OTTO" stood in the pump's
   * orange over the company's name).
   */
  private heads(speaker: string, look: OpeningLook): [string, string] {
    return look === 'offer' ? [speaker, T.openingAtPump] : [this.company(), speaker];
  }

  private go(stage: Stage): void {
    this.record.stage = stage;
    storeRecord(this.record);
    if (stage === 'done') this.leave();
  }

  /** The opening lets go of the game: the way, the ring, the lines, the law and the harm are as in any play. */
  private leave(): void {
    if (!this.host.trial.on) return;
    const { host } = this;
    const { game } = host;
    this.lead(null, null);
    this.lines.length = 0;
    this.driving = false;
    this.beat = 0;
    this.justPaid = 0;
    this.mine = null;
    this.ring?.remove();
    this.ring = null;
    this.spots = null;
    this.world = null;
    for (const c of this.spared) c.dent = 1;
    this.spared.clear();
    this.own = null;
    if (game.lawOff) game.lawOff = false;
    if (this.marked) host.firstStep(false);
    this.marked = false;
    host.coach(null);
    if (this.noted) {
      this.noted = false;
      host.caption(null);
      host.invalidate();
    }
  }
}
