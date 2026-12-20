import { conversation, message } from './arrival';
/**
 * The story on screen (`game/story.ts` holds its rules): the chapter lines in the game's own voice, the
 * people's messages, each on a paper of their own (Mira's till receipt, Theo's pager, Ana's notebook, the
 * neighbour's card, the friends' texts, the tenants' note on the door), and the Story tab of the menu.
 *
 * The owner, 26 November 2026: the game speaks plainly at first, and whoever gives a task writes to you.
 * Written messages only: nobody calls. A message waits while something covers the game (a card, the menu,
 * the big map, the tour) and while a run of three is on, so no scene interrupts a run.
 */

import type { Game } from './game/game';
import { homeName, type HomesUi } from './homesUi';
import { BUILDINGS_AFTER, dayOf, type Home } from './game/homes';
import { isCoords } from './homesList';
import { loadParties } from './game/party';
import { CITY_KM, loadGarage } from './game/garage';
import { loadStaff, routesNear } from './game/staff';
import { contactsFor, namesFor, type Contacts } from './game/names';
import { countPlay } from './linkCount';
import { cardDue, inviteCard, loadSeen } from './discord';
import type { JobKind, ServiceKind } from './game/services';
import { kindsFor } from './game/dispute';
import { FIXER_MIN } from './game/renovation';
import { findPay, KINDS, LOOKS } from './game/find';
import type { FindEvent } from './game/game';
import type { LngLat } from './geo/projection';
import { money, T } from './i18n';
import type { Case } from './lang/en';
import {
  addNote,
  addPending,
  advance,
  ALL,
  baseOf,
  begin,
  BUILT,
  CHAPTERS,
  FIND_SCENE,
  FIND_CHAPTER,
  findDue,
  findOpen,
  friendFor,
  goal,
  heading,
  HELLO,
  hellosDue,
  keep,
  loadStory,
  MEET,
  noteJob,
  offer,
  PERSON_OF,
  pick,
  pickable,
  playedIt,
  playedOn,
  record,
  REGULARS,
  said,
  say,
  SCENES,
  sender,
  shown,
  STATION_JOBS,
  storeStory,
  type Message,
  type Snapshot,
  type Story,
  type Who,
} from './game/story';

export interface StoryHost {
  game: Game;
  homes: () => HomesUi | null;
  /** an element as a line over the game, for `ms`; `tap`: what tapping it does */
  show: (el: HTMLElement, ms: number, tap?: () => void) => void;
  /** the menu, on the Story tab */
  openStory: () => void;
  /** something covers the game (a card, the menu, the map, the tour): messages wait */
  blocked: () => boolean;
  /** Leave a new contact or the first driver's outbound trip room before a repeat scene. */
  introducing?: () => boolean;
  /** no story now: a city is being guessed, or a friend's run or party from a link is played */
  quiet: () => boolean;
  /** close the menu, and load the home town beside the first home, or the part of town of the home `to` */
  goHome: (to?: Home) => void;
  /** close the menu */
  closeMenu: () => void;
  /** say that something changed, for saving online */
  stored: () => void;
  /** a card over the game that waits for an answer; `kicker`: who asks */
  card: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /**
   * the garage a car found for the pump is taken to (`GarageUi.handOver`): the player's own, or the one
   * nearest `back`; null where none stands on a street here, and the car goes back to the pump
   */
  garage?: (back: LngLat | null) => LngLat | null;
  /** a way was asked for while a run of three is on: the run is put down for it (one mission at a time) */
  leaveRun?: () => void;
  /** the door has the player now (`doorbellUi.ts`: its ring just sounded, or it was tapped): the story says nothing meanwhile */
  doorHolds?: () => boolean;
  /** something is being said over the game now: a line or a message, or the place's name as a visit begins */
  saying?: () => boolean;
  /** whether a line, shown now among those at the top, would lie over none of the game's boxes (a panel, the little map, a button) */
  fits?: (el: HTMLElement) => boolean;
}

/** seconds a person's message shows, and the game's line */
const MESSAGE_S = 9;
const LINE_S = 8;
/** seconds between two messages */
const GAP_S = 2.8;
/** seconds of play on a visit before any message: after the place's name and the line on rent */
const START_S = 6;
/** seconds of play on a visit before the open chapter is said */
const VISIT_LINE_S = 9;
/** the stations' kinds, by the job each hands out */
const SERVICE_OF: Record<Exclude<JobKind, 'plain'>, ServiceKind> = { supply: 'fuel', rush: 'fire', clean: 'police' };

/**
 * `again`: a line said again on each visit (the open chapter, or where it waits), so a new place drops it;
 * `from`: who a person's note is from, where the story's names don't say it; `anywhere`: shown wherever the
 * player is, not only in the home town.
 */
type Queued = { who: Who; text: string; heading?: string; again?: boolean; from?: string; anywhere?: boolean };
/** seconds into a visit before chapter 8's tenants write: after the chapter's line has been read */
const DISPUTE_AFTER_S = 16;
/** seconds of play into a visit before the Discord's line (after the visit's own lines), and how long it shows */
const DISCORD_AFTER_S = 60;
const DISCORD_CARD_S = 9;
/** seconds into a visit before a person's scene is offered: after the day's chapter has had its turn */
const SCENE_AFTER_S = 30;
/**
 * "Continue the story", as a visit begins with a run of three or the Christmas run (`goOnTick`): not before this
 * many seconds of play (the place's name, the way to the car, the rent's line), and only once nothing has been
 * said over the game for `GO_ON_QUIET_S`. It shows for `GO_ON_S`.
 */
const GO_ON_AFTER_S = 10;
const GO_ON_QUIET_S = 1.5;
const GO_ON_S = 16;
/**
 * At Christmas the tree is on board as soon as the player is in its car, so the line came only once the tree was
 * home. It comes this many seconds after they get in instead (the owner, 11 December 2026: "It can appear three
 * seconds after entering the car maybe?"), with the tree on board: by then the tree's own line is going.
 */
const GO_ON_IN_CAR_S = 3;


export class StoryUi {
  private story: Story = loadStory();
  /** what waits to be shown: the game's lines for this visit, and the people's messages kept in `Story.pending` */
  private queue: Queued[] = this.story.pending.map((m) => ({ ...m }));
  /** when the last message was shown (ms, page time): messages keep a gap in real time, as they show for real time */
  private shownAt = -Infinity;
  private everyT = 0;
  /** seconds played on this visit while nothing covered the game */
  private playedS = 0;
  /** the open chapter has been said on this visit */
  private visitSaid = false;
  /** "Continue the story" has had its turn on this visit (`goOnTick`), and its line while it shows */
  private goOnSaid = false;
  private goOnEl: HTMLElement | null = null;
  /** the load on board when it was shown (the Christmas tree, or none): another taken while it shows sends it away */
  private goOnLoad: unknown = null;
  /** seconds of play in a car on this visit, since the player last got in (for the Christmas tree's run) */
  private carS = 0;
  /** `playedS` when something was last said over the game, for `goOnTick`; and when it may look for room again */
  private saidAtS = 0;
  private repeatAfter = 0;
  private goOnRetryS = 0;
  /** homes the player had at the last look, to see the first one bought */
  private homesBefore = -1;
  /** the arrow to a station, set by "Show the way" */
  private guide: { x: number; y: number } | null = null;

  constructor(private readonly host: StoryHost) {
    const { game } = host;
    game.ticks.push((dt) => this.tick(dt));
    game.events.push((e) => {
      if (e.kind !== 'delivered' || e.job === 'plain' || this.host.quiet()) return;
      this.job(e.job, !!e.dented);
    });
    // the first package for the flat: the person of that station, met for the first time
    const before = game.onSpecialTaken;
    game.onSpecialTaken = (kind) => {
      before(kind);
      this.specialTaken(kind);
    };
    game.onFind = (e, metres) => this.found(e, metres);
    // a party thrown at a home of the player's, for chapter 6: counted by the story, as played from its start
    const ended = game.onPartyEnd;
    game.onPartyEnd = (end, seconds) => {
      ended(end, seconds);
      if (end === 'done' && !this.host.quiet()) this.set({ ...this.story, tally: { ...this.story.tally, parties: this.story.tally.parties + 1 } });
    };
  }

