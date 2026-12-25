/**
 * Drive it 3D: the screens around the game. Pick a place, then the loop runs: read the keys or
 * the touch stick, step the game, draw, and keep the numbers on screen up to date.
 */

// first: a state the developer console asked for is put in place before anything reads the store
import { devOn } from './devEarly';
// then: a change of games asked for just before ("Start fresh" and the menu's way back, with the haulage opening)
import { changed as gamesChanged } from './slotsStart';
// then: whether this player was here before the haulage opening (where it is on), before anything writes to the store
import { note as noteReturning, returning } from './returningStart';
import { FilmCues } from './filmCues';
import { filmPlayer } from './films';
import { Guidance, message, portrait } from './arrival';
import { dragAngle, dragSpot } from './firstDrive';

import { Game, MAX_CASH, RUN_JOBS, type Course, type Hud, type JobOutcome } from './game/game';
import { ResultDelay } from './resultDelay';
import { beats, linkHome, packChallenge, readChallenge, type Challenge } from './challenge';
import { journey, cameByVideo, countCity, countMade, countOpened, countLevel, countOpeningBack, countSameDayBack, countPlay, countTime, countVisit, playingAt } from './linkCount';
import { arrive as cloudArrive, changed, savedName, saveConfirmed, savePending, savingOn } from './cloud';
import { claimsOn, showsName, SHOW_NAME } from './claims';
import { loadHomes, type Home } from './game/homes';
import { FIXER_MIN, loadReno, type Reno } from './game/renovation';
import { loadMoveIn, moveInLeft, stepMoveIn, storeMoveIn } from './game/moveIn';
import { loadSaved } from './game/bank';
import { drawHomes, homeTowns, isCoords } from './homesList';
import { wireCloud } from './cloudUi';
import { CompanyUi } from './companyUi';
import type { WorkOffer } from './workContacts';
import { crewFace } from './teamUi';
import { teamTrial, crewTrial, seedAfterRun, seedCompany } from './companyTrial';
import { streetUi } from './streetUi';
import { passengerCar, fareAt, type Fare } from './game/taxi';
import { markPreview } from './preview';
import { Sound } from './sound';
import { addonHost } from './addon';
import { GarageUi } from './garageUi';
import { PumpUi } from './pumpUi';
import { PUMP_TRIAL } from './pumpTrial';
import { OPENING_TRIAL } from './openingTrial';
import { askDue, asksChristmas, cardDue, companyGone, fromBefore, inStory, ownStart, reminds } from './game/returning';
import { el, feedbackCard, firstCard, noticeCard, remindRow, secondCard } from './returningUi';
import { canStartFresh, changeGame, other } from './gameSlots';
import { sendFeedback } from './feedback';
import { afterOpening, FEEDBACK_S, loadRecord } from './game/opening';
import { OpeningUi, openingPage, type OpeningFact } from './openingUi';
import { homeScreen } from './openingHome';
import { HomesUi, icon as homeSign } from './homesUi';
import { CrewUi } from './crewUi';
import { DepotUi } from './depotUi';
import { homeKey } from './game/events';
import { arriveLine, PartyUi } from './partyUi';
import { readInvite, wantsMaker, type Invite } from './game/invite';
import { openMaker } from './inviteUi';
import { BUILT } from './game/story';
import { StoryUi } from './storyUi';
import { DoorbellUi } from './doorbellUi';
import { ChristmasUi } from './christmasUi';
import { JINGLE_BELLS, O_TANNENBAUM, plainLegs } from './game/christmas';
import { snowing, snowState } from './game/snow';
import { menuLine as discordLine } from './discord';
import { readParty, type SentParty } from './game/party';
import { drawTrophies, earnedIn, SIGHT_POINTS, Trophies } from './trophies';
import { flatsFree, FLAT_POINTS, HOUSE_POINTS, loadPoints, POINTS_MAX } from './game/homePoints';
import { fullNote } from './full';
import { wireRadio } from './radio';
import { wireStationTrial } from './radio/stationTrial';
import { pursuitUi } from './pursuitUi';
import { pursuitTrial } from './pursuitTrial';
import { keepClear, type Box } from './clearOf';
import { OneByOne } from './oneByOne';
import { LAST_STEP, deliveryCardTime, tourMove } from './tourSteps';
import { arrowBox, edgeBox, inFromEdge, nameAtEdge, nameOver, overRing } from './arrowClear';
import { jobCash, RING, serviceIcon, type ServiceKind } from './game/services';
import { Controls } from './game/input';
import { levelOf, rankOf, type SkillEvent } from './game/skill';
import { Minimap } from './game/minimap';
import { areaKey, squaresAround, World } from './game/world';
import { findPlace, nearCity, placeAt, placeFromHash } from './places';
import { readPlayerSave } from './playerSave';
import { newRound, packGuess, played, points, readGuess, type Round, type SentGuess } from './guess';
import { addScore, keepName, lastName, nameScore, scores, type Score } from './scores';
import { BAKED } from './geo/mapCache';
import type { LngLat } from './geo/projection';
import { applyPage, lang, LANGS, metres, money, setLang, T, type Lang } from './i18n';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
// the page's own texts, in the player's language, before anything is shown
applyPage();

const PLACES: Array<[string, number, number]> = [
  ['Berlin', 52.5163, 13.3777],
  ['Hamburg', 53.5503, 9.992],
  ['Paris', 48.8738, 2.295],
  ['London', 51.5079, -0.1281],
  ['New York', 40.758, -73.9855],
  ['San Francisco', 37.8024, -122.4058],
  ['Tokyo', 35.6595, 139.7005],
  ['Rio', -22.9711, -43.1822],
];
const SAVE = 'drive-it-3d';

const canvas = $<HTMLCanvasElement>('scene');
const status = $('status');
// the legends on the page in the colours of the rings in the game
for (const [name, colour] of [['cyan', RING.plain], ['ring-fuel', RING.supply], ['ring-fire', RING.rush], ['ring-police', RING.clean], ['ring-party', RING.party], ['ring-home', RING.home]]) document.documentElement.style.setProperty(`--${name}`, colour);
const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
// the haulage opening: the painted look of its cards, of Home and of the Home button hangs on this one class
// (`styles.css`, every such rule starts with `body.haulage`). Never set with the opening off (`openingTrial.ts`)
if (OPENING_TRIAL.on) document.body.classList.add('haulage');
addEventListener(
  'pointerdown',
  (e) => {
    document.body.classList.toggle('touch', e.pointerType === 'touch');
    // keys and a touch screen each keep their own camera
    syncTurnView();
  },
  true,
);

let game: Game | null = null;
let homes: HomesUi | null = null;
/** parties at the player's homes (`partyUi.ts`) */
let party: PartyUi | null = null;
let depot: DepotUi | null = null;
let company: CompanyUi | null = null;
let companyDemo = false;
let vanDemo = false;
let garage: GarageUi | null = null;
/** the story (`storyUi.ts`): its chapters, the people's messages, the Story tab */
let story: StoryUi | null = null;
/** someone rings at one of the player's homes (`doorbellUi.ts`) */
let doorbell: DoorbellUi | null = null;
/** Christmas: the run of three is the tree, the presents and Santa's sled, to a home (`christmasUi.ts`) */
let xmas: ChristmasUi | null = null;
/**
 * The haulage opening (`openingUi.ts`): the game's opening since 24 December 2026, on with no word in the address
 * (`openingTrial.ts`). Null with the switch off (`?try=classic` on a preview or the dev server, and a build with
 * its map beside the page), so every `opening?.…` below is false or undefined then and the game is as it was.
 * "The trial" and "the switch" in the comments below are this opening and whether it is on.
 */
let opening: OpeningUi | null = null;
/** The first visit's tour is on, or the haulage opening's trial runs in its place: the same things keep quiet. */
const tutoring = (): boolean => step >= 0 || !!opening?.running();

// Players from before the haulage opening (`game/returning.ts`, `returningUi.ts`), with that trial's switch only:
// for them the story of twelve chapters is over ("the old chapters are just gone", the owner, 24 December 2026)
const chaptersGone = (): boolean => {
  // (until they were asked, the game is as today: a link with a start of its own holds the card back)
  const who = returning();
  return !!who && fromBefore(who) && !!who.choice;
};
/** The company of chapter 11 takes nobody on any more (`companyGone`); a preview's own company trial is left as it is. */
const companyClosed = (): boolean => !companyDemo && companyGone(returning());
/** Chapter 11's gate: the garage's driver rows and the company's offers. */
const companyOpen = (): boolean => companyDemo || (!!story?.reached(11) && !companyClosed());
/** The light reminder, for who carried on as before: under the start screen's first text, and on the menu's first tab. */
const storyRows = OPENING_TRIAL.on && !BAKED ? { start: remindRow(offerStory), menu: remindRow(offerStory), games: el('button', '') } : null;
if (storyRows) {
  $('start').querySelector('[data-t="startIntro"]')!.after(storyRows.start);
  $('pane-game').querySelector('.row')!.after(storyRows.menu, storyRows.games);
  storyRows.games.type = 'button';
  storyRows.games.id = 'btn-games';
  storyRows.games.addEventListener('click', () => {
    const to = other();
    if (to && confirm(T.returning.changeAsk) && !changeGame(to)) void noticeCard(T.returning.notKept);
  });
}
function paintReminder(): void {
  if (!storyRows) return;
  const who = returning();
  const on = !!who && reminds(who);
  storyRows.start.hidden = !on;
  // not from a city to guess, nor from a run, a party or an invitation of a friend's
  const guest = !!secret || !!rival || !!linkParty || !!linkInvite || !!game?.party;
  storyRows.menu.hidden = !on || guest;
  // the game put aside, where there is one: the way to it
  const to = other();
  storyRows.games.hidden = !to || guest;
  if (to) storyRows.games.textContent = to === 'old' ? T.returning.toOld : T.returning.toNew;
}
/** The reminder was tapped: how to start the story. Who has nothing to bring goes straight in. */
function offerStory(): void {
  if (returning()?.kind === 'seen') return toStory('story');
  // from the line over the game the game waits behind the card, as it does behind the menu
  const over = playing && !menuOpen;
  if (over) cover(true);
  secondCard(canStartFresh(), (how) => {
    if (over) cover(false);
    if (how === 'fresh') void startFresh();
    else if (how) toStory(how);
  });
}
/**
 * This page went straight to the place in its address, so the start screen and its reminder were never seen: one
 * line over the game instead, once a page ("1-3 yes", the owner, 24 December 2026). Set as such a page starts.
 */
let remindOver = false;
/** long enough to be read and tapped, as a new trophy's line */
const REMIND_MS = 8000;
function lineOver(): void {
  const who = returning();
  if (!remindOver || !who) return;
  remindOver = false;
  // not over a friend's run, a party, an invitation or a city to guess (those have a start of their own)
  if (!reminds(who) || secret || rival || linkParty || linkInvite || partyShown || inviteShown) return;
  later(T.returning.remind, 'info', REMIND_MS, () => {
    // by then a card may have come up, or the story begun another way
    if (playing && !screenBusy() && reminds(returning()!)) offerStory();
  });
}
/**
 * "Start fresh": the old game is put aside and one from zero begins as the page loads again, where the old one was
 * played last (`gameSlots.ts`). Comes back only where that could not even be asked for, and says so.
 */
async function startFresh(): Promise<void> {
  // what is kept with the old game is the answer it had: its reminder is there again on the way back
  noteReturning({});
  if (changeGame('new')) return new Promise(() => undefined);
  await noticeCard(T.returning.notKept);
}
/** Into the story, where the player is, or played last; who never played anywhere picks a city, as a newcomer does. */
function toStory(how: 'story' | 'bring'): void {
  noteReturning({ choice: how });
  paintReminder();
  if (menuOpen) setPause(false);
  if (playing) {
    save();
    setScreen('start');
  }
  const at = load().at;
  if (at) void go(at);
}
/**
 * The first card, once, over the start screen and before a place in the address starts by itself. Resolves once it
 * is answered: `plain`, the visit goes on as it would have; `story`, the opening takes its first place.
 */
function askReturning(played: boolean): Promise<'plain' | 'story'> {
  return new Promise((done) =>
    firstCard(played, (see) => {
      noteReturning({ choice: !see ? 'asis' : played ? 'later' : 'story' });
      paintReminder();
      if (!see || !played) return done(see ? 'story' : 'plain');
      secondCard(canStartFresh(), (how) => {
        if (how === 'fresh') return void startFresh().then(() => done('plain'));
        if (how !== 'bring') return done('plain');
        noteReturning({ choice: how });
        paintReminder();
        done('story');
      });
    }),
  );
}

/** the opening was over before this page: a later visit of someone who played it */
const storyWasDone = OPENING_TRIAL.on && loadRecord().stage === 'done';
/** a job was done since the opening ended, on this page */
let jobSince = false;
/** seconds of play until how it was may be asked: the "Delivered", or the landing, is seen first */
let askWait = FEEDBACK_S;
let askedHow = false;
/**
 * How the new beginning was, for a player from before who played it: after the first job that follows it, at the next
 * visit, and once more later while nothing was said ("Both when first time not given follow up on restart", the
 * owner, 24 December 2026). Once a page at most, standing still, and never over a job, a run or another card.
 */
function askHow(dt: number): void {
  const who = returning();
  if (askedHow || !who || !game || opening?.stage() !== 'done') return;
  const moment = askDue(who, { doneBefore: storyWasDone, job: jobSince });
  if (!moment || !game.landed || (askWait -= dt) > 0) return;
  // most visits begin with a run of three (at Christmas all do): before its first package is fetched is time enough
  const midRun = !game.run.over && game.run.done > 0;
  if (offersBlocked() || storyQuiet() || midRun || game.speed() > 1.2) return;
  askedHow = true;
  noteReturning({ asked: [...(who.asked ?? []), moment] });
  cover(true);
  feedbackCard({
    send: async (text) => {
      const said = await sendFeedback(text, returning()?.choice);
      if (said === 'sent') noteReturning({ sent: true });
      return said;
    },
    discord: () => noteReturning({ discord: true }),
    closed: () => cover(false),
  });
}

/**
 * A run of three: the one a friend sent; else, at Christmas, the tree, the presents and Santa's sled to a home
 * (`christmasUi.ts`); else three packages from street corners, as always.
 */
function startRun(sent: Course | null = null): void {
  if (!game) return;
  const laid = !sent && !secret && !xmasByLink ? xmas?.course() ?? null : null;
  // a friend's Christmas run is one at Christmas only: out of season its legs are plain deliveries from the same
  // places, as a page from before reads them. Until 9 December 2026 it was a Christmas run on any day: a tree on the
  // car, the sleigh and the Christmas trophy in March
  const run = sent && !xmas?.season() ? { ...sent, legs: plainLegs(sent.legs) } : sent;
  game.newRun(run ?? laid?.course ?? null, laid ? { where: laid.where } : null);
}

/** What a new run is, said as it begins. */
function runToast(): string {
  return game?.xmas?.where ? T.xmasRunToast(game.xmas.where, !!game.xmas.onCar) : T.newRunToast(RUN_JOBS);
}

/** the haulage opening's trial: no run is a Christmas run by the day alone, only from a link that says so (`asksChristmas`) */
const xmasByLink = OPENING_TRIAL.on && !asksChristmas(location.search);
/** the visit has begun with its Christmas run (only the first place of a visit does) */
let xmasStarted = false;
/** the run a Christmas wish from a link began, until it ends: counted when it is finished */
let wishRun: Game['run'] | null = null;
/**
 * the Christmas wish of the link could not begin its run, for as long as its place is played: opened out of season
 * ('over'), or at Christmas where no run can be laid out to a home ('nowhere'). Its greeting is shown all the same
 */
let wishLate: 'over' | 'nowhere' | null = null;

/** The Christmas run from here, if it can be laid out (`christmasUi.ts`): true when it began. `home`: a wish's address. */
function startXmas(o: { home?: LngLat } = {}): boolean {
  const laid = game && !secret ? (xmas?.course(o) ?? null) : null;
  if (!game || !laid) return false;
  game.newRun(laid.course, { where: laid.where });
  return true;
}
/** a run of three has just ended and its result is about to show: cards and messages wait for it */
const results = new ResultDelay((reason) => {
  if (!BAKED) countPlay('result', reason);
});
addEventListener('pagehide', (e) => {
  if (!e.persisted) results.cancel('closed');
});
/** a friend's party from the link the page was opened with, until it starts */
let linkParty: SentParty | null = null;
/** the party of the link, for the line under the place's name, for as long as its place is played */
let partyShown: SentParty | null = null;
/** a birthday invitation from the link (`game/invite.ts`), until it starts; `at` once its place is known */
let linkInvite: { inv: Invite; at?: LngLat } | null = null;
/** the invitation, for the line under the place's name, for as long as its place is played */
let inviteShown: Invite | null = null;
const sound = new Sound();
let playing = false;
let busy = false;
/** what to call the place being played on the scoreboard */
let placeName = '';
/** the run someone sent that is being played: its name, score and time are the ones to beat */
let rival: Challenge | null = null;
/** the place has a name to announce, not only coordinates */
let placeKnown = false;
/** the name has been shown since this place was loaded */
let arrived = false;
const minimap = new Minimap($<HTMLCanvasElement>('minimap'));
const bigmap = new Minimap($<HTMLCanvasElement>('bigmap-canvas'), true);
(window as unknown as { bigmap: Minimap; showMap: (open: boolean) => void }).bigmap = bigmap;
/** The cards of the stations' jobs: what each asks of the player. */
const JOB_CARDS = {
  supply: { title: T.jobSupply, text: T.jobSupplyText, rule: T.jobSupplyRule },
  rush: { title: T.jobRush, text: T.jobRushText, rule: T.jobRushRule },
  clean: { title: T.jobClean, text: T.jobCleanText, rule: T.jobCleanRule },
} as const;

/** things done in the game, kept with the day (`trophies.ts`) */
const trophies = new Trophies();
trophies.onStored = () => changed();
// in its turn after the line of what earned it (`later`): a delivery's own line is read first
trophies.onEarned = (names) =>
  later(names.length === 1 ? T.trophy(names[0]) : T.trophiesEarned(names), 'good', 8000, secret ? undefined : () => setPause(true, 'trophies'));
/** the big map is up and the game waits behind it */
let mapOpen = false;
/** the game waits behind the menu (`setPause`) */
let paused = false;
const MODE = '3da-mode';
/** what the start screen is set to: a run of three to compare, or open jobs */
let mode: 'run' | 'jobs' | 'guess' = ((): 'run' | 'jobs' => {
  try {
    return localStorage.getItem(MODE) === 'jobs' ? 'jobs' : 'run';
  } catch {
    return 'run';
  }
})();
function setMode(m: 'run' | 'jobs' | 'guess'): void {
  mode = m;
  try {
    // a city to guess is chosen each time: a plain link on a later visit must not start one
    if (m !== 'guess') localStorage.setItem(MODE, m);
  } catch {
    /* it lasts as long as the page */
  }
  $('mode-run').setAttribute('aria-pressed', String(m === 'run'));
  $('mode-jobs').setAttribute('aria-pressed', String(m === 'jobs'));
  $('mode-guess').setAttribute('aria-pressed', String(m === 'guess'));
  // a city to guess is not one the player picks
  $('btn-drop').hidden = m !== 'guess';
  $('search').hidden = m === 'guess' || !!BAKED;
  $('places').hidden = m === 'guess';
}
const ROUTE = 'drive-it-3d-route';

/** New players get the road line until coached. Always respect an explicit choice. */
function routeLine(on?: boolean): boolean {
  try {
    if (on !== undefined) localStorage.setItem(ROUTE, on ? '1' : '0');
    const choice = localStorage.getItem(ROUTE);
    return choice === null ? !coached() : choice === '1';
  } catch {
    return !!on;
  }
}

/**
 * A frame-rate readout for finding out how a device copes: add `?fps` to the link to show it,
 * `?fps=off` to put it away. Remembered, so it also shows in the game opened from a home screen.
 */
const showFps = ((): boolean => {
  const KEY = 'drive-it-3d-fps';
  try {
    const asked = new URLSearchParams(location.search).get('fps');
    if (asked !== null) localStorage.setItem(KEY, asked === 'off' || asked === '0' ? '0' : '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return new URLSearchParams(location.search).has('fps');
  }
})();
const meter = { t: 0, n: 0, worst: 0 };

function fpsReadout(dt: number): void {
  if (!game || dt <= 0) return;
  meter.t += dt;
  meter.n++;
  meter.worst = Math.max(meter.worst, dt);
  if (meter.t < 0.5) return;
  const d = game.drawn();
  const k = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);
  $('fps').textContent = `${Math.round(meter.n / meter.t)} fps · slowest frame ${Math.round(meter.worst * 1000)} ms\n${d.width}×${d.height} px · detail ${Math.round((d.ratio / d.fullRatio) * 100)}%\n${k(d.triangles)} triangles · ${d.calls} draws`;
  meter.t = meter.n = meter.worst = 0;
}

function toggleRoute(): void {
  if (!game || !playing) return;
  game.showRoute = !game.showRoute;
  routeLine(game.showRoute);
  lineButton();
  if (!mapOpen) toast(game.showRoute ? T.routeOn : T.routeOff, 'info');
}

function lineButton(): void {
  const b = $('btn-line');
  b.textContent = game?.showRoute ? T.lineOn : T.lineOff;
  b.setAttribute('aria-pressed', String(!!game?.showRoute));
}

/**
 * The big map: the whole loaded square with you, the rings and the way to the next one. Players
 * couldn't tell where they were from the little map alone, least of all on a phone. The game
 * waits while it is open, so there is time to look.
 */
let pickingLift: ((point:[number,number])=>void) | undefined;
function showMap(open: boolean): void {
  if (open && (!game?.world || !playing || paused || guessing || welcoming)) return;
  mapOpen = open;
  $('bigmap').hidden = !open;
  controls.enabled = playing && !open && !paused && !guessing && !welcoming;
  // a home shown from the side menu blinks on the map; the line under the place says so
  if (!open) { bigmap.spot = null; pickingLift = undefined; if (lesson) { lesson = null; paintLesson(); } }
  const spot = open ? bigmap.spot : null;
  // the arrow stops pointing 40 m from the home (`HomesUi.missionTick`)
  const near = !!spot && !!game && Math.hypot(spot.x - game.pos()[0], spot.y - game.pos()[1]) < 40;
  $('bigmap-note').textContent = spot ? (near ? T.mapNoteHomeNear : T.mapNoteHome) : taxiOpen() ? T.mapPick : T.mapNote;
  if (open) {
    $('bigmap-place').textContent = secret ? T.whereAmI : placeName;
    lineButton();
    // it opens on the whole square; the streets around it come for zooming out
    bigmap.resetView();
    if (game?.world) bigmap.loadAround(game.world);
    markTargets();
  }
}

/**
 * What the big map lets one tap for the way there (the owner, 6 December 2026: "The depot must be available to
 * put into navi ... the garage and the owned houses as clickable in the enlarged minimap"): the player's homes in
 * this part of town, the depot among them, and their garages.
 */
interface MapTarget {
  x: number;
  y: number;
  text: string;
  depot?: boolean;
  go: () => boolean;
  said: string;
}
let showCompanyStops=false;
function mapTargets(): MapTarget[] {
  const out: MapTarget[] = [];
  if (!game?.world || secret || !homes) return out;
  const h0 = homes;
  const board = depot?.depot();
  const key = board?.depot?.home ?? '';
  for (const h of h0.mine().homes) {
    const at = h0.spotOf(h);
    if (!at) continue;
    const isDepot = !!key && homeKey(h) === key;
    out.push({
      ...at,
      text: isDepot ? T.mapDepot : T.mapHome,
      depot: isDepot,
      said: isDepot ? T.wayDepot : T.wayHome,
      go: () => {
        garage?.dropWay();
        dropNavi();
        return h0.showWay(h);
      },
    });
  }
  // the stations and the banks (the owner, 6 December 2026: "Police fire station banks and gas posts maybe should
  // go in there as well"): their symbols are drawn already, so they get no name
  const w = game.world;
  if (showCompanyStops && mapOpen && board?.depot) {
    for (const order of board.orders) {
      if (board.done.includes(order.id)) continue;
      for(const stop of [order.from,order.to]) {
        const [x,y]=w.proj.toLocal(stop.lon,stop.lat);
        const text=(stop===order.from?'↑ ':'↓ ')+T.places[stop.kind].name;
        out.push({x,y,text,said:text,go:()=>wayTo(x,y)});
      }
    }
  }
  const station = (x: number, y: number, said: string, text = '') => {
    const n = w.roads.nearest(x, y, 150, 'traffic');
    const [rx, ry] = n ? w.roads.point(n.line, n.s) : [x, y];
    out.push({ x, y, text, said, go: () => wayTo(rx, ry) });
  };
  const named = new Set<unknown>();
  if (taxiOpen()) {
    const [px, py] = game.pos();
    for (const kind of ['fire', 'police', 'fuel'] as const) {
      named.add(w.services.filter((s) => s.kind === kind).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0]);
    }
  }
  for (const st of w.services) station(st.x, st.y, T.wayTo(st.kind), named.has(st) ? T.mapMission[st.kind] : '');
  for (const b of h0.bankSpots()) out.push({ x: b.x, y: b.y, text: '', said: T.wayTo('bank'), go: () => wayTo(b.rx, b.ry) });
  for (const g of garage?.ownSpots() ?? []) {
    out.push({
      ...g,
      text: T.garage,
      said: T.wayGarage,
      go: () => {
        h0.dropWay();
        dropNavi();
        return !!garage?.showWay(g.x, g.y);
      },
    });
  }
  return out;
}
let targets: MapTarget[] = [];
/** a way asked for on the big map to a station or a bank: the spot on the road beside it, until there */
let navi: { x: number; y: number } | null = null;
function dropNavi(): void {
  if (navi && game?.guide === navi) game.guide = null;
  navi = null;
}
function wayTo(x: number, y: number): boolean {
  homes?.dropWay();
  garage?.dropWay();
  navi = { x, y };
  return true;
}
/** The arrow to the station or bank asked for: held while nothing else is on, gone once there. */
function naviTick(): void {
  if (!navi || !game) return;
  const [px, py] = game.pos();
  if (Math.hypot(navi.x - px, navi.y - py) < 30) {
    if (game.guide === navi) game.guide = null;
    navi = null;
    return;
  }
  if (!game.job && !game.party && !game.find && !game.order) game.guide = navi;
  else if (game.guide === navi) game.guide = null;
}
/** The depot's ring on both maps, and on the big map the names of what can be tapped. */
function markTargets(): void {
  if (mapOpen) {
    const filter=$('btn-company-map');
    filter.hidden=!depot?.depot().depot || !!secret;
    filter.textContent=T.company;
    filter.setAttribute('aria-pressed',String(showCompanyStops));
  }
  targets = mapTargets();
  // a new part of town: the way asked for there is gone
  if (navi && game && Math.hypot(navi.x - game.pos()[0], navi.y - game.pos()[1]) > 3000) navi = null;
  const d = targets.find((t) => t.depot) ?? null;
  minimap.depot = bigmap.depot = d ? { x: d.x, y: d.y } : null;
  bigmap.labels = targets.filter((t) => t.text).map((t) => ({ x: t.x, y: t.y, text: t.text }));
}
let markT = 0;

(window as unknown as { showMap: (open: boolean) => void }).showMap = showMap;
const controls = new Controls($('pad'), $('knob'), $('btn-action'), $('btn-brake'));

function load(): { cash: number; delivered: number; at?: LngLat } {
  try {
    return readPlayerSave(localStorage.getItem(SAVE));
  } catch {
    return { cash: 0, delivered: 0 };
  }
}

function save(at?: LngLat): void {
  if (!game) return;
  try {
    localStorage.setItem(SAVE, JSON.stringify({ cash: game.cash, delivered: game.delivered, at: at ?? load().at }));
    changed();
  } catch {
    /* private window: play without saving */
  }
}

/**
 * A line over the game that leads somewhere (the menu) can be clicked with a mouse. On touch screens the
 * lines take no taps, as the steering pad lies under them, so such a line also pulses the house button,
 * and the button then does what the oldest such line still showing would do: the one the player has had
 * longest to read. Both ways stay open, as a tablet with a trackpad goes from one to the other.
 */
const asks: Array<{ tap: () => void; until: number; el: HTMLElement }> = [];
let askT = 0;
function askedNow(): typeof asks {
  const now = performance.now();
  // gone: shown long enough, clicked, or pushed out by newer lines
  for (let i = asks.length - 1; i >= 0; i--) if (asks[i].until <= now || !asks[i].el.isConnected) asks.splice(i, 1);
  return asks;
}
function nudgeButton(): void {
  const b = $('btn-estate');
  clearTimeout(askT);
  const left = askedNow();
  if (!left.length) {
    b.classList.remove('nudge');
    return;
  }
  askT = window.setTimeout(nudgeButton, Math.min(...left.map((a) => a.until)) - performance.now() + 20);
}
function toast(text: string, kind: 'good' | 'bad' | 'info' = 'info', ms = 3300, tap?: () => void): void {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = text;
  showEl(el, ms, tap);
}
/** A line over the game made elsewhere (the story's messages), shown as the lines are. */
function showEl(el: HTMLElement, ms: number, tap?: () => void, nudge = true): void {
  el.classList.add('toast');
  if (tap) el.classList.add('tap');
  if (tap) {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.addEventListener('click', () => {
      el.remove();
      nudgeButton();
      tap();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      el.click();
    });
    // a line reached through the house button (on a touch screen) makes it pulse; the story's lines are not
    if (nudge) {
      asks.push({ tap, until: performance.now() + ms, el });
      // the pulse starts again for each new line
      const b = $('btn-estate');
      b.classList.remove('nudge');
      void b.offsetWidth;
      b.classList.add('nudge');
    }
  }
  // it fades over the time it is shown, a long message as well as a short one
  el.style.animationDuration = `${ms}ms`;
  const box = $('toasts');
  box.append(el);
  // three at most: the oldest goes first, but a line that can be tapped stays while others can go
  while (box.children.length > 3) ([...box.children].find((c) => c !== el && !c.classList.contains('tap')) ?? box.firstElementChild)!.remove();
  if (tap && nudge) nudgeButton();
  setTimeout(() => el.remove(), ms);
}

/**
 * A line that can wait its turn (`oneByOne.ts`): a trophy, a word on what comes next. It is shown once no other
 * line is up, one at a time, and not while a card lies over the game or the result of a run is about to.
 */
const waitingLines = new OneByOne<{ text: string; kind: 'good' | 'bad' | 'info'; ms: number; tap?: () => void }>((l, more) =>
  // with another waiting behind it, a line makes room sooner
  toast(l.text, l.kind, more ? Math.min(l.ms, 5000) : l.ms, l.tap),
);
function later(text: string, kind: 'good' | 'bad' | 'info' = 'info', ms = 3300, tap?: () => void): void {
  waitingLines.add({ text, kind, ms, tap });
}

/**
 * Whether a line, shown now among those at the top, would lie over none of the game's boxes: a panel (the money, a
 * building for sale, a job), the little map, the radio's bar, the coach, a button. Measured in its place, unseen.
 */
function linesFit(el: HTMLElement): boolean {
  el.classList.add('toast');
  el.style.visibility = 'hidden';
  el.style.animation = 'none';
  $('toasts').append(el);
  const r = el.getBoundingClientRect();
  el.remove();
  el.style.visibility = '';
  el.style.animation = '';
  return ![...document.querySelectorAll<HTMLElement>('#hud .panel, #minimap, #radio-bar, #song-bar, #coach, #hud button, #touch button')].some((e) => {
    if (e.hidden || !e.offsetParent || getComputedStyle(e).visibility === 'hidden') return false;
    const b = e.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && b.left < r.right && r.left < b.right && b.top < r.bottom && r.top < b.bottom;
  });
}

function flash(text: string, ride = false): void {
  const el = $('flash');
  el.textContent = text;
  el.classList.toggle('ride', ride);
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  setTimeout(() => (el.hidden = true), 1750);
}

/** A sign across the start card while a place is being looked up or loaded: hard to miss. */
function working(text: string | null): void {
  $('busy').hidden = text === null;
  if (text !== null) $('busy-text').textContent = text;
  for (const b of document.querySelectorAll<HTMLButtonElement>('#start button')) b.disabled = text !== null;
}

function setScreen(screen: 'start' | 'play'): void {
  document.body.dataset.screen = screen;
  playing = screen === 'play';
  if (playing) snapshotBusiness();
  controls.enabled = playing;
  if (!playing) showMap(false);
  $('btn-resume').hidden = !game?.world;
  homesButtons();
  if (!playing) firstLook();
  paintReminder();
}