  /** Money was paid in at a bank (`HomesUi.payIn`): for chapter 4. */
  paidIn(): void {
    if (this.host.quiet()) return;
    this.set({ ...this.story, tally: { ...this.story.tally, paidIn: this.story.tally.paidIn + 1 } });
  }

  /**
   * A place has been loaded (`go()` in `main.ts`): a visit to it begins. Its first seconds are for the place's
   * name and the rent, the open chapter is said again, and the last place's lines are not.
   */
  arrived(): void {
    this.playedS = 0;
    this.repeatAfter = 0;
    this.visitSaid = false;
    this.goOnSaid = false;
    this.saidAtS = 0;
    this.goOnRetryS = 0;
    this.carS = 0;
    this.goOnEl?.remove();
    this.goOnEl = null;
    this.queue = this.queue.filter((q) => !q.again);
  }

  /** Whether chapter `n` is done. */
  done(n: number): boolean {
    return !!this.story.done[n];
  }

  /** Whether the story has come to chapter `n`: it is open (and has been said), done, or further on. */
  reached(n: number): boolean {
    return this.story.open > n || (this.story.open === n && !!this.story.opened) || !!this.story.done[n];
  }

  /** The friend who writes next, by name ("Nicole"), as the friends' messages name them; '' before they have names. */
  friendFrom(): string {
    const names = this.story.names;
    return names ? names.friends[friendFor(this.story)] ?? '' : '';
  }

  /** Whether the car to find can be started at a garage now (`findOpen`): its panel offers it then. */
  findOpen(): boolean {
    return !this.host.quiet() && findOpen(this.story, this.today());
  }

  /**
   * A garage asks, by the button in its panel (the owner, 29 November: "the job would also start from there
   * not only from a pump"): a customer's car to find and bring back to it. False where it is not open, or
   * something else is on, or no street is found for it.
   */
  findFrom(garage: LngLat): boolean {
    const { game } = this.host;
    // a run of three that is on ends with it (`Game.startFind`): the garage's panel says so beforehand
    if (!this.findOpen() || game.job || game.order || game.retryFare || game.party || game.find || !game.world || game.auto) return false;
    const lookAt = Math.floor(Math.random() * LOOKS.length);
    const kindAt = Math.floor(Math.random() * KINDS.length);
    const plan = game.planFind({ kind: KINDS[kindAt].kind, colour: LOOKS[lookAt].colour }, null, garage);
    // it goes back to this garage, or it is not begun
    if (!plan?.garage) {
      this.toast(T.findNoStreetGarage);
      return false;
    }
    // the pump's person does not ask as well today
    this.set(offer(this.story, FIND_SCENE, this.today()));
    this.findCar = [lookAt, kindAt];
    this.findBy = 'garage';
    game.startFind(plan);
    this.host.show(messageEl('game', '', T.findGarageGo(T.car(lookAt, kindAt))), 10000);
    return true;
  }

  /** Whether the pump's car to find has been played, once at least: garages are for sale from then on (`garageUi.ts`). */
  played(): boolean {
    return said(this.story, FIND_SCENE);
  }

  get contacts(): Contacts {
    if (this.story.contacts) return this.story.contacts;
    const at = this.host.homes()?.homeTownAt() ?? this.host.game.world?.centre ?? { lat: 0, lon: 0 };
    return contactsFor(at, this.story.names);
  }

  /** The chapter open now, or the next one waiting; 0 before the story begins. */
  get open(): number {
    return this.story.open;
  }

  /** The kicker of a card the homes show, when that card is the open chapter's own. */
  kicker(what: 'home' | 'bank' | 'dispute'): string | undefined {
    if (!this.story.open || this.host.quiet()) return undefined;
    // a dispute before chapter 8 is done is chapter 8's: they come as events only after it
    if (what === 'dispute') return this.story.open === 8 && this.story.opened ? heading(8) : undefined;
    // the first home's card comes only to a player with no home: it is always chapter 3's, even in the
    // moment before the story has seen the delivery that brought it
    if (what === 'home' && !this.story.done[3]) return heading(3);
    if (what === 'bank' && this.story.open === 4 && this.story.opened) return heading(4);
    return undefined;
  }

  // ------------------------------------------------------------ what the game holds

  /** a party has been thrown: read from the parties' store now and then, as it only ever turns true */
  private partied = false;
  private partiedAt = -Infinity;

  private snapshot(): Snapshot {
    const mine = this.host.homes()?.mine();
    const homes = mine?.homes ?? [];
    if (!this.partied && performance.now() - this.partiedAt > 5000) {
      this.partiedAt = performance.now();
      try {
        const p = loadParties();
        this.partied = !!p.paid || Object.keys(p.best).length > 0;
      } catch {
        /* nothing kept */
      }
    }
    const partied = this.partied;
    const h = this.host.homes();
    return {
      delivered: this.host.game.delivered,
      homes: homes.length,
      reno: mine?.reno?.stage ?? null,
      saved: mine?.saved ?? 0,
      partied,
      building: homes.some((x) => x.kind === 'building'),
      firstWhole: homes[0]?.kind === 'building',
      settled: h?.settled() ?? 0,
      dispute: h?.dispute()?.stage ?? null,
      moved: h?.movedOut() ?? false,
      buildings: homes.filter((x) => x.kind === 'building').length,
      paidIn: this.story.tally.paidIn,
      parties: this.story.tally.parties,
      finds: this.story.tally.finds ?? 0,
      ...this.garageCount(),
      ...this.staffCount(),
    };
  }

  /** drivers ever hired, and routes driven in the home town, read from what is stored at most once a second */
  private staffAt = -Infinity;
  private staffN = { hired: 0, routes: 0 };
  private staffCount(): { hired: number; routes: number } {
    if (performance.now() - this.staffAt > 1000) {
      this.staffAt = performance.now();
      const s = loadStaff();
      const town = this.host.homes()?.homeTownAt();
      this.staffN = { hired: s.hired, routes: town ? routesNear(s, town, CITY_KM).filter(r => r.fare).length : 0 };
    }
    return this.staffN;
  }

  /** The tenant free to drive (chapter 11): one from a home in the home town, not at work already. */
  private driverFree(): { name: string; from: string } | null {
    const hires = loadStaff().hires;
    return this.host.homes()?.staffPeople().find((p) => !hires.some((h) => h.home === p.home)) ?? null;
  }

  /** garages owned and cars kept, read from what is stored at most once a second */
  private garageAt = -Infinity;
  private garageN = { garages: 0, kept: 0 };
  private garageCount(): { garages: number; kept: number } {
    if (performance.now() - this.garageAt > 1000) {
      this.garageAt = performance.now();
      const g = loadGarage();
      this.garageN = { garages: g.owned.length, kept: g.cars.length };
    }
    return this.garageN;
  }

  private set(s: Story): void {
    this.story = s;
    storeStory(s);
    this.host.stored();
  }

  private today(): string {
    return dayOf(Date.now());
  }

  /** The first home's town: the story's from chapter 4 on. */
  private town(): string {
    const t = this.host.homes()?.homeTownName() ?? '';
    // a place with no name was kept by its coordinates: "your home town" reads better
    return isCoords(t) ? '' : t;
  }

  /** Whether the chapters that happen at home can be played here: in the home town, or before there is one. */
  private atHome(): boolean {
    const h = this.host.homes();
    return !h || !h.mine().homes.length || h.atHomeTown();
  }

  /** The first home: the story's own, whose town is the home town. */
  private first(): Home | null {
    return this.host.homes()?.mine().homes[0] ?? null;
  }

  /** A home of the player's in the part of town being played: the first home if it is here. */
  private homeHere(): Home | null {
    const h = this.host.homes();
    return h?.mine().homes.find((x) => h.isHere(x)) ?? null;
  }

  /**
   * The home chapter `n` happens at, wherever it stands; null when it needs none. The first flat's repair
   * (3) and the first building (7) are the first home's. A party (6) at any home counts: one here, if one
   * stands here. The tenants (8) are those of the open dispute's home; before they have written, of a home
   * here; and once they have moved out, the new ones come with the next delivery, wherever it is made.
   */
  private homeOf(n: number): Home | null {
    const h = this.host.homes();
    if (!h) return null;
    const reno = h.mine().reno?.stage ?? null;
    if (n === 3) return reno === 'flat' ? this.first() : null;
    if (n === 6) return this.homeHere() ?? this.first();
    if (n === 7) return reno === 'buy' || reno === 'rest' || reno === 'paint' ? this.first() : null;
    if (n === 8) {
      const d = h.dispute();
      if (d) return d.stage === 'moving' ? null : d.home;
      return this.homeHere() ?? this.first();
    }
    return null;
  }

  /**
   * Where chapter `n` waits, when it cannot be played in the part of town loaded now: the home to go to.
   * Null when it can be played here. The bank (4) is the home town's, and so are the tenants until they have
   * written (8). What happens at a home, or with a package for it, needs that home in this part of town:
   * being in the home town is not enough, as that is 25 km around the first home and a part of town is
   * 1.5 km across.
   */
  private elsewhere(n: number): Home | null {
    const h = this.host.homes();
    if (!h) return null;
    if ((n === 4 || (n === 8 && !h.dispute())) && !this.atHome()) return this.first();
    const home = this.homeOf(n);
    if (!home || h.isHere(home)) return null;
    // a package for it can still be taken a little beyond its part of town: the game keeps the way to its door
    const { game } = this.host;
    const sp = game.special;
    return this.wantsPackage(n) && sp && sp.at.lat === home.lat && sp.at.lon === home.lon && game.specialHere() ? null : home;
  }

  /**
   * Whether a home here waits for a station's package that is not the open chapter's own step: its green rings have
   * the arrow, and the story waits until the package is in (as the stolen car's offer does, `offerFind`). In Paris
   * the owner had the chapter's line, the open jobs' note and the arrow to a renovation's ring all at once.
   */
  private homeLeads(): boolean {
    const { game } = this.host;
    return !!game.special && game.specialHere() && !this.wantsPackage(this.story.open);
  }

  /** Whether chapter `n`'s next step is a station's package for its home (not a stop beside the home). */
  private wantsPackage(n: number): boolean {
    const h = this.host.homes();
    const reno = h?.mine().reno?.stage ?? null;
    if (n === 3) return reno === 'flat';
    if (n === 7) return reno === 'rest' || reno === 'paint';
    const d = n === 8 ? h?.dispute() : null;
    return !!d && !!kindsFor(d.stage);
  }

  /** Whether chapter `n` waits somewhere else: in the home town, or at a home in another part of town. */
  private waitsHome(n: number): boolean {
    return !!this.elsewhere(n);
  }

  /** Where a chapter waits, by name: "Nuremberg" from another town; within the home town, "your flat on Königstraße". */
  private whereOf(to: Home): string {
    return this.atHome() ? homeName(to) : this.town() || T.yourHomeTown;
  }

  /** The same as a line says it: "in Nuremberg", or "at your flat on Königstraße, in another part of town". */
  private waitsAt(to: Home | null): string {
    return to && this.atHome() ? T.waitsAtHome(homeName(to, 'dat')) : T.waitsIn(this.town() || T.yourHomeTown);
  }

  // ------------------------------------------------------------ each moment

  private tick(dt: number): void {
    if (this.host.quiet()) return;
    const covered = this.host.blocked();
    if (!covered) this.playedS += dt;
    if (this.story.open > FIND_CHAPTER && this.host.introducing?.()) this.repeatAfter = this.playedS + SCENE_AFTER_S;
    this.everyT -= dt;
    if (this.everyT <= 0) {
      this.everyT = 0.5;
      this.look();
    }
    this.guideTick();
    this.followTick(dt);
    if (!covered) this.goOnTick(dt);
    // one mission at a time (the owner, 6 December 2026): nothing while a run is on, nor while the door has the
    // player (a ring, its paper and a little after; the way there once tapped, until they have been met), nor while
    // a home here waits for a station's package that is not this chapter's (its green rings have the arrow)
    if (covered || !this.host.game.run.over || this.host.doorHolds?.() || this.homeLeads() || this.onMission()) return;
    const next = this.nextIndex();
    if (next >= 0 && performance.now() - this.shownAt >= GAP_S * 1000 && this.playedS >= START_S) this.showNext(next);
    if (!this.visitSaid && this.playedS >= VISIT_LINE_S && next < 0) this.sayVisit();
    // chapter 8: the tenants write, once the chapter's line has been read and nothing else waits
    if (this.story.open === 8 && this.story.opened && this.visitSaid && next < 0 && this.playedS >= DISPUTE_AFTER_S && performance.now() - this.shownAt > LINE_S * 1000 && !this.waitsHome(8)) {
      const h = this.host.homes();
      if (h && !h.dispute()) h.startDispute();
    }
    // the Discord's card, once, after its chapter: when nothing else is said, and before any scene's card
    if (next < 0 && this.visitSaid && this.playedS >= DISCORD_AFTER_S && performance.now() - this.shownAt > LINE_S * 1000 && cardDue((n) => this.done(n), loadSeen())) this.inviteDiscord();
    // the pump's scene: a car to find, once the day's chapter has had its turn (and not as the tenants' card opens)
    if (next < 0 && !this.host.blocked() && this.visitSaid && this.playedS >= SCENE_AFTER_S && performance.now() - this.shownAt > LINE_S * 1000) this.offerFind();
  }

  /**
   * What the open chapter's button does: the way to the town or part of town it happens in, from anywhere (the
   * start screen too, where it was missing); or, playing where it happens, the way shown. Null when the chapter
   * has not opened, or there is no way to show. The Story tab's button, and "Continue the story".
   */
  private goOn(playing: boolean): { label: string; run: () => void } | null {
    const n = this.story.open;
    if (n < 1 || n > BUILT || !this.story.opened) return null;
    const to = this.elsewhere(n);
    if (to) return { label: T.goTo(this.whereOf(to)), run: () => this.host.goHome(to) };
    return playing && this.goalOf(n).way ? { label: T.showWay, run: () => this.showWay() } : null;
  }