/** Load a place and start playing in it. `here`: the place is where the visitor is ("Where I am"), which is never counted. */
async function go(at: LngLat, name?: string, sent: Challenge | null = null, here = false): Promise<void> {
  if (busy) return;
  busy = true;
  // a friend's party from the link is for its own place only: going anywhere else drops it, and the link
  if (linkParty && (Math.abs(at.lat - linkParty.home.lat) > 1e-6 || Math.abs(at.lon - linkParty.home.lon) > 1e-6)) {
    linkParty = null;
    partyClosed();
  }
  partyShown = linkParty;
  // a birthday invitation is for its own place: the first place loaded (the address may have been looked up)
  if (linkInvite && linkInvite.at && (Math.abs(at.lat - linkInvite.at.lat) > 1e-6 || Math.abs(at.lon - linkInvite.at.lon) > 1e-6)) {
    linkInvite = null;
    partyClosed();
  }
  if (linkInvite) linkInvite.at = at;
  inviteShown = linkInvite?.inv ?? null;
  wishLate = null;
  if (!dropping) endGuess();
  // a city to guess is painted with no snow on its ground (`snow.ts`); one played after a round left unguessed is
  // not (set before the round was ended, it painted Nuremberg green after an unguessed Berlin)
  snowState.hidden = !!secret;
  playingAt(at);
  status.className = 'status';
  status.textContent = '';
  working(dropping ? T.droppingYou : name ? T.loadingPlace(name) : T.loadingStreets);
  try {
    const afterRun = !game && seedAfterRun();
    if (!game) {
      vanDemo = afterRun;
      companyDemo=seedCompany(at,name ?? nearCity(at) ?? T.yourHomeTown);
      if (companyDemo || afterRun) setMode('jobs');
      game = new Game(canvas, small);
      const saved = load();
      game.cash = saved.cash;
      // test builds only: `?try=rich` (VITE_TESTING=1), or every start (VITE_TESTING=rich), begins with the
      // most cash there is, to try buying homes
      if (import.meta.env.VITE_TESTING === 'rich' || (import.meta.env.VITE_TESTING && new URLSearchParams(location.search).get('try')?.split(',').includes('rich'))) game.cash = MAX_CASH;
      game.delivered = saved.delivered;
      game.onToast = toast;
      game.onPolice = chase.notice;
      game.onRecovery = (text) => {
        chase.reset();
        const prompt = $('recovery');
        prompt.textContent = text;
        prompt.hidden = false;
      };
      game.onFlash = (t) => flash(t);
      game.onRide = (t) => flash(t, true);
      game.onSquare = (s) => ($('next').hidden = s !== 'loading');
      game.onSave = () => save();
      // a station's job: a card, and the player takes it or not
      game.onOffer = (kind, special, answer, pay) => {
        const job = JOB_CARDS[kind as keyof typeof JOB_CARDS];
        if (!job) return answer(true);
        missionCard(
          job.title,
          `${special ? `${special}. ${job.rule}` : job.text}${pay ? ` ${T.offerPays(fmtMoney(pay))}` : ''} ${T.jobOnly}`,
          T.takeJob,
          T.notNow,
          answer,
          T.openJob,
        );
      };
      game.onSound = (what, strength) => sound.play(what, strength);
      game.onSkill = skillSaid;
      game.onPop = (text, at) => pop(text, at, 'cash');
      game.turnView = turnView();
      // a run is counted as started when its first package is on board and its clock runs. At Christmas the tree
      // is on board the moment the player is in the car beside it, and its clock starts as the car first moves
      // (`Job.wait`): from 8 December 2026 until this was released "started" there meant no more than "got into the car"
      {
        const g = game;
        let counted: unknown = null;
        g.ticks.push(() => {
          if (BAKED || g.run.over || !g.job || g.job.wait || counted === g.run) return;
          counted = g.run;
          countPlay('start');
        });
      }
      game.events.push((event) => {
        if (!secret && event.kind === 'found') radio.report('found');
        if (event.kind==='delivered' && event.stock!=='in') {
          if (game && !BAKED && !storyQuiet()) street.delivered(game, event);
          const balance=$('cash');
          balance.classList.remove('paid');
          requestAnimationFrame(()=>balance.classList.add('paid'));
        }
      });
      game.onJobEnd = (outcome) => {
        if (!secret && outcome === 'delivered') radio.report(game?.job?.gift ?? 'delivered');
        if (!secret && outcome === 'late') radio.report('late');
        if (!BAKED && !storyQuiet()) {
          if (outcome === 'delivered') journey.delivery();
          if (outcome === 'late') journey.mark('timeout');
        }
        if (step === 2 || afterSkip === 2) tourOutcome = outcome;
      };
      game.onRunEnd = (score, seconds) => {
        // up over the town while the result is read
        game!.overview();
        runEnded(score, seconds);
      };
      controls.onAction = () => {
        const before = game!.car;
        game!.action();
        if (game!.car !== before) {
          street.leaveSpot();
          sound.play('door');
        }
      };
      controls.onReset = () => game!.reset();
      controls.onRoute = toggleRoute;
      controls.onMap = () => showMap(true);
      controls.onCamera = () => setTurnView(!game!.turnView, true);
      game.showRoute = routeLine();
      (window as unknown as { game: Game }).game = game;
      party = new PartyUi({ game, homes: () => homes, toast, card: missionCard, cover, place: () => placeName, name: lastName, keepName, closed: partyClosed, save: () => save(), started: runOver, playRuns: inviteToRuns });
      (window as unknown as { party: PartyUi }).party = party;
      const p = party;
      // the depot and its orders board, in the panel of a home of the player's (`depotUi.ts`)
      const dep = new DepotUi({ game, toast,
        ready:()=>!!garage?.drivers().hired && (!companyClosed() || !!depot?.depot().depot),
        owned:()=>homes?.mine().homes ?? [],
        canMove:()=>!garage?.drivers().hires.some(h=>h.route.stock) && !company?.book.freight,
        spend:price=>!!homes?.spend(price),
        resume:()=>{if(menuOpen)setPause(false);}, quiet: () => !!secret || tutoring() || (!!rival && !game!.run.over), homeTown: () => homes?.homeTownAt() ?? null, stored: () => changed() });
      depot = dep;
      (window as unknown as { depot: DepotUi }).depot = dep;
      homes = new HomesUi({
        propertyTeam:()=>company?.book.team??0,
        depot: { draw: (h, panel) => dep.draw(h, panel), tag: () => dep.tag() },
        game,
        track: (h) => story?.followTenants(h),
        toast,
        later,
        save: () => save(),
        place: () => placeName,
        firstHome: welcomeHome,
        // (the haulage opening's trial: the player inherited a flat, so no word and no card about buying a first one)
        inherited: () => !!opening?.begun(),
        explainingFlat: () => opening?.running() ? 'wait' : flatTold ? 'told'
          : step === LAST_STEP && !BAKED && !storyQuiet() && !!game && !game.run.over && game.delivered <= 1 ? 'wait' : undefined,
        card: missionCard,
        openHomes: () => setPause(true, 'estate'),
        quiet: () => !!secret,
        blocked: offersBlocked,
        garage: () => !!garage?.here(),
        party: { can: (h) => !secret && p.can(h), label: (h) => p.label(h), tag: () => p.tag(), offer: (h) => p.offer(h) },
        kicker: (what) => story?.kicker(what),
        paidIn: () => story?.paidIn(),
        people: {
          note: (who, from, text, strip) => story?.note(who, from, text, strip),
          record: (text) => story?.record(text),
          officer: () => story?.officer() ?? '',
          names: () => story?.peopleNames() ?? [],
          contacts: () => story!.contacts,
        },
        // a dispute's tenants ring at the door; with another ring waiting, they ring once it is over
        doorbell: { tenants: (h) => void doorbell?.ring('tenants', h), holds: () => !!doorbell?.holds() },
        leaveRun,
      });
      (window as unknown as { homes: HomesUi }).homes = homes;
      // garages: not while a city is being guessed (their symbols would be on the map all the same, as the
      // stations' are), nor in the tour's first steps, where a panel would only be in the way
      garage = new GarageUi({
        game,
        toast,
        // nor during a run a friend sent: one of the garage's jobs would throw their challenge away
        quiet: () => !!secret || tutoring() || (!!rival && !game!.run.over),
        stored: () => changed(),
        card: missionCard,
        blocked: offersBlocked,
        budget: () => homes?.budget() ?? game!.cash,
        spend: (amount) => {
          if (homes) return homes.spend(amount);
          if (game!.cash < amount) return false;
          game!.cash -= amount;
          save();
          return true;
        },
        // garages are for sale once the pump's car has been brought back
        met: () => !!story?.played(),
        // hidden gems open by the level of driving skill, as the player reads it
        skillLevel: () => levelOf(game!.skill.save.total).level + 1,
        home: () => homes?.homeBeside() ?? null,
        // and that job can be begun at a garage too
        job: { open: () => !!story?.findOpen(), start: (at) => !!story?.findFrom(at) },
        // staff (`staff.ts`): drivers from the homes in the home town, on routes driven there
        homeTown: () => homes?.homeTownAt() ?? null,
        people: () => homes?.staffPeople() ?? [],
        // an order from the depot's board, driven: a line for a van (`depot.ts`)
        lineOf: (id) => dep.lineOf(id),
        chapterReady:companyOpen,
        depotId:()=>dep.depot().depot?.home,
        depotLevel:()=>dep.depot().depot?.level??1,
        canShip:(r,amount,units)=>dep.crewShip(r,amount,units),
        report: (event, hire, amount, units) => {
          company?.report(event, hire, amount, units);
          if (event === 'hire' && garage && !storyQuiet()) story?.record(T.shiftLog(hire.name, garage.routeName(hire.route)));
        },
      });
      (window as unknown as { garage: GarageUi }).garage = garage;
      // the repair at a pump (`pumpTrial.ts`): on with the haulage opening, in the live game too; a job on board
      // allows none there (`jobs` is a test word's, read on a preview and the dev server only).
      // With the switch off nothing is made. Quiet as the garage is; its own gates are in `pumpUi.ts`, and a
      // job on board is one of them, so `blocked` here is the screen alone, not `offersBlocked`
      // The haulage opening's trial switches the pumps on too: its fifth drive ends at one, where the first repair
      // is free (`free`, `freeUsed`), and after it every pump repairs at the price for as long as that switch is on
      if (PUMP_TRIAL.on || OPENING_TRIAL.on) {
        const g = garage;
        (window as unknown as { pump: PumpUi }).pump = new PumpUi({
          game,
          trial: { on: true, jobs: PUMP_TRIAL.jobs },
          free: () => !!opening?.repairDue(),
          freeUsed: () => opening?.repaired(),
          // (the opening's free repair waits for the button on its own card, `OpeningUi.askRepair`)
          freeAsk: (repair) => !!opening?.askRepair(repair),
          toast,
          // with the haulage opening's trial on, the pump's own card (the paid repair) is painted as the opening's
          // pump is; with `?try=pump` alone it is the card it was
          card: OPENING_TRIAL.on
            ? (...a) => {
                missionCard(...a);
                // (the painting is the uncle's van at the pump: any other car gets the plain band)
                openingLook(game!.car?.kind === 'van' ? 'pump' : 'repair');
              }
            : missionCard,
          quiet: () => !!secret || step >= 0 || (!!rival && !game!.run.over),
          blocked: () => screenBusy() || !!$('team-hud').querySelector('.team-sheet'),
          budget: () => homes?.budget() ?? game!.cash,
          spend: (amount) => {
            if (homes) return homes.spend(amount);
            if (game!.cash < amount) return false;
            game!.cash -= amount;
            save();
            return true;
          },
          customer: (car) => g.customerCar(car),
        });
      }
      // the haulage opening: made after the pump's screen, whose hold on a station's job card it wraps
      if (OPENING_TRIAL.on) {
        opening = new OpeningUi({
          game,
          trial: OPENING_TRIAL,
          card: missionCard,
          blocked: screenBusy,
          firstStep,
          name: lastName,
          touch: () => document.body.classList.contains('touch'),
          invalidate: invalidateBoxes,
          // "The Keys" at the van's handover (`films.ts`): its player shows it once a browser, or not at all
          // where films are switched off; the game stands still behind it and goes on when it ends or is skipped
          film: () => films.offer('keys'),
          before: chaptersGone,
          packages: () => homes?.packagesAgain(),
          // Home, the trial's own screen (`openingHome.ts`): the game waits behind it as behind a card
          hold: cover,
          home: homeShown,
          // "Drive a taxi" on Otto's card in Home: a fare begins as by the company's own "Pick up a passenger"
          taxi: () => rideOrLesson(),
          well: () => flash(T.afterWell, true),
          hint: () => street.tip(T.afterMore, T.afterMoreLine, () => showMap(true)),
          look: openingLook,
          ...openingPage(),
        });
        (window as unknown as { opening: OpeningUi }).opening = opening;
        game.events.push((e) => {
          if (e.kind !== 'delivered' || opening?.stage() !== 'done' || jobSince) return;
          jobSince = true;
          askWait = FEEDBACK_S;
        });
        game.ticks.push(askHow);
      }
      // the drivers' cars on their routes, paying for each trip (`crewUi.ts`)
      {
        const g = garage;
        const crew = new CrewUi({ game, toast, welcomeCab: teamTrial(), quiet: () => !!secret || tutoring() || (!!rival && !game!.run.over), staff: () => g.drivers(), kept: () => g.kept(), trip: (car) => g.trip(car) });
        (window as unknown as { crew: CrewUi }).crew = crew;
        company=new CompanyUi({game,garage:g,crew,depot:dep,homes,city:()=>placeName,changed,
          pickMap: chosen => {
            pickingLift = chosen;
            showMap(true);
            $('bigmap-note').textContent = T.teamMapTip;
          },
          record: text => story?.record(text),
          travel:(at,name)=>{setPause(false); save(); setScreen('start'); setMode('jobs'); void go({lat:at.lat,lon:at.lon},name);},
          ready:companyOpen,
          closed:companyClosed,
          available:()=>!storyQuiet() && step<0 && !!homes?.atHomeTown() && (companyDemo || !!story?.reached(11)),
          leave:()=>{setPause(false);openJobs(false);},toast});
        if(import.meta.env.VITE_PREVIEW) Object.assign(window,{company});
      }
      story = new StoryUi({
        game,
        homes: () => homes,
        // on a touch screen the lines take no taps, and the house button keeps leading to the real estate
        show: (el, ms, tap) => showEl(el, ms, document.body.classList.contains('touch') ? undefined : tap, false),
        openStory: () => setPause(true, 'story'),
        // a card, the menu, the map, the result, the tour: the messages wait
        blocked: () => offersBlocked() || tutoring(),
        introducing: () => teamTrial() || !$('street-call').hidden ||
          (!!company && !company.book.milestones.taxiShift && !!garage?.drivers().hires.some(h => h.route.fare)),
        quiet: () => storyQuiet() || chaptersGone(),
        goHome,
        closeMenu: () => setPause(false),
        stored: () => changed(),
        card: missionCard,
        garage: (back) => garage?.handOver(back) ?? null,
        leaveRun,
        doorHolds: () => !!doorbell?.holds(),
        // the lines and messages at the top, the place's name across the screen, a delivery's word in the middle
        saying: () => $('toasts').childElementCount > 0 || !$('arrive').hidden || !$('flash').hidden,
        fits: linesFit,
      });
      (window as unknown as { story: StoryUi }).story = story;
      doorbell = new DoorbellUi({
        game,
        homes: () => homes,
        party: () => party,
        story: () => story,
        toast,
        show: (el, ms) => showEl(el, ms, undefined, false),
        cover,
        blocked: offersBlocked,
        // not while a city is guessed, a friend's run or party from a link is played, or the tour is on
        quiet: () => storyQuiet() || tutoring(),
        runOver,
        save: () => save(),
        // the note on the open jobs after a run speaks of another mission than the bell's
        asideOff: () => openJobs(false),
      });
      (window as unknown as { doorbell: DoorbellUi }).doorbell = doorbell;
      // Christmas: the run's tree, presents and sled to a home, and the trees standing lit at homes until 6 January
      xmas = new ChristmasUi({ game, homes: () => homes, save: () => save(), tries: new URLSearchParams(location.search).get('try')?.split(',') ?? [] });
      (window as unknown as { xmas: ChristmasUi }).xmas = xmas;
      // a car to look for: the note on the open jobs goes, as there are none meanwhile
      {
        const g = game;
        g.ticks.push(() => {
          if (g.find && !$('openjobs').hidden) openJobs(false);
        });
      }
      // trophies: what happens in play, and now and then what the player has
      {
        const g = game;
        g.events.push((e) => {
          // a run a friend sent can have another number of deliveries
          const ids = earnedIn(e, g.run.of === RUN_JOBS, g.car?.kind ?? null);
          if (ids.length) trophies.give(ids);
        });
        let every = 0;
        g.ticks.push((dt) => {
          every -= dt;
          // Sample homes and progress must never earn or announce trophies on arrival.
          if (every > 0 || !homes || companyDemo) return;
          every = 1;
          const mine = homes.mine();
          const towns = homeTowns(mine.homes, mine.reno);
          trophies.check({
            car: !!g.car,
            delivered: g.delivered,
            homes: mine.homes.length,
            saved: mine.saved,
            building: mine.homes.some((h) => h.kind === 'building'),
            painted: mine.homes.some((h) => !!h.colour),
            towns: towns.length,
            rentPerDay: towns.reduce((n, t) => n + t.rent, 0),
            story: !!story?.done(11),
            partied: !!party?.thrown(),
            renovated: homes.renovatedOnce(),
            // from the home town: the first home's place
            fromHome: mine.homes[0] ? trophies.furthest(mine.homes[0].lat, mine.homes[0].lon) : 0,
          });
        });
      }
      // the first flat against the clock (`game/moveIn.ts`): ten minutes of play, shown under the cash
      {
        const g = game;
        let m = loadMoveIn();
        let keep = 0;
        g.ticks.push((dt) => {
          const el = $('movein');
          const savings = $('savings');
          const mine = homes?.mine();
          const hideSavings = !mine || mine.homes.length > 0 || storyQuiet() || !!opening?.begun() || !!BAKED;
          if (hideSavings !== savings.hidden) savings.hidden = hideSavings;
          if (!savings.hidden) {
            const price = mine?.reno?.price ?? FIXER_MIN;
            const balance = Math.max(0, Math.floor(g.cash));
            const bar = $('flat-bar') as HTMLProgressElement;
            if (bar.max !== price) bar.max = price;
            const amount = Math.min(price, balance);
            if (bar.value !== amount || !bar.hasAttribute('value')) bar.value = amount;
            put('flat-label', T.arrival.flat);
            put('flat-total', fmtMoney(balance) + ' / ' + fmtMoney(price));
          }
          if (!homes || m.end || storyQuiet() || opening?.begun()) {
            el.hidden = true;
            return;
          }
          // only in a city of the story, and only while it is played
          if (!playing || menuOpen || mapOpen) return;
          const [next, step] = stepMoveIn(m, dt, homes.mine().homes.length);
          m = next;
          keep -= dt;
          if (step !== 'on' || keep <= 0) {
            keep = 2;
            storeMoveIn(m);
          }
          if (step === 'made') {
            trophies.give(['movein']);
            toast(T.moveInMade(fmtTime(m.s)), 'good');
          } else if (step === 'missed') toast(T.moveInMissed, 'info');
          el.hidden = step !== 'on';
          if (step !== 'on') return;
          const clock = fmtTime(moveInLeft(m));
          put('movein', '◷ ' + clock);
        });
      }
      addonHost({ game, toast, api: 2 });
      // a tester's key was in play: say how it went
      void fullNote.then((n) => n && toast(n.text, n.kind));
    }
    guidance.reset();
    recovering = false;
    // the haulage opening's trial takes this place, unless it is a city to guess, a friend's run, party or
    // invitation, a Christmas wish or a sample: those keep their own start. From the drive home on, beside the van
    // (nor for a player from before who has not chosen the story: `game/returning.ts`)
    const who = returning();
    const opens = !!opening?.wanted({ other: !!who && !inStory(who), guess: dropping || !!secret, sent: !!sent, party: !!linkParty, invite: !!linkInvite || (asksChristmas(location.search) && !xmasStarted), demo: companyDemo || afterRun, baked: !!BAKED });
    await game.start(at, afterRun || (opens && opening!.inVan()) ? 'van' : 'sedan');
    // its places are laid out now, before the visit's way of playing is chosen: where the streets yield none
    // (a thin map) the visit is today's, with its run of three
    const opened = opens && opening!.lay();
    // a browser that finished the opening, the switch still on: the visit is Home's (`openingUi.ts`, the loop
    // after the opening) and begins in open play, as the opening's own does. A run of three, which a visit
    // without the tour begins with, kept Home from opening at the home. A rule of the trial, not a decision
    const homeVisit = !opened && !!opening?.homeVisit();
    chase.reset();
    // a new place: the story's visit begins again (its first seconds, its line)
    story?.arrived();
    // a place played, for the trophies of places; not one a Where am I? round put the player in
    if (!dropping) trophies.visit(at.lat, at.lon);
    // which city is played; not one a Where am I? round put the player in, nor the place "Where I am" found
    if (!BAKED && !dropping && !here) countCity(at);
    // Christmas: the first place of a visit begins with the Christmas run, the tree on the car beside the player,
    // whatever way of playing was chosen (the owner, 8 December: "Each player who starts the game again starts
    // automatically the Christmas's runs", new players too "for the time being until Christmas"). Not a city to
    // guess, nor a friend's run, party or birthday wish; a Christmas wish from a link is one, to the address in it
    const wish = linkInvite?.inv.kind === 'xmas' ? linkInvite.inv : null;
    const xmasNow = !opened && !homeVisit && !companyDemo && !dropping && !sent && !linkParty && (!linkInvite || !!wish) && (!xmasStarted || !!wish) && (!xmasByLink || !!wish) && startXmas(wish?.home ? { home: at } : {});
    if (wish && !xmasNow) {
      // a wish whose run cannot begin (opened after 26 December, or no home here a run can be laid out to): the
      // game as usual, under the wish's greeting, which says why no tree is on a car (`arrive`). Kept, the link
      // said a tree was on the car beside them, kept the story quiet all visit and stayed in the address for a reload
      linkInvite = null;
      wishLate = xmas?.season() ? 'nowhere' : 'over';
    }
    if (xmasNow) {
      xmasStarted = true;
      // a wish is played once: a reload is the game as usual
      if (wish) {
        linkInvite = null;
        partyClosed();
        // counted, as an invitation's: a wish opened, then its run finished (`runEnded`); nothing about who or where
        wishRun = game.run;
        if (!BAKED) countPlay('invite', 'xmas-opened');
      }
    }
    // a run a friend sent is a run, whatever the start screen is set to; a friend's party starts once the place is shown
    else if (linkParty || linkInvite) game.openPlay();
    // the opening is the visit's first place: no run of three, and no Christmas run after it in the same visit
    else if (opened || homeVisit) {
      game.openPlay();
      xmasStarted = true;
    }
    else if (sent || mode === 'run') startRun(sent?.course ?? null);
    else game.openPlay();
    rival = sent;
    if (teamTrial() && companyDemo && garage && !garage.drivers().hired) {
      const world = game.world;
      const ride = fareAt(world,game.pos(),game.delivered,
        (_,to) => !!world.needsRecentre(...world.proj.toLocal(to.lon,to.lat)), 'lift') ??
        fareAt(world,game.pos(),game.delivered);
      if (ride) garage.sampleShift(ride);
    }
    const known = name ?? nearCity(at);
    placeName = known ?? `${at.lat.toFixed(2)}, ${at.lon.toFixed(2)}`;
    placeKnown = !!known;
    // a link with nothing but coordinates: ask which town this is, for the sign and the board
    if (!known && !BAKED) {
      const here = game.world;
      void placeAt(at).then((town) => {
        if (!town || game?.world !== here || placeKnown) return;
        placeName = town;
        placeKnown = true;
        if (playing && !arrived) arrive();
      });
    }
    arrived = false;
    save(at);
    // the address would give a city to guess away
    if (!BAKED) history.replaceState(null, '', dropping ? withoutChallenge() : `${sent || linkParty || linkInvite ? location.search : withoutChallenge()}#${at.lat.toFixed(5)},${at.lon.toFixed(5)}`);
    $('btn-menu').blur();
    status.textContent = '';
    // little on the map here: say so, and let them choose
    const thin = game.world.thin && !dropping;
    $('thin').hidden = !thin;
    if (thin) {
      $<HTMLAnchorElement>('thin-map').href = `https://www.openstreetmap.org/#map=16/${at.lat.toFixed(5)}/${at.lon.toFixed(5)}`;
      $('btn-resume').hidden = true;
      // seen at once on any screen: the keyboard away, and the search field with the box under it at the top
      (document.activeElement as HTMLElement | null)?.blur();
      requestAnimationFrame(() => $('search').scrollIntoView({ block: 'start' }));
      return;
    }
    begin();
  } catch (err) {
    console.warn(err);
    // the friend's party waits for its place: a retry of the same place still brings it, any other place drops it
    status.className = 'status error';
    const none = err instanceof Error && err.message === 'no roads here';
    status.textContent = navigator.onLine === false ? T.offline : none ? T.noStreets : T.placeFailed;
    $('thin').hidden = true;
  } finally {
    busy = false;
    working(null);
  }
}

/** The name of the place across the screen as the game starts there; with a run someone sent, what there is to beat. */
function arrive(): void {
  arrived = true;
  $('arrive-place').textContent = secret ? T.whereAmI : placeName;
  $('arrive-line').textContent = secret
    ? guessRival
      ? T.guessRivalArrive(guessRival.name, guessRival.points, guessRival.seconds)
      : T.guessArrive
    : partyShown
    ? arriveLine(partyShown)
    : inviteShown
    ? inviteShown.kind === 'party'
      ? T.partyInviteArrive(inviteShown.from)
      : inviteShown.kind === 'xmas'
        ? wishLate
          ? T.xmasInviteLate(inviteShown.name, inviteShown.from, wishLate === 'over')
          : T.xmasInviteArrive(inviteShown.name, inviteShown.from)
        : T.inviteArrive(inviteShown.name)
    : rival
    ? T.runRivalArrive(rival.name, fmtMoney(rival.score), fmtTime(rival.seconds), rival.course.legs.length)
    : opening?.running()
    ? opening.arriveLine()
    : game?.run.over
      ? teamTrial() && companyDemo && garage?.drivers().hires[0] ? T.teamHello(garage.drivers().hires[0].name)
      : companyDemo ? crewTrial() && garage?.routes().some(r => r.fare) ? T.crewReturn : T.companyStart : vanDemo && game.delivered === 3 && !homes?.mine().homes.length ? T.vanStart : T.openJobsArrive
      : game?.xmas?.where
        ? T.xmasArrive(game.xmas.where, !!game.xmas.onCar)
        : T.runArrive(RUN_JOBS);
  const el = $('arrive');
  el.classList.toggle('sent', !!rival || !!partyShown || !!inviteShown || (!!secret && !!guessRival));
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  clearTimeout(arriveT);
  arriveT = window.setTimeout(() => (el.hidden = true), rival || partyShown || inviteShown || (secret && guessRival) ? 6000 : 3200);
}
let arriveT = 0;

/** The link's query without a sent run in it, for when the player goes on to something else. */
function withoutChallenge(): string {
  const q = new URLSearchParams(location.search);
  q.delete('c');
  q.delete('g');
  q.delete('p');
  q.delete('bday');
  q.delete('party');
  q.delete('bring');
  q.delete('from');
  q.delete('xmas');
  q.delete('home');
  const text = q.toString().replace(/=(?=&|$)/g, '');
  return location.pathname + (text ? `?${text}` : '');
}