  /**
   * "Continue the story": a visit begins with a run of three, or the Christmas run, and a player who has a chapter
   * open is asked whether to go on with it instead (the owner, 11 December 2026: "When every new load starts the
   * three runs or the Christmas runs, especially for people who came back something like continue with story
   * should pop up. But we need to make sure it doesn't cover additionally something on the display so maybe after
   * the usual infos are through"). So once a visit, among the lines at the top, never over a card: after
   * `GO_ON_AFTER_S` of play, once nothing else has been said for `GO_ON_QUIET_S`, where it lies over none of the
   * game's boxes (`fits`), and with no package on board (its button puts the run down, which would drop the load):
   * between two deliveries, then. At Christmas, though, `GO_ON_IN_CAR_S` after the player gets into the car with the
   * tree on it, the tree on board (else it came only once the tree was home). Its button is the Story tab's (`goOn`),
   * which puts the run down, the tree with it; "Not now" keeps the run. The chapters of the first visit (1 to 3) have
   * their own lines and cards. Shown, and each of its two buttons, counted (`story`: offered, go or town, later).
   */
  private goOnTick(dt: number): void {
    const { game } = this.host;
    this.carS = game.car ? this.carS + dt : 0;
    // a package taken while it shows: the run is played, and the line goes
    if (this.goOnEl && ((game.job && game.job !== this.goOnLoad) || game.party || game.find || game.run.over)) {
      this.goOnEl.remove();
      this.goOnEl = null;
    }
    if (this.goOnSaid || game.run.over || this.host.quiet()) return;
    if (this.host.saying?.()) this.saidAtS = this.playedS;
    // at Christmas, in the car with the tree on it: a little after getting in, whatever else was said
    const tree = !!game.xmas && game.job?.gift === 'tree' && !!game.car;
    if (tree ? this.carS < GO_ON_IN_CAR_S : this.playedS < GO_ON_AFTER_S || this.playedS - this.saidAtS < GO_ON_QUIET_S) return;
    if (this.playedS < this.goOnRetryS) return;
    if ((game.job && !tree) || game.party || game.find || this.host.doorHolds?.()) return;
    const n = this.story.open;
    const go = n >= 4 ? this.goOn(true) : null;
    if (!go) {
      this.goOnSaid = true;
      return;
    }
    const to = this.elsewhere(n);
    const el = messageEl('game', heading(n), to ? T.happensAt(this.waitsAt(to), this.goalOf(n).text) : this.goalOf(n).text);
    el.classList.add('story-go');
    const row = document.createElement('span');
    row.className = 'row';
    const close = () => {
      el.remove();
      if (this.goOnEl === el) this.goOnEl = null;
    };
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'go';
    yes.textContent = to ? go.label : T.storyGoOn;
    yes.addEventListener('click', () => {
      close();
      countPlay('story', to ? 'town' : 'go');
      go.run();
    });
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'no';
    no.textContent = T.notNow;
    no.addEventListener('click', () => {
      close();
      countPlay('story', 'later');
    });
    row.append(yes, no);
    el.append(row);
    // where it would lie over a box of the game's, it waits, and looks again in a second: on a phone the lines
    // stack down the left, over the panel of a building for sale where one stands by the player
    if (this.host.fits && !this.host.fits(el)) {
      this.goOnRetryS = this.playedS + 1;
      return;
    }
    this.goOnSaid = true;
    this.goOnEl = el;
    this.goOnLoad = game.job;
    this.shownAt = performance.now();
    this.host.show(el, GO_ON_S * 1000);
    countPlay('story', 'offered');
  }

  /** The Discord's line (`discord.ts`): one line over the game, and it waits for nobody. */
  private inviteDiscord(): void {
    this.shownAt = performance.now();
    const el = inviteCard();
    this.host.show(el, DISCORD_CARD_S * 1000);
  }

  // ------------------------------------------------------------ the people's scenes

  /** the car being looked for: its look and kind, by their place in `LOOKS` and `KINDS` */
  private findCar: [number, number] | null = null;
  /** who asked for the car looked for: the pump's person on her card, or a garage in its panel */
  private findBy: 'pump' | 'garage' = 'pump';

  /** the car being looked for, in words ("a pink van"), in the case asked */
  private carWords(c: Case = 'nom'): string {
    return this.findCar ? T.car(this.findCar[0], this.findCar[1], c) : T.theCar(c);
  }

  /**
   * The message that belongs to what is on now, of those shown (newest first): the pump's ask while her
   * customer's car is looked for; the tenants' latest while their dispute is open. Null when none is.
   */
  private activeMessage(inbox: Message[], playing: boolean): Message | null {
    // a car looked for: her ask is what is on now, where she asked; a garage's has no message
    if (this.host.game.find && playing) return this.findBy === 'garage' ? null : (inbox.find((m) => m.who === 'pump') ?? null);
    if (this.host.homes()?.dispute()) return inbox.find((m) => m.who === 'tenants') ?? null;
    return null;
  }

  /** The car looked for, in words, in the case asked: for the line over the game. */
  soughtCar(c: Case): string {
    return this.carWords(c);
  }

  /**
   * The line over the game while the open chapter's way is shown (no job, no car to find): the chapter, and
   * for the tenants the step they are at; `far`: how far the arrow's point is, as shown. Null otherwise.
   */
  taskLine(far: string, metres: number): string | null {
    const { game } = this.host;
    const n = this.story.open;
    if (!game.guide || game.job || game.party || game.find || !this.story.opened || n < 1 || n > BUILT || !this.goalOf(n).way) return null;
    const d = n === 8 ? this.host.homes()?.dispute() : null;
    if (d?.stage === 'talk' && game.visit) {
      const walk = !game.car || metres < 45;
      return T.storyLine(CHAPTERS[n - 1], walk ? T.lineTenantsWalk : T.lineTenantsDrive, far);
    }
    return T.storyLine(CHAPTERS[n - 1], '', far);
  }

  /** Mira asks: a customer's car is gone. In the home town, when nothing else is on, once a day until played. */
  private offerFind(asked = false): boolean {
    const { game } = this.host;
    // The original chapter and an explicit request still have their normal priority.
    if (!asked && this.story.open > FIND_CHAPTER && (this.playedS < this.repeatAfter || this.host.introducing?.())) return false;
    const today = this.today();
    // asked for from the Story tab in chapter 9: again, even after "Not now" today
    const due = asked ? this.story.open === FIND_CHAPTER && !!this.story.opened : findDue(this.story, today);
    // not on the way to a door someone rang at (`doorbellUi.ts`): that comes first
    if (!due || !this.atHome() || game.job || game.order || game.retryFare || game.party || game.find || game.bell || !game.run.over || !game.world || game.auto) return false;
    // one card at a time (the tenants' may have opened this moment), and one thing at a time: not while a
    // home waits for a station's package here
    if ((!asked && this.host.blocked()) || (game.special && game.specialHere())) return false;
    const homes = this.host.homes();
    this.set(offer(this.story, FIND_SCENE, today));
    const lookAt = Math.floor(Math.random() * LOOKS.length);
    const kindAt = Math.floor(Math.random() * KINDS.length);
    const look = LOOKS[lookAt];
    const kind = KINDS[kindAt];
    // the car goes to a garage (the owner, 29 November: "the delivery of the car is the spot of the garage"):
    // the player's own, or the nearest; back to the pump only where no garage stands on a street here
    const at = homes?.homeTownAt() ?? null;
    const garage = this.host.garage?.(at) ?? null;
    const ask = SCENES.findAsk(T.car(lookAt, kindAt), !!garage);
    const names = this.story.names;
    this.host.card(
      T.findTitle,
      T.findCard(ask, !!garage),
      T.findIt,
      T.notNow,
      (yes) => {
        if (!yes) return;
        const plan = game.planFind({ kind: kind.kind, colour: look.colour }, at, garage);
        if (!plan) {
          this.toast(T.findNoStreet);
          return;
        }
        // asked and taken on: her words are kept with the messages (put off, they would pile up there, a new car each day)
        this.set(keep(this.story, { who: 'pump', from: sender('pump', names), text: ask, day: today }));
        this.findCar = [lookAt, kindAt];
        this.findBy = 'pump';
        game.startFind(plan);
        this.toast(T.findGo(this.carWords('dat')));
      },
      names ? sender('pump', names) : T.thePump,
    );
    return true;
  }