function begin(): void {
  $('thin').hidden = true;
  setScreen('play');
  lineOver();
  if (placeKnown) arrive();
  // a friend's party from the link: its card, then the party. Not the tour of the deliveries, which says
  // nothing true of a party: a new player is told how to take a car once the party starts (`runOver`)
  if (linkParty && party) {
    const s = linkParty;
    linkParty = null;
    party.startSent(s);
    carHint = !coached();
    return;
  }
  // a birthday invitation from the link: its card, then the pizza run, at the address it is for
  if (linkInvite?.at && party && linkInvite.inv.kind !== 'xmas') {
    const { inv, at } = linkInvite;
    linkInvite = null;
    if (party.startInvite(inv, at)) {
      carHint = !coached();
      return;
    }
  }
  if (rival && coached()) return;
  if (secret) {
    // someone who came by a friend's link may never have played: say how to get going, once the sign has been read
    setTimeout(() => playing && secret && !game?.car && toast(document.body.classList.contains('touch') ? T.walkTouch : T.walkKeys, 'info'), guessRival ? 6200 : 3400);
    return;
  }
  // the haulage opening's trial: its places were laid out as the place was loaded (`lay`), and it leads from
  // here. Where none could be (a thin map), the visit is today's
  if (opening?.running() && opening.begin()) return;
  // open jobs from the start: say where they are, once the place's name has been read
  if (game?.run.over && coached()) {
    if (companyDemo || vanDemo) return;
    const here = game.world;
    setTimeout(() => {
      if (playing && game?.world === here && game.run.over && !game.order && !game.job && !game.heat &&
          !game.held && !mapOpen && !menuOpen && !game.party && !game.find) openJobs(true);
    }, 3600);
    return;
  }
  // at Christmas the car beside them has the tree on its roof: that one
  const touch = document.body.classList.contains('touch');
  if (coached()) toast(game?.xmas?.onCar && !game.job ? (touch ? T.xmasGetInTouch : T.xmasGetInKeys) : touch ? T.walkTouch : T.walkKeys, 'info');
  // (a browser that began the haulage opening's trial gets no tour while that switch is on: the opening does
  // not write that the tour was had)
  else if (step < 0 && !opening?.begun()) {
    step = 0;
    // The scene is drawn before the tutorial DOM. Arm the ring now so the
    // renderer can show it on the very frame that finishes the descent.
    if (game) game.markStart = true;
  }
}

// ------------------------------------------------------------------ where am I?

/** the city being guessed: its name is kept off the screen until it is picked */
let secret: Round | null = null;
/** a city to guess is being loaded */
let dropping = false;
/** All unsolicited offers defer to the same active task or recovery decision. */
function screenBusy(): boolean {
  return !playing || menuOpen || mapOpen || welcoming || guessing || !$('result').hidden || results.pending || !$('thin').hidden;
}
function offersBlocked(): boolean {
  return !!game?.offersPaused || screenBusy() || !!$('team-hud').querySelector('.team-sheet') || !!opening?.running();
}

/** the card with the four names is up and the game waits behind it */
let guessing = false;

/** The first home is bought: a card says what it brings, and that the game can now be saved online. The game waits. */
let welcoming = false;
function welcomeHome(what: string, rent: string, worn: boolean): void {
  if (!secret) radio.report('home');
  $('key-note').replaceChildren(message('agent', story!.contacts.agent, T.arrival.keys));
  openSaving();
  welcoming = true;
  controls.enabled = false;
  if (game) game.held = true;
  $('firsthome-next').hidden = !worn;
  $('firsthome-what').textContent = worn
    ? T.firstHomeWorn(what, rent)
    : T.firstHomeRent(what, rent);
  const saving = saveConfirmed();
  $('firsthome-save').textContent = saving
    ? savePending() ? T.cloudPending : T.firstHomeSaved(savedName() ?? '')
    : T.firstHomeCanSave;
  $('btn-firsthome-save').hidden = saving || !savingOpen;
  $('firsthome-save').hidden = !savingOpen;
  if (chaptersGone()) $('btn-firsthome-go').textContent = T.continueJobs;
  $('firsthome').hidden = false;
}
/** A card over the game that waits for a yes or a no (the homes' mission). */
let missionAnswer: ((yes: boolean) => void) | null = null;
function missionCard(title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker: string = T.missionKicker, later = ''): void {
  welcoming = true;
  $('mission-kicker').textContent = kicker;
  $('mission').dataset.kind = kicker === T.party || kicker === T.invitation || kicker === T.birthdayWish ? 'party' : '';
  controls.enabled = false;
  // the game waits while the card is read: a package's clock too
  if (game) game.held = true;
  const note = $('contact-note');
  const offer = title === T.firstHomeMission;
  note.hidden = !offer && title !== T.repairMission;
  if (!note.hidden) note.replaceChildren(message('agent', story!.contacts.agent, offer ? T.arrival.offer : T.goal3Repair));
  $('mission-title').textContent = title;
  $('work-terms').hidden = true;
  $('mission').removeAttribute('data-contact');
  // (the haulage opening's trial paints its own cards by this attribute, `openingLook`: a card of today's game
  // shown later in the same visit is never painted. With the switch off the attribute is never there)
  $('mission').removeAttribute('data-opening');
  const fact = document.getElementById('opening-fact');
  if (fact) fact.hidden = true;
  $('mission-text').textContent = text;
  $('btn-mission-yes').textContent = yes;
  $('btn-mission-no').textContent = no;
  $('btn-mission-no').hidden = !no;
  // a third button, which answers nothing: the card comes again another time
  $('btn-mission-later').textContent = later;
  $('btn-mission-later').hidden = !later;
  missionAnswer = answer;
  $('mission').hidden = false;
}
function closeMission(yes: boolean | null): void {
  $('mission').hidden = true;
  welcoming = false;
  if (game) game.held = false;
  controls.enabled = playing && !paused;
  before = 0;
  const answer = missionAnswer;
  missionAnswer = null;
  if (yes !== null) answer?.(yes);
}
/**
 * The card just shown gets a painting of the haulage opening's trial (`openingUi.ts`, `OpeningLook`; the pump's
 * card: `pump`). Called by the trial's own hosts only, right after `missionCard`, which takes the mark off again
 * as the next card opens. The look only (`styles.css`, `body.haulage #mission[data-opening]`).
 */
function openingLook(which: string, facts?: OpeningFact[]): void {
  if (!OPENING_TRIAL.on) return;
  $('mission').dataset.opening = which;
  // the facts under the line (the free repair: the van's condition with its bar, the price struck out and "On
  // the house"), a row each. The element is made the first time a card has any, so with the switch off the
  // page never holds it; a card without one hides it
  let box = document.getElementById('opening-fact');
  if (!box && facts?.length) {
    box = document.createElement('div');
    box.id = 'opening-fact';
    $('mission-text').after(box);
  }
  if (!box) return;
  box.hidden = !facts?.length;
  box.replaceChildren(...(facts ?? []).flatMap((f) => {
    const row = document.createElement('p');
    const [label, struck, now] = [document.createElement('span'), document.createElement('s'), document.createElement('b')];
    label.textContent = f.label;
    struck.textContent = f.struck ?? '';
    struck.hidden = !f.struck;
    now.textContent = f.now;
    row.append(label, struck, now);
    if (f.bar === undefined) return [row];
    const bar = document.createElement('i');
    bar.className = 'bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.append(document.createElement('i'));
    (bar.firstChild as HTMLElement).style.width = `${f.bar}%`;
    return [row, bar];
  }));
}
$('btn-mission-yes').addEventListener('click', () => closeMission(true));
$('btn-mission-no').addEventListener('click', () => closeMission(false));
$('btn-mission-later').addEventListener('click', () => closeMission(null));
/** The game waits behind a card of its own (a party's end), or goes on. */
function cover(on: boolean): void {
  welcoming = on;
  if (game) game.held = on;
  controls.enabled = playing && !paused && !on;
  before = 0;
}
/** a new player came by a party's link: how to take a car is said as the party starts */
let carHint = false;
/**
 * A way was asked for in the menu while a run of three is on (the Story tab, a home in the list, the bank): the run
 * is put down for it, as the doorbell's tap puts it down. One mission at a time (the owner, 6 December 2026: "Only
 * one mission a time meaning only one gps a time is necessary"): on a run, the arrow is the run's.
 */
function leaveRun(): void {
  if (!game || game.run.over) return;
  game.openPlay();
  runOver();
  toast(T.runLeft, 'info', 5000);
}
/** A party has started: a run a friend sent is over, and leaves the address, so a reload does not bring it back. */
function runOver(): void {
  rival = null;
  if (carHint) {
    carHint = false;
    setTimeout(() => playing && !game?.car && toast(document.body.classList.contains('touch') ? T.walkTouch : T.walkKeys, 'info'), 600);
  }
  if (BAKED || !new URLSearchParams(location.search).has('c')) return;
  const q = new URLSearchParams(location.search);
  q.delete('c');
  const text = q.toString().replace(/=(?=&|$)/g, '');
  history.replaceState(null, '', location.pathname + (text ? `?${text}` : '') + location.hash);
}
/** An invitation from a link is over: on into the game as usual, a run of three deliveries where it was. */
function inviteToRuns(): void {
  if (!game?.world) return;
  inviteShown = null;
  setMode('run');
  openJobs(false);
  startRun();
  toast(runToast(), 'info');
}
/** A party is over and its card closed: a friend's party leaves the address, so a reload is not the party again. */
function partyClosed(): void {
  if (!BAKED && ['p', 'bday', 'party', 'xmas'].some((k) => new URLSearchParams(location.search).has(k))) history.replaceState(null, '', withoutChallenge() + location.hash);
}
function closeWelcome(): void {
  $('firsthome').hidden = true;
  if ($('firsthome-online').contains($('account'))) $('account-slot').append($('account'));
  $('firsthome-info').hidden = false;
  welcoming = false;
  if (game) game.held = false;
  controls.enabled = playing && !paused;
  before = 0;
}
$('btn-firsthome-go').addEventListener('click', closeWelcome);
$('btn-firsthome-save').addEventListener('click', () => {
  // Keep the welcome pause and the current city. Reuse the same form and pending request as the menu.
  save();
  $('firsthome-info').hidden = true;
  $('btn-firsthome-save').hidden = true;
  $('firsthome-online').append($('account'));
  $('firsthome-body').scrollTop = 0;
  if (!document.body.classList.contains('touch')) $('account').querySelector<HTMLInputElement>('#cloud-form input:enabled')?.focus();
});
/** how long the player has looked around (s), and the wrong names picked */
let lookedS = 0;
let wrongPicks = 0;
const wrongNames = new Set<string>();
/** the guess someone sent that is being played: theirs is the one to beat */
let guessRival: SentGuess | null = null;
/** the city just guessed, to send on */
let justGuessed: SentGuess | null = null;
/** this visit: cities guessed and the points they made */
const tally = { cities: 0, points: 0 };

function endGuess(): void {
  secret = null;
  guessing = false;
  minimap.secret = bigmap.secret = false;
  document.body.classList.remove('secret');
  $('btn-guess').hidden = true;
  $('guess').hidden = true;
}

/** Put the player down in a city they are not told; one that doesn't load or has little on the map is passed over. */
async function drop(sent: SentGuess | null = null): Promise<void> {
  if (busy) return;
  const failed: string[] = [];
  guessRival = sent;
  if (sent) setMode('guess');
  for (let tries = 0; tries < (sent ? 1 : 4); tries++) {
    const round = sent?.round ?? newRound(failed);
    dropping = true;
    secret = round;
    lookedS = 0;
    wrongPicks = 0;
    wrongNames.clear();
    try {
      await go(round.at);
    } finally {
      dropping = false;
    }
    if (playing && game?.world && (sent || !game.world.thin)) {
      played(round.city);
      if (!BAKED) countPlay('guess');
      minimap.secret = bigmap.secret = true;
      document.body.classList.add('secret');
      $('btn-guess').hidden = false;
      // it is a button: it says so by moving a little, while the sign is up and just after
      $('btn-guess').classList.remove('nudge');
      void $('btn-guess').offsetWidth;
      $('btn-guess').classList.add('nudge');
      status.textContent = '';
      return;
    }
    failed.push(round.city);
    setScreen('start');
  }
  endGuess();
  guessRival = null;
  status.className = 'status error';
  status.textContent = navigator.onLine === false ? T.offline : sent ? T.linkCityFailed : T.noCity;
}

function tallyLine(): string {
  return tally.cities ? T.tally(tally.cities, tally.points) : '';
}

/** The four names, to pick one. The game and the points wait while they are up. */
function askGuess(): void {
  if (!secret || !playing || mapOpen || paused) return;
  guessing = true;
  controls.enabled = false;
  $('guess-title').textContent = T.whichCity;
  $('guess-score').textContent = T.points(points(lookedS, wrongPicks));
  $('guess-line').textContent = T.guessRules(guessRival ? guessRival.name : null, guessRival?.points ?? 0);
  $('guess-after').hidden = true;
  $('guess-before').hidden = false;
  $('guess-tally').textContent = tallyLine();
  const box = $('guess-options');
  box.replaceChildren();
  for (const name of secret.options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.disabled = wrongNames.has(name);
    b.classList.toggle('wrong', b.disabled);
    b.addEventListener('click', () => pick(name, b));
    box.append(b);
  }
  $('guess').hidden = false;
}

function pick(name: string, b: HTMLButtonElement): void {
  const round = secret;
  if (!round || b.disabled) return;
  const buttons = [...$('guess-options').querySelectorAll('button')];
  if (name !== round.city) {
    wrongPicks++;
    wrongNames.add(name);
    b.disabled = true;
    b.classList.add('wrong');
    sound.play('late');
    // one name left: that is no guess any more
    const open = buttons.filter((o) => !o.disabled);
    if (open.length > 1) {
      $('guess-score').textContent = T.points(points(lookedS, wrongPicks));
      $('guess-line').textContent = T.guessNot(name);
      return;
    }
  }
  const got = name === round.city ? points(lookedS, wrongPicks) : 0;
  if (name === round.city) trophies.give(got >= SIGHT_POINTS ? ['guessed', 'sight'] : ['guessed']);
  for (const o of buttons) {
    o.disabled = true;
    if (o.textContent === round.city) o.classList.add('right');
  }
  if (got) sound.play('run');
  tally.cities++;
  tally.points += got;
  // the name is out: the town is a town like any other from here on
  secret = null;
  minimap.secret = bigmap.secret = false;
  document.body.classList.remove('secret');
  $('btn-guess').hidden = true;
  placeName = round.city;
  placeKnown = true;
  if (!BAKED) history.replaceState(null, '', `${withoutChallenge()}#${round.at.lat.toFixed(5)},${round.at.lon.toFixed(5)}`);
  $('guess-title').textContent = got ? T.guessRight(round.city) : T.guessWas(round.city);
  $('guess-score').textContent = got ? T.points(got) : T.noPoints;
  const s = Math.round(lookedS);
  $('guess-line').textContent = got ? T.guessAfter(s, wrongPicks) : T.guessOut;
  $('guess-tally').textContent = tallyLine();
  justGuessed = { name: '', points: got, seconds: s, wrong: wrongPicks, round };
  const theirs = guessRival;
  const who = theirs?.name || T.yourFriend;
  $('guess-rival').hidden = !theirs;
  if (theirs) $('guess-rival').textContent = got > theirs.points ? T.guessBeat(who, theirs.points, theirs.seconds) : got === theirs.points ? T.guessLevel(who, theirs.points) : T.guessBehind(who, theirs.points, theirs.seconds);
  $('btn-guess-send').textContent = theirs ? T.guessSendBack(who) : T.guessSend;
  $('guess-note').textContent = T.guessNote;
  $('guess-link').hidden = true;
  $<HTMLInputElement>('guess-name').value = lastName();
  guessRival = null;
  $('guess-before').hidden = true;
  $('guess-after').hidden = false;
}

function closeGuess(): void {
  guessing = false;
  $('guess').hidden = true;
  controls.enabled = playing;
  before = 0;
}
$('btn-guess').addEventListener('click', () => {
  askGuess();
  $('btn-guess').blur();
});
$('btn-guess-back').addEventListener('click', closeGuess);
$('btn-guess-send').addEventListener('click', async () => {
  if (!justGuessed) return;
  const g = { ...justGuessed, name: $<HTMLInputElement>('guess-name').value.trim().slice(0, 16) };
  const code = packGuess(g);
  countMade(code, g.round.at);
  // no place after the #: it would give the city away
  const url = `${linkHome(location)}?g=${code}`;
  const text = T.guessShare(g.points, g.seconds);
  const theirs = T.guessTheirs;
  const box = $<HTMLInputElement>('guess-link');
  box.value = url;
  box.hidden = false;
  const note = $('guess-note');
  try {
    // a phone offers its own list of apps to send with
    if (document.body.classList.contains('touch') && navigator.share) {
      await navigator.share({ text, url });
      note.textContent = theirs;
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    note.textContent = T.linkCopied(theirs);
  } catch {
    box.select();
    note.textContent = T.copyLink(theirs);
  }
});
$('guess-link').addEventListener('focus', (e) => (e.target as HTMLInputElement).select());
$('btn-guess-stay').addEventListener('click', () => {
  closeGuess();
  toast(T.openJobsToast, 'info');
});
$('btn-guess-next').addEventListener('click', () => {
  closeGuess();
  save();
  setScreen('start');
  void drop();
});

// ------------------------------------------------------------------ first-time tour

const COACHED = '3da-coached';
function coached(): boolean {
  try {
    return localStorage.getItem(COACHED) === '1';
  } catch {
    return true;
  }
}

/**
 * The start screen on a first visit (the tour not finished): one yellow button, "Play in Berlin", and the
 * ways to play folded away under "Other ways to play", a run of three until another is picked. Search, the
 * other cities and "Where I am" stay. Once the tour is done the start screen is the full one again.
 */
function firstLook(): void {
  const first = !BAKED && !coached();
  const more = $('btn-modes');
  more.hidden = !first;
  $('modes').hidden = first && more.getAttribute('aria-expanded') !== 'true';
  const city = $('places').querySelector<HTMLElement>('[data-first]');
  if (!city) return;
  city.classList.toggle('primary', first);
  city.textContent = first ? T.playIn(city.dataset.first!) : city.dataset.first!;
}

/**
 * The tour's steps: what to say (keys, touch). What the player must have done to move on is in `tourSteps.ts`:
 * got into a car, a package on board, the first delivery made.
 */
const TOUR: Array<{ keys: string; touch: string }> = [
  { keys: T.tourGetInKeys, touch: T.tourGetInTouch },
  { keys: T.tourDriveKeys, touch: T.tourDriveTouch },
  { keys: T.tourDeliverKeys, touch: T.tourDeliverTouch },
  { keys: T.tourPolice(RUN_JOBS), touch: T.tourPolice(RUN_JOBS) },
];
/** which step of the tour is showing; -1: none */
let step = -1;
let tourOutcome: JobOutcome | undefined;
const guidance = new Guidance();
/** The courier's line about the flat has been on the tour's card: the homes' own hint is not said again. */
let flatTold = false;
let recovering = false;
/** seconds since the last step was reached */
let lastFor = 0;
/**
 * The last card comes this long after the first delivery (s): the delivery's own line and the money are read
 * first. Until 13 December 2026 it came in the same moment, one of five texts within a second.
 */
const LAST_AFTER = 3.5;
/** and stays up this long (s) */
const LAST_FOR = 14;
/** seconds with no package anywhere to point at */
let noTarget = 0;
/**
 * What of the tour has been counted on this page, each once: '1' a city loaded, '2' in a car, '3' a package on
 * board, '4' the first delivery, and 'late', the first package lost to its clock before any delivery (`linkCount.ts`).
 */
const toured = new Set<string>();
function countTour(what: string): void {
  if (toured.has(what)) return;
  toured.add(what);
  if (!BAKED) countPlay('tour', what);
}
/**
 * The step the player is at now, from the one they were at (`tourSteps.ts`), each step passed on the way counted.
 * At Christmas the tree is on board the moment the player is in the car: both steps are passed at once, and both
 * are counted (before, only the one whose card showed was: from 8 December 2026 nobody "got into a car").
 */
function tourOn(from: number, h: Hud): number {
  const outcome = tourOutcome;
  tourOutcome = undefined;
  const m = tourMove(from, { inCar: h.carHp !== null, job: h.job !== null, outcome });
  if (outcome && outcome !== 'delivered' && outcome !== 'late') countTour(outcome);
  for (const n of m.reached) countTour(String(n + 1));
  if (m.late) countTour('late');
  return m.step;
}
/**
 * The tour was skipped: the step the player was at, counted on from there without cards, up to the first delivery;
 * -1: nothing to count. Before, nothing was counted after a skip, so how far those players came could not be seen.
 */
let afterSkip = -1;

/** The tour's first step is on the screen: the starting car is ringed and the Get in button pulses. */
function firstStep(on: boolean): void {
  if (game) game.markStart = on;
  $('btn-action').classList.toggle('pulse', on);
}

function endTour(): void {
  step = -1;
  firstStep(false);
  hideDrive();
  guidance.reset();
  $('coach').hidden = true;
  try {
    localStorage.setItem(COACHED, '1');
  } catch {
    /* it will show again next time */
  }
}

/** Hides the steering marks only. The lesson's progress stays: a moment on foot does not start it over
 * (it is reset when the step changes and when the tour ends). */
function hideDrive(): void {
  $('drive-car').hidden = $('drive-demo').hidden = true;
}

/** Keep the body of the car visible. The moving thumb is only an example.
 * The existing pad still receives the gesture anywhere on the left. */
function showDrive(h: Hud, demo: boolean): void {
  const car = game?.firstDriveCar(innerWidth, innerHeight);
  const mark = $('drive-car');
  const pad = $('drive-demo');
  mark.hidden = !car;
  if (car) {
    const size = Math.max(40, car.length + 20);
    mark.style.transform = `translate(${car.x}px,${car.y}px) rotate(${car.heading}rad) scale(${size / 60})`;
    mark.classList.toggle('moving', h.kmh > 5);
  }
  const spot = demo && car && $('stick').hidden && h.target
    ? dragSpot(innerWidth, innerHeight, hudBoxes()) : null;
  pad.hidden = !spot;
  if (spot && car) {
    const angle = dragAngle(h.target?.way ?? null, car.heading, innerWidth, innerHeight);
    pad.style.transform = `translate(${spot.x}px,${spot.y}px) rotate(${angle}rad) scale(${spot.size / 100})`;
  }
}

function tour(h: Hud, dt: number): void {
  if (game) game.showRecipient = step >= 0 && !BAKED && !storyQuiet();
  if (step < 0) {
    if (afterSkip >= 0 && game?.landed) {
      afterSkip = tourOn(afterSkip, h);
      if (afterSkip >= LAST_STEP) afterSkip = -1;
    }
    return;
  }
  // a city loaded: counted at the first frame of play, as it always was
  countTour('1');
  const local = !BAKED && !storyQuiet();
  if (local && game?.newcomer) journey.start();
  // the first card waits for the camera to come down: from 1,100 m up "the car beside you" can't be seen.
  // Nor does a step count before then, so "in a car" is someone who stayed through the load and the descent.
  if (step === 0 && !game?.landed) {
    $('coach').hidden = true;
    hideDrive();
    return;
  }
  // on to the step the player is at (a package that ran out of time: back to fetching one), each one counted when
  // it is reached, as always: the last one with the first delivery, not when its card comes
  if (tourOutcome === 'late') recovering = true;
  const before = step;
  step = tourOn(step, h);
  if (step !== before) guidance.reset(before === 1 && step === 2);
  if (step === 2 && before !== 2 && recovering && local) journey.mark('retry');
  const last = step === LAST_STEP;
  // The replacement car comes first, even during the handoff to the second job.
  if (game?.atRecovery && !game.car) {
    firstStep(false);
    hideDrive();
    $('coach').hidden = true;
    return;
  }
  // a place with hardly a street to drive on has no deliveries: say so and stop
  noTarget = step === 1 && !h.target && !h.job ? noTarget + dt : 0;
  if (noTarget > 12) {
    toast(T.tourNoDeliveries, 'info');
    return endTour();
  }
  if (last) {
    lastFor = deliveryCardTime(before, lastFor, h.heat, dt);
    if (lastFor > LAST_AFTER + LAST_FOR || (local && game && game.delivered >= 2)) return endTour();
  }
  if (last && lastFor < LAST_AFTER && !(local && game?.delivered === 1 && !game.run.over)) {
    firstStep(false);
    hideDrive();
    $('coach').hidden = true;
    return;
  }
  $('coach').hidden = h.heat > 0;
  const who = last && lastFor >= LAST_AFTER ? 'courier' : 'recipient';
  const narrative = local && !!game && !game.run.over && game.delivered <= (last ? 1 : 0);
  const touch = document.body.classList.contains('touch');
  firstStep(step === 0);
  // out of the car in the middle of it all: the next thing is to get back into one
  const onFoot = h.carHp === null && step > 0 && !last;
  // walked off from the car at the first step, out of its reach (the Get in button is gone): how to walk back
  const away = step === 0 && h.carHp === null && h.hint !== T.hintGetIn && h.hint !== T.hintTakeCar;
  // at Christmas the first thing fetched is the tree, and it goes on the roof
  // at Christmas with the tree on the car from the start: get into that car, and it is on board at once
  const onCar = !!game?.xmas?.onCar && !game.job && step <= 1;
  const xmasStep = onCar
    ? { keys: T.tourXmasGetInKeys, touch: T.tourXmasGetInTouch }
    : game?.xmas && (step === 1 || step === 2)
      ? step === 1
        ? { keys: T.tourXmasDriveKeys, touch: T.tourXmasDriveTouch }
        : { keys: T.tourXmasDeliverKeys, touch: T.tourXmasDeliverTouch }
      : null;
  const said = xmasStep ?? TOUR[step];
  const text = away ? (touch ? T.tourWalkBackTouch : T.tourWalkBackKeys) : onFoot ? (touch ? T.tourOnFootTouch : T.tourOnFootKeys) : touch ? said.touch : said.keys;
  const f = T.firstDrive;
  const title = onFoot || step === 0 ? T.actGetIn : step === 1 ? f.collect : step === 2 ? f.deliver : who === 'recipient' ? T.delivered : f.next;
  const phase = !narrative ? '' : step === 1 && !onFoot ? 'pickup' : last ? 'done' : 'drive';
  const coach = $('coach');
  if (coach.dataset.phase !== phase) {
    coach.dataset.phase = phase;
    invalidateBoxes();
  }
  put('coach-n', narrative ? portrait(who) + story!.contacts[who] + ' · ' + title : T.tourStep(step + 1, TOUR.length));
  let body = text;
  const driving = narrative && !onFoot && (step === 1 || step === 2);
  let demo = false;
  if (driving && game && h.carHp && h.target) {
    const speed = game.speed();
    const active = game.held || document.hidden ? 0 : Math.min(dt, .25);
    const metres = h.target.road ?? h.target.metres;
    const cue = guidance.tick(active, speed, metres);
    const teach = guidance.teach;
    // Keep the existing analytics definition: movement with a load during the tour.
    if (step === 2) {
      if (speed > 1 && !game.held) journey.mark('moving');
      if (cue) journey.mark(cue);
    }
    demo = touch && teach && !game.held;
    const line = game.showRoute && h.target.way && metres > 32;
    if (cue === 'map') body = T.arrival.map;
    else if (teach) body = touch ? f.drag : f.driveKeys;
    else if (step === 1) body = recovering ? T.arrival.retry : line ? f.collectLine : f.collectRing;
    else body = metres <= 32 ? f.close : line ? f.deliverLine : f.deliverRing;
  } else if (narrative && last) {
    body = who === 'recipient' ? T.arrival.thanks(story!.contacts.courier)
      : h.job ? T.arrival.work(story!.contacts.agent) : f.nextLoad(story!.contacts.agent);
    // both of the courier's lines say a flat comes after the next delivery
    if (who === 'courier' && !$('coach').hidden) flatTold = true;
  }
  put('coach-text', body);
  if (driving) showDrive(h, demo && !h.heat);
  else hideDrive();
  put('coach-skip', last ? T.gotIt : performance.now() < skipAsked ? T.skipTourSure : T.skipTour);
}
/**
 * On a touch screen the tour's card lies where the thumb that steers comes down, and one touch on "Skip the tour"
 * ended the tour for good. There a first tap only asks ("Skip? Tap again"), and a second within this time skips.
 * With a mouse it is one click, as it was.
 */
const SKIP_ASK_MS = 4000;
/** until when (`performance.now()`) a second tap skips the tour */
let skipAsked = 0;
$('coach-skip').addEventListener('click', () => {
  const skipping = step >= 0 && step < LAST_STEP;
  if (skipping && document.body.classList.contains('touch') && performance.now() >= skipAsked) {
    skipAsked = performance.now() + SKIP_ASK_MS;
    // said at once, whatever the picture's pace; `tour` puts the link back when the time is up
    put('coach-skip', T.skipTourSure);
    return;
  }
  skipAsked = 0;
  // the last step's button says "Got it": that is the end of the tour, not a skip
  // (with the step it happened at: 'skip1' before getting in, 'skip2' before a package, 'skip3' before the delivery)
  if (skipping && !BAKED) countPlay('tour', `skip${step + 1}`);
  // what the player goes on to do is still counted (`afterSkip`)
  afterSkip = skipping ? step : -1;
  endTour();
});
// the page left while the first step's card was up: someone who landed and did not get into the car
let leftCounted = false;
function leftAtFirstStep(): void {
  if (leftCounted || BAKED || step !== 0 || $('coach').hidden) return;
  leftCounted = true;
  countPlay('tour', 'left1');
}
addEventListener('pagehide', leftAtFirstStep);
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && leftAtFirstStep());

/** "52.5, 13.4" typed straight in. */
function parseLatLon(q: string): LngLat | null {
  const m = q.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lon = Number(m[2]);
  return Math.abs(lat) <= 85 && Math.abs(lon) <= 180 ? { lat, lon } : null;
}

async function search(q: string): Promise<void> {
  const typed = parseLatLon(q);
  if (typed) return go(typed);
  if (busy) return;
  busy = true;
  status.className = 'status';
  status.textContent = '';
  working(T.searching);
  const found = await findPlace(q);
  busy = false;
  if (found === 'none' || found === 'silent') {
    working(null);
    status.className = 'status error';
    status.textContent = found === 'none' ? T.searchNone : T.searchSilent;
    return;
  }
  await go(found.at, found.name);
}

// ------------------------------------------------------------------ scoreboard

/** the run that has just ended, while its result is on screen */
let fresh: Score | null = null;
/** where that run went, to send to someone */
let freshCourse: Course | null = null;

function drawBoard(): void {
  // runs of another length (five, before runs were three) don't compare
  const list = scores().filter((s) => (s.jobs ?? 5) === RUN_JOBS || s.at === fresh?.at).slice(0, 10);
  const board = $('board');
  board.replaceChildren();
  $('board-empty').hidden = list.length > 0;
  for (const s of list) {
    const li = document.createElement('li');
    if (fresh && s.at === fresh.at) li.className = 'mine';
    const who = document.createElement('span');
    who.textContent = s.name || T.noName;
    if (!s.name) who.className = 'anon';
    const where = document.createElement('small');
    where.textContent = `${s.place} · ${fmtTime(s.seconds)}`;
    const what = document.createElement('b');
    what.textContent = fmtMoney(s.score);
    li.append(who, where, what);
    board.append(li);
  }
}

/** The first time this run sent has been beaten here: kept, so playing the same link again pays no more skill. */
function firstWin(code: string): boolean {
  const KEY = '3da-beaten';
  try {
    const had = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    const list = Array.isArray(had) ? had.filter((c): c is string => typeof c === 'string') : [];
    if (list.includes(code)) return false;
    localStorage.setItem(KEY, JSON.stringify([...list, code].slice(-100)));
  } catch {
    /* no storage: it pays this once anyway */
  }
  return true;
}

/** Show the scoreboard over whatever is on screen; with a run that has just ended, its result too. */
function showBoard(run: Score | null): void {
  fresh = run;
  $('result-home').hidden = true;
  const won = !!run && !!rival && beats(run, rival);
  const them = rival?.name || T.runSent;
  // a Christmas run's end: Merry Christmas
  const xmasRun = !!run && !!freshCourse?.legs.some((l) => l.gift);
  $('result-title').textContent = !run ? T.scoreboard : !rival ? (xmasRun ? T.xmasComplete : T.runComplete) : won ? T.runBeat(rival.name) : T.runBehind(them);
  // and a Christmas wish to send on (the owner, 8 December: "the player gets a send merry Christmas to... as an
  // invite link"), before the run's own link
  $('btn-xmas-wish').hidden = !xmasRun || !!BAKED;
  $('btn-challenge').classList.toggle('primary', !xmasRun);
  $('result-run').hidden = !run;
  if (run) {
    $('result-score').textContent = fmtMoney(run.score);
    // If scores tie, show the fractions that decide the winner.
    const clock = rival && run.score === rival.score ? finishTime : fmtTime;
    $('result-line').textContent = T.runLine(run.jobs ?? RUN_JOBS, clock(run.seconds), run.place);
    $('result-rival').hidden = !rival;
    if (rival) $('result-rival').textContent = T.runRival(them, fmtMoney(rival.score), clock(rival.seconds));
    const can = !!freshCourse && freshCourse.legs.length === (run.jobs ?? RUN_JOBS) && !BAKED;
    $('challenge').hidden = !can;
    $('btn-challenge').textContent = rival ? T.runSendBack(rival.name) : T.challenge;
    $('challenge-link').hidden = true;
    $('challenge-note').textContent = T.runNote(run.jobs ?? RUN_JOBS);
    $('result-form').hidden = false;
    $<HTMLInputElement>('result-name').value = lastName();
  }
  $('btn-newrun').hidden = !game?.world;
  // after a run, the story goes on where it is open: the way out of the result says so (not on a friend's run)
  const storyOn = !!run && !rival && !storyQuiet() && !chaptersGone() && !!story && story.open >= 1 && story.open <= BUILT;
  $('btn-close').textContent = document.body.dataset.screen !== 'play' ? T.close : run ? (storyOn ? T.continueStory : T.continueJobs) : T.keepDriving;
  $('btn-close').classList.toggle('primary', storyOn);
  $('next-fare').hidden=!run || !!rival || !company || !!secret || !!BAKED;
  $('next-fare').textContent=T.nextRide;
  drawBoard();
  $('result').hidden = false;
  playing = false;
  controls.enabled = false;
  // the result of a run on the screen, and below what is pressed on it: whether players go for another run
  if (run && !BAKED) countPlay('result', 'shown');
}

function readWork(offer: WorkOffer) {
  missionCard(offer.title, offer.body, offer.yes, T.later, yes => {
    if (!yes) return offer.later?.();
    if (!offer.valid()) return;
    offer.accept();
  }, offer.from);
  $('mission').dataset.contact = offer.kind;
  if (game && offer.kind !== 'partner') {
    const {lat,lon} = game.world.centre;
    $('mission-kicker').prepend(crewFace(offer.sender,lat,lon));
  }
  const terms = $('work-terms');
  if (offer.terms) {
    const values = offer.terms;
    terms.replaceChildren(...[T.revenue, T.wages, T.profit].map((label, i) => {
      const column = document.createElement('span');
      const amount = document.createElement('strong');
      amount.textContent = money(values[i]);
      column.append(label, amount);
      return column;
    }));
    terms.hidden = false;
  }
}
const street = streetUi($, () => homes?.readInvite(), ride => void rideOrLesson(ride), () => story!.contacts.agent,
  () => company?.contacts.next(), readWork);
const openJobs = street.suggestJobs;

function rideOrLesson(ride?: Fare): boolean {
  if (!company) return false;
  if (!game?.world || !opening?.cabDue() || !taxiOpen() || !game.run.over || game.job || game.order || game.party || game.find || game.retryFare) return company.drive(ride);
  const fare = ride ?? fareAt(game.world, game.pos(), game.delivered);
  if (!fare) return company.drive();
  showMap(true);
  if (!mapOpen) return company.drive(fare);
  lesson = { fare, at: 0 };
  paintLesson();
  return true;
}
let lesson: { fare: Fare; at: number } | null = null;
function paintLesson(): void {
  const on = !!lesson;
  $('bigmap').classList.toggle('teaching', on);
  $('map-lesson').hidden = !on;
  if (!lesson || !game?.world) return;
  const { fare, at } = lesson;
  const [title, text] = T.taxiLesson(fare.passenger, fare.destination, fmtMoney(fare.pay))[at];
  $('map-lesson-title').textContent = title;
  $('map-lesson-text').textContent = text;
  $('map-lesson-at').textContent = `${at + 1} / 3`;
  $('map-lesson-next').textContent = at === 2 ? T.taxiLessonGo : T.taxiLessonNext;
  const spot = at === 0 ? fare.pick : at === 1 ? fare.drop : null;
  const [x, y] = spot ? game.world.proj.toLocal(spot.lon, spot.lat) : [0, 0];
  bigmap.spot = spot ? { x, y } : null;
  markTargets();
  $('map-lesson-next').focus({ preventScroll: true });
}
$('map-lesson-next').addEventListener('click', () => {
  if (!lesson) return;
  if (lesson.at < 2) {
    lesson.at++;
    return paintLesson();
  }
  const { fare } = lesson;
  showMap(false);
  opening?.cabSeen();
  company?.drive(fare);
});
$('map-lesson-later').addEventListener('click', () => showMap(false));

function closeBoard(): void {
  game?.comeDown();
  // from a run's result on into the open jobs: say where they are
  // (not while the story goes on: its next step leads, and the stations wait until later)
  // (nor while someone waits at a door here: the doorbell rings now, and its way is the next step)
  // (nor while a home here waits for a station's package: its green rings have the arrow, not the orange, red or blue)
  const homeLeads = !!game?.special && game.specialHere();
  if (fresh && document.body.dataset.screen === 'play' && !$('btn-close').classList.contains('primary') && !doorbell?.waitsHere() && !homeLeads) openJobs(true);
  $('result').hidden = true;
  fresh = null;
  setScreen(document.body.dataset.screen === 'play' ? 'play' : 'start');
}

function runEnded(score: number, seconds: number): void {
  const ended = game?.run;
  // the run's result comes first: no card or message of the homes or the story before it is shown
  if (!BAKED) countPlay('result', 'finished');
  const run: Score = { name: '', score, seconds, place: placeName, at: Date.now(), jobs: game?.run.of ?? RUN_JOBS };
  const course = game ? { start: game.course.start, legs: [...game.course.legs] } : null;
  addScore(run);
  if (!BAKED) countPlay('run');
  // a Christmas wish's run, finished
  if (wishRun && ended === wishRun && !BAKED) countPlay('invite', 'xmas-done');
  wishRun = null;
  // beating a friend's run is driving skill too (the owner, 28 November), once for each run sent
  if (rival && beats(run, rival) && firstWin(packChallenge(rival))) game?.skillBonus('rival');
  // Save the completed run now, but let the final delivery's message be read. A new
  // run or a city/menu change during that delay must not receive the old result.
  results.schedule(
    () => playing && !busy && game?.run === ended,
    () => paused || mapOpen || guessing || welcoming || document.hidden,
    () => {
      freshCourse = course;
      showBoard(run);
      homes?.offer($('result-home'));
    },
  );
}