  /** What happens while the car is looked for. */
  private found(e: FindEvent, metres: number): void {
    if (this.host.quiet()) return;
    if (e === 'spotted') this.toast(T.findSpotted(this.carWords()));
    else if (e === 'closer') this.toast(T.findCloser);
    else if (e === 'in') this.toast(T.findIn(!!this.host.game.find?.garage));
    else if (e === 'out') this.toast(T.findOut(!!this.host.game.find?.garage));
    else if (e === 'dropped') this.toast(T.findDropped(this.findBy === 'garage'));
    else {
      // back at the pump, or wrecked on the way: played either way
      const pay = e === 'done' ? findPay(metres) : Math.round(findPay(metres) / 20) * 10;
      const homes = this.host.homes();
      if (homes) homes.payOut(pay);
      else {
        this.host.game.cash += pay;
        this.host.game.onSave();
      }
      const who = this.story.names?.pump ?? T.thePump;
      // it comes round again (`FIND_EVERY_DAYS`): "The story so far" keeps the first time alone
      const first = !said(this.story, FIND_SCENE);
      const played = playedOn(this.story, FIND_SCENE, this.today());
      const byGarage = this.findBy === 'garage';
      const line = e !== 'done' ? T.findSoFarWrecked : byGarage ? T.findSoFarGarage : T.findSoFar(who);
      const counted = { ...played, tally: { ...played.tally, finds: (played.tally.finds ?? 0) + 1 } };
      this.set(first ? record(counted, line, this.today()) : counted);
      // her thanks, where she asked
      if (!byGarage) this.enqueue(e === 'done' ? SCENES.findThanks() : SCENES.findWrecked());
      this.toast(T.findPaid(e === 'done', money(pay)));
    }
  }

  private toast(text: string): void {
    this.host.show(messageEl('game', '', text), 5500);
  }

  /** The story moves on with what the player has done. */
  private look(): void {
    const s = this.snapshot();
    const today = this.today();
    let story = this.story;
    // the story begins: a player who is further on starts at the chapter they are on, with its scene
    const began = !story.open;
    if (began) story = begin(s, today);
    // the people's names, from the home town's place (the first home's), once there is one
    const at = this.host.homes()?.homeTownAt();
    // Meet the opening contacts before owning a home. Keep them through travel and reloads.
    if (!story.contacts && story.open <= 3 && (at || this.host.game.world?.centre)) {
      story = { ...story, contacts: this.contacts };
    }
    if (!story.names && at) story = { ...story, names: namesFor(at.lat, at.lon, Object.values(story.contacts ?? {})) };
    // the first home bought, in play: the neighbour says welcome
    if (this.homesBefore === 0 && s.homes > 0 && !said(story, 'neighbour-welcome')) {
      const lines = SCENES.neighbourWelcome(s.reno === 'flat');
      story = addPending(say(story, 'neighbour-welcome'), lines);
      this.push(lines);
    }
    this.homesBefore = s.homes;
    // a chapter counts from what the player had as it came: one open in a story kept from before, from now
    if (story.open >= 1 && story.open <= BUILT && !story.base) story = { ...story, base: baseOf(s) };
    const r = advance(story, s, today);
    // written only when something changed: `advance` hands back the same story when nothing moved
    if (r.story !== this.story) this.set(r.story);
    // the arrow to a station was for the chapter that is done
    if (r.finished.length) this.clearGuide();
    r.finished.forEach((n, i) => {
      countPlay('chapter', String(n));
      this.finished(n, r.story, i === r.finished.length - 1, r.early.includes(n));
    });
    if (r.opened) this.opened(r.opened, s);
    else if (began && r.story.opened && !r.finished.length) this.opened(r.story.open, s);
    // chapter 5 has opened: the people at the stations not yet met say hello, once, after its line. (Also to
    // a player whose chapter 5 was ticked before they wrote, as the story first went live.)
    if (hellosDue(this.story)) {
      const hellos = SCENES.regulars(this.story);
      this.set(say(this.story, REGULARS));
      if (hellos.length) this.enqueue(hellos);
    }
  }

  /**
   * A chapter is done: what is said then. `last`: the last of those done at once, which says what comes next.
   * `early`: done before it opened, so it never had its scene, and the people's thanks would answer nothing.
   */
  private finished(n: number, story: Story, last: boolean, early: boolean): void {
    if (n === 6 && !early) this.enqueue(SCENES.partyThanks());
    const s = this.snapshot();
    // the neighbour's thanks: for the house they live in, or for a building bought elsewhere
    if (n === 7 && !early) this.enqueue(SCENES.buildingThanks(!!s.firstWhole));
    if (n < 3) return;
    const next = story.open;
    // the next one waits for another day, or for an update; one that opens at once says so itself
    const after = !last ? '' : next > BUILT ? (next <= ALL ? T.laterUpdate(next, CHAPTERS[next - 1]) : this.later()) : !story.opened ? T.tomorrow(next, CHAPTERS[next - 1]) : '';
    const town = this.town();
    const body =
      n === 5 && !early
        ? T.knowYou(this.three())
        : n === BUILT
          ? // the first driver at work; and, after a court's order, the tenants are new: they don't know the player yet
            `${n === 11 ? `${T.staffEnd} ` : ''}${T.storyEnd(!!s.building, town, !!s.moved)}`
          : '';
    if (body || after) this.line(T.chapterDone(n, ALL), [body, after].filter(Boolean).join(' '));
  }

  /**
   * A chapter opens: its line, and the people who come in with it. Away from the home town the line says
   * where it waits, and the people's messages wait for the home town (kept, so a later visit brings them).
   */
  private opened(n: number, s: Snapshot): void {
    // chapters 1 to 3 are the tour, the first deliveries and the first flat: their own lines and cards say it
    if (n < 4) return;
    this.visitSaid = true;
    if (n === 6) this.enqueue(SCENES.housewarming());
    if (n === 7) this.enqueue(SCENES.building(s));
    // The prospective driver now speaks on the street once a real ride or shift is available.
    if (this.waitsHome(n)) this.awayLine(n);
    else this.goalLine(n);
  }

  /** "Chapter 5 of 8 · The regulars": what it asks. */
  private goalLine(n: number): void {
    this.line(heading(n), this.goalOf(n).text, true);
  }

  private goalOf(n: number, story: Story = this.story) {
    const h = this.host.homes();
    const d = h?.dispute();
    const { game } = this.host;
    // the first flat is offered to a player with enough cash, once no run of three is on
    const flatWaits = game.cash < FIXER_MIN ? ('cash' as const) : !game.run.over ? ('run' as const) : undefined;
    // a home being renovated holds the tenants back only where they would write: in the home town, before they have
    const worn = n === 8 && !d && this.atHome() ? h?.renovatingHere() : null;
    return goal(
      n,
      { ...this.snapshot(), town: this.town(), buildingsAfter: BUILDINGS_AFTER, away: !this.atHome(), disputeAt: d ? (c) => homeName(d.home, c) : undefined, flatWaits, renovateFirst: worn ? homeName(worn) : undefined, driver: n === 11 ? (this.driverFree()?.name ?? '') : undefined },
      story,
    );
  }

  /**
   * A chapter tapped on the Story tab (the owner, 2 December 2026: "the stories down there should be also
   * selectable"): a card says what it asks, and on yes it opens now, to play or to play again. The chapter
   * open before comes back once it is done.
   */
  offerPick(c: number): void {
    if (!pickable(this.story, c) || this.host.quiet()) return;
    const again = playedIt(this.story, c);
    const picked = pick(this.story, c, this.snapshot(), this.today());
    const back = picked.resume?.n ?? 0;
    this.host.closeMenu();
    this.host.card(
      CHAPTERS[c - 1],
      T.pickText(this.goalOf(c, picked).text, back ? CHAPTERS[back - 1] : ''),
      again ? T.playAgain : T.playNow,
      T.notNow,
      (yes) => {
        if (yes) this.startPick(c);
      },
      T.chapterOf(c, ALL),
    );
  }

  /** The chapter picked opens now: its line, and its people's scenes as when it first came. */
  startPick(c: number): void {
    if (!pickable(this.story, c)) return;
    const s = this.snapshot();
    this.set(pick(this.story, c, s, this.today()));
    this.clearGuide();
    // picked in the menu: the mission followed from now
    this.following = { chapter: c };
    this.followAt = null;
    // the line of the chapter open before is not said again meanwhile
    this.queue = this.queue.filter((q) => !q.again);
    if (c >= 4) this.opened(c, s);
    else this.goalLine(c);
  }

  /** "Chapter 8 of 8 · Landlord: waits in Nuremberg", or, within the home town, at the home it happens at. */
  private awayLine(n: number): void {
    this.line(heading(n), T.waitsLine(this.waitsAt(this.elsewhere(n))), true);
  }

  /** At the start of a visit, once: the chapter open now, or where it waits. */
  private sayVisit(): void {
    this.visitSaid = true;
    const n = this.story.open;
    if (n < 4 || n > BUILT || !this.story.opened) return;
    if (this.waitsHome(n)) this.awayLine(n);
    else this.goalLine(n);
  }

  /**
   * A station's job was delivered: its kind, for chapter 5, and the person's thanks for the one job the
   * chapter asks for them (not for another job for someone already met). `dented`: the car took harm.
   */
  private job(kind: Exclude<JobKind, 'plain'>, dented = false): void {
    const asked = !this.story.kinds.includes(kind);
    const noted = noteJob(this.story, kind);
    if (noted !== this.story) this.set(noted);
    // a job delivered: the arrow to a station has done its work
    this.clearGuide();
    if (this.story.open !== MEET || !this.story.opened || !asked || said(this.story, `thanks-${kind}`)) return;
    // their hello still waited (for the home town, or for a card to go): with the job done it invites to nothing
    const who = PERSON_OF[kind];
    this.queue = this.queue.filter((q) => q.who !== who || q.text !== HELLO[kind]);
    this.set(say(shown(this.story, who, HELLO[kind]), `thanks-${kind}`));
    this.enqueue(SCENES.thanks(kind, dented));
  }

  /**
   * A note from the tenants or the officer of a dispute (`homesUi.ts`): kept with the messages, and with
   * `strip`, shown over the game as well, wherever the player is (the dispute's home is in the part of town
   * being played).
   */
  note(who: 'tenants' | 'shield', from: string, text: string, strip: boolean): void {
    if (this.host.quiet()) return;
    const names = this.story.names;
    const by = from || sender(who, names);
    if (!strip) {
      this.set(keep(this.story, { who, from: by, text, day: this.today() }));
      return;
    }
    this.queue.push({ who, text, from: by, anywhere: true });
    this.set(addNote(this.story, { who, text, from: by, anywhere: true }));
  }

  /** A line for "The story so far": a choice made, and how it went. */
  record(text: string): void {
    if (this.host.quiet()) return;
    this.set(record(this.story, text, this.today()));
  }

  /** The officer's name, for the court's order. */
  officer(): string {
    return this.story.names?.shield ?? '';
  }

  /** The story's people's names, which no tenant shares. */
  peopleNames(): string[] {
    const n = this.story.names;
    return n ? [n.pump, n.flame, n.shield, n.neighbour, ...n.friends, ...Object.values(this.story.contacts ?? {})] : [];
  }

  /** A package for the first flat was taken: the first person of the stations writes. */
  private specialTaken(kind: JobKind): void {
    if (kind === 'plain' || this.host.quiet() || this.host.homes()?.mine().reno?.stage !== 'flat' || said(this.story, 'first-repair')) return;
    this.set(say(this.story, 'first-repair'));
    this.enqueue(SCENES.firstRepair(kind));
  }

  /** "Mira, Theo and Ana" */
  private three(): string {
    const n = this.story.names;
    return n ? T.three(n.pump, n.flame, n.shield) : T.thePeople;
  }

  /** What follows the last chapter: the people's own stories. True whether or not the pump's first scene has been played. */
  private later(): string {
    return T.moreLater(this.three());
  }

  // ------------------------------------------------------------ messages

  /** People's messages to show: kept with the story until they are shown. */
  private enqueue(lines: Array<[Who, string]>): void {
    this.push(lines);
    this.set(addPending(this.story, lines));
  }

  private push(lines: Array<[Who, string]>): void {
    for (const [who, text] of lines) this.queue.push({ who, text });
  }

  /** A person's message has been shown: it no longer waits, and it is kept. */
  private shownNote(q: Queued, from: string): void {
    if (q.who === 'game') return;
    const kept = keep(this.story, { who: q.who, from, text: q.text, day: this.today() });
    const next = shown(kept, q.who, q.text);
    this.set(q.who === 'friends' ? { ...next, turn: (next.turn + 1) % 3 } : next);
  }

  /**
   * The first message that may show now: the game's lines always; the people's in the home town, where they
   * are; the friends' also wherever one of the player's homes stands.
   */
  private nextIndex(): number {
    const home = this.atHome();
    const friends = home || !!this.homeHere();
    return this.queue.findIndex((q) => q.who === 'game' || q.anywhere || home || (q.who === 'friends' && friends));
  }

  /**
   * A mission of its own is on: a car delivery or a hidden gem's, a mission's package, a party, a car to find, a
   * depot's order. The story's lines and messages wait until it is over (the owner, 3 December 2026: "only one
   * mission at a time"; 6 December, chapter 9's line came up over a hidden gem's mission). An ordinary job lets
   * them through, as they did.
   */
  private onMission(): boolean {
    const { game } = this.host;
    const j = game.job;
    return !!(game.party || game.find || game.order || (j && (j.care || j.gem || j.special || j.order)));
  }

  private line(head: string, text: string, again = false): void {
    this.queue.push({ who: 'game', text, heading: head, ...(again ? { again } : {}) });
  }

  private showNext(i: number): void {
    const [q] = this.queue.splice(i, 1);
    if (!q) return;
    this.shownAt = performance.now();
    const names = this.story.names;
    const from = q.from ?? (q.who === 'friends' && names ? names.friends[friendFor(this.story)] : sender(q.who, names));
    this.shownNote(q, from);
    this.host.show(messageEl(q.who, q.who === 'game' ? (q.heading ?? '') : from, q.text), (q.who === 'game' ? LINE_S : MESSAGE_S) * 1000, () => this.host.openStory());
  }

  // ------------------------------------------------------------ the way

  /** The arrow to the nearest station of these kinds. Returns whether there is one in this part of town. */
  private toStation(kinds: Array<Exclude<JobKind, 'plain'>>): boolean {
    const { game } = this.host;
    const w = game.world;
    if (!w) return false;
    const want = new Set(kinds.map((k) => SERVICE_OF[k]));
    const [px, py] = game.pos();
    let best: { x: number; y: number } | null = null;
    let d = Infinity;
    for (const s of w.services) {
      if (!want.has(s.kind)) continue;
      const e = Math.hypot(s.x - px, s.y - py);
      if (e < d) {
        d = e;
        best = s;
      }
    }
    if (!best) return false;
    const n = w.roads.nearest(best.x, best.y, 150, 'traffic');
    const [rx, ry] = n ? w.roads.point(n.line, n.s) : [best.x, best.y];
    // asked for now: the way to a home steps aside
    this.host.homes()?.dropWay();
    this.guide = { x: rx, y: ry };
    game.guide = this.guide;
    return true;
  }

  /** The arrow to the nearest garage in this part of town (the player's own, where it stands here). */
  private toGarage(): boolean {
    const { game } = this.host;
    const w = game.world;
    const at = this.host.garage?.(null);
    if (!w || !at) return false;
    const [x, y] = w.proj.toLocal(at.lon, at.lat);
    const n = w.roads.nearest(x, y, 150, 'traffic');
    const [rx, ry] = n ? w.roads.point(n.line, n.s) : [x, y];
    this.host.homes()?.dropWay();
    this.guide = { x: rx, y: ry };
    game.guide = this.guide;
    return true;
  }