$<HTMLFormElement>('result-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $<HTMLInputElement>('result-name').value.trim().slice(0, 16);
  if (!fresh || !name) return;
  nameScore(fresh.at, name);
  $('result-form').hidden = true;
  drawBoard();
});
$('btn-challenge').addEventListener('click', async () => {
  if (!fresh || !freshCourse) return;
  const typed = $<HTMLInputElement>('result-name').value.trim().slice(0, 16);
  // a name written for the link goes on the board as well
  if (typed && !$('result-form').hidden) {
    nameScore(fresh.at, typed);
    fresh.name = typed;
    $('result-form').hidden = true;
    drawBoard();
  }
  const name = typed || fresh.name || lastName();
  const code = packChallenge({ name, score: fresh.score, seconds: fresh.seconds, place: fresh.place, course: freshCourse });
  const { start } = freshCourse;
  // the tally of links made and opened: the line under the button says so
  countMade(code, freshCourse.start);
  const url = `${linkHome(location)}?c=${code}#${start.lat.toFixed(5)},${start.lon.toFixed(5)}`;
  const text = T.runShare(fresh.place, fmtMoney(fresh.score), fmtTime(fresh.seconds), freshCourse.legs.length);
  const theirs = T.runTheirs(freshCourse.legs.length);
  const box = $<HTMLInputElement>('challenge-link');
  box.value = url;
  box.hidden = false;
  const note = $('challenge-note');
  try {
    // a phone offers its own list of apps to send with
    if (document.body.classList.contains('touch') && navigator.share) {
      await navigator.share({ text, url });
      note.textContent = theirs;
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    note.textContent = T.linkCopied(theirs);
  } catch {
    box.select();
    note.textContent = T.copyLink(theirs);
  }
});
$('challenge-link').addEventListener('focus', (e) => (e.target as HTMLInputElement).select());
// the Christmas wish's card over the result, and back to the result when it closes; without an address the friend
// starts where the player is now
$('btn-xmas-wish').addEventListener('click', () => {
  $('result').hidden = true;
  const here = game?.world ? game.world.proj.toLngLat(...game.pos()) : undefined;
  openMaker('xmas', () => ($('result').hidden = false), { here, from: lastName() });
});
$('btn-newrun').addEventListener('click', () => {
  // "New run" on the result of a run (the same button is on the scoreboard opened from the start screen or the menu)
  if (fresh && !BAKED) countPlay('result', 'again');
  openJobs(false);
  rival = null;
  if (!BAKED) history.replaceState(null, '', withoutChallenge() + location.hash);
  startRun();
  $('result').hidden = true;
  fresh = null;
  setScreen('play');
  toast(runToast(), 'info');
});
$('btn-close').addEventListener('click', () => {
  // the way on from the result of a run: on with the story or the open jobs, no new run
  if (fresh && !BAKED) {
    countPlay('result', 'on');
    if (!storyQuiet()) journey.mark($('btn-close').classList.contains('primary') ? 'story' : 'jobs');
  }
  closeBoard();
});
$('next-fare').addEventListener('click',()=>{closeBoard();company?.drive();});
$('btn-scores').addEventListener('click', () => showBoard(null));

// ------------------------------------------------------------------ screen

const fmtMoney = money;
const fmtTime = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
function finishTime(seconds: number): string {
  const ms = Math.round(seconds * 1000);
  return fmtTime(Math.floor(ms / 1000)) + '.' + String(ms % 1000).padStart(3, '0');
}
const fmtM = metres;
const last: Record<string, string> = {};
function put(id: string, html: string): void {
  if (last[id] === html) return;
  last[id] = html;
  $(id).innerHTML = html;
}

const chase = pursuitUi($('heat'));
const query = new URLSearchParams(location.search);
const testChase = !!import.meta.env.VITE_PREVIEW && query.has('first5') && query.get('try')?.split(',').includes('chase')
  ? pursuitTrial(document.querySelector<HTMLElement>('#hud .stats')!, () => game) : null;

function paint(h: Hud): void {
  const prompt = $('recovery');
  if (!prompt.hidden && (!game?.atRecovery || game.car || game.retryFare)) prompt.hidden = true;
  // (the haulage opening's trial shows the uncle's debt as a minus: on the screen only, `game.cash` is as it is)
  put('cash', opening?.cashText(h.cash) ?? fmtMoney(h.cash));
  chase.paint(h.pursuit);
  testChase?.($('heat').hidden && playing && !secret && !rival && !menuOpen && !mapOpen && !welcoming && !guessing);
  const health = $('health');
  health.style.width = `${h.health}%`;
  health.classList.toggle('low', h.health < 35);
  $('carbar').hidden = h.carHp === null;
  if (h.carHp !== null) {
    $('carhp').style.width = `${h.carHp}%`;
    $('carhp').classList.toggle('low', h.carHp < 35);
  }
  $('speed').hidden = h.carHp === null;
  if (h.carHp !== null) put('speed', `${game?.car && game.car.forward < -0.5 ? 'R ' : ''}${Math.round(h.kmh)}<small>km/h</small>`);
  $('run').hidden = !h.run;
  if (h.run) put('run', `${T.hudRun(Math.min(h.run.n, h.run.of), h.run.of, fmtMoney(h.run.score))}${rival ? ` <small>${T.hudToBeat(fmtMoney(rival.score))}</small>` : ''}`);
  // the task always in sight (the owner, 27 and 28 November 2026: "one must be able to read the task
  // somewhere"): a job; else the car looked for, step by step; else the open chapter while its way is shown
  const far = (m: number | null) => (m === null ? '' : ` · ${fmtM(m)}`);
  // how far it is, as shown: by road while driving with the way known (`Hud.target.road`), else a straight line.
  // Until 13 December 2026 always a straight line, which across a river or a railway read far too short
  const toGoal = h.target ? h.target.road ?? h.target.metres : 0;
  const toDoor = h.job ? fmtM(h.job.road ?? h.job.metres) : '';
  const storyTask = !game?.teamTarget && !h.job && !h.find && h.target?.kind === 'guide' ? story?.taskLine(far(toGoal), h.target.metres) ?? null : null;
  // on the way to a door someone rang at (`doorbellUi.ts`): who waits there, and how far
  const bellTask = h.target?.kind === 'bell' ? doorbell?.taskLine(far(toGoal)) ?? null : null;
  paintSkill(h);
  const fare=game?.order?.fare;
  // the haulage opening's trial: where its drive leads
  const openingTask = h.target?.kind === 'guide' && !h.job && !h.find ? opening?.taskLine(far(toGoal)) ?? null : null;
  const hideJob = !h.job && !h.find && !storyTask && !bellTask && !openingTask && !game?.order;
  if ($('job').hidden !== hideJob) {
    $('job').hidden = hideJob;
    invalidateBoxes();
  }
  if (game?.order) {
    $('job').classList.toggle('late',!!h.job && h.job.left<10);
    $('job').dataset.kind= fare?'taxi':'supply';
    const label= fare ? h.job ? fare.destination : passengerCar(game.car) ? T.pickFare+' '+fare.passenger : T.rideCar
      : game.order.stock==='in' ? T.supplyLeg : game.order.stock==='out' ? T.sellLeg : opening?.orderName(game.order.id) ?? T.jobSupply;
    const title = fare && h.target && h.target.metres < 12 && passengerCar(game.car) ? T.rideStop : label;
    const metrics = [fmtM(h.job?.road ?? h.job?.metres ?? toGoal), h.job && !opening?.held(game.order.id) ? fmtTime(h.job.left) : '',
      game.order.pay ? fmtMoney(game.order.pay) : ''].filter(Boolean).join(' · ');
    const job = $('job');
    if (job.textContent !== title + metrics) {
      const task = document.createElement('span');
      task.textContent = title;
      const info = document.createElement('small');
      info.textContent = metrics;
      job.replaceChildren(task, info);
      delete last.job;
      invalidateBoxes();
    }
  } else if (bellTask) {
    $('job').classList.remove('late');
    $('job').dataset.kind = 'bell';
    put('job', bellTask);
  } else if (openingTask) {
    $('job').classList.remove('late');
    $('job').dataset.kind = 'story';
    put('job', openingTask);
  } else if (!h.job && h.find) {
    $('job').classList.remove('late');
    $('job').dataset.kind = 'find';
    put('job', T.findLine(h.find.stage, (c) => story?.soughtCar(c) ?? T.theCar(c), far(h.find.metres), !!game?.find?.garage));
  } else if (!h.job && storyTask) {
    $('job').classList.remove('late');
    $('job').dataset.kind = 'story';
    put('job', storyTask);
  } else if (h.job) {
    $('job').classList.toggle('late', (!h.job.care || (h.job.gem?.what === 'clock' && !h.job.gem.back)) && h.job.left < 10);
    $('job').dataset.kind = h.job.party ? 'party' : h.job.kind;
    if (h.job.gem?.back) put('job', `${T.gemHomeLine} · ${toDoor}`);
    else if (h.job.gem?.what === 'clock') put('job', `${T.gemLine('clock', 0, 0)} · <b class="time">${fmtTime(h.job.left)}</b> · ${toDoor}`);
    else if (h.job.gem) put('job', `${T.gemLine(h.job.gem.what, h.job.gem.got, h.job.gem.need)} · ${toDoor}`);
    else if (h.job.care) put('job', `${T.careLine} · ${toDoor} · <b>${fmtMoney(h.job.pay)}</b>`);
    else if (h.job.party) put('job', `${party?.hudLabel() ?? T.party} · <b class="time">${fmtTime(h.job.left)}</b> · ${toDoor}`);
    else {
      // a package for a place says what it is ("Flour"); a station's job keeps the name of its kind
      const what = h.job.kind === 'plain' && h.job.cargo ? h.job.cargo : { plain: T.jobPlain, supply: T.jobSupply, rush: T.jobRush, clean: T.jobClean }[h.job.kind];
      // the money on the line is the cash the job pays, which stops at a job's most: in a run a delivery
      // can be worth more to the score, and the line at the door says both
      put('job', `${h.run ? `${what} ${h.run.n}/${h.run.of}` : what} · <b class="time">${fmtTime(h.job.left)}</b> · ${toDoor} · <b>${fmtMoney(jobCash(h.job.pay, game?.payLevel() ?? 1))}</b>`);
    }
  }
  $('hint').hidden = !h.hint;
  if (h.hint) put('hint', `<kbd>E</kbd>${h.hint === 'wrecked' ? T.hintWrecked : h.hint}`);
  touchButtons(h);

  // the arrow: on the ring while it's in view, else at the edge of the screen pointing to it
  const clear = hudBoxes();
  let pointer: Box | undefined;
  const arrow = $('arrow');
  // The yellow ring is the first target. Show the route as soon as the player is in the car.
  arrow.hidden = !h.target || (!!game?.teamTarget && h.target.metres < 8) ||
    (!game?.teamTarget && h.carHp === null && (step === 0 || !!game?.atArrival));
  if (h.target && !arrow.hidden) {
    const w = innerWidth;
    const hh = innerHeight;
    const { ndcX, ndcY } = h.target;
    const off = Math.max(Math.abs(ndcX), Math.abs(ndcY));
    // always the same steady yellow, whatever it points to (the owner, 2 December 2026: "the blinking arrow,
    // we should avoid that. It can stay yellow"): the rings themselves carry the colours and the flashing
    if (arrow.className !== h.target.kind) arrow.className = h.target.kind;
    const margin = 46;
    if (off < 0.86) {
      // over the ring, pointing down; below or beside it where the boxes and buttons are (`arrowClear.ts`)
      const s = overRing(((ndcX + 1) / 2) * w, ((1 - ndcY) / 2) * hh, clear, w, hh, arrowSide);
      pointer = arrowBox(s.x, s.y);
      arrowSide = s.side;
      arrow.style.transform = `translate(${s.x}px, ${s.y}px)`;
      arrow.style.setProperty('--rot', `${s.rot}deg`);
      arrow.style.setProperty('--ly', '-34px');
      put('arrow-m', '');
    } else {
      arrowSide = 0;
      // at the edge of the screen: toward the goal, or in a car the way the road goes next (`wayAhead.ts`)
      const [dx, dy] = h.target.way ? [h.target.way[0] * w / 2, h.target.way[1] * hh / 2] : [ndcX * w / 2, ndcY * hh / 2];
      const k = Math.min((w / 2 - margin) / Math.abs(dx || 1e-6), (hh / 2 - margin) / Math.abs(dy || 1e-6));
      let x = w / 2 + dx * k;
      const y = hh / 2 - dy * k;
      // keep clear of the touch buttons in the bottom right corner
      if (document.body.classList.contains('touch') && y > hh - 260) x = Math.min(x, w - 150);
      // and of every box and button: in along its own line until clear (`arrowClear.ts`)
      const p = inFromEdge(x, y, clear, w, hh);
      pointer = edgeBox(p.x, p.y, hh);
      arrow.style.transform = `translate(${p.x}px, ${p.y}px)`;
      arrow.style.setProperty('--rot', `${(Math.atan2(dx, dy) * 180) / Math.PI}deg`);
      arrow.style.setProperty('--ly', p.y > hh / 2 ? '-30px' : '20px');
      put('arrow-m', fmtM(h.target.road ?? h.target.metres));
    }
  }

  teamPointer = pointer;
  // names over the well-known sights in the picture, clear of the game's boxes and of the lines at the top
  // (`arrowClear.ts`): on a phone a name lay across the line of the job, and one near the side ran off the screen
  const box = $('sights');
  const clearOfLines = pointer ? [...clear, pointer] : clear;
  while (box.children.length < h.sights.length) box.append(document.createElement('div'));
  for (let i = 0; i < box.children.length; i++) {
    const el = box.children[i] as HTMLElement;
    // a sight's name would give the city away
    const s = secret ? undefined : h.sights[i];
    if (!s) {
      el.hidden = true;
      continue;
    }
    const far = s.metres !== null;
    const text = s.metres === null ? s.name : `${s.name} · ${fmtM(s.metres)}`;
    // its size, measured when what it says changes (shown for that: a hidden one has none)
    let n = names.get(el);
    if (!n || n.text !== text || n.far !== far || !n.w) {
      el.hidden = false;
      el.textContent = text;
      el.classList.toggle('far', far);
      n = { text, far, w: el.offsetWidth, h: el.offsetHeight, side: n?.side ?? 0 };
      names.set(el, n);
    }
    const x = ((s.ndcX + 1) / 2) * innerWidth;
    const y = ((1 - s.ndcY) / 2) * innerHeight;
    const over = far ? null : nameOver(x, y, n.w, n.h, clearOfLines, innerWidth, n.side);
    const at = far ? nameAtEdge(x, y, n.w, n.h, clearOfLines, innerWidth, innerHeight) : over;
    n.side = over ? over.side : at ? 0 : -1;
    el.hidden = !at;
    if (at) el.style.transform = `translate(${Math.round(at.left)}px, ${Math.round(at.top)}px)`;
  }

  // the pay over each package's ring (Svrljig Auto Theft has it over each job, 2 December 2026)
  const tags = $('tags');
  while (tags.children.length < h.tags.length) tags.append(document.createElement('div'));
  for (let i = 0; i < tags.children.length; i++) {
    const el = tags.children[i] as HTMLElement;
    const t = h.tags[i];
    el.hidden = !t;
    if (!t) continue;
    const text = fmtMoney(t.pay);
    if (el.textContent !== text) el.textContent = text;
    el.style.borderColor = t.colour;
    el.style.transform = `translate(${((t.ndcX + 1) / 2) * innerWidth}px, ${((1 - t.ndcY) / 2) * innerHeight}px) translate(-50%, -100%)`;
  }
}

/** Which side of its ring the arrow was on the frame before (`overRing`): it stays there while that is clear. */
let arrowSide = 0;
let teamPointer: Box | undefined;
/** The names over the sights: what each says, its size on the screen, and the side it was on the frame before (`nameOver`). */
const names = new WeakMap<Element, { text: string; far: boolean; w: number; h: number; side: number }>();

/**
 * The game's boxes and buttons on the screen, for the arrow to keep clear of (`arrowClear.ts`): the panels
 * (cash, the task, speed, the buttons, the radio's bar, a building's panel, the tour's card), the little map
 * and the touch buttons. Looked up four times a second, as they seldom move.
 */
let boxes: Box[] = [];
let boxesAt = -Infinity;
const invalidateBoxes = () => { boxesAt = -Infinity; };
window.addEventListener('resize', invalidateBoxes);
const watchPanels = new ResizeObserver(invalidateBoxes);
for (const el of document.querySelectorAll('#hud > .panel, #minimap, #toasts')) watchPanels.observe(el);
// Invalidate before the next layout when a package or a notification appears.
const hudChanges = new MutationObserver(invalidateBoxes);
hudChanges.observe($('toasts'), { childList: true });

function hudBoxes(): Box[] {
  const now = performance.now();
  if (now - boxesAt < 250) return boxes;
  boxesAt = now;
  boxes = [];
  for (const el of document.querySelectorAll<HTMLElement>('#hud > .panel, #minimap, #touch button')) {
    // a touch button fades out where it stands: gone, though it still has its size
    if (el.classList.contains('off')) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.height) boxes.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  }

  for (const el of $('toasts').children) {
    const r = el.getBoundingClientRect();
    if (r.width && r.height) boxes.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  }
  return boxes;
}

// ------------------------------------------------------------------ driving skill (game/skill.ts)

/** A word floating up from a place on the screen (`at`: -1 … 1 each way, as the camera gives it). */
function pop(text: string, at: [number, number], kind = ''): void {
  if (!playing) return;
  const el = document.createElement('div');
  el.className = `pop ${kind}`;
  el.textContent = text;
  el.style.transform = `translate(${((at[0] + 1) / 2) * innerWidth}px, ${((1 - at[1]) / 2) * innerHeight - 30}px)`;
  const box = $('pops');
  box.append(el);
  while (box.children.length > 6) box.firstElementChild!.remove();
  setTimeout(() => el.remove(), 1300);
}

/** What the driving skill says: a move pops up from the car, a chain banked or lost, a crash's cost, a new level. */
function skillSaid(e: SkillEvent, at: [number, number] | null): void {
  const near: [number, number] = at ?? [0, 0];
  if (e.kind === 'move') {
    pop(`+${e.points} ${T.skillMove[e.move]}`, near, e.combo > 1 ? 'big' : '');
    sound.play('skill', Math.min(1, e.combo / 5));
  } else if (e.kind === 'banked') {
    sound.play(e.levelUp !== null ? 'level' : 'bank');
    const s = $('skill');
    s.classList.remove('bump');
    void s.offsetWidth;
    s.classList.add('bump');
    if (e.combo > 1) pop(T.skillBanked(e.points), [near[0], near[1] + 0.12], 'big');
    if (e.levelUp !== null) levelUp(e.levelUp, e.levelFrom);
    changed();
  } else if (e.kind === 'bonus') {
    // below the car when a level comes with it, clear of the banner across the middle
    if (e.what === 'escape') chase.earned(e.points);
    else pop(`+${e.points} ${T.skillBonus[e.what]}`, [near[0], near[1] + (e.levelUp !== null ? -0.22 : 0.12)], 'big');
    sound.play(e.levelUp !== null ? 'level' : 'bank');
    const s = $('skill');
    s.classList.remove('bump');
    void s.offsetWidth;
    s.classList.add('bump');
    if (e.levelUp !== null) levelUp(e.levelUp, e.levelFrom);
    changed();
  } else if (e.kind === 'lost') {
    pop(T.skillChainLost, near, 'bad');
    sound.play('chainLost');
  } else if (e.points > 0) {
    pop(`−${e.points}`, [near[0], near[1] + 0.1], 'bad');
    changed();
  }
}

/** A new level: a banner across the middle for a few seconds, over the game but not in its way. */
let levelT = 0;
function levelUp(level: number, from?: number): void {
  // counted as it is reached, with the number the banner shows (`countLevel`), also where the banner stays away
  if (!BAKED) countLevel(level, from);
  // (not while the haulage opening's trial runs: one new thing per drive, and this banner came up with Otto's ask)
  if (opening?.running()) return;
  $('levelup-title').textContent = T.levelUpTitle;
  $('levelup-name').textContent = T.levelUpName(level + 1, T.skillLevels[rankOf(level)]);
  $('levelup-next').textContent = T.levelUpNext;
  const el = $('levelup');
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  clearTimeout(levelT);
  levelT = window.setTimeout(() => (el.hidden = true), 3600);
}

/** The total under the cash (once there is any), and the combo open. */
function paintSkill(h: Hud): void {
  const s = h.skill;
  // (the haulage opening's trial keeps the row away while it runs: the opening introduces no driving skill)
  if (opening) {
    const off = opening.running() ? 'none' : '';
    if ($('skill').style.display !== off) {
      $('skill').style.display = off;
      invalidateBoxes();
    }
  }
  // the level and a bar to the next, the open combo shown paler on top of it
  const { level, from, next } = levelOf(s.total);
  put('skill-lv', T.skillHud(level + 1, T.skillLevels[rankOf(level)]));
  const share = (n: number) => (next === null ? 100 : Math.min(100, Math.round(((n - from) / (next - from)) * 1000) / 10));
  const fill = share(s.total);
  const pend = share(s.total + s.pending);
  if (last['skill-fill'] !== String(fill)) {
    last['skill-fill'] = String(fill);
    $('skill').querySelector<HTMLElement>('.fill')!.style.width = `${fill}%`;
  }
  if (last['skill-pend'] !== String(pend)) {
    last['skill-pend'] = String(pend);
    $('skill').querySelector<HTMLElement>('.pend')!.style.width = `${pend}%`;
  }
  const combo = $('combo');
  combo.hidden = s.combo < 2;
  combo.classList.toggle('drifting', s.drifting);
  if (s.combo > 1) put('combo', `${T.skillCombo(Math.min(5, s.combo))}<small>${s.pending}</small>`);
}

/** The driving skill in the menu: the level, how far to the next, and the moves done. */
function drawSkill(box: HTMLElement): void {
  const s = game?.skill.save ?? null;
  const total = s?.total ?? 0;
  const { level, from, next } = levelOf(total);
  box.replaceChildren();
  const head = document.createElement('div');
  head.className = 'town-head';
  const name = document.createElement('b');
  name.textContent = T.skillLabel;
  const sub = document.createElement('small');
  sub.textContent = T.skillHead(level + 1, T.skillLevels[rankOf(level)], total);
  head.append(name, sub);
  const meter = document.createElement('div');
  meter.className = 'meter';
  const fill = document.createElement('i');
  fill.style.width = `${next === null ? 100 : Math.round(((total - from) / (next - from)) * 100)}%`;
  meter.append(fill);
  const to = document.createElement('p');
  to.className = 'small';
  to.textContent = next === null ? T.skillTop : T.skillNext(next - total, T.levelUpName(level + 2, T.skillLevels[rankOf(level + 1)]));
  const counts = document.createElement('p');
  counts.className = 'small';
  counts.textContent = T.skillCounts(s?.near ?? 0, s?.drift ?? 0, s?.bestChain ?? 0, s?.bestCombo ?? 0);
  const more = document.createElement('p');
  more.className = 'small';
  more.textContent = T.skillMore(s?.spin ?? 0, s?.escape ?? 0, s?.perfect ?? 0, s?.rival ?? 0);
  const how = document.createElement('p');
  how.className = 'small';
  how.textContent = T.skillHow;
  const bonus = document.createElement('p');
  bonus.className = 'small';
  bonus.textContent = T.skillBonusHow;
  box.append(head, meter, to, counts, more, how, bonus);
}

/**
 * The camera turns with the car, or keeps north up: chosen apart for keys and for a touch screen, both off
 * at first. One switch for both carried a turned view chosen on a computer (saved online) to the iPad, where
 * the switch was hidden (2 December).
 */
const TURN_VIEW = '3da-turnview';
const TURN_VIEW_TOUCH = '3da-turnview-touch';
const viewKey = (): string => (document.body.classList.contains('touch') ? TURN_VIEW_TOUCH : TURN_VIEW);
function turnView(): boolean {
  try {
    return localStorage.getItem(viewKey()) === '1';
  } catch {
    return false;
  }
}
/** The camera turns with the car, or keeps north up; remembered. */
function setTurnView(on: boolean, say = false): void {
  try {
    localStorage.setItem(viewKey(), on ? '1' : '0');
  } catch {
    /* for this visit */
  }
  if (game) game.turnView = on;
  $('btn-camera').textContent = on ? T.cameraTurns : T.cameraNorth;
  if (say) toast(on ? (document.body.classList.contains('touch') ? T.cameraTurnsToastTouch : T.cameraTurnsToast) : T.cameraNorthToast, 'info', 2400);
}
/** The camera of the way you play now (keys or touch), as it was chosen for it. */
function syncTurnView(): void {
  const on = turnView();
  if (game && game.turnView !== on) game.turnView = on;
  $('btn-camera').textContent = on ? T.cameraTurns : T.cameraNorth;
}
$('btn-camera').addEventListener('click', () => setTurnView(!turnView(), true));
$('btn-camera').textContent = turnView() ? T.cameraTurns : T.cameraNorth;

/**
 * The two touch buttons follow what you're doing: the brake pedal only in a car, and the other
 * button says what a press would do (get in, get out, take the subway, an add-on's thing). On foot
 * with nothing in reach it goes away, since a press would do nothing.
 */
let touchSeen = '';
function touchButtons(h: Hud): void {
  const inCar = h.carHp !== null;
  // the game's own "wrecked" says why, not what the press does: it gets you out
  const said = h.hint && h.hint !== 'wrecked' ? h.hint : '';
  const label = said ? said[0].toUpperCase() + said.slice(1) : inCar ? T.getOut : '';
  const mode = !label ? 'in' : inCar && !said ? 'out' : [T.hintGetIn, T.hintTakeCar, T.hintTakeBus].includes(said) ? 'in' : 'other';
  const seen = `${inCar}|${label}|${mode}`;
  if (seen === touchSeen) return;
  touchSeen = seen;
  const brake = $('btn-brake');
  if (!inCar && !brake.classList.contains('off')) controls.releaseBrake();
  brake.classList.toggle('off', !inCar);
  const act = $('btn-action');
  act.classList.toggle('off', !label);
  act.dataset.mode = mode;
  if (label) {
    put('action-label', label);
    act.setAttribute('aria-label', label);
  }
}

let before = 0;
const cues = new FilmCues();
const films = filmPlayer(() => sound.on, active => {
  controls.enabled = !active && playing && !paused && !mapOpen && !welcoming && !guessing && !game?.held;
  before = 0;
});
$('btn-films').onclick = films.library;
$('btn-films').hidden = !!BAKED;
let checkBusiness = 0;
function snapshotBusiness() {
  if (!company || !homes || !garage || !depot) return;
  return cues.business({
    home: homes.mine().homes.length > 0,
    garage: garage.owned().length > 0,
    hire: garage.drivers().hired > 0,
    depot: !!depot.depot().depot,
    branch: !!company.book.branch,
  });
}

/** time spent playing in this visit (driving or walking, not paused, not on a card), for the counter */
const addPlayTime = BAKED ? null : countTime();
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = before ? (now - before) / 1000 : 0;
  before = now;
  if (films.active) {
    radio.update(null, false);
    sound.hear(null);
    sound.song(false);
    return;
  }
  radio.update(secret ? null : game?.world?.centre ?? null,
    playing && !!(game?.car || game?.passengerIn) && !game.held && !mapOpen && !paused && !guessing && !welcoming && !party?.songOn());
  if (!game?.world || !playing || mapOpen || paused || guessing || welcoming) {
    sound.hear(null);
    sound.song(false);
  }
  if (paused || guessing || welcoming) return;
  if (game?.world && playing && !mapOpen && !game.held && !document.hidden) addPlayTime?.(Math.min(dt, 1));
  if (!game?.world || !playing) {
    // behind the result of a run the camera goes on rising
    if (game?.world && fresh && !$('result').hidden) {
      game.watch(dt);
      paint(game.hud());
    }
    return;
  }
  if (mapOpen) {
    bigmap.draw(game);
    return;
  }
  estateButton();
  // a lit tree at the player's home would give a city being guessed away, as the homes would; snow would tell it
  // lies in the north
  game.hideTrees = snowState.hidden = !!secret;
  game.tune(dt);
  game.update(dt, controls.read());
  if (secret) {
    // a frame that took long (the next streets arriving) is not time spent looking
    lookedS += Math.min(dt, 0.25);
    put('btn-guess', `<span>${T.guessCity}<b>${points(lookedS, wrongPicks)}</b></span><small>${T.guessTap}</small>`);
  }
  sound.hear(game.ears());
  // Happy Birthday on the car radio, for a birthday invitation's pizza run
  {
    const birthday = !!party?.songOn() && !!game.car;
    // and O Tannenbaum while a Christmas run's load is on board (`christmas.ts`); Jingle Bells in Santa's sleigh
    const carol = !birthday && !radio.active() && !!game.job?.gift && !!game.car;
    const sleigh = carol && game.job?.gift === 'sled';
    const song = birthday || carol;
    sound.song(song, sleigh ? JINGLE_BELLS : carol ? O_TANNENBAUM : undefined);
    const bar = $('song-bar');
    const name = sleigh ? T.sleighSong : carol ? T.carolName : birthday ? party!.songName() : '';
    if (song && bar.textContent !== name) bar.textContent = name;
    // only when it changes: the bar is watched, to be kept clear of the little map (`clearOf.ts`)
    if (bar.hidden !== !song) bar.hidden = !song;
    document.body.classList.toggle('song-on', song);
  }
  if (showFps) fpsReadout(dt);
  game.chosenOnly = taxiOpen();
  const h = game.hud();
  paint(h);
  tour(h, dt);
  const localJobs = !BAKED && !!company && !storyQuiet();
  company?.team?.paint(!localJobs || screenBusy() || tutoring(),teamPointer);
  document.body.classList.toggle('team-lift', company?.team?.drive.active?.trip.task === 'lift');
  // (with the haulage opening's trial begun, no invitation to a first flat: the player inherited one; `storyQuiet`)
  // (the street's "Taxi" button is also there for who finished the haulage opening's trial: `taxiOpen`)
  street.paint(game, dt, screenBusy() || tutoring() || !!secret, !!homes?.homeInvite && !opening?.begun(),
    (localJobs || taxiOpen()) && passengerCar(game.car), localJobs, taxiOpen());
  // the lines that wait their turn: the next one, once nothing else is being said
  waitingLines.step(Math.min(dt, 0.25), $('toasts').childElementCount > 0 || !$('arrive').hidden || !$('flash').hidden,
    game.offersPaused || results.pending || !$('result').hidden || !$('heat').hidden);
  naviTick();
  markT -= dt;
  if (markT <= 0) {
    markT = 1;
    markTargets();
  }
  minimap.draw(game);

  // Observe transitions even during the tutorial so they never replay out of context.
  const cue = cues.drive(game);
  if (!localJobs || step >= 0 || game.held || game.auto || game.teamTarget || game.party ||
      game.recovering || game.job?.gift || screenBusy() || document.hidden) return;
  if (cue) films.offer(cue);
  else if (now >= checkBusiness && !game.job && !game.find && !game.order && !game.heat) {
    checkBusiness = now + 1000;
    const earned = snapshotBusiness();
    if (earned) films.offer(earned);
  }
}
$('fps').hidden = !showFps;
document.addEventListener('visibilitychange', () => (before = 0));

// ------------------------------------------------------------------ start screen

// the languages, each by its own name: a pick is kept and the page starts again in it
for (const l of Object.keys(LANGS) as Lang[]) {
  const b = document.createElement('button');
  b.type = 'button';
  b.lang = l;
  b.textContent = LANGS[l];
  b.setAttribute('aria-pressed', String(l === lang));
  b.addEventListener('click', () => l !== lang && setLang(l));
  $('lang').append(b);
}

const places = $('places');
const baked = parseLatLon(BAKED);
if (baked) {
  // the map of one district ships with the page: play there
  World.allowed = new Set(squaresAround(baked).map(areaKey));
  (window as unknown as { squares: LngLat[] }).squares = squaresAround(baked);
  $('search').hidden = true;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'primary';
  b.textContent = T.playIn('Berlin');
  b.addEventListener('click', () => void go(baked, 'Berlin'));
  places.append(b);
  $('where').hidden = false;
} else {
  for (const [name, lat, lon] of PLACES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = T.cityNames[name] ?? name;
    // the first city is the one yellow button on a first visit (`firstLook`)
    if (!places.childElementCount) b.dataset.first = T.cityNames[name] ?? name;
    b.addEventListener('click', () => void go({ lat, lon }, name));
    places.append(b);
  }
  if ('geolocation' in navigator) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = T.whereIAm;
    b.addEventListener('click', () => {
      status.className = 'status';
      status.textContent = T.findingYou;
      navigator.geolocation.getCurrentPosition(
        (p) => void go({ lat: p.coords.latitude, lon: p.coords.longitude }, undefined, null, true),
        () => {
          status.className = 'status error';
          status.textContent = T.noLocation;
        },
        { timeout: 10000 },
      );
    });
    places.append(b);
  }
  $<HTMLFormElement>('search').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $<HTMLInputElement>('q').value.trim();
    if (q) void search(q);
  });
}
// the map's key shows the same symbols the map does
// the maps' key: the stations' signs, and the yellow house of the player's homes (the owner, 6 December 2026: "Are these
// homes all owned?", of signs the key did not explain)
for (const el of document.querySelectorAll<HTMLElement>('#bigmap-key .ico, #openjobs .ico')) el.style.backgroundImage = `url(${(el.dataset.kind === 'home' ? homeSign() : serviceIcon(el.dataset.kind as ServiceKind, !!el.dataset.invented)).toDataURL()})`;
// ------------------------------------------------------------------ pause, and what to play

type MenuTab = 'game' | 'story' | 'estate' | 'trophies';
/** the menu is open, over the game or over the start screen */
let menuOpen = false;

/**
 * The menu over the game (☰, P or Esc), and the game waits behind it. Four tabs: paused (what is being
 * played, and changing it), the story (`storyUi.ts`), the player's real estate, and their trophies. Over the
 * start screen it opens without the first; while a city is guessed, only the first, as the homes would give
 * the city away. The story's tab shows once a place has been played on this page, and not while the story
 * is quiet (`storyQuiet`).
 */
function setPause(on: boolean, tab: MenuTab = 'game'): void {
  if (on && playing && (mapOpen || welcoming || guessing || !$('result').hidden || !$('guess').hidden)) return;
  if (on && !playing && tab === 'game') return;
  if (on && secret) tab = 'game';
  paused = on && playing;
  menuOpen = on;
  $('pause').hidden = !on;
  controls.enabled = playing && !on;
  before = 0;
  if (!on) return;
  $('tab-game').hidden = !playing;
  $('tab-estate').hidden = $('tab-trophies').hidden = !!secret;
  $('tab-story').hidden = !story || storyQuiet() || chaptersGone();
  if (tab === 'story' && $('tab-story').hidden) tab = playing ? 'game' : 'estate';
  const tabs: Array<[MenuTab, string]> = [['game', 'game'], ['story', 'story'], ['estate', 'estate'], ['trophies', 'trophies']];
  for (const [t, id] of tabs) {
    $(`tab-${id}`).setAttribute('aria-selected', String(t === tab));
    $(`pane-${id}`).hidden = t !== tab;
  }
  if (tab === 'trophies') {
    drawSkill($('skill-card'));
    drawTrophies($('trophies-list'), $('trophies-line'), trophies);
  }
  if (tab === 'story') story?.draw($('pane-story'), playing);
  if (tab === 'estate') drawEstate();
  if (tab !== 'game') return;
  paintReminder();
  $('business').hidden=!!secret || !!rival || !company || tutoring() || !!BAKED;
  if (!$('business').hidden) company?.menu($('business'), companyDemo || vanDemo);
  pauseTop();
}
/**
 * The first tab's line and its first row of buttons, as the game stands now. Asked as the menu opens, and again
 * as the page is seen again with the menu up: the menu comes up by itself when the page goes out of sight, and
 * Otto's delivery goes on meanwhile (`openingUi.ts`, `away`).
 */
function pauseTop(): void {
  const jobs = !!game?.run.over;
  $('btn-home-way').hidden = true;
  // (while the haulage opening's trial runs there is no run of three to switch to: a run took its arrow and its task away)
  $('btn-switch').hidden = !!secret || !!game?.order || !!game?.retryFare || !!opening?.running();
  if (secret) {
    $('pause-line').textContent = T.pauseGuess;
    return;
  }
  if (game?.party && party) {
    $('pause-line').textContent = party.pauseLine();
    $('btn-switch').textContent = T.callOffParty;
    return;
  }
  if (game?.find) {
    $('pause-line').textContent = `${T.pauseFind} ${T.findMenu(story?.soughtCar('acc') ?? T.theCar('acc'), !!game?.find?.garage)}`;
    $('btn-switch').textContent = T.stopLooking;
    return;
  }
  $('btn-switch').textContent = jobs ? T.startRun : T.doJobs;
  // after the opening, Otto is back with something to report (the owner, 25 December 2026: "Yes build the task
  // box, menu button and badge"): the line says so and "Drive home" is the first button. The others are as ever
  const report = opening?.reportMenu((m) => ` · ${fmtM(m)}`) ?? null;
  $('btn-home-way').hidden = !report;
  $('pause-line').textContent = report ?? (jobs ? T.pauseJobs : rival ? T.pauseRival(rival.name) : T.pauseRun);
}
$('btn-home-way').addEventListener('click', () => {
  setPause(false);
  opening?.wayHome();
});
$('btn-menu').addEventListener('click', () => {
  $('btn-menu').blur();
  setPause(true);
});
$('btn-menu-close').addEventListener('click', () => setPause(false));
$('tab-game').addEventListener('click', () => setPause(true, 'game'));
$('tab-story').addEventListener('click', () => setPause(true, 'story'));
$('tab-estate').addEventListener('click', () => setPause(true, 'estate'));
$('tab-trophies').addEventListener('click', () => setPause(true, 'trophies'));
$('btn-continue').addEventListener('click', () => setPause(false));
// the Discord, on the menu's first tab: only once the owner has set an invite (`discord.ts`)
discordLine($('discord-menu'));
discordLine($('discord-start'), 'start');
$('pause').addEventListener('click', (e) => e.target === e.currentTarget && setPause(false));
$('btn-switch').addEventListener('click', () => {
  if (!game) return;
  if (game.party) {
    setPause(false);
    party?.callOff();
    return;
  }
  if (game.find) {
    setPause(false);
    game.stopFind('dropped');
    return;
  }
  const toJobs = !game.run.over;
  setPause(false);
  rival = null;
  if (!BAKED) history.replaceState(null, '', withoutChallenge() + location.hash);
  setMode(toJobs ? 'jobs' : 'run');
  if (toJobs) {
    game.openPlay();
    openJobs(true);
  } else {
    openJobs(false);
    startRun();
    toast(runToast(), 'info');
  }
});
$('btn-city').addEventListener('click', () => {
  setPause(false);
  save();
  setScreen('start');
  $('start').scrollTop = 0;
});
addEventListener('keydown', (e) => {
  if (e.repeat || (e.code !== 'KeyP' && e.code !== 'Escape') || (e.target as HTMLElement | null)?.closest?.('input, textarea')) return;
  // Esc closes the map first; that is handled where the map is
  if (mapOpen) return;
  if (menuOpen) setPause(false);
  else if (playing) setPause(true);
});
// the game does not run on while its tab is out of sight
document.addEventListener('visibilitychange', () => document.hidden && !menuOpen && setPause(true));
// a first visit plays a run of three unless another way is picked under "Other ways to play"
setMode(!BAKED && !coached() ? 'run' : mode);
firstLook();
$('btn-modes').addEventListener('click', () => {
  const open = $('btn-modes').getAttribute('aria-expanded') !== 'true';
  $('btn-modes').setAttribute('aria-expanded', String(open));
  $('modes').hidden = !open;
});
$('mode-run').addEventListener('click', () => setMode('run'));
$('mode-jobs').addEventListener('click', () => setMode('jobs'));
$('mode-guess').addEventListener('click', () => setMode('guess'));
$('btn-drop').addEventListener('click', () => void drop());

// ------------------------------------------------------------------ the player's homes, wherever they are

/** What the player owns: the game's own while it runs, else what the browser keeps. */
function owned(): { homes: Home[]; reno: Reno | null; saved: number } {
  if (homes) return homes.mine();
  const h = loadHomes();
  return { homes: h.homes, reno: loadReno(h.homes.length > 0), saved: loadSaved() };
}

/** The start screen's way to the real estate and trophies: once there is something in them, and never while a city is guessed. */
function homesButtons(): void {
  const n = owned().homes.length;
  $('btn-homes').hidden = (!n && !trophies.count()) || !!secret;
  $('btn-homes').textContent = n ? T.estateBtn(n) : T.trophiesBtn;
}

/** The ring of home points: on the house button, and bigger at the top of the side menu. */
function ring(points: number): string {
  const fill = Math.min(points, HOUSE_POINTS) / HOUSE_POINTS;
  // no fill at all at 0: a round end alone would draw a dot
  return `<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="track" cx="22" cy="22" r="18.5"/>${fill > 0 ? `<circle class="fill" cx="22" cy="22" r="18.5" pathLength="100" stroke-dasharray="${Math.round(fill * 100)} 100"/>` : ''}<path class="house" d="M22 11.5l10 9.2h-3V31H15V20.7h-3z"/></svg>`;
}

let buttonShows = '';
/** the house of the button as the page has it, and the Home glyph of the haulage opening's trial (`home.svg` of the approved artwork) */
const HOUSE_PATH = $('btn-estate').querySelector('.house')!.getAttribute('d')!;
const HOME_PATH = 'M10 22l10-10 10 10h-3v1h6v8H22v-7h-5v7h-4v-9z';
/** the trial's Home button was hidden on this page and has not been in view since: its first showing is marked (`data-new`) */
let homeWasHidden = false;
const homePainted = homeScreen();
/** Home of the haulage opening's trial is shown or taken away; the Home button is no longer new once Home was seen. */
const homeShown: ReturnType<typeof homeScreen> = (shown, act) => {
  if (shown) delete $('btn-estate').dataset.new;
  homePainted(shown, act);
};
/** The house button: the ring fills with home points toward a house; the number is the flats they buy now. */
function estateButton(): void {
  const b = $('btn-estate');
  // the haulage opening's trial: the house button is the Home button once the opening was begun in this
  // browser (`openingUi.ts`, `homeButton`): no home points, and the badge is Otto's deliveries to report
  const home = game?.world ? opening?.homeButton() : null;
  if (home) {
    const shows = `home ${home.show} ${home.badge}`;
    if (shows === buttonShows) return;
    buttonShows = shows;
    b.hidden = !home.show;
    b.classList.remove('full');
    b.dataset.home = 'true';
    // the look (the study's Home glyph; a green edge the first time the button comes into view on this page)
    b.querySelector('.house')!.setAttribute('d', HOME_PATH);
    if (!home.show) homeWasHidden = true;
    else if (homeWasHidden) {
      homeWasHidden = false;
      b.dataset.new = 'true';
    }
    b.querySelector<SVGElement>('.fill')!.style.visibility = 'hidden';
    $('estate-free').hidden = !home.badge;
    $('estate-free').textContent = String(home.badge);
    b.setAttribute('aria-label', T.openingHome);
    return;
  }
  if (b.dataset.home) {
    delete b.dataset.home;
    delete b.dataset.new;
    b.querySelector('.house')!.setAttribute('d', HOUSE_PATH);
  }
  const hide = !game?.world || !!secret;
  const points = homes ? homes.pointsNow() : loadPoints();
  const n = owned().homes.length;
  const day = homes?.dailyNow() ?? null;
  const shows = `${hide} ${points} ${n} ${day}`;
  if (shows === buttonShows) return;
  buttonShows = shows;
  b.hidden = hide;
  b.classList.toggle('full', points >= HOUSE_POINTS);
  const fill = b.querySelector<SVGElement>('.fill')!;
  fill.setAttribute('stroke-dasharray', `${Math.round((Math.min(points, HOUSE_POINTS) / HOUSE_POINTS) * 100)} 100`);
  // at 0 a round end alone would draw a dot
  fill.style.visibility = points > 0 ? '' : 'hidden';
  // the flats the points buy, and the day's free one once it is there
  const free = n ? flatsFree(points) + (day === 'ready' ? 1 : 0) : 0;
  $('estate-free').hidden = !free;
  $('estate-free').textContent = String(free);
  b.setAttribute('aria-label', T.estateAria(points, free));
}