  private clearGuide(): void {
    if (this.guide && this.host.game.guide === this.guide) this.host.game.guide = null;
    this.guide = null;
  }

  private guideTick(): void {
    const { game } = this.host;
    if (!this.guide) return;
    // another way took the arrow, or the player got there
    if (game.guide !== this.guide) {
      this.guide = null;
      return;
    }
    const [px, py] = game.pos();
    if (Math.hypot(this.guide.x - px, this.guide.y - py) < 40) {
      this.followAt = { x: px, y: py };
      game.guide = null;
      this.guide = null;
    }
  }

  /** "Show the way", from the Story tab: where the open chapter leads. The menu is closed first. */
  showWay(quiet = false): void {
    const n = this.story.open;
    const g = this.goalOf(n);
    const homes = this.host.homes();
    if (!quiet) {
      this.host.closeMenu();
      // asked for: the open chapter is the mission followed from now (`followTick`), before a run that is on
      this.host.leaveRun?.();
      this.following = { chapter: n };
    }
    const toast = (t: string) => (quiet ? undefined : this.host.show(messageEl('game', '', t), 4500));
    if (quiet && (g.way === 'find' || g.way === 'flats')) return;
    if (g.way === 'bank') {
      // asked from the story, the way is shown, never turned off
      homes?.wayToBank(false);
      return;
    }
    if (g.way === 'find') {
      // chapter 9: the pump's ask, now (a card put off with "Not now" comes back from here)
      if (!this.offerFind(true)) toast(T.wayElsewhere(this.waitsAt(null)));
      return;
    }
    if (g.way === 'garage') {
      toast(this.toGarage() ? T.wayGarage : T.noGarage);
      return;
    }
    if (g.way === 'flats') {
      // the first-home mission points there itself: say where it stands
      const w = homes?.flatsWay() ?? 'none';
      toast(w === 'arrow' ? T.wayFlatsArrow : w === 'here' ? T.wayFlatsHere : T.wayFlatsNone);
      return;
    }
    // what happens at a home, or with a package for it, needs that home in this part of town: a station's
    // package taken elsewhere would be an ordinary job
    const to = this.elsewhere(n);
    if (to) {
      toast(T.wayElsewhere(this.waitsAt(to)));
      return;
    }
    const d = n === 8 ? homes?.dispute() : null;
    if (g.way === 'home') {
      // the home the chapter is about: the first building, the tenants' home, a home to throw a party at
      const home = this.homeOf(n);
      if (!home || !homes?.showWay(home)) toast(T.noHomeHere);
      else toast(d ? T.wayTenants : T.wayHome);
      return;
    }
    if (g.way === 'station') {
      // chapter 8: the stations its stage takes; chapter 5: those of the people still to do a job for
      const kinds = d ? (kindsFor(d.stage) ?? STATION_JOBS).filter((k): k is Exclude<JobKind, 'plain'> => k !== 'plain') : n === MEET ? STATION_JOBS.filter((k) => !this.story.kinds.includes(k)) : STATION_JOBS;
      toast(this.toStation(kinds) ? T.wayStation : T.noStation);
    }
  }

  // ------------------------------------------------------------ the mission followed

  /**
   * The mission followed (the owner, 3 December 2026: "when a mission was accepted, for the time being only
   * ... show this one mission. Only actively looking for a different one in the menu or cancelling it should
   * lead you to a different task"), as open-world games track one quest at a time: the open chapter once its
   * way was asked for, or a home's tenants once their task was taken on. Whenever nothing else leads the arrow
   * (no package on board, no party, no car looked for), it leads to the mission's next step again: after each
   * delivery of a run of three too. It ends when the task is done, or with another picked, or "Stop following".
   */
  private following: { chapter: number } | { tenants: Home } | null = null;
  private followT = 0;
  /** where the arrow last ran out because the player got there: not pointed again until they drive off */
  private followAt: { x: number; y: number } | null = null;

  /** A home's tenants' task taken on: followed from now. */
  followTenants(h: Home): void {
    this.following = { tenants: h };
    this.followAt = null;
  }

  /** Whether a mission is followed now: the Story tab offers to stop. */
  get followed(): boolean {
    return !!this.following;
  }

  stopFollowing(): void {
    this.following = null;
    this.clearGuide();
  }

  private followTick(dt: number): void {
    const f = this.following;
    if (!f) return;
    this.followT -= dt;
    if (this.followT > 0) return;
    this.followT = 1;
    const { game } = this.host;
    const homes = this.host.homes();
    // done: the chapter moved on, or the tenants' dispute is settled
    if ('chapter' in f && (this.story.open !== f.chapter || !this.story.opened)) {
      this.following = null;
      return;
    }
    const d = 'tenants' in f ? homes?.dispute() : null;
    if ('tenants' in f && (!d || d.home.lat !== f.tenants.lat || d.home.lon !== f.tenants.lon)) {
      this.following = null;
      return;
    }
    if (game.job || game.party || game.find || game.guide || !game.world) return;
    const [px, py] = game.pos();
    if (this.followAt && Math.hypot(this.followAt.x - px, this.followAt.y - py) < 80) return;
    this.followAt = null;
    if ('chapter' in f) this.showWay(true);
    else if (d) {
      if (d.stage === 'talk' || d.stage === 'moving') homes?.showWay(d.home);
      else this.toStation((kindsFor(d.stage) ?? STATION_JOBS).filter((k): k is Exclude<JobKind, 'plain'> => k !== 'plain'));
    }
  }

  /**
   * What tapping a message does, when the task it gave is still open: the way to it. The tenants' note while
   * their dispute is open (their door, or the station their choice needs); a person at a station whose first
   * job is still to do in chapter 5; the open chapter's own people. Null for a task done, or none.
   */
  private noteWay(m: Message): (() => void) | null {
    const homes = this.host.homes();
    const close = (run: () => boolean, ok: string) => () => {
      this.host.closeMenu();
      const found = run();
      // the way found: a run of three that is on is put down for it (one mission at a time)
      if (found) this.host.leaveRun?.();
      this.host.show(messageEl('game', '', found ? ok : T.noStation), 4500);
    };
    if (m.who === 'tenants') {
      const d = homes?.dispute();
      if (!d) return null;
      const follow = () => this.followTenants(d.home);
      if (d.stage === 'talk' || d.stage === 'moving') return close(() => (follow(), !!homes?.showWay(d.home)), T.wayTenants);
      const kinds = (kindsFor(d.stage) ?? STATION_JOBS).filter((k): k is Exclude<JobKind, 'plain'> => k !== 'plain');
      return close(() => (follow(), this.toStation(kinds)), T.wayStation);
    }
    const kind = STATION_JOBS.find((k) => PERSON_OF[k] === m.who);
    if (kind && this.story.open === MEET && this.story.opened && !this.story.kinds.includes(kind)) return close(() => ((this.following = { chapter: MEET }), this.toStation([kind])), T.wayStation);
    // the open chapter's people (the neighbour, the friends): the chapter's own way
    const n = this.story.open;
    if (n >= 1 && n <= BUILT && this.story.opened && this.goalOf(n).way && m.day === this.story.opened && m.who !== 'game') return () => this.showWay();
    return null;
  }