/**
 * The menu's real estate: the home points that say how many more homes may be bought, and the
 * player's homes by town. A new place is not a new game, so this says what the player owns and where,
 * and leads there: a home in the part of town being played is shown on the big map, and the arrow then
 * points the way.
 */
function drawEstate(): void {
  const mine = owned();
  const towns = homeTowns(mine.homes, mine.reno);
  // what is open at a home, and the rent waiting there
  for (const t of towns) for (const l of t.homes) l.note = homes?.eventNote(l.home) || l.note;
  const n = mine.homes.length;
  const points = homes ? homes.pointsNow() : loadPoints();
  const day = homes?.dailyNow() ?? null;
  const free = flatsFree(points) + (day === 'ready' ? 1 : 0);
  const box = $('estate-points');
  box.classList.toggle('full', points >= HOUSE_POINTS);
  box.innerHTML = ring(points);
  const text = document.createElement('div');
  const big = document.createElement('b');
  big.textContent = T.homePoints(points);
  const small = document.createElement('small');
  const houses = !!homes?.housesOpen();
  const house = !houses ? '' : points >= HOUSE_POINTS || day === 'ready' ? T.orHouse : T.houseAt(HOUSE_POINTS);
  small.textContent = n
    ? T.pointsRules(free ? T.mayBuy(free, house) : T.flatTakes(FLAT_POINTS, HOUSE_POINTS), homes?.dailyLine() ?? '', POINTS_MAX, FLAT_POINTS)
    : T.pointsFirst;
  text.append(big, small);
  box.append(text);
  // rent that waits at a home with something open is not paid each day
  const rent = homes ? homes.rentPaying() : towns.reduce((s, t) => s + t.rent, 0);
  const plate = towns.find((t) => t.plate)?.place ?? T.yourHomeTown;
  $('btn-bank-way').hidden = !playing || !homes?.hasBanks();
  $('homes-line').textContent = n ? T.homesLine(n, towns.length, rent ? fmtMoney(rent) : null, fmtMoney(game ? game.cash : load().cash), mine.saved ? fmtMoney(mine.saved) : null, plate) : T.noHomes;
  // one owner per home: whether others see the player's name on their homes (only with a name, and once the server has claims)
  const name = savedName();
  $('estate-name').hidden = !n || !name || !claimsOn();
  ($('estate-name-on') as HTMLInputElement).checked = showsName();
  $('estate-name-note').textContent = T.showMyNameNote(name);
  drawHomes($('homes-list'), towns, {
    party: (h) => (playing && !secret && party?.can(h) ? T.party : null),
    throwParty: (h) => {
      setPause(false);
      setScreen('play');
      party?.offer(h);
    },
    here: (h) => !secret && !!homes?.isHere(h),
    show: (h) => {
      setPause(false);
      setScreen('play');
      // a task open at this home that leads elsewhere (the tenants' part from a station): that way
      if (story?.homeTask(h)) return;
      // the big map, with the home blinking; the arrow points the way once it is closed, a run put down for it
      const at = homes?.spotOf(h);
      if (!homes?.showWay(h) || !at) return;
      leaveRun();
      bigmap.spot = at;
      showMap(true);
    },
    go: (t, h) => {
      setPause(false);
      save();
      setScreen('start');
      void go({ lat: h.lat, lon: h.lon }, isCoords(t.place) ? undefined : t.place);
    },
  });
}
$('btn-estate').addEventListener('click', () => {
  const b = $('btn-estate');
  b.blur();
  // a line showing asked for it: where that line leads (the trophies, for a new one)
  const go = document.body.classList.contains('touch') ? (askedNow()[0]?.tap ?? null) : null;
  asks.length = 0;
  nudgeButton();
  if (go) go();
  // the haulage opening's trial: the button opens Home
  else if (opening?.homeButton()) opening.tapHome();
  else setPause(true, 'estate');
});
function taxiOpen(): boolean {
  return !BAKED && !!company && afterOpening(!!opening?.begun(), !!opening?.running(), guestQuiet());
}
/** A city being guessed, a friend's run from a link, or a friend's party from a link while it is on. */
function guestQuiet(): boolean {
  return !!secret || !!rival || !!linkParty || !!linkInvite || ((!!partyShown || (!!inviteShown && !wishLate)) && !!game?.party);
}
/** No story now: a city being guessed, a friend's run from a link, or a friend's party from a link while it is on. */
function storyQuiet(): boolean {
  // (a Christmas wish whose run could not begin is only a greeting: it keeps nothing quiet)
  // (nor while the haulage opening's trial runs: it sends none of the story's or the journey's words; nor,
  // with that switch on, in a browser that began or finished it: the player inherited a flat, and today's
  // story would ask them to save for a first one. A trial rule: what follows the opening is the owner's. Who had a
  // game before it keeps what is not a chapter: the doorbell, the company, the jobs' introductions; `chaptersGone`)
  return guestQuiet() || !!opening?.running() || (!!opening?.begun() && !chaptersGone());
}

/** The story's way home: the town of the first home, beside it; or beside the home `to`, where a chapter happens. */
function goHome(to?: { lat: number; lon: number; place: string }): void {
  setPause(false);
  // the home town's place: the first home's, as the banks go by
  const at = to ? { lat: to.lat, lon: to.lon } : homes?.homeTownAt();
  const place = to ? to.place : (homes?.homeTownName() ?? '');
  if (!at) return;
  save();
  setScreen('start');
  void go(at, isCoords(place) ? undefined : place);
}

/** The way to the nearest bank: from the bank line in the money box, or from the real estate. */
function bankWay(): void {
  if (!homes || !playing) return;
  if (menuOpen) setPause(false);
  if (mapOpen || welcoming || guessing) return;
  homes.wayToBank();
}
$('saved').addEventListener('click', () => {
  $('saved').blur();
  bankWay();
});
$('saved').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  // the key is the bank line's, not the game's (Space is the handbrake, Enter the action), and focus goes back to the game
  e.preventDefault();
  e.stopPropagation();
  $('saved').blur();
  if (!e.repeat) bankWay();
});
$('btn-bank-way').addEventListener('click', bankWay);
$('estate-name-on').addEventListener('change', () => {
  const on = ($('estate-name-on') as HTMLInputElement).checked;
  try {
    if (on) localStorage.setItem(SHOW_NAME, '1');
    else localStorage.removeItem(SHOW_NAME);
  } catch {
    /* private window: nothing kept */
  }
  changed();
  homes?.homesChanged();
});
$('btn-homes').addEventListener('click', () => setPause(true, owned().homes.length ? 'estate' : 'trophies'));

const soundButton = (): void => {
  $('btn-sound').classList.toggle('off', !sound.on);
  $('btn-sound').setAttribute('aria-label', sound.on ? T.soundOn : T.soundOff);
};
soundButton();
$('btn-sound').addEventListener('click', () => {
  sound.toggle();
  soundButton();
  $('btn-sound').blur();
  // a note at once, so that the tap itself tells whether sound works on this device
  if (sound.on) setTimeout(() => sound.play('pickup'), 120);
});
(window as unknown as { sound: Sound }).sound = sound;
$('btn-resume').addEventListener('click', () => setScreen('play'));
// The little map can be put in any corner: press it and drag. A short tap still opens the big map.
{
  const mini = $('minimap');
  const KEPT = '3da-minimap-corner';
  const CORNERS = ['tl', 'tr', 'bl', 'br'];
  try {
    const c = localStorage.getItem(KEPT);
    if (c && CORNERS.includes(c)) mini.dataset.corner = c;
  } catch {
    /* no store: it starts where it always did */
  }
  let from: { x: number; y: number; left: number; top: number } | null = null;
  let dragging = false;
  let dragged = false;
  mini.addEventListener('pointerdown', (e) => {
    const box = mini.getBoundingClientRect();
    const home = (mini.offsetParent ?? document.body).getBoundingClientRect();
    from = { x: e.clientX, y: e.clientY, left: box.left - home.left, top: box.top - home.top };
    dragging = false;
    mini.setPointerCapture(e.pointerId);
  });
  mini.addEventListener('pointermove', (e) => {
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (!dragging && Math.hypot(dx, dy) < 12) return;
    dragging = true;
    mini.classList.add('moving');
    mini.style.left = `${from.left + dx}px`;
    mini.style.top = `${from.top + dy}px`;
    mini.style.right = 'auto';
    mini.style.bottom = 'auto';
  });
  const drop = (): void => {
    if (!from) return;
    from = null;
    if (!dragging) return;
    dragging = false;
    dragged = true;
    // the corner its middle is nearest to
    const box = mini.getBoundingClientRect();
    const corner = (box.top + box.height / 2 < innerHeight / 2 ? 't' : 'b') + (box.left + box.width / 2 < innerWidth / 2 ? 'l' : 'r');
    mini.classList.remove('moving');
    mini.style.left = mini.style.top = mini.style.right = mini.style.bottom = '';
    mini.dataset.corner = corner;
    try {
      localStorage.setItem(KEPT, corner);
    } catch {
      /* it stays there for this visit */
    }
  };
  mini.addEventListener('pointerup', drop);
  mini.addEventListener('pointercancel', drop);
  mini.addEventListener('click', () => {
    // the press that ended a drag is not a tap
    if (dragged) {
      dragged = false;
      return;
    }
    showMap(true);
  });
}
// The big map comes closer or goes further with two fingers (or the mouse wheel) and is moved about
// with one. A tap that moved nothing still closes it.
{
  const canvas = $<HTMLCanvasElement>('bigmap-canvas');
  const fingers = new Map<number, { x: number; y: number }>();
  let start: { x: number; y: number } | null = null;
  let moved = false;
  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = local(e);
    fingers.set(e.pointerId, p);
    if (fingers.size === 1) {
      start = p;
      moved = false;
    } else moved = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const now = local(e);
    if (fingers.size >= 2) {
      const [a, b] = [...fingers.entries()].slice(0, 2).map(([id, q]) => (id === e.pointerId ? now : q));
      const [a0, b0] = [...fingers.entries()].slice(0, 2).map(([, q]) => q);
      const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y);
      const d1 = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      if (d0 > 4) bigmap.zoomAt(d1 / d0, mx, my);
      bigmap.pan(mx - (a0.x + b0.x) / 2, my - (a0.y + b0.y) / 2);
    } else {
      if (!moved && start && Math.hypot(now.x - start.x, now.y - start.y) < 8) return;
      moved = true;
      bigmap.pan(now.x - was.x, now.y - was.y);
    }
    fingers.set(e.pointerId, now);
  });
  const lift = (e: PointerEvent) => void fingers.delete(e.pointerId);
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const p = local(e);
      bigmap.zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    },
    { passive: false },
  );
  canvas.addEventListener('click', (e) => {
    // the press that moved or zoomed the map is not a tap
    if (moved) {
      moved = false;
      return;
    }
    if (lesson) return;
    // a home, the depot or a garage tapped: the arrow shows the way there once the map is closed
    const p = local(e);
    if (pickingLift) {
      const chosen=pickingLift;
      const at=bigmap.pointAt(p.x,p.y);
      showMap(false);
      chosen(at);
      return;
    }
    const hit = targets
      .map((t) => ({ t, d: Math.hypot(bigmap.screenOf(t.x, t.y).x - p.x, bigmap.screenOf(t.x, t.y).y - p.y) }))
      .filter((h) => h.d < 24)
      .sort((a, b) => a.d - b.d)[0];
    if (hit && game && (game.retryFare || game.order || game.job || game.find || game.party || game.bell || !game.run.over)) {
      showMap(false);
      toast(game.run.over ? T.rideBusy : T.finishRoute,'info');
      return;
    }
    if (hit && hit.t.go()) {
      showMap(false);
      toast(hit.t.said, 'info', 4000);
      return;
    }
    showMap(false);
  });
}
$('btn-company-map').addEventListener('click',()=>{
  showCompanyStops=!showCompanyStops;
  markTargets();
});
$('btn-map-close').addEventListener('click', () => showMap(false));
$('btn-line').addEventListener('click', toggleRoute);
// a tap beside the card closes it too
$('bigmap').addEventListener('click', (e) => e.target === e.currentTarget && !lesson && showMap(false));
addEventListener('keydown', (e) => {
  // the press that opened the map was handled by the controls already
  if (!mapOpen || e.defaultPrevented || e.repeat || !['Escape', 'KeyM', 'KeyG'].includes(e.code)) return;
  e.preventDefault();
  if (e.code === 'KeyG') toggleRoute();
  else showMap(false);
});
$('btn-anyway').addEventListener('click', begin);
addEventListener('pagehide', () => save());
// the haulage opening's trial: Otto's trip goes on while the page is closed or out of sight (`OpeningUi.away`)
addEventListener('pagehide', () => opening?.away(true));
/**
 * The page is seen again. What Otto finished meanwhile is on the Home button and in the menu at once: the menu
 * came up by itself as the page went out of sight, and neither is painted again while the game waits behind it.
 * Until 25 December 2026 the button showed no number until the menu was closed (the owner on his iPad that day:
 * "At this point the game told me Otto is back from the first delivery but to me it seems nothing s going on").
 */
function seenAgain(): void {
  opening?.away(false);
  if (!game?.world || !playing) return;
  estateButton();
  if (menuOpen && !$('pane-game').hidden) pauseTop();
}
addEventListener('pageshow', (e) => e.persisted && seenAgain());
document.addEventListener('visibilitychange', () => (document.hidden ? opening?.away(true) : seenAgain()));

// saving online, for a player who enters a name; without one none of it contacts anyone.
// It opens with the first home bought (or for a player already saving); a link to a saved game works
// for everyone. `?try=nosaving` in the address hides it in that browser, until `?try=saving`.
let savingOpen = false;
function openSaving(): void {
  if (BAKED || !savingTrial || savingOpen) return;
  savingOpen = true;
  wireCloud($('account'), linkHome(location), lastName);
}
const savingTrial = ((): boolean => {
  try {
    const tries = (new URLSearchParams(location.search).get('try') ?? '').split(',');
    if (tries.includes('saving')) localStorage.removeItem('3da-no-saving');
    if (tries.includes('nosaving')) localStorage.setItem('3da-no-saving', '1');
    localStorage.removeItem('3da-try-saving');
    return localStorage.getItem('3da-no-saving') !== '1';
  } catch {
    return true;
  }
})();
// a player from before the haulage opening is asked first, before a place starts (its trial only); with a link that
// brings a game from another device, once that game is here
const askNow = (): Promise<'plain' | 'story'> | null => {
  const who = returning();
  return !BAKED && who && cardDue(who) && !ownStart(location.search) ? askReturning(who.kind === 'played') : null;
};
// first, a change of games that could not be made: said once, and the game goes on as it is
const unchanged = gamesChanged() === 'failed' ? noticeCard(T.returning.notKept) : gamesChanged() === 'stuck' ? noticeCard(T.returning.halfway) : null;
const asked = new URLSearchParams(location.search).has('save') ? null : unchanged ? unchanged.then(() => askNow() ?? 'plain') : askNow();
paintReminder();
if (!BAKED && savingTrial) {
  // a game saved on another device comes first: it replaces what this browser has, then the page starts again
  if ((await cloudArrive((name) => confirm(T.replaceGame(name)))) === 'reload') location.reload();
  if (savingOn() || loadHomes().homes.length) openSaving();
}
markPreview();
// the developer console, for testing and filming: only with `?dev` in the address (kept in this browser)
if (devOn()) void import('./devConsole').then((m) => m.startDevConsole());
// a player who owns homes sees so on the start screen
homesButtons();

// a place in the link starts there straight away: coordinates, or a name to look up
const linked = BAKED ? '' : placeFromHash(location.hash);
const fromLink = parseLatLon(linked);
const code = BAKED ? null : new URLSearchParams(location.search).get('c');
const sentRun = code ? readChallenge(code) : null;
if (!BAKED) cameByVideo(new URLSearchParams(location.search));
if (!BAKED) countVisit(new URLSearchParams(location.search));
// the haulage opening: a browser that finished it is here again (nothing is sent from a preview)
if (!BAKED && OPENING_TRIAL.on) countOpeningBack();
if (!BAKED && OPENING_TRIAL.on) countSameDayBack();
if (sentRun) countOpened(sentRun.course.start);
// a friend's party: not counted, as the owner asked (23 November): "we do not reward or count the actual played links yet"
const sentParty = BAKED || sentRun ? null : readParty(new URLSearchParams(location.search).get('p') ?? '');
const sentInvite = BAKED || sentRun || sentParty ? null : readInvite(new URLSearchParams(location.search));
if (sentInvite) linkInvite = { inv: sentInvite };
// the card that makes a birthday invitation, for whoever asks for it with `?wish=birthday` (a birthday wish) or `?invite=party` (`?invite=birthday` and `?einladen` too)
const makerKind = BAKED || sentInvite ? null : wantsMaker(new URLSearchParams(location.search));
if (makerKind)
  openMaker(
    makerKind,
    () => {
      const q = new URLSearchParams(location.search);
      q.delete('einladen');
      q.delete('invite');
      q.delete('wish');
      const text = q.toString().replace(/=(?=&|$)/g, '');
      history.replaceState(null, '', location.pathname + (text ? `?${text}` : '') + location.hash);
    },
    // a Christmas wish (`?wish=christmas`) with no address starts where the player is once the link is made: the
    // card comes up before the place in the address has loaded (it said "Write the address first" on 8 December)
    makerKind === 'xmas' ? { here: () => (game?.world ? game.world.proj.toLngLat(...game.pos()) : undefined), from: lastName() } : {},
  );
const sentGuess = BAKED || sentRun || sentParty || sentInvite ? null : readGuess(new URLSearchParams(location.search).get('g') ?? '');
if (sentGuess) countOpened(sentGuess.round.at);
if (sentRun) void go(sentRun.course.start, sentRun.place || undefined, sentRun);
else if (sentParty) {
  linkParty = sentParty;
  void go(sentParty.home, sentParty.place || undefined);
} else if (sentGuess) void drop(sentGuess);
else {
  const startLinked = (): boolean => {
    if (fromLink) void go(fromLink);
    else if (linked) {
      $<HTMLInputElement>('q').value = linked;
      void search(linked);
    }
    return !!fromLink || !!linked;
  };
  const answer = asked ?? askNow();
  if (!answer) remindOver = startLinked();
  // the story starts where the address leads, else where the player last was
  else void answer.then((how) => {
    const at = load().at;
    if (!startLinked() && how === 'story' && at) void go(at);
  });
}

// The live build drops the stream tuner entirely, including the directory endpoints.
const gameTuner = !!import.meta.env.VITE_PREVIEW && new URLSearchParams(location.search).get('try')?.split(',').includes('radio')
  ? wireStationTrial : wireRadio;
const radio = gameTuner({
  power: $<HTMLButtonElement>('btn-radio'),
  bar: $('radio-bar'),
  output: () => sound.radioBus,
  message: toast,
  conditions: () => {
    const car = game?.car;
    if (!game?.world || !car) return { snow: false, traffic: 0 };
    const nearby = game.cars.filter((c) => c !== car && !c.gone && Math.hypot(c.vx, c.vy) > 1 &&
      Math.hypot(c.x - car.x, c.y - car.y) <= 200);
    return { snow: snowing(game.world.centre.lat), traffic: nearby.length };
  },
});
// The radio bars share the right edge with the little map.
keepClear([$('radio-bar'), $('song-bar')], $('minimap'));

// Startup can yield while fetching an online save. The first frame needs the tuner above.
requestAnimationFrame(frame);

// Review a film without loading a city or starting a mission.
if (!BAKED && new URLSearchParams(location.search).has('films') && !location.hash) films.library();