  /**
   * A home tapped in the real estate list: when its tenants' dispute waits for a station's package (after the
   * choice), the way leads to that station, as the mission does. False when nothing of the kind is open
   * there, and the home itself is shown.
   */
  homeTask(h: Home): boolean {
    const d = this.host.homes()?.dispute();
    const theirs = !!d && d.home.lat === h.lat && d.home.lon === h.lon;
    // another home picked in the menu: the mission followed until now gives way to it; the tenants' own home
    // is their mission, followed
    if (!theirs) this.stopFollowing();
    else if (d.stage !== 'moving') this.followTenants(d.home);
    if (!d || !theirs || d.stage === 'talk' || d.stage === 'moving') return false;
    const kinds = (kindsFor(d.stage) ?? STATION_JOBS).filter((k): k is Exclude<JobKind, 'plain'> => k !== 'plain');
    this.host.closeMenu();
    this.followTenants(d.home);
    const found = this.toStation(kinds);
    if (found) this.host.leaveRun?.();
    this.host.show(messageEl('game', '', found ? T.wayStation : T.noStation), 4500);
    return true;
  }

  // ------------------------------------------------------------ the Story tab

  /** The menu's Story tab: the chapter open now and what it asks, every chapter, and the messages. */
  draw(box: HTMLElement, playing: boolean): void {
    box.replaceChildren();
    const story = this.story;
    const n = story.open;
    const now = document.createElement('div');
    now.className = 'story-now';
    // what a tap on what is on now does: its button, the open chapter's line, the message marked "Now" (the
    // owner, 28 November 2026: "this should be somehow selectable as well")
    let act: (() => void) | null = null;
    if (this.host.game.find && playing) {
      // a car being looked for: what to do, and a way to stop
      const head = document.createElement('small');
      head.textContent = this.findBy === 'garage' ? T.garage : this.story.names ? sender('pump', this.story.names) : T.thePump;
      const title = document.createElement('b');
      title.textContent = T.findTitle;
      const text = document.createElement('p');
      text.textContent = T.findMenu(this.carWords('acc'), !!this.host.game.find?.garage);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = T.stopLooking;
      b.addEventListener('click', () => {
        this.host.closeMenu();
        this.host.game.stopFind('dropped');
      });
      now.append(head, title, text, b);
      // back to the search
      act = () => this.host.closeMenu();
    } else if (n >= 1 && n <= BUILT) {
      const g = this.goalOf(n);
      const head = document.createElement('small');
      head.textContent = T.chapterOf(n, ALL);
      const title = document.createElement('b');
      title.textContent = CHAPTERS[n - 1];
      const text = document.createElement('p');
      // where it waits, if not here: the home town, or within it the home it happens at
      const to = this.elsewhere(n);
      text.textContent = !story.opened ? T.opensNext(n - 1) : to ? T.happensAt(this.waitsAt(to), g.text) : g.text;
      now.append(head, title, text);
      if (n <= 3 && !to && story.opened) {
        const thread = document.createElement('details');
        thread.className = 'arrival-thread';
        const label = document.createElement('summary');
        label.textContent = T.messages;
        thread.append(label);
        const cast = this.contacts;
        for (const [who, body] of conversation(n, this.snapshot().homes > 0, cast)) thread.append(message(who, cast[who], body));
        now.append(thread);
      }
      const go = this.goOn(playing);
      if (go) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'primary';
        b.textContent = go.label;
        b.addEventListener('click', go.run);
        now.append(b);
        act = go.run;
      }
    } else if (n > BUILT) {
      const title = document.createElement('b');
      const text = document.createElement('p');
      if (BUILT < ALL) {
        title.textContent = T.upToDate;
        text.textContent = T.laterUpdate(BUILT + 1, CHAPTERS[BUILT]);
      } else {
        title.textContent = T.wholeStory;
        text.textContent = this.later();
      }
      now.append(title, text);
    } else {
      const text = document.createElement('p');
      text.textContent = T.storyBegins;
      now.append(text);
    }
    // the mission followed: the arrow comes back to it after every other job, until stopped here
    if (this.following && playing) {
      const f = document.createElement('div');
      f.className = 'following';
      const what = document.createElement('small');
      what.textContent = 'chapter' in this.following ? T.followingChapter(CHAPTERS[this.following.chapter - 1] ?? '') : T.followingTenants;
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.textContent = T.stopFollowing;
      stop.addEventListener('click', () => {
        this.stopFollowing();
        this.draw(box, playing);
      });
      f.append(what, stop);
      now.append(f);
    }
    const list = document.createElement('ol');
    list.className = 'chapters';
    for (let c = 1; c <= ALL; c++) {
      const li = document.createElement('li');
      // done means played (the owner, 2 December 2026): a chapter only ticked from what the player had says so
      const state = c === n && story.opened ? 'open' : playedIt(story, c) ? 'done' : story.done[c] ? 'unplayed' : c > BUILT ? 'later' : 'ahead';
      li.dataset.state = state;
      if (state === 'open' && act) tappable(li, act);
      // any other chapter reached: tap to play it now, or to play it again
      else if (state !== 'open' && pickable(story, c)) tappable(li, () => this.offerPick(c));
      const name = document.createElement('span');
      name.textContent = CHAPTERS[c - 1];
      const note = document.createElement('small');
      note.textContent = state === 'done' ? T.stateDone : state === 'unplayed' ? T.stateUnplayed : state === 'open' ? T.stateNow : state === 'later' ? T.stateComing : '';
      li.append(name, note);
      list.append(li);
    }
    box.append(now, list);
    // each choice made, and how it went
    if (story.sofar.length) {
      const h = document.createElement('h3');
      h.textContent = T.storySoFar;
      const ul = document.createElement('ul');
      ul.className = 'sofar';
      for (const l of [...story.sofar].reverse()) {
        const li = document.createElement('li');
        li.textContent = l.text;
        ul.append(li);
      }
      box.append(h, ul);
    }
    const inbox = [...story.inbox].reverse().slice(0, 12);
    if (inbox.length) {
      const h = document.createElement('h3');
      h.textContent = T.messages;
      box.append(h);
      const msgs = document.createElement('div');
      msgs.className = 'inbox';
      // the message that belongs to what is on now comes first, marked; the others are what was said, dimmed
      // (the owner, 28 November 2026: which one counts was not to be seen)
      const now = this.activeMessage(inbox, playing);
      for (const m of now ? [now, ...inbox.filter((x) => x !== now)] : inbox) {
        const el = messageEl(m.who, m.from, m.text);
        // a note whose task is still open leads to it when tapped: the way, on the arrow and the maps (the
        // owner, 2 December 2026: "if selected should show the mission or make it selectable as mission and
        // therefore GPS. Not if solved already")
        const lead = m === now ? act : playing ? this.noteWay(m) : null;
        el.classList.add(m === now ? 'now' : lead ? 'open' : 'old');
        if (lead) tappable(el, lead);
        if (lead && m !== now) {
          const tag = document.createElement('small');
          tag.className = 'now-tag';
          tag.textContent = T.msgWay;
          el.prepend(tag);
        }
        if (m === now) {
          const tag = document.createElement('small');
          tag.className = 'now-tag';
          tag.textContent = T.msgNow;
          el.prepend(tag);
        }
        msgs.append(el);
      }
      box.append(msgs);
    }
    const foot = document.createElement('p');
    foot.className = 'small';
    foot.textContent = T.storyFoot;
    box.append(foot);
  }
}

/** Something on the Story tab that does what its "now" button does, when tapped or chosen with a key. */
function tappable(el: HTMLElement, run: () => void): void {
  el.classList.add('tap');
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.addEventListener('click', run);
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    e.stopPropagation();
    run();
  });
}

/** A message on its sender's paper: the game's line, Mira's receipt, Theo's pager, Ana's notebook, the neighbour's card, the friends' texts. */
export function messageEl(who: Who, from: string, text: string): HTMLElement {
  const el = document.createElement('div');
  el.className = 'msg';
  el.dataset.who = who;
  if (from) {
    const f = document.createElement(who === 'game' ? 'small' : 'b');
    f.className = 'from';
    f.textContent = from;
    el.append(f);
  }
  const t = document.createElement('span');
  t.className = 'text';
  t.textContent = text;
  el.append(t);
  return el;
}
