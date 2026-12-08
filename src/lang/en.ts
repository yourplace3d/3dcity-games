/**
 * The game's texts in English: the table every other language follows (`i18n.ts`). A text with numbers or
 * names in it is a function, so each language builds its own sentence. A text with `<b>` or `<kbd>` in it is
 * shown as markup: keep the marks in a translation.
 */

import type { KeptKind } from '../game/garage';
import type { PlaceKind } from '../game/cargo';
import type { SpecialId } from '../game/specials';
import type { ErrandKind, SpotKind } from '../game/errands';
import type { TrophyId } from '../trophies';

/** where an errand is done, as a sentence names it: the kind of place found, or the one made up (null) */
const PLACE_EN: Record<SpotKind, string> = {
  pool: 'the pool', river: 'the river', lake: 'the lake', sea: 'the sea',
  bakery: 'the bakery', cafe: 'the café', supermarket: 'the supermarket', market: 'the market', corner: 'the corner shop',
  park: 'the park', garden: 'the gardens', forest: 'the woods',
  pharmacy: 'the pharmacy', doctors: "the doctor's",
};
const MADE_UP_EN: Record<ErrandKind, string> = { swim: 'the indoor pool', bread: 'the bakery', park: 'the roof garden', pharmacy: 'the pharmacy', groceries: 'the shop' };
const placeEn = (k: ErrandKind, s: SpotKind | null): string => (s ? PLACE_EN[s] : MADE_UP_EN[k]);
const ERRAND_LINE_EN: Record<ErrandKind, string> = { swim: 'Swim at', bread: 'Bread from', park: 'Walk at', pharmacy: 'Prescription at', groceries: 'Shopping at' };
const ERRAND_ASK_EN: Record<ErrandKind, (s: SpotKind | null) => string> = {
  swim: (s) =>
    s === 'pool' ? "Fancy a swim? I'll meet you at the pool."
      : s === 'river' ? "It's so hot. Let's jump in the river!"
        : s === 'lake' ? 'Swim in the lake? Last one in buys the ice cream.'
          : s === 'sea' ? 'The sea looks lovely today. Coming for a swim?'
            : "There's an indoor pool in a building nobody notices. Fancy a swim?",
  bread: (s) => `Could you bring me fresh bread from ${placeEn('bread', s)}? My knees aren't what they were.`,
  park: (s) =>
    s === 'forest' ? "A walk in the woods? I'll bring coffee."
      : s === null ? 'Someone made a garden on a roof in town. Shall we have a look?'
        : `Walk at ${placeEn('park', s)}? I need some air.`,
  pharmacy: (s) => `My prescription is ready at ${placeEn('pharmacy', s)}. Could you pick it up for me?`,
  groceries: (s) => `Could you do my shopping at ${placeEn('groceries', s)}? The list is in your letterbox.`,
};
const ERRAND_DONE_EN: Record<ErrandKind, (s: SpotKind | null) => string> = {
  swim: (s) =>
    s === 'pool' ? 'Twenty lengths! Same time next week?'
      : s === 'river' ? 'Cold! But I feel brand new.'
        : s === 'lake' ? 'You owe me an ice cream.'
          : s === 'sea' ? 'Salt in my hair and sand everywhere. Perfect.'
            : 'Who knew? A pool all to ourselves.',
  bread: () => 'Still warm! Thank you, dear.',
  park: () => 'That did me good. Thanks for coming.',
  pharmacy: () => "Thank you, you're a lifesaver.",
  groceries: () => 'Everything on the list! Thank you.',
};

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five'];
/** a car a garage keeps, in words: a kind of car, or a special car (`game/specials.ts`) */
const CAR: Record<KeptKind | SpecialId, string> = { sedan: 'car', sport: 'sports car', van: 'van', police: 'police car', bus: 'bus', convertible: 'convertible', limo: 'limousine', coupe: 'coupé', round: 'little round car', truck: 'rubbish truck', roadster: 'roadster' };
/** a special car as it is first spoken of: plain words, no makes */
const SPECIAL_A: Record<SpecialId, string> = { convertible: 'an old cream convertible', limo: 'a long black limousine', coupe: 'a dark-green coupé', round: 'a small round old car', truck: 'a rubbish truck', roadster: 'a light yellow roadster' };
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const fmtTime = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
/** "three deliveries", for a run of that many */
const deliveries = (n: number) => `${COUNT[n] ?? n} ${n === 1 ? 'delivery' : 'deliveries'}`;
/** "45 seconds", else "1:30" */
const secs = (s: number) => (s < 60 ? `${Math.round(s)} seconds` : fmtTime(s));
/** "a 5-floor", "an 8-floor", "an 11-floor" */
const floorsA = (n: number) => `${/^(8|11|18)$|^8\d$/.test(String(n)) ? 'an' : 'a'} ${n}-floor`;
const on = (street: string) => (street ? ` on ${street}` : '');
/** what a party is, by its number in the link */
const OCC = ['party', 'games night', 'film night', 'birthday party'];

/** the kinds of home */
export type Kind = 'flat' | 'house' | 'building';
/** the case a word stands in, for languages that change their words with it (German) */
export type Case = 'nom' | 'acc' | 'dat' | 'gen';

export const en = {
  // ---------------------------------------------------------------- the page (index.html)
  pageTitle: '3DA: drive any real city in 3D, free in your browser',
  mapLabel: 'Map',
  mapNote: '1.5 km across · pinch to zoom · the game waits',
  mapNoteHome: 'your home blinks · the arrow shows the way when you close this',
  mapNoteHomeNear: 'your home blinks · you are right beside it',
  keyYou: 'you',
  keyPackage: 'package',
  keyStation: 'a station’s job',
  keyParty: 'food for your party',
  keyHome: 'flashing: a job for your home',
  keyDrop: 'deliver here',
  keyZone: 'a car to find is in the circle',
  keySubway: 'subway entrance',
  keyStreets: 'main streets are named',
  keySight: 'a well-known sight',
  keyFuel: 'fuel',
  keyFire: 'fire station',
  keyPolice: 'police',
  keyBank: 'bank, in your home town',
  keyGarage: 'garage',
  /** the yellow house sign on the maps and roofs */
  keyMyHome: 'your home',
  keyInvented: 'dashed ring: not on the map',
  lineOn: 'Line on the road: on',
  lineOff: 'Line on the road: off',
  backToGame: 'Back to the game',
  savedTitle: 'Money in the bank, safe from fines. Click for the way to the nearest bank.',
  heatLabel: 'Police heat',
  barYou: 'You',
  barCar: 'Car',
  loadingNext: 'Loading the next streets…',
  minimapTitle: 'Map. Click to open the big map. Drag it to another corner.',
  openJobs: 'Open jobs',
  openJobsText: 'Drive to one of these signs. Each gives its own kind of job, as often as you like, and its ring has the sign’s colour: orange, red or blue.',
  openSupply: '<b>Supply run:</b> a heavy load, slow uphill. More pay for a car without a new dent.',
  openRush: '<b>Rush job:</b> a short clock. Every second left over pays three times.',
  openClean: '<b>Clean run:</b> pays well. Break the law on the way and the job is gone.',
  openJobsArrow: 'The arrow points to the nearest. All of them are on the map: tap the little map.',
  gotIt: 'Got it',
  skipTour: 'Skip the tour',
  menuLabel: 'Menu: pause, real estate, trophies',
  soundLabel: 'Sound',
  soundOn: 'Sound is on: turn it off',
  soundOff: 'Sound is off: turn it on',
  estateLabel: 'Real estate and trophies',
  radioLabel: 'Radio',
  radioNextLabel: 'Next station',
  radioNext: 'next ›',
  brake: 'Brake',
  tagline: 'Drive any city.',
  startIntro: 'The real streets and buildings of any place on Earth, seen from above. Walk up to a car and take it, run deliveries against the clock for cash (three make a run, for the scoreboard or to send to a friend to beat), and shake off the police when you\'ve been careless.',
  modesLabel: 'What to play',
  modesMore: 'Other ways to play',
  modeRun: 'Compare with friends',
  modeRunText: 'A run of three deliveries against the clock. Send it to a friend to beat.',
  modeJobs: 'Do jobs',
  modeJobsText: 'As many as you like: supply runs, rush jobs and clean runs from the stations in town.',
  whereAmI: 'Where am I?',
  modeGuessText: 'You are put down in a city without its name. Drive around and pick it from four.',
  dropMe: 'Put me down somewhere',
  searchPlaceholder: 'City, street or lat, lon',
  go: 'Go',
  playAnyway: 'Play here anyway',
  thinText: '<b>There isn\'t much on the map here yet.</b> You can play, but the streets will feel empty. We\'d recommend adding to the map first: this game is built from OpenStreetMap, which anyone can edit.',
  thinSee: 'See this place on OpenStreetMap',
  thinHow: 'How to add buildings and streets',
  thinLater: 'New map material shows up in the game after some days. Or play one of the recommended cities below.',
  bakedWhere: 'This page carries the map of central Berlin, about 3 km across. The full game loads any city.',
  scoreboard: 'Scoreboard',
  trophiesBtn: 'Trophies',
  estateBtn: (n: number) => `Real estate (${n}) & trophies`,
  searching: 'Searching',
  keysTitle: 'Keys',
  keysText: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows: walk, drive · <kbd>E</kbd> in and out of cars · <kbd>Space</kbd> handbrake, to drift · <kbd>C</kbd> camera turns with the car · <kbd>M</kbd> big map · <kbd>P</kbd> pause · <kbd>G</kbd> route line on the road · <kbd>R</kbd> unstick',
  touchTitle: 'Touch',
  touchText: 'Drag anywhere on the left to walk or drive that way. Buttons on the right: get in or out, and the brake pedal while you drive. Hold the brake in a hard turn at speed to drift. Tap the little map for a big one of the streets around you.',
  ringsTitle: 'Rings',
  ringsText: '<span class="dot plain"></span> pick up a package · <span class="dot fuel"></span> <span class="dot fire"></span> <span class="dot police"></span> a job from the fuel, fire or police station · <span class="dot party"></span> food for a party at your home · <span class="dot home"></span> flashing: a job for your home · <span class="dot drop"></span> deliver it before the time runs out',
  transitTitle: 'Transit',
  transitText: '<span class="dot sub"></span> subway entrance (no rides for now) · buses stop at <span class="dot bus"></span>, trams at <span class="dot tram"></span>',
  credits: 'Map data © OpenStreetMap contributors, tiles by OpenFreeMap; terrain: Mapzen on AWS; roof colours: ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Stops and stations from OpenStreetMap. Search by Photon (komoot) and Nominatim. Built on the Your Place 3D engine.',
  language: 'Language',
  menu: 'Menu',
  paused: 'Paused',
  tabStory: 'Story',
  tabEstate: 'Real estate',
  tabTrophies: 'Trophies',
  close: 'Close',
  continue: 'Continue',
  mainMenu: 'Main menu',
  pauseHow: '☰, P or Esc opens this; P, Esc or ✕ closes it. The game waits while it is open.',
  bankWay: 'Show the way to the nearest bank',
  estateKept: 'Your cash, homes and trophies are kept in this browser and come along to every place you play. Each home pays rent on your first visit of a day, wherever you are.',
  firstHome: 'Your first home',
  firstHomeText: 'This town is now your home plate. Its banks are on the map: stop at one to pay in your cash, and fines can\'t touch it. Money in the bank pays for homes here.',
  saveOnline: 'Save my game online',
  keepDriving: 'Keep driving',
  missionKicker: 'Private mission open now',
  party: 'Party',
  invitation: 'Invitation',
  yourNameOpt: 'Your name (optional)',
  partyLinkLabel: 'Link to this party',
  guessSend: 'Send it to a friend to guess',
  guessLinkLabel: 'Link to this city',
  nextCity: 'Next city',
  keepDrivingHere: 'Keep driving here',
  lookMore: 'Look around some more',
  putOnBoard: 'Put it on the board',
  challenge: 'Challenge a friend to beat this',
  challengeTally: 'Links are counted: one when made, one when opened, with the region of the map the run is in. Nothing about you or your friend is kept.',
  runLinkLabel: 'Link to this run',
  boardEmpty: 'No runs yet. Three deliveries make a run; what they earn, less any fines, is the score.',
  newRun: 'New run',
  scoresKept: 'Scores are kept on this device.',

  // ---------------------------------------------------------------- the screens around the game (main.ts)
  jobSupply: 'Supply run',
  jobSupplyText: 'A heavy load: slow uphill and slow to stop. More pay for a car without a new dent.',
  jobSupplyRule: 'More pay for a car without a new dent.',
  jobRush: 'Rush job',
  jobRushText: 'A short clock, and every second left over pays three times.',
  jobRushRule: 'Every second left over pays three times.',
  jobClean: 'Clean run',
  jobCleanText: 'Pays well, but break the law on the way and the job is gone.',
  jobCleanRule: 'Break the law on the way and the job is gone.',
  jobPlain: 'Delivery',
  jobOnly: 'While you are on it there are no other jobs and nothing to buy: only this delivery, until it is done or the job is gone.',
  takeJob: 'Take the job',
  notNow: 'Not now',
  openJob: 'Open job',
  trophy: (name: string) => `Trophy: ${name}`,
  trophiesEarned: (names: string[]) => `${names.length} trophies: ${names.join(', ')}`,
  routeOn: 'Route line on',
  routeOff: 'Route line off',
  droppingYou: 'Putting you down somewhere',
  loadingPlace: (name: string) => `Loading ${name}`,
  loadingStreets: 'Loading the streets',
  offline: 'You seem to be offline.',
  noStreets: 'There are no streets on the map right here. Try a spot nearby, or one of the cities above.',
  placeFailed: 'That place didn’t load. Try another, or try again.',
  guessRivalArrive: (name: string, points: number, seconds: number) =>
    `${name || 'Someone'} ${points ? `knew this city after ${secs(seconds)}: ${points} points` : 'did not get this city'}. Same place, same four names: beat it.`,
  guessArrive: 'Drive around and look. Tap “Guess the city” when you know: the sooner, the more points.',
  runRivalArrive: (name: string, score: string, time: string, legs: number) => `${name || 'Someone'} made ${score} here in ${time}. Same ${deliveries(legs)}: beat it.`,
  openJobsArrive: 'Open jobs: look for the pump, the flame and the badge',
  runArrive: (n: number) => `${cap(deliveries(n))} make a run`,
  walkTouch: 'Walk to a car and tap Get in',
  walkKeys: 'Walk to a car and press E',
  firstHomeWorn: (what: string, rent: string) =>
    `It's yours: ${what}. But the colours on its walls are worn down, and it pays no rent until it is repaired: then ${rent} each day you come back to the game. Look out for the fuel, fire and police stations: their rings flash green now, and any of their jobs starts the repairs.`,
  firstHomeRent: (what: string, rent: string) => `It's yours: ${what}. It pays ${rent} rent each day you come back to the game.`,
  firstHomeSaved: (name: string) => `Your game is saved online as ${name}, and your home with it.`,
  firstHomeCanSave: 'From now on you can save your game online: give it a name and go on with it on another device. Your home stays yours.',
  goOn: 'Go on',
  later: 'Later',
  linkCityFailed: 'The city in this link didn’t load. Open the link again in a moment.',
  noCity: 'No city would load just now. Try again in a moment.',
  tally: (cities: number, points: number) => `This visit: ${cities} ${cities === 1 ? 'city' : 'cities'}, ${points.toLocaleString('en')} points.`,
  whichCity: 'Which city is this?',
  points: (n: number) => `${n} points`,
  guessRules: (name: string | null, points: number) => `${name !== null ? `${name || 'Your friend'} made ${points}. ` : ''}A wrong pick costs 250 points and takes that name away.`,
  guessNot: (name: string) => `Not ${name}. Pick again, or look around some more.`,
  guessRight: (city: string) => `${city}. Right!`,
  guessWas: (city: string) => `It is ${city}.`,
  noPoints: 'No points this time',
  guessAfter: (s: number, wrong: number) =>
    `After ${s < 60 ? `${s} seconds` : fmtTime(s)} of looking${wrong ? ` and ${wrong === 1 ? 'one wrong pick' : `${wrong} wrong picks`}` : ''}.`,
  guessOut: 'Three wrong picks leave only one name.',
  yourFriend: 'your friend',
  guessBeat: (who: string, points: number, seconds: number) => `You beat ${who}, who made ${points} after ${secs(seconds)}.`,
  guessLevel: (who: string, points: number) => `Level with ${who}: ${points} each.`,
  guessBehind: (who: string, points: number, seconds: number) => `${cap(who)} stays ahead with ${points} after ${secs(seconds)}.`,
  guessSendBack: (who: string) => `Send yours back to ${who}`,
  guessNote: 'Makes a link to send: the same place and the same four names, with your points to beat. The link doesn’t say which city it is.',
  guessShare: (points: number, seconds: number) => (points ? `Where am I? I knew this city after ${secs(seconds)}: ${points} points. Can you beat that?` : 'Where am I? I didn’t get this city. Do you?'),
  guessTheirs: 'Whoever opens it is put down where you were.',
  linkCopied: (then: string) => `Link copied. ${then}`,
  copyLink: (then: string) => `Copy this link and send it. ${then}`,
  openJobsToast: 'Open jobs from the stations in town',
  tourGetInKeys: 'Press <kbd>E</kbd> to get into the car beside you.',
  tourGetInTouch: 'Tap <b>Get in</b> to take the car beside you.',
  tourDriveKeys: 'Drive with the same keys, <kbd>Space</kbd> is the handbrake. Follow the arrow to a <b class="c">turquoise ring</b> and drive through it to pick up a package.',
  tourDriveTouch: 'Drag to steer and drive, hold the red <b>Brake</b> pedal to stop. Follow the arrow to a <b class="c">turquoise ring</b> and drive through it to pick up a package.',
  tourDeliverKeys: 'Now take it to the <b class="y">yellow ring</b> before the clock at the top runs out. Time left over pays a bonus. <kbd>G</kbd> draws the way on the road.',
  tourDeliverTouch: 'Now take it to the <b class="y">yellow ring</b> before the clock at the top runs out. Time left over pays a bonus. Tap the little map for a big one.',
  tourPolice: (n: number) =>
    `${cap(deliveries(n))} make a run for the scoreboard, and a run can be sent to a friend to beat. Mind the police: knocking people over or ramming brings patrol cars.`,
  tourNoDeliveries: 'No deliveries around here: too few streets. Try another place from the menu.',
  tourStep: (n: number, of: number) => `${n} of ${of}`,
  tourOnFootTouch: 'You are on foot. Walk up to a car and tap <b>Get in</b>. A parked one is free to take.',
  tourOnFootKeys: 'You are on foot. Walk up to a car and press <kbd>E</kbd>. A parked one is free to take.',
  tourWalkBackTouch: 'Drag on the left half of the screen to walk. Go back to the car in the <b class="y">yellow ring</b> and tap <b>Get in</b>.',
  tourWalkBackKeys: 'You walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys. Go back to the car in the <b class="y">yellow ring</b> and press <kbd>E</kbd>.',
  searchNone: 'Nothing found by that name. Check the spelling, or add the country.',
  searchSilent: 'The place search isn’t answering right now. Try a city button, a big city by name, or type lat, lon.',
  noName: 'No name',
  runComplete: 'Run complete',
  runSent: 'The run you were sent',
  runBeat: (name: string) => `You beat ${name || 'the run you were sent'}`,
  runBehind: (them: string) => `${them} stays ahead`,
  runLine: (legs: number, time: string, place: string) => `${cap(deliveries(legs))} in ${time} · ${place}`,
  runRival: (them: string, score: string, time: string) => `${them}: ${score} in ${time}`,
  runSendBack: (name: string) => `Send your run back to ${name || 'them'}`,
  runNote: (legs: number) => `Makes a link to send: the same ${deliveries(legs)}, with your score to beat.`,
  continueJobs: 'Continue with open jobs',
  runShare: (place: string, score: string, time: string, legs: number) => `Beat my run in ${place}: ${score} in ${time}, ${deliveries(legs)}.`,
  runTheirs: (legs: number) => `Whoever opens it plays your ${deliveries(legs)}.`,
  newRunToast: (n: number) => `New run: ${deliveries(n)}`,
  hudRun: (n: number, of: number, score: string) => `Run ${n}/${of} · ${score}`,
  hudToBeat: (score: string) => `to beat ${score}`,
  getOut: 'Get out',
  actGetIn: 'Get in',
  guessCity: 'Guess the city',
  guessTap: 'tap when you know',
  playIn: (city: string) => `Play in ${city}`,
  whereIAm: 'Where I am',
  findingYou: 'Finding you…',
  noLocation: 'Your location isn’t available. Pick a city instead.',
  pauseGuess: 'You are guessing a city. The points wait while you are here.',
  callOffParty: 'Call off the party',
  pauseFind: 'You are looking for a customer’s car.',
  stopLooking: 'Stop looking',
  pauseJobs: 'You are doing open jobs.',
  pauseRival: (name: string) => `You are on the run ${name || 'someone'} sent you.`,
  pauseRun: 'You are on a run of three deliveries.',
  startRun: 'Start a run of three',
  doJobs: 'Do open jobs instead',
  homePoints: (n: number) => `${n} home ${n === 1 ? 'point' : 'points'}`,
  orHouse: ', or a house',
  houseAt: (n: number) => `; a house at ${n} points`,
  mayBuy: (free: number, house: string) => `You may buy ${free} ${free === 1 ? 'flat' : 'flats'} now${house}`,
  flatTakes: (flat: number, house: number) => `A flat takes ${flat}, a house ${house}`,
  pointsRules: (start: string, daily: string, max: number, flat: number) => `${start}. ${daily} One point for each delivery, up to ${max}. A whole building takes ${flat} for each flat.`,
  pointsFirst: 'One point for each delivery. Your first home takes none: after two deliveries you\'ll be shown one.',
  yourHomeTown: 'your home town',
  homesLine: (n: number, towns: number, rent: string | null, cash: string, saved: string | null, plate: string) =>
    `${n === 1 ? 'Your home pays' : `Your ${n} homes${towns > 1 ? `, in ${towns} towns,` : ''} pay`} ${rent ? `${rent} rent each day you come back` : 'no rent yet'}. You carry ${cash}${saved ? `, and ${saved} in the bank in ${plate}` : ''}.`,
  noHomes: 'No homes yet.',
  estateAria: (points: number, free: number) => `Real estate and trophies: ${points} home ${points === 1 ? 'point' : 'points'}${free ? `, you may buy ${free} ${free === 1 ? 'flat' : 'flats'} now` : ''}`,
  replaceGame: (name: string) => `Replace the game on this device with ${name}'s saved game? The game and scoreboard here would be lost.`,
  /** the start screen, to a browser with no home: a game from before the move to mindmacher.com (`bringOver.ts`) */
  bringLine: 'Played before 29 November? Your game is still at the old address.',
  bringLink: 'Bring your game over',
  bringAsk: 'Bring your earlier game over? It takes the place of the game in this browser.',
  bringDone: 'Your earlier game is here again.',
  bringNone: 'No earlier game was found in this browser.',
  /** the city buttons on the start screen, where the language names them otherwise */
  cityNames: {} as Record<string, string>,

  // ---------------------------------------------------------------- the game itself (game.ts)
  maxCash: (max: string) => `${max}: the most cash you can hold for now. Spend some on homes.`,
  carSank: 'The car sank. You swam back to the shore',
  knockedOver: 'You knocked someone over',
  slowDown: 'Slow down to get out',
  noRoom: 'No room to get out here',
  tookPolice: 'You took a police car',
  tookBus: 'You took a bus',
  tookCar: 'You took someone’s car',
  noOtherStation: 'No other station near here',
  noCloserStation: 'No station closer to where you’re going',
  subwayTo: (name: string) => `Subway to ${name}`,
  subway: 'Subway',
  cleanGone: 'That was a clean run: the job is gone',
  wrongWay: 'Wrong way down a one-way street: the police follow you until you turn off it or stop',
  letGo: 'The police let it go',
  lostThem: 'You lost them',
  warning: 'The police let you off with a warning: no fine for the wrong way',
  heatFirst: 'Stay out of their sight to cool off; stop next to a patrol car and you pay a fine.',
  tooLate: 'Too late: the job is gone',
  stopForJob: 'Stop at the ring to see the job',
  noDropOff: 'No drop-off for this job from here: try another station',
  noRoadHome: 'No road from here to your building: this one is an ordinary job',
  flashPlain: 'Package on board: get it to the yellow ring',
  /** a package for a place of a kind (`game/cargo.ts`): "Flour for the bakery" */
  flashCargo: (line: string) => `${line} on board: get it to the yellow ring`,
  cargoLine: (what: string, to: string) => `${what} for ${to}`,
  /** what each kind of place waits for, and how it is named after "for" */
  places: {
    pharmacy: { to: 'the pharmacy', cargo: ['Medicine', 'Bandages', 'Cough syrup'] },
    bakery: { to: 'the bakery', cargo: ['Flour', 'Yeast', 'Butter'] },
    cafe: { to: 'the café', cargo: ['Coffee beans', 'Milk', 'Paper cups'] },
    restaurant: { to: 'the restaurant', cargo: ['Vegetables', 'Cooking oil', 'Spices'] },
    bar: { to: 'the bar', cargo: ['Beer crates', 'Ice', 'Lemons'] },
    supermarket: { to: 'the shop', cargo: ['Eggs', 'Fruit', 'Bottled water'] },
    florist: { to: 'the florist', cargo: ['Flowers', 'Seedlings', 'Flower pots'] },
    hardware: { to: 'the hardware store', cargo: ['Paint', 'Screws', 'Cement'] },
    school: { to: 'the school', cargo: ['Exercise books', 'Footballs', 'Chalk'] },
    clinic: { to: 'the clinic', cargo: ['Medicine', 'Test samples', 'Blankets'] },
    dentist: { to: 'the dentist', cargo: ['Dentures', 'Toothbrushes'] },
    butcher: { to: 'the butcher', cargo: ['Half a pig', 'Sausage skins'] },
    books: { to: 'the bookshop', cargo: ['Books', 'Newspapers'] },
    hairdresser: { to: 'the hairdresser', cargo: ['Shampoo', 'Towels'] },
    post: { to: 'the post office', cargo: ['Parcels', 'Letters'] },
    bikes: { to: 'the bike shop', cargo: ['Bike tyres', 'A bike'] },
  } as Record<PlaceKind, { to: string; cargo: string[] }>,
  /** a station's card: what the job pays, before the time left on top */
  offerPays: (pay: string) => `Pays <b>${pay}</b>, more for time left.`,
  /** the first flat against the clock (`game/moveIn.ts`), on the line under the cash */
  moveInLine: (clock: string, have: string, need: string) => `Own flat in <b class="time">${clock}</b> · ${have} of ${need}`,
  moveInReady: (clock: string) => `Own flat in <b class="time">${clock}</b> · you have the money`,
  moveInMade: (time: string) => `Your own flat, in ${time}!`,
  moveInMissed: 'The ten minutes are up. The flat still waits for you.',
  flashSupply: 'Supply run: a heavy load, slow uphill and slow to stop. More pay for a car without a new dent',
  flashRush: 'Rush job: a short clock, and every second left over pays three times',
  flashClean: 'Clean run: pays well, but break the law on the way and the job is gone',
  stopToHand: 'Stop at the ring to hand it over',
  rammedPolice: 'You rammed the police',
  crash: 'That was a crash',
  knockedOut: 'Knocked out!',
  hintGetIn: 'get in',
  hintTakeBus: 'take this bus',
  hintTakeCar: 'take this car',
  hintSubway: 'take the subway',
  hintWrecked: 'wrecked',
  caught: 'Caught!',
  wrecked: 'Wrecked!',
  splash: 'Splash!',
  delivered: 'Delivered',
  deliveryOf: (n: number, of: number) => `Delivery ${n} of ${of}`,
  /** a run's delivery worth more than a job pays: what it adds to the run's score, and the cash paid */
  forRunAndCash: (worth: string, cash: string) => `+${worth} for the run · ${cash} cash`,

  // ---------------------------------------------------------------- radio, saving online, Discord, extras
  radioInCar: 'The radio plays in a car',
  radioNone: 'No station plays here',
  radioLocal: 'Local radio',
  radioOf: (n: number, of: number) => `${n} of ${of}`,
  radioLooking: 'Looking for stations…',
  radioFailed: 'The radio could not reach the station list',
  yourName: 'Your name',
  cloudWhy: 'Optional. With a name, your game is kept online so you can go on with it on another device. No email, no password. Without a name nothing is sent. A game not played for six months is deleted.',
  cloudFailed: 'That didn’t go through. Please try again in a moment.',
  /** `name` comes in as markup */
  cloudSavedAs: (name: string) => `Your game is saved online as ${name}.`,
  cloudOtherDevice: 'Go on with it on another device',
  cloudStop: 'Stop saving and delete it',
  cloudTooBig: 'Your game has grown too big to save online: the online copy is from before. It is all still kept on this device.',
  cloudLinkLabel: 'Link to your saved game',
  cloudShareTitle: 'My 3DA game',
  cloudKey: (how: string) => `${how === 'copied' ? 'Link copied. ' : how === 'shown' ? 'Copy this link. ' : ''}Open it on the other device. It is the key to your game: keep it to yourself.`,
  cloudSure: 'Yes, delete the online copy',
  cloudSureNote: 'The game on this device stays. The online copy is deleted.',
  cloudDeleted: 'The online copy is deleted.',
  discordName: '3DA on Discord',
  discordCard: 'Stuck on a chapter, or found a bug? A small Discord for story help and what you would change.',
  discordJoin: 'Join the Discord',
  discordLineBefore: 'Story help, bugs, ideas: ',
  discordLineAfter: ' (opens in a new tab).',
  extrasOff: 'Extras off: the key is forgotten',
  extrasRefused: 'Extras: the key was not accepted',
  extrasFailed: 'Extras could not be loaded',
  extrasOn: (version: string | null) => (version ? `Extras on (test version ${version})` : 'Extras on'),

  // ---------------------------------------------------------------- homes, banks, rent (homesUi.ts, homesList.ts, homes.ts)
  /** "your flat on Lindenstraße"; `c`: the case it stands in, for languages that change the words */
  homeRef: (kind: Kind, street: string, _c: Case = 'nom') => `your ${kind}${on(street)}`,
  /** "a flat in a 5-floor building on Lindenstraße", "a house on …", "the whole building on …, 6 flats" */
  describeLot: (what: Kind, street: string, floors: number, inHouse: boolean, units: number) =>
    what === 'house'
      ? `a house${on(street)}`
      : what === 'building'
        ? `the whole ${inHouse ? 'house' : 'building'}${on(street)}, ${units} flats`
        : `a flat in ${floorsA(floors)} ${inHouse ? 'house' : 'building'}${on(street)}`,
  /** in the list of homes: "A flat on Lindenstraße" */
  homeLine: (kind: Kind, street: string) => (kind === 'building' ? `The whole building${on(street)}` : kind === 'house' ? `A house${on(street)}` : `A flat${on(street)}`),
  moreDeliveries: (n: number) => `${n} more ${n === 1 ? 'delivery' : 'deliveries'}`,
  opensAfter: (n: number, house: boolean) => `after your ${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} ${house ? 'flat' : 'home'}`,
  paints: { white: 'white', cream: 'cream', yellow: 'yellow', terracotta: 'terracotta', red: 'red', green: 'green', blue: 'blue', grey: 'grey' } as Record<string, string>,
  toMenuTouch: 'Tap the house button at the top',
  toMenuClick: 'Click here',
  kickerKnow: 'Good to know',
  fixersHere: (price: string) => `Here: worn-down flats for ${price}. Stop beside a building with a green $ sign to buy one.`,
  restAffordable: (price: string) => `You have enough for the rest of your building: ${price}. Follow the arrow and stop beside it.`,
  oneMoreForFlat: 'One more delivery, and you can buy yourself some property: your first flat.',
  enoughForFlat: 'Enough for a first flat. Finish the run, and you will be shown where.',
  firstHomeMission: 'Private mission: your first home',
  firstHomeMissionText: (cash: string, price: string) =>
    `You have ${cash}. Not far from here, a few buildings have flats with worn-down walls, and they sell cheap: one is yours for ${price}. Drive there, stop beside a building with a green $ sign, and buy it.`,
  showPlace: 'Show me the place',
  nextFirstHome: 'Next: your first home',
  nextFirstHomeText: 'A cheap flat not far from here is waiting for you. Close this, and the story shows you the way.',
  continueStory: 'Go on with the story',
  repairMission: 'Mission: repair your building',
  repairMissionText: (flatWorn: boolean, others: number) =>
    `This package goes to your building. ${flatWorn ? 'Your flat’s walls are worn down, and it pays no rent until it is repaired: deliver this, and it is. ' : ''}Then the rest of the building is yours to buy: ${others} more ${others === 1 ? 'flat' : 'flats'}. Each package from a fuel, fire or police station repairs one flat, and each repaired flat adds rent. When every flat is done, the outside gets a fresh coat in the colour you choose. Between them, any other job pays as always.`,
  letsGo: 'Let’s go',
  flatRepairedRest: (n: number, price: string) => ` Next, the rest of the building: ${n} ${n === 1 ? 'flat' : 'flats'} for ${price}. Stop beside it to buy.`,
  flatRepaired: (rent: string, rest: string, party: boolean) => `Your flat is repaired: from tomorrow it pays ${rent} each day you come back.${rest}${party ? ' And it is ready for a party: stop beside it.' : ''}`,
  allFlatsRepaired: 'Every flat is repaired. One more package from a station: paint for the outside.',
  flatNRepaired: (n: number, of: number, rent: string) => `Flat ${n} of ${of} is repaired: it adds ${rent} rent from tomorrow. The stations’ rings flash green for the next.`,
  buildingDone: 'Your building is done',
  buildingDoneText: (units: number, rent: string) =>
    `All ${units} flats are repaired, and the building pays ${rent} each day you come back. The paint is there: follow the arrow, stop beside your building, and choose its colour.`,
  moneySafe: 'Your money is safe',
  moneySafeText: (amount: string, saved: string) =>
    `${amount} is in the bank now, ${saved} in all. Fines only take from the cash you carry. Whenever you carry a lot of it again, you'll be reminded, and the arrow shows the way to the nearest bank.`,
  paidIn: (amount: string, saved: string) => `${amount} paid in. You have ${saved} in the bank, safe from fines.`,
  noBankYet: 'No bank yet: your first home makes its town your home town, with its banks.',
  banksHomeOnly: 'Banks are only in your home town.',
  noBankHere: 'No bank in this part of town: drive on, and the next one shows.',
  banksIn: (place: string) => `Your banks are in ${place}: money there is safe from fines.`,
  atBank: 'You are at a bank: stop beside it and pay in.',
  bankWayOff: 'The way to the bank is off.',
  bankAfterParty: 'After the party, the arrow shows the nearest bank.',
  bankAfterJob: 'After this delivery, the arrow shows the nearest bank.',
  bankArrow: 'The arrow shows the nearest bank: stop beside it and pay in.',
  bankWhenFree: 'Stop beside a bank and pay in: the arrow shows it as soon as it is free.',
  toBankArrow: 'To the bank: the arrow shows the nearest one. Stop beside it and pay in.',
  toBank: 'To the bank: stop beside one and pay in.',
  keepCashSafe: 'Keep your cash safe',
  keepCashSafeText: (cash: string, cost: string, place: string) =>
    `You carry ${cash} in cash. If the police catch you, they take ${cost} of it, and a wreck costs a share too. Money in the bank is safe from fines, and it still pays for homes in ${place}. The arrow shows the nearest bank: stop beside it and pay in.`,
  showBank: 'Show me the bank',
  cashReminder: (cash: string, cost: string, arrow: boolean) => `You carry ${cash}. Caught by the police, you'd lose ${cost}: ${arrow ? 'the arrow shows the nearest bank' : 'a bank keeps it safe'}.`,
  rentLine: (arriving: boolean, paying: number, got: string | null, waits: string, repairs: string | null = null) => {
    const kept = repairs ? ` Repairs and upkeep took ${repairs}.` : '';
    const paid = got ? `${paying === 1 ? 'your home' : `your ${paying} homes`} paid you ${got} rent.${kept}${waits}` : waits.trim();
    return arriving ? `Welcome back. ${got ? 'Today ' : ''}${paid}` : `A new day: ${paid}`;
  },
  seeHomes: (text: string, how: string) => `${text} ${how} to see your homes.`,
  soFar: (money: string) => ` (${money} so far)`,
  needsRenovating: (so: string) => `Needs renovating: its rent waits until then${so}. A package from any station in its part of town renovates it`,
  disputeNote: { talk: 'They rang at its door: stop there to talk to them', insist: 'They wait for the part: a rush job from a fire station', accept: 'They wait for what it needs: a supply run from a fuel station, with no new dent', court: 'The court’s order: drive the officers from a police station to it, by the book', replace: 'The old boiler gave up: a package from any station brings a new one', moving: 'New tenants move in with your next delivery' } as Record<string, string>,
  tenantsNote: (moved: boolean, so: string, rest: string) => `${moved ? 'The tenants have moved out' : 'The tenants have stopped paying'}: its rent waits until it is settled${so}. ${rest}`,
  heldLine: (held: string, where: string, many: boolean, done: 'renovate' | 'dispute' | 'mixed') =>
    ` ${held} waits at ${where} until ${many ? 'they are' : 'it is'} ${done === 'renovate' ? 'renovated' : done === 'dispute' ? 'settled' : 'sorted out'}.`,
  nOfYourHomes: (n: number, _c: Case = 'nom') => `${n} of your homes`,
  needsRenovatingTitle: (kind: Kind) => `Your ${kind} needs renovating`,
  needsRenovatingText: (home: string, rent: string, over: boolean) =>
    `The walls of ${home} are worn down. Until it is renovated, its rent of ${rent} a day waits at the building: it is not lost. A package from any fuel, fire or police station brings what it needs${over ? ': their rings flash green now' : ': their rings flash green once your run of three is over'}. Deliver it to the building, and the rent that waited is yours.`,
  /** the lines as a package for the first-home mission is picked up: `n` the flat it repairs, of `units` */
  repairLines: (stage: 'flat' | 'rest' | 'paint', n: number, units: number): Record<'plain' | 'supply' | 'rush' | 'clean', string> => {
    if (stage === 'paint') {
      const line = 'Paint for the outside of your building: take it there, and then choose its colour';
      return { plain: line, supply: `${line}. A heavy load: mind the dents`, rush: `${line}. Quick, before the weather turns`, clean: `${line}. Drive clean or the job is gone` };
    }
    const which = stage === 'flat' ? 'your flat' : `flat ${n} of ${units}`;
    return {
      plain: `Things to repair ${which}: take them to your building`,
      supply: `Paint and plaster for ${which}: a heavy load, take it to your building`,
      rush: `A plumber's part for the pipes of ${which}: quick, the clock is short`,
      clean: `New locks and windows for ${which}: drive clean or the job is gone`,
    };
  },
  renovateLines: (home: string) => ({
    plain: `Things to renovate ${home}: take them to the building`,
    supply: `Paint and plaster for ${home}: a heavy load, take it to the building`,
    rush: `A plumber's part for ${home}: quick, the clock is short`,
    clean: `New windows for ${home}: drive clean or the job is gone`,
  }),
  credited: (banked: string | null, lost: string | null) => (banked ? ` ${banked} of it went to your bank: you hold the most cash there is.` : '') + (lost ? ` ${lost} did not fit: your cash and your bank are full.` : ''),
  renovated: (home: string, waiting: string | null, tip: string, extra: string) =>
    `${cap(home)} is renovated.${waiting ? ` The ${waiting} rent that waited there is yours,` : ''} ${waiting ? 'and the' : 'The'} tenants thank you with ${tip}.${extra}`,
  pointsNote: (flat: number, house: number, houses: boolean, how: string) =>
    `New: home points. Each delivery earns one; a flat takes ${flat}, a house ${house}. After your first delivery each day, one ${houses ? 'flat or house' : 'flat'} can be bought without a realtor. ${how} to see yours.`,
  dailyReady: (houses: boolean) => `Today one ${houses ? 'flat or house' : 'flat'} can be bought without a realtor: no points needed.`,
  dailyLater: (houses: boolean) => `After your first delivery today, one ${houses ? 'flat or house' : 'flat'} can be bought without a realtor: no points needed.`,
  dailyUsed: (houses: boolean) => `Today’s ${houses ? 'flat or house' : 'flat'} without a realtor is bought. Tomorrow there is another.`,
  boughtBuilding: (saved: string | null, others: number) =>
    `The whole building is yours.${saved ? ` ${saved} of it came from the bank.` : ''} The other ${others} ${others === 1 ? 'flat needs' : 'flats need'} repairing: the stations’ rings flash green again, and each repaired flat adds rent.`,
  bought: (what: string, saved: string | null, rent: string, party: boolean) =>
    `It's yours: ${what}.${saved ? ` ${saved} of it came from the bank.` : ''} It pays ${rent} rent each day you come back.${party ? ' Throw a party there: stop beside it.' : ''}`,
  bank: 'Bank',
  bankPanel: (saved: string, place: string) => `You have ${saved} here. Money in the bank is safe from fines and pays for homes in ${place}.`,
  payIn: (amount: string) => `Pay in ${amount}`,
  btnOpens: (text: string, after: string) => `${text}: opens ${after}`,
  btnTooBig: (text: string) => `${text}: too big for now`,
  btnAfter: (text: string, price: string, wait: number) => `${text}  ${price}: after ${en.moreDeliveries(wait)}`,
  btnPrice: (text: string, price: string, day: boolean, need: number) => `${text}  ${price}${day ? ' · no realtor needed' : need ? ` · ${need} points` : ''}`,
  yourKind: (kind: Kind): string => (kind === 'building' ? 'Your building' : kind === 'house' ? 'Your house' : 'Your flat'),
  panelWorn: 'The walls are worn down: it pays no rent until it is repaired. Take a package from a fuel, fire or police station: their rings flash green.',
  panelRepaired: (rent: string, others: number) => `Repaired: pays ${rent} rent each day you come back. The other ${others === 1 ? 'flat is' : `${others} flats are`} for sale.`,
  buyRest: 'Buy the rest of the building',
  panelRest: (n: number, of: number, rent: string) => `${n} of ${of} flats repaired: pays ${rent} rent each day you come back. A package from a station whose ring flashes green repairs the next.`,
  panelAllRepaired: (rent: string) => `Every flat is repaired: pays ${rent} rent each day you come back. One more package from a station brings the paint for the outside.`,
  panelPays: (rent: string) => `Pays ${rent} rent each day you come back.`,
  panelNotePays: (note: string, rent: string) => `${note}. Then it pays ${rent} rent each day you come back.`,
  talkTenants: 'Talk to the tenants',
  tenantsGetOut: 'Get out and walk to your tenants’ door: the small green ring.',
  colourLater: 'The colour you choose goes on once it is renovated.',
  // one owner per home (claims.ts, homesUi.ts)
  sold: 'Sold',
  soldText: (kind: 'house' | 'building' | 'flats', name: string | null, since: string) =>
    `${kind === 'house' ? 'This house' : kind === 'building' ? 'This building' : 'Every flat here'} ${kind === 'flats' ? 'belongs to other players' : `belongs to ${name ?? 'another player'}`}${since ? ` since ${since}` : ''}. Homes here can be bought only once.`,
  flatsTaken: (n: number, of: number) => `${n} of ${of} ${of === 1 ? 'flat is' : 'flats are'} owned by other players.`,
  btnOthersFlat: (text: string) => `${text}: other players own flats here`,
  btnChecking: (text: string) => `${text}: asking the realtor…`,
  justSold: 'Just sold to another player. Another home nearby is still for sale.',
  claimLimit: 'The realtor has done enough sales for you today. Try again tomorrow.',
  realtorOffline: 'Can’t reach the realtor right now. Try again in a moment.',
  homeLost: (what: string, paid: string) => `Another player bought it first: ${what}. You got your ${paid} back.`,
  showMyName: 'Show my name on my homes',
  showMyNameNote: (name: string) => `Other players then see “${name}” on your houses and buildings. Off: they see only your paint and a Sold sign.`,
  forSale: 'For sale',
  forSaleWorn: 'For sale, worn down',
  saleWorn: (floors: number, street: string, units: number, price: string, full: string | null) =>
    `A flat in ${floorsA(floors)} building${on(street)}, ${units} flats. The walls are worn down: it pays rent once it is repaired. ${price}${full ? `, not ${full}` : ''}.`,
  buyWorn: 'Buy the worn-down flat',
  cashShort: (cash: string) => `You have ${cash}: a delivery or two more.`,
  saleHouse: (street: string, rent: string) => `A house${on(street)}. Pays ${rent} rent each day you come back.`,
  buyHouse: 'Buy the house',
  saleFlats: (floors: number, inHouse: boolean, street: string, rent: string) => `Flats in ${floorsA(floors)} ${inHouse ? 'house' : 'building'}${on(street)}. One pays ${rent} rent each day you come back.`,
  buyFlat: 'Buy a flat',
  buyAll: (n: number) => `Buy all ${n}`,
  youHave: (cash: string, saved: string | null) => `You have ${cash}${saved ? ` and ${saved} in the bank` : ''}.`,
  pointsPanel: (n: number, flat: number, house: number, daily: string) => `You have ${n} ${n === 1 ? 'point' : 'points'}: one for each delivery. A flat takes ${flat}, a house ${house}. ${daily}`,
  paintIt: (name: string) => `Paint it ${name}`,
  ownColour: 'its own colour again',
  paintLabel: 'Paint it:',
  offerRent: (owned: number, rent: string, today: string | null) => `Your ${owned === 1 ? 'home pays' : `${owned} homes pay`} ${rent} rent each day you come back${today ? `. Paid today: ${today}` : ''}.`,
  saleNear: (what: string) => `For sale near here: ${what}`,
  saleNearText: (price: string, cash: string, bank: boolean, rent: string) => `${price}. You have ${cash}${bank ? ', counting the bank' : ''}. It pays ${rent} rent each day you come back.`,
  buyFor: (price: string) => `Buy it for ${price}`,
  saleNearWait: (what: string, price: string, wait: number) => `For sale near here: ${what}, ${price}. You can buy your next home after ${en.moreDeliveries(wait)}.`,
  cheapest: (what: string, price: string, missing: string, wait: number) => `The cheapest home near here is ${what}: ${price}. ${missing} more${wait ? ` and ${en.moreDeliveries(wait)}` : ''}, and it's yours.`,
  alsoNear: (what: string, price: string) => `Also near: ${what}, ${price}.`,
  stopBeside: 'Stop beside any building to see its price.',
  townHomes: (n: number) => (n === 1 ? '1 home' : `${n} homes`),
  townSub: (count: string, rent: string | null, plate: boolean) => `${count} · ${rent ? `${rent} a day` : 'no rent yet'}${plate ? ' · your home plate, where the banks keep your savings' : ''}`,
  paysADay: (rent: string) => `Pays ${rent} a day`,
  noRentYet: 'No rent yet',
  onTheMap: 'On the map',
  goThere: 'Go there',
  andMore: (n: number) => `and ${n} more`,
  repairsWorn: 'Worn down: no rent until it is repaired',
  repairsBuy: 'Repaired. The rest of the building is for sale',
  repairsRest: (n: number, of: number) => `${n} of ${of} flats repaired`,
  repairsPaint: 'Every flat repaired: paint for the outside comes next',

  // ---------------------------------------------------------------- parties (partyUi.ts, party.ts)
  /** whose party: null the player's own, '' a friend who gave no name, else the friend's name */
  partyOf: (occ: number, host: string | null, _c: Case = 'nom') => `${host === null ? 'your' : host ? `${host}’s` : 'your friend’s'} ${OCC[occ] ?? OCC[0]}`,
  /** the friend's place, for a party at a friend's: "Lena’s place" */
  friendPlace: (host: string) => `${host ? `${host}’s` : 'your friend’s'} place`,
  aFriend: 'a friend',
  partyArrive: (back: string, clock: string, host: string, occ: number) => (back ? `${cap(back)}’s time to beat: ${clock}` : `${host ? `${host}’s` : 'A friend’s'} ${OCC[occ] ?? OCC[0]}: you are invited`),
  laneCard: (walk: number, corner: boolean, whose: string) =>
    corner ? ` The lanes to ${whose} door are too narrow for a car, so the friends meet you at the corner where a car can go.` : walk ? ` The lane to ${whose} door is too narrow for a car: park where it gets narrow and walk the last ${walk} m. The clock allows for it.` : '',
  laneSay: (walk: number, corner: boolean) => (corner ? ': the friends meet you at the corner, the lanes are too narrow for a car' : walk ? `. Walk the last ${walk} m: the lane is too narrow for a car` : ''),
  throwParty: (n: number) => (n ? `Throw a party · ${n} home ${n === 1 ? 'point' : 'points'}` : 'Throw a party'),
  partyHud: (shop: boolean) => (shop ? 'Drinks and snacks' : 'Pizza'),
  partyPause: (shop: boolean, occ: number, host: string | null) => `You are fetching ${shop ? 'the drinks and snacks' : 'the pizza'} for ${en.partyOf(occ, host)}.`,
  partyNoRoute: 'No way by road from here to a place for food: try another of your homes.',
  partyAtHome: (occ: number, kind: Kind) => `${cap(OCC[occ] ?? OCC[0])} at your ${kind}`,
  partyOffer: (shop: boolean, invented: boolean, lane: string, pays: number, max: number, due: boolean, best: string | null, run: boolean) =>
    `Friends are coming over tonight, and nobody got the food. Fetch ${shop ? 'the drinks and snacks' : 'the pizza'} from ${shop ? 'the supermarket' : 'the restaurant'}${invented ? ' around the corner' : ''}: the pink sign, and the arrow shows the way. Then bring ${shop ? 'them' : 'it'} to your door before ${shop ? 'the drinks get warm' : 'it gets cold'}: the clock starts when you pick ${shop ? 'them' : 'it'} up.${lane}` +
    (pays === max ? ` A party is worth ${max} home points, once a day.` : pays ? ` Today it is worth ${pays} home ${pays === 1 ? 'point' : 'points'}: your points are nearly full.` : due ? ' Your home points are full, so this one is for fun: spend some on a home, and a party pays again.' : ` Today’s ${max} party points are yours already: this one is for fun.`) +
    (best ? ` Your best: ${best} from pickup to door.` : '') +
    (run ? ' The run you are on stops here.' : ''),
  partyFriendTitle: (occ: number, host: string) => cap(en.partyOf(occ, host)),
  /** a friend's party from a link: `back` who sent their time back, `mine` the party is at the player's own home */
  partySent: (shop: boolean, back: string, mine: boolean, host: string, by: string, occ: number, clock: string | null, lane: string) => {
    const it = shop ? 'them' : 'it';
    const food = shop ? 'the drinks and snacks' : 'the pizza';
    const fetch = `fetch ${it} from ${shop ? 'the supermarket' : 'the restaurant'} with the pink sign (the arrow shows the way), and bring ${it} ${mine ? 'to your door' : 'back here'} before ${shop ? 'the drinks get warm' : 'it gets cold'}. The clock starts at the pickup.${lane}`;
    return back
      ? `${cap(back)} brought ${food} to ${en.partyOf(occ, mine ? null : host)} in ${clock}. Your turn: take a car, ${fetch}`
      : mine
        ? `Friends are coming over tonight, and nobody got the food. Take a car, ${fetch}${clock ? ` The time in this link: ${clock}.` : ''}`
        : `${host || 'Your friend'} has friends over tonight, and ${food} ${shop ? 'are' : 'is'} still missing. Take a car, ${fetch}${clock ? ` ${cap(by || host || 'your friend')} did it in ${clock}.` : ''}`;
  },
  partyPaysToday: (n: number) => ` A party is worth ${n} home ${n === 1 ? 'point' : 'points'} today.`,
  partyCalledOff: 'Party called off. The open jobs are back.',
  partyOnBoard: (shop: boolean, where: string, lane: string) => `${shop ? 'Drinks and snacks are on board: get them' : 'The pizza is on board: get it'} to ${where} before ${shop ? 'the drinks get warm' : 'it gets cold'}${lane}`,
  partyWalk: (where: string) => `Leave the car here and walk the last bit: the lane to ${where} is too narrow for a car.`,
  partyFailTitle: (lost: boolean, shop: boolean) => (lost ? `${shop ? 'The drinks and snacks are' : 'The pizza is'} gone` : `${shop ? 'The drinks and snacks got warm' : 'The pizza got cold'}`),
  partyFailText: (lost: boolean, shop: boolean, where: string) =>
    `${lost ? `${shop ? 'The drinks and snacks' : 'The pizza'} didn’t make it through that` : `The clock ran out before ${shop ? 'the drinks and snacks' : 'the pizza'} got to ${where}`}. The friends are still waiting: the same place, the same way.`,
  tryAgain: 'Try again',
  partyVersus: (d: number, them: string, gap: string) => (Math.abs(d) < 0.5 ? `, just as fast as ${them}` : d < 0 ? `: ${gap} faster than ${them}` : `. ${cap(them)} was ${gap} faster`),
  partyGuestDone: (shop: boolean, time: string, versus: string, own: boolean) =>
    `${shop ? 'The drinks and snacks' : 'The pizza'} got there in ${time} from the pickup${versus}.${own ? '' : ' A party of your own needs a home of your own: do a couple of deliveries, and you’ll be shown a cheap flat.'}`,
  partyRecord: (gap: string) => ` Your best yet, ${gap} faster than before.`,
  partyPoints: (added: number, due: boolean, max: number) => (added ? ` +${added} home ${added === 1 ? 'point' : 'points'}.` : due ? ' Your home points are full: spend some on a home.' : ` Today’s party points are yours already; tomorrow’s party brings ${max} more.`),
  partyHostDone: (shop: boolean, where: string, time: string, versus: string, rest: string) => `${shop ? 'The drinks and snacks' : 'The pizza'} got to ${where} in ${time} from the pickup, ${shop ? 'still cold' : 'still warm'}${versus}.${rest}`,
  partyGuestTitle: (shop: boolean, occ: number, host: string | null) => `You brought ${shop ? 'the drinks and snacks' : 'the pizza'} to ${en.partyOf(occ, host)}`,
  partyCanStart: (occ: number) => `${cap(OCC[occ] ?? OCC[0])} can start`,
  partyAskGuest: (them: string) => `Let ${them} know you made it?`,
  partyAskHost: (occ: number) => `Someone still missing for tonight’s ${OCC[occ] ?? OCC[0]}?`,
  partySendGuest: (them: string) => `Send ${them} your time`,
  partySendHost: 'Send them a link',
  partyNoGuest: 'No, just keep driving',
  partyNoHost: 'No, we’re a full house',
  partyNoteGuest: (them: string, occ: number) => `The link is ${them}’s ${OCC[occ] ?? OCC[0]} again, with your time.`,
  partyNoteHost: (kind: string, shop: boolean, clock: string, warn: boolean) =>
    `Whoever opens it starts at your ${kind} and fetches ${shop ? 'the drinks and snacks' : 'the pizza'} from the same place, against your ${clock}.${warn ? ` The link shows where your ${kind} is in the game.` : ''}`,
  partyShareHost: (occ: number, place: string, shop: boolean, clock: string) =>
    `${cap(OCC[occ] ?? OCC[0])} at my place${place ? ` in ${place}` : ''} tonight: can you bring ${shop ? 'the drinks and snacks' : 'the pizza'}? I got ${shop ? 'them' : 'it'} there in ${clock}.`,
  partyShareGuest: (occ: number, shop: boolean, clock: string) => `I brought ${shop ? 'the drinks and snacks' : 'the pizza'} to your ${OCC[occ] ?? OCC[0]} in ${clock}.`,
  partyAfterHost: 'Whoever opens it comes to your party.',
  partyAfterGuest: 'Sent.',
  partyAgainHost: 'Send it to someone else',
  partyAgainGuest: 'Send it again',
  partyDoneHost: 'That’s everyone',
  // ---------------------------------------------------------------- birthday wishes (game/invite.ts, inviteUi.ts)
  birthdayWish: 'Birthday wish',
  wishNoteBack: 'The link is your birthday party again, with your time.',
  inviteNoRoute: 'No way by road from here to a restaurant: this link can’t start here. Try an address on a street.',
  inviteWhere: (_name: string) => 'your birthday party',
  inviteTitle: (name: string) => (name ? `${name}’s birthday 🎂` : 'A birthday party 🎂'),
  inviteText: (name: string, from: string, invented: boolean, lane: string) =>
    `${from ? `${from} wishes you a happy birthday${name ? `, ${name}` : ''}!` : `Happy birthday${name ? `, ${name}` : ''}!`} Your guests are here, and the pizza is still missing. Take a car, fetch it from the restaurant${invented ? ' around the corner' : ''} with the pink sign (the arrow shows the way), and bring it back to your party before it gets cold. The car radio knows what to play.${lane}`,
  inviteDone: (name: string, time: string) => `The pizza got there in ${time} from the pickup, still warm. Happy birthday${name ? `, ${name}` : ''}! 🎉`,
  inviteSong: (name: string) => `♪ Happy Birthday${name ? `, ${name}` : ''}`,
  inviteArrive: (name: string) => `Happy birthday${name ? `, ${name}` : ''}! Your party is waiting`,
  makerTitle: 'Birthday wish',
  makerIntro: 'Send it to the one whose birthday it is: they start at their own party, the guests are there, and they drive to fetch the pizza, with Happy Birthday on the car radio.',
  makerName: 'Whose birthday?',
  makerFrom: 'Your name',
  makerAddress: 'Address of the party',
  makerAddressBday: 'Their address',
  makerAddressHint: 'Street, number, town',
  makerMake: 'Make the link',
  makerLooking: 'Looking up the address…',
  makerFound: (place: string) => `Found: ${place}`,
  makerNone: 'That address wasn’t found. Try it with the town’s name.',
  makerSilent: 'The address search didn’t answer. Try again in a moment.',
  makerEmpty: 'Write the address first.',
  makerShare: 'Send the link',
  makerTry: 'Try it yourself',
  makerCopied: 'Link copied.',
  makerShareText: (name: string) => (name ? `Happy birthday, ${name}! Your guests are waiting for the pizza. Go fetch it:` : 'Happy birthday!'),
  makerBack: 'To the game',
  inviteToRuns: 'Play on: a run of three deliveries',
  partyInviteWhere: (from: string) => (from ? `${from}’s party` : 'the party'),
  partyInviteTitle: (from: string) => (from ? `${from}’s party 🎉` : 'A party 🎉'),
  partyInviteText: (from: string, plan: string, shop: boolean, invented: boolean, lane: string, bring: string) =>
    `${from ? `${from} invites you to a party!` : 'You are invited to a party!'}${plan ? ` What’s planned: ${plan}.` : ''} ` +
    (bring
      ? `You’re bringing: ${bring}. On your way there, pick it up at the ${shop ? 'supermarket' : 'shop'}${invented ? ' around the corner' : ''} with the pink sign (the arrow shows the way), and get it to the party in time.`
      : `On your way there, fetch ${shop ? 'drinks and snacks from the supermarket' : 'the pizza from the restaurant'}${invented ? ' around the corner' : ''} with the pink sign (the arrow shows the way), and bring ${shop ? 'them' : 'it'} to the party before ${shop ? 'the drinks get warm' : 'it gets cold'}.`) +
    ` A car is right beside you.${lane}`,
  partyInviteDone: (_from: string, plan: string, shop: boolean, time: string, bring: string) =>
    `You made it, with ${bring || (shop ? 'the drinks and snacks' : 'the pizza')}, ${time} after the pickup.${plan ? ` Now: ${plan}.` : ''} Have fun! 🎉`,
  bringOnBoard: (bring: string, where: string, lane: string) => `${bring} is on board: get it to ${where} before the time runs out${lane}`,
  bringPause: (bring: string, where: string) => `You are bringing ${bring} to ${where}.`,
  bringFailTitle: (lost: boolean, bring: string) => (lost ? `Lost: ${bring}` : `Too late with ${bring}`),
  bringFailText: (lost: boolean, bring: string, where: string) =>
    `${lost ? `${bring} didn’t make it through that` : `The clock ran out before ${bring} got to ${where}`}. The guests are still waiting: the same shop, the same way.`,
  bringTitle: (bring: string, where: string) => `You brought ${bring} to ${where}`,
  partyInviteArrive: (from: string) => `${from ? `${from}’s party` : 'A party'}: you are invited`,
  makerTitleParty: 'Party invitation',
  makerIntroParty: 'Whoever opens the link starts a little way off, picks up drinks and snacks on the way, and drives to your party.',
  makerPlan: 'What’s planned?',
  makerPlanHint: 'e.g. barbecue in the garden, from 6 pm',
  makerBring: 'What should they bring? (optional)',
  makerBringHint: 'e.g. potato salad, crisps, juice',
  makerBringNote: 'One link per guest: change this field and make a new link for the next one.',
  makerShareTextParty: (from: string) => `${from ? `${from} invites you` : 'You’re invited'} to a party! Drive over:`,
  gapSeconds: (s: number) => `${Math.round(s)} s`,

  // ---------------------------------------------------------------- the story (story.ts, storyUi.ts, find.ts)
  chapters: ['Arrival', 'Making rent', 'A roof over your head', 'Safe money', 'The regulars', 'Housewarming', 'The whole building', 'Landlord', 'A stolen car', 'Your own garage'] as string[],
  heading: (n: number, of: number, name: string) => `Chapter ${n} of ${of} · ${name}`,
  chapterOf: (n: number, of: number) => `Chapter ${n} of ${of}`,
  chapterDone: (n: number, of: number) => `Chapter ${n} of ${of}: done`,
  and: ' and ',
  /** "a, b and c" */
  list: (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`),
  senderPump: (name: string) => `${name} · the pump`,
  senderFlame: (name: string) => `${name} · the fire station`,
  senderShield: (name: string) => `${name} · the police`,
  senderNeighbour: (name: string) => `${name} · your neighbour`,
  yourFriends: 'Your friends',
  yourTenants: 'Your tenants',
  thePump: 'The pump',
  /** "Theo at the fire station", or the station alone */
  atStation: (kind: 'supply' | 'rush' | 'clean', who: string) => {
    const where = { supply: 'the pump', rush: 'the fire station', clean: 'the police station' }[kind];
    return who ? `${who} at ${where}` : where;
  },
  aStation: { supply: 'a fuel station', rush: 'a fire station', clean: 'a police station' } as Record<string, string>,
  goal1: 'Get in a car and deliver a package.',
  goal2: 'One more delivery, and a flat of your own is in reach.',
  goal3Repair: 'Repair your flat: take a job at a fuel, fire or police station. Their rings flash green.',
  goal3Find: 'Buy a worn-down flat: stop beside a building with a green $ sign.',
  goal3Cash: (min: string) => `Buy a worn-down flat. One is offered once you carry ${min}: a delivery or two more.`,
  goal3Run: 'Buy a worn-down flat. Finish your run, and the game shows you where.',
  goal3Next: 'Buy a worn-down flat. After your next delivery, the game shows you where.',
  goal3More: 'Buy another home: stop beside a building that is for sale.',
  goal7More: 'Buy another whole building: stop beside one to see its price.',
  goal4: (town: string) => `Keep your cash safe from fines: pay it in at a bank in ${town}.`,
  goal5Done: 'Done: they all know you now.',
  goal5Away: (stations: string) => `Do a job at ${stations}: they count wherever you are.`,
  goal5: (people: string) => `Do a job for ${people}.`,
  goal6: (many: boolean) => `Throw a party at ${many ? 'one of your homes' : 'your home'}: stop beside it.`,
  goal7Buy: 'Buy the rest of your building: stop beside it. Then repair it flat by flat, and choose its colour.',
  goal7Rest: 'Repair your building flat by flat: each package from a fuel, fire or police station repairs one. Their rings flash green.',
  goal7Paint: 'Every flat is repaired. One more package from a station brings the paint for the outside.',
  goal7Own: 'Own a whole building: stop beside one to see its price.',
  goal7Wait: (n: number) => `Own a whole building. They are for sale once you have ${n} homes.`,
  yourHome: 'your home',
  /** chapter 8, by the dispute's stage; `at` is the home, as the lines name it (`homeRef`), in the case each needs */
  goal8: (stage: string, at: (c: Case) => string, town: string, first: string) =>
    ({
      talk: `The tenants in ${at('dat')} have stopped paying and rang at its door: stop there to talk to them.`,
      insist: `Bring the part for ${at('acc')} from a fire station, in time.`,
      accept: `Bring what ${at('nom')} needs from a fuel station, with no new dent.`,
      court: `Drive the officers from a police station to ${at('dat')}, by the book.`,
      replace: `A package from any station brings the new boiler for ${at('acc')}.`,
      moving: `New tenants move into ${at('acc')} with your next delivery.`,
    })[stage] ??
    (first
      ? `Your tenants have something to say. First ${first} needs renovating: a package from any station brings what it needs.`
      : `Your tenants have something to say: drive to one of your homes in ${town}.`),
  goal9: 'The pump’s attendant needs a hand: a customer’s car was taken while she paid. Find it and bring it back.',
  goal10Buy: 'The garage you brought the car to is for sale: buy it, then park a car there. It’s yours to keep.',
  goal10Park: 'Park a car at your garage: stop beside it in any car, and it’s yours to keep.',
  wayGarage: 'The arrow shows the way to the garage.',
  noGarage: 'No garage in this part of town: drive on, or try another part of town.',
  goalLater: 'Comes in a later update.',
  hello: {
    supply: "Heard you're new around here. I always have loads that need a careful driver. Come by the pump.",
    rush: 'Need someone quick. Come by the fire station.',
    clean: 'If you can drive by the book, I have work for you. Police station, when you are ready.',
  } as Record<string, string>,
  neighbourWelcome: (worn: boolean) => (worn ? 'Welcome to the house! The walls have been grey for years. Any of the stations nearby can bring what it needs.' : 'Welcome to the house! Good to have someone new on the stairs.'),
  firstRepair: {
    supply: "So you're the one in the grey flat. Here's your plaster. It's heavy: mind the corners.",
    rush: 'A part for your boiler. Your flat has been cold long enough. Quick!',
    clean: "New windows for your flat. Drive by the book, or they don't arrive.",
  } as Record<string, string>,
  thanksSupply: (dented: boolean) => (dented ? "Delivered. A new dent on the way, but it's all here. You'll do." : "Delivered, and the load in one piece. You'll do."),
  thanksRush: "That was quick. I'll call on you again.",
  thanksClean: 'Clean all the way. Thank you.',
  housewarming1: "You've got a place and you didn't tell us?!",
  housewarming2: "We're coming tonight. Nobody got food.",
  partyThanks: 'Best night in ages. Same again soon?',
  buildingRest: "The owner is selling the rest of the house. Honestly, you'd look after it better.",
  buildingAny: 'There are whole buildings for sale around here. You would look after one better than most.',
  buildingThanks: (own: boolean) => (own ? 'The whole house looks new. Thank you.' : 'A whole building of your own. It is in good hands.'),
  /** `garage`: the car goes to a garage, where one stands near; else back to the pump */
  findAsk: (car: string, garage: boolean) => `A customer left her keys in while she paid, and someone drove off in her car: ${car}. Whoever took it won't keep it long, it'll be parked somewhere near. Can you find it and ${garage ? 'take it to the garage? They’ll look it over for her.' : 'bring it back?'}`,
  findThanks: "You found it! She's so happy she says drive it for the rest of the day. And this is from me.",
  findWrecked: 'Well, you found it. The tow truck will do the rest. Thanks all the same.',
  /** the car to find: its colour and kind by their number in `find.ts` */
  car: (look: number, kind: number, _c: Case = 'nom') => `a ${['pink', 'lime-green'][look] ?? 'pink'} ${['car', 'van', 'sports car'][kind] ?? 'car'}`,
  theCar: (_c: Case = 'nom') => 'the car',
  findTitle: 'A customer’s car is gone',
  findCard: (ask: string, garage: boolean) => `“${ask}” Look in the orange circle on the little map. Once you see it, get in and drive it ${garage ? 'to the garage' : 'back to the pump'}.`,
  findIt: 'Find it',
  findNoStreet: 'No good street for it here. She’ll ask again tomorrow.',
  findGo: (car: string) => `Drive to the orange circle and look around for ${car}.`,
  findSpotted: (car: string) => `There it is: ${car}. Get in.`,
  findCloser: 'Someone saw it nearby: the circle is smaller now.',
  findIn: (garage: boolean) => `Now ${garage ? 'to the garage' : 'back to the pump'}: the yellow ring. Stop at it to hand it over.`,
  findOut: (garage: boolean) => `Get back in to take it to the ${garage ? 'garage' : 'pump'}.`,
  /** `garage`: begun at a garage, where it can be begun again */
  findDropped: (garage: boolean) => (garage ? 'The search is off. Start it again at a garage.' : 'The search is off. She’ll ask again another day.'),
  findSoFar: (who: string) => `${who}'s customer got her car back.`,
  findSoFarWrecked: "You found the customer's car, and the tow truck took it back.",
  findPaid: (done: boolean, pay: string) => `${done ? 'Handed over' : 'Found, but wrecked'}  +${pay}`,
  findMenu: (car: string, garage: boolean) => `Find ${car} in the orange circle on the little map, get in, and drive it ${garage ? 'to the garage' : 'back to the pump'}.`,
  waitsAtHome: (home: string) => `at ${home}, in another part of town`,
  waitsIn: (town: string) => `in ${town}`,
  laterUpdate: (n: number, name: string) => `Chapter ${n}, ${name}, comes in a later update.`,
  tomorrow: (n: number, name: string) => `Come back tomorrow for chapter ${n}: ${name}.`,
  knowYou: (three: string) => `${three} know you now. They'll write when they need you.`,
  storyEnd: (building: boolean, town: string, moved: boolean) =>
    `${building ? `Your own building${town ? ` in ${town}` : ''}` : `Your own homes${town ? ` in ${town}` : ''}`}, and ${moved ? 'new tenants' : 'tenants who know you'}. That's the whole story so far.`,
  waitsLine: (where: string) => `Waits ${where}: the menu's Story tab takes you there.`,
  thePeople: 'The people at the stations',
  three: (a: string, b: string, c: string) => `${a}, ${b} and ${c}`,
  moreLater: (three: string) => `${three} have more for you: their own stories go on in later updates.`,
  wayFlatsArrow: 'The arrow shows the way to the worn-down flats.',
  wayFlatsHere: 'You are there: stop beside a building with a green $ sign.',
  wayFlatsNone: 'No worn-down flats near here: drive on, and the arrow shows the next.',
  wayElsewhere: (where: string) => `That is ${where}: the menu's Story tab takes you there.`,
  noHomeHere: 'None of your homes is in this part of town.',
  wayTenants: 'The arrow shows the way to your tenants’ door: stop there, they are waiting at it.',
  /** the line over the game while a customer's car is looked for, by the step the player is at */
  findLine: (stage: 'search' | 'look' | 'seen' | 'back', car: (c: Case) => string, far: string, garage: boolean) =>
    ({
      search: `Find ${car('acc')} · <b class="find">orange circle</b>${far}`,
      look: `Look around the circle for ${car('acc')}`,
      seen: `There it is: get in${far}`,
      back: `Drive it ${garage ? 'to the garage' : 'back to the pump'} · <b>yellow ring</b>${far}`,
    })[stage],
  /** the line over the game while the open chapter's way is shown: its name, and the tenants' step */
  storyLine: (chapter: string, step: string, far: string) => `${chapter}${step ? ` · ${step}` : ''}${far}`,
  lineTenantsDrive: 'drive to their door',
  lineTenantsWalk: 'get out, walk into the <b class="home">green ring</b>',
  /** a message that belongs to what is on now */
  msgWay: 'Tap for the way',
  followingChapter: (name: string) => `Followed: ${name}. The arrow comes back to it after every other job.`,
  followingTenants: 'Followed: your tenants. The arrow comes back to them after every other job.',
  stopFollowing: 'Stop following',
  msgNow: 'Now',
  wayHome: 'The arrow shows the way to your home.',
  wayStation: 'The arrow shows the nearest station.',
  noStation: 'No station in this part of town: drive on, and the next one shows.',
  opensNext: (n: number) => `Opens on your next day of play. Chapter ${n} is done.`,
  happensAt: (where: string, goal: string) => `This chapter happens ${where}. ${goal}`,
  goTo: (where: string) => `Go to ${where}`,
  showWay: 'Show the way',
  upToDate: 'You are up to date',
  wholeStory: 'The whole story, played',
  storyBegins: 'Your story begins as you play.',
  stateDone: 'Done',
  stateNow: 'Now',
  stateComing: 'Coming',
  stateUnplayed: 'Not played',
  playNow: 'Play now',
  playAgain: 'Play again',
  /** the card of a chapter picked on the Story tab: what it asks, and that the open one comes back */
  pickText: (goal: string, back: string) => `${goal}${back ? ` Then you go on with ${back}.` : ''}`,
  storySoFar: 'The story so far',
  messages: 'Messages',
  storyFoot: 'Each chapter opens as soon as the one before is done. Tap a chapter you have reached to play it, or to play it again.',

  // ---------------------------------------------------------------- the tenants' dispute (dispute.ts, homesUi.ts)
  tenantWhat: ['a student', 'a couple with a baby', 'a retired teacher', 'a nurse on night shifts', 'a musician', 'two flatmates', 'a bus driver', 'a cook', 'a young family', 'a carpenter'] as string[],
  tenantNote: (broken: boolean, two: boolean, flat: boolean) =>
    broken ? `The heating's been broken for three weeks. We're not paying for a cold ${flat ? 'flat' : 'house'}.` : two ? "We're sorry. One of us lost a job this month. Can we talk?" : "I'm sorry. I lost my job this month. Can we talk?",
  choiceInsist: 'Insist on all of it: a rush job, the part for the boiler from a fire station. In time, they pay everything; too late, and it goes to court.',
  choiceAccept: (flat: boolean) => `Accept part of it: a supply run, what the ${flat ? 'flat' : 'house'} needs from a fuel station. With no new dent, they pay what waited, at a fifth less rent for a week; dented, the old boiler gives up for good.`,
  pickInsist: (fit: boolean, where: (c: Case) => string) => (fit ? `The part for the heating at ${where('dat')}: what they need most, so a little more time. Quick all the same` : `The part for the boiler at ${where('dat')}: quick, the clock is short`),
  pickAccept: (fit: boolean, where: (c: Case) => string) => (fit ? `What ${where('nom')} needs: they need the break most, so a lighter load. No new dent` : `A heater and tools for ${where('acc')}: a heavy load, no new dent`),
  pickCourt: (officer: string, where: (c: Case) => string) => `${officer} and a colleague, with the court's order: drive them to ${where('dat')} by the book`,
  pickBoiler: (where: (c: Case) => string) => ({
    plain: `A new boiler for ${where('acc')}: take it to the building`,
    supply: `A new boiler for ${where('acc')}: a heavy load, take it to the building`,
    rush: `A new boiler for ${where('acc')}: quick, the clock is short`,
    clean: `A new boiler for ${where('acc')}: drive clean or the job is gone`,
  }),
  answerInsist: (ok: boolean, broken: boolean, flat: boolean) =>
    ok ? (broken ? "Warm again at last. Here's everything we owe, and a little extra." : "Here's all of it. It wasn't easy, but it's done.") : broken ? `Still no heating. We're not paying for a cold ${flat ? 'flat' : 'house'}.` : "We just can't pay all of it. We're sorry.",
  answerAccept: (ok: boolean) => (ok ? "Thank you for understanding. We'll manage from here." : "The old boiler gave up this morning, for good. Nobody's fault: it was ancient."),
  answerReplace: 'Warm and working. Thank you.',
  tenantsWelcome: 'Thanks for having us! We love the place already.',
  officerOrder: (kind: Kind) => `I have the court's order for your ${kind}. Pick us up at the station, and drive by the book.`,
  officerDone: "Done, and peacefully. They've found a place nearby.",
  soFarInsist: (at: string, ok: boolean, late: boolean) => (ok ? `${at}you insisted, and the part came in time. They paid all they owed.` : `${at}you insisted, the part ${late ? 'came too late' : 'never arrived'}, and the court ordered them out.`),
  soFarAccept: (at: string, ok: boolean) => (ok ? `${at}you met them halfway, and the load arrived in one piece.` : `${at}you met them halfway, but the old boiler gave up for good.`),
  twoOfficers: 'Two officers',
  noteTitle: 'A note from your tenants',
  noteText: (words: string, names: string, what: string, home: string, rent: string) =>
    `“${words}” ${names}, ${what}, in ${home}. Until it is settled, its rent of ${rent} a day waits at the building: it is not lost. Park near it, get out and walk to their door, the small green ring, to talk to them.`,
  talkTitle: 'Your tenants want to talk',
  insistAll: 'Insist on all of it',
  acceptPart: 'Accept part of it',
  ringsGreen: (over: boolean) => (over ? 'their rings flash green' : 'their rings flash green once your run of three is over'),
  choseInsist: (when: string, fit: boolean) => `You insist on all of it. The part comes from a fire station, on a rush job: ${when}.${fit ? ' It’s what they need most: a little more time on the clock.' : ''}`,
  choseAccept: (flat: boolean, when: string, fit: boolean) => `You accept part of it. What the ${flat ? 'flat' : 'house'} needs comes from a fuel station, on a supply run: ${when}.${fit ? ' It’s what they need most: a lighter load.' : ''}`,
  courtDone: (names: string, home: string, bill: string, how: 'rent' | 'both' | 'money', unpaid: string | null) =>
    `The court’s order is carried out: ${names} have moved out of ${home}. The bill of the court and the officers: ${bill}${how === 'rent' ? ', paid from the rent that waited' : how === 'both' ? ', paid from the rent that waited and your money' : ''}${unpaid ? `; ${unpaid} of it you couldn’t pay` : ''}. New tenants move in with your next delivery.`,
  courtTitle: 'The court’s order',
  courtText: (names: string, home: string, officer: string | null, bill: string) =>
    `${names} still won’t pay, and the court has ordered them to move out of ${home}. ${officer ? `${officer} and a colleague carry` : 'Two officers carry'} out the order: pick them up at a police station and drive them there without breaking the law. Nobody is arrested: the tenants move out, and new ones move in. The bill of the court and the officers is high: ${bill}, five days of its rent.`,
  boilerTitle: 'The old boiler gave up',
  boilerText: (home: string, cost: string, when: string) =>
    `In ${home} the old boiler has broken for good, and a new one costs ${cost}, three days of its rent. One more package from any fuel, fire or police station brings it: ${when}. Then it is settled, at the rent you agreed.`,
  officersWait: 'The officers wait at the police station: pick them up again, and drive by the book.',
  boilerWaits: (home: string) => `The new boiler for ${home} waits: a package from any station brings it.`,
  settledInsist: (where: string, waited: string | null, tip: string) => `${where}: settled. ${waited ? `The ${waited} rent that waited is yours, and the` : 'The'} tenants add ${tip}.`,
  settledAccept: (where: string, waited: string | null, rent: string) => `${where}: settled.${waited ? ` The ${waited} rent that waited is yours.` : ''} For a week their rent is a fifth lower: ${rent} a day.`,
  settledReplace: (where: string, cost: string, waited: string | null, paid: string | null) =>
    `${where}: a new boiler, and it is settled. It cost ${cost}${waited ? `, paid from the ${waited} rent that waited` : ''}${paid ? `; ${paid} came from your money` : ''}. For a week the rent is a fifth lower, as agreed.`,
  newTenants: (home: string, names: string, what: string, waited: string | null, extra: string) => `New tenants in ${home}: ${names}, ${what}.${waited ? ` The ${waited} rent that waited there is yours.` : ''}${extra}`,
  guests: (names: string, two: boolean) => `${names}, your tenant${two ? 's' : ''}, came too, and brought dessert.`,

  // ---------------------------------------------------------------- the doorbell (doorbellUi.ts)
  bellLabel: 'Doorbell: someone is at your door',
  bellTitle: 'Someone rang at your door: go there now (T)',
  /** the friends' text as the bell rings (`homeRef`, in the case asked); `first`: no party thrown yet, the story's housewarming */
  friendsRing: (at: (c: Case) => string, first: boolean) => (first ? `Surprise! We're outside ${at('nom')}, for the housewarming.` : `Ding dong! We're outside ${at('nom')}.`),
  /** said again as the bell rings on a later visit */
  bellStill: (friends: boolean) => (friends ? "We're still waiting at your door!" : "We're still waiting to talk to you."),
  bellRent: (rent: string) => `Their rent of ${rent} a day waits until it is settled.`,
  bellGoBtn: 'Go there now',
  /** under the bell: who rang */
  bellWho: (friends: boolean) => (friends ? 'Friends' : 'Tenants'),
  bellOr: 'or drive there when you are done',
  bellGo: (at: (c: Case) => string) => `To ${at('acc')}: everything else is put down, and the arrow shows the way to the door.`,
  bellGemFirst: 'First bring the car you won home to your garage. Then the door.',
  /** a way asked for in the menu while a run of three was on: the run is put down for it */
  runLeft: 'Your run of three is put down: the arrow shows the way you asked for.',
  /** the line over the game on the way to the door */
  bellLine: (friends: boolean, far: string) => `${friends ? 'Your friends' : 'Your tenants'} at the door${far}`,
  bellWalk: 'Get out and walk to the door: they are waiting there.',

  // ---------------------------------------------------------------- errands (errandsUi.ts)
  yourNeighbour: 'Your neighbour',
  /** the ask, by the errand and the kind of place found (null: one made up on a building) */
  errandAsk: (k: ErrandKind, s: SpotKind | null) => ERRAND_ASK_EN[k](s),
  errandGoBtn: 'Go there',
  errandNoBtn: 'Not now',
  errandGo: (k: ErrandKind, s: SpotKind | null) => `To ${placeEn(k, s)}: the arrow shows the way. Stop at the ring.`,
  errandLater: 'Finish what you are doing first. They will ask again.',
  /** the line over the game on the way; `far` is " · 420 m" */
  errandLine: (k: ErrandKind, s: SpotKind | null, far: string) => `${ERRAND_LINE_EN[k]} ${placeEn(k, s)}${far}`,
  errandDone: (k: ErrandKind, s: SpotKind | null) => ERRAND_DONE_EN[k](s),
  errandPaid: (amount: string) => `Errand done: +${amount}`,
  /** the friends at the door; `first`: no party thrown yet, the story's housewarming */
  friendsAtDoor: (first: boolean) => (first ? 'There you are! Nobody got the food for the housewarming.' : 'There you are! Nobody got the food.'),
  /** a dispute's tenants at their door; `two`: two of them */
  tenantsMeet: (two: boolean) => (two ? 'Thanks for coming. We need to talk.' : 'Thanks for coming. I need to talk to you.'),

  // ---------------------------------------------------------------- the garage (garageUi.ts)
  garage: 'Garage',
  garageCars: (n: number, spots: number, fee: string) => `Your cars here: ${n} of ${spots} spots taken. Each costs ${fee} a day.`,
  garageEmpty: (spots: number, fee: string) => `Your garage. Park a car here and it is yours: ${spots} spots, ${fee} a day for each car.`,
  /** a garage that is not the player's: what it is, what it costs, and the day's fee for each car */
  garageForSale: (price: string, fee: string) => `A repair and paint shop with room for three cars of yours. ${price}, then ${fee} a day for each car kept.`,
  garageNotYet: 'Not for sale yet. Bring a customer’s car back here first.',
  /** the car to find, begun at a garage: its button, and what the garage says as it begins */
  findAtGarage: 'Find a customer’s car',
  findGarageGo: (car: string) => `Someone drove off in a customer’s car: ${car}. It will be parked somewhere near. Look in the orange circle on the little map, get in, and bring it back here.`,
  findNoStreetGarage: 'No good street for it here just now. Try again in a moment.',
  findSoFarGarage: 'A garage’s customer got her car back.',
  garageBuy: (price: string) => `Buy this garage  ${price}`,
  garageShort: (have: string, more: string) => `You have ${have}: ${more} to go.`,
  garageNoJobs: 'Without a garage of your own you cannot take its jobs.',
  /** on a run of three, above the garage's jobs; and said as one is taken */
  garageEndsRun: 'A job from here ends your run of three.',
  garageRunOff: 'Your run of three is off: the garage’s job comes first.',
  garageOfferTitle: 'This garage is for sale',
  /** `have`: what the player has, said where it is too little */
  garageOfferText: (price: string, fee: string, have: string | null) =>
    `A repair and paint shop, with room for three cars of yours: park any car here and it is kept. Its jobs are for its owner. ${price}, then ${fee} a day for each car kept.${have ? ` You have ${have}.` : ''}`,
  garageOfferYes: (price: string) => `Buy  ${price}`,
  garageOfferOk: 'OK',
  garageNotNow: 'Not now. Without a garage of your own you cannot take its jobs. It will be offered again.',
  garageTooDear: (more: string) => `You are ${more} short. Without a garage of your own you cannot take its jobs. It will be offered again.`,
  garageBought: 'The garage is yours. Park a car here and it is kept; its jobs are in its panel.',
  garageFeePaid: (fee: string, n: number) => `Your garage: ${fee} for ${n} ${n === 1 ? 'car' : 'cars'} today.`,
  garageFeeShort: (fee: string) => `Your garage: today’s fee is ${fee}. Your cars stay in until it is paid.`,
  garageFeeDue: (fee: string, each: string) => `Today’s fee is ${fee} (${each} a car). Your cars stay in until it is paid.`,
  garageRepaired: 'Repaired: your garage has made this car whole.',
  /** a kept car, as its line in the garage names it */
  garageCar: (kind: KeptKind | SpecialId) => cap(CAR[kind]),
  garageMine: (kind: KeptKind | SpecialId) => `This ${CAR[kind]} is kept here. Leave it anywhere: it comes back.`,
  garageLeave: 'Leave it here',
  garagePark: (kind: KeptKind | SpecialId) => `Park this ${CAR[kind]} here`,
  garageFull: 'Full: sell a car to make room',
  garageOnRails: (kind: 'tram' | 'train') => `A ${kind} cannot be parked here.`,
  garageTake: 'Take it',
  garageSell: (price: string) => `Sell ${price}`,
  garageSellSure: (price: string) => `Really sell? ${price}`,
  garageNeverLost: 'A kept car is never lost: left anywhere, or wrecked, it is here again.',
  garageParked: (kind: KeptKind | SpecialId) => `Parked. This ${CAR[kind]} is yours now: take it out here whenever you like.`,
  garageNoRoom: 'No room on the street here for it just now. Try a few metres on.',
  garageSold: (price: string) => `Sold: ${price}. Its spot is free.`,
  garagePoliceNote: 'A police car cannot be sold. Give it up to free its spot.',
  garageGiveUp: 'Give it up',
  garageGiveUpSure: 'Really give it up?',
  garageGivenUp: 'Given up. Its spot is free.',
  garageBusNote: 'A bus needs new paint before it can be sold.',
  garagePaint: (price: string) => `New paint ${price}`,
  garagePainted: 'New paint on the bus. It can be sold now.',
  garageCustomers: 'This car is a customer’s: it cannot be kept.',
  // the garage's own job: a car to deliver (`game/specials.ts`)
  careJob: 'Car delivery',
  /** the job's line on the screen while it is on: its name with its rule in it, short enough for a phone */
  careLine: 'Car, no dent',
  careText: 'A customer’s car goes to its owner. A new dent on the way, and the job is gone.',
  careOffer: (pay: string) => `Deliver a car  ${pay}`,
  careNone: 'No customer is waiting for a car just now. Try again in a moment.',
  careStart: (id: SpecialId) => `${cap(SPECIAL_A[id])}, for a customer: take it to the yellow ring and stop there. A new dent, and the job is gone.`,
  careDone: (cash: string, shown: SpecialId | null) => `Handed over without a dent: +${cash}.${shown ? ` The ${CAR[shown]} is for sale at your garage now.` : ''}`,
  careDented: 'A dent. The job is gone: the garage sends for the car.',
  careLost: 'The delivery is off.',
  saleHead: 'For sale',
  saleBuy: (price: string) => `Buy ${price}`,
  saleBought: (id: SpecialId) => `Yours: ${SPECIAL_A[id]}. It is kept here.`,
  // hidden gems: cars that driving skill opens and their own mission wins (`game/specials.ts`)
  gemHead: 'Hidden gems',
  gemHidden: (level: number) => `A car under a cover. Driving skill level ${level} opens it.`,
  /** what a gem's mission asks: so many near misses on the way, or a round of so many stops */
  gemAsk: (what: 'near' | 'stops' | 'clock', n: number) => (what === 'near' ? `${n} near misses on the way to the ring` : what === 'stops' ? `a round of ${n} stops, a bin at each` : 'across town to the ring before the clock runs out'),
  gemText: (id: SpecialId, what: 'near' | 'stops' | 'clock', n: number) => `${cap(SPECIAL_A[id])}. Its mission: ${en.gemAsk(what, n)}, and not a dent. Then it is yours.`,
  gemOffer: 'Try it',
  gemFull: 'Free a spot first',
  gemStart: (id: SpecialId, what: 'near' | 'stops' | 'clock', n: number) => `${cap(SPECIAL_A[id])}: ${en.gemAsk(what, n)}, and not a dent. ${what === 'stops' ? 'Stop at each yellow ring. ' : ''}Then it is yours.`,
  /** the mission's line on the screen while it is on */
  gemLine: (what: 'near' | 'stops' | 'clock', got: number, need: number) => (what === 'clock' ? 'Against the clock, no dent' : `${what === 'near' ? 'Near misses' : 'Bins'} ${got}/${need}, no dent`),
  /** too fast at a ring of a gem's mission: nothing is handed over there, so not the delivery's line */
  gemSlow: (what: 'near' | 'stops' | 'clock') => (what === 'stops' ? 'Stop at the ring for the bin' : 'Stop at the ring, and the car is yours'),
  gemStop: (got: number, need: number) => `Bin ${got} of ${need}. On to the next ring.`,
  gemNotYet: (n: number) => (n === 1 ? 'One more near miss first.' : `${n} more near misses first.`),
  gemWon: (id: SpecialId) => `Yours: ${SPECIAL_A[id]}. Now bring it to your garage: stop at the yellow ring there and it is kept. If it does not get there, it is gone.`,
  /** the line on the screen on the way home with a gem that is won, and "too fast" at the garage's ring */
  gemHomeLine: 'Yours: to your garage',
  gemSlowHome: 'Stop at the ring to park it',
  gemGone: 'It did not reach your garage. This one is gone.',
  gemNoSpot: 'No free spot at your garage. Free one, then park the car here yourself.',
  gemDented: 'A dent. The car goes back under its cover: try again at your garage.',
  gemLost: 'The mission is off. Try again at your garage.',
  gemLate: 'Too late. The car goes back under its cover: try again at your garage.',
  garageGemNote: 'A hidden gem cannot be sold. Give it up to free its spot, and it is gone for good.',

  // ---------------------------------------------------------------- driving skill (skill.ts, main.ts)
  skillLabel: 'Driving skill',
  skillLevels: ['Rookie', 'Regular', 'Skilled', 'Pro', 'Ace', 'Master', 'Legend'] as string[],
  skillMove: { near: 'Near miss', drift: 'Drift', spin: '180 spin' } as Record<'near' | 'drift' | 'spin', string>,
  skillBonus: { escape: 'Escaped the police', perfect: 'Perfect delivery', rival: 'Challenge beaten' } as Record<'escape' | 'perfect' | 'rival', string>,
  skillCombo: (n: number) => `Combo ×${n}`,
  skillBanked: (points: number) => `Driving skill +${points}`,
  skillChainLost: 'Combo lost',
  skillCrash: (points: number) => `Crash: driving skill −${points}`,
  skillHead: (n: number, level: string, total: number) => `Level ${n}, ${level} · ${total.toLocaleString('en')} points`,
  skillHud: (n: number, level: string) => `Lv ${n} · ${level}`,
  levelUpTitle: 'Level up!',
  levelUpName: (n: number, level: string) => `Level ${n}: ${level}`,
  levelUpNext: 'Driving skill will open up new vehicles and hidden places.',
  skillNext: (left: number, next: string) => `${left.toLocaleString('en')} more to ${next}`,
  skillTop: 'The top level. Keep going.',
  skillCounts: (near: number, drift: number, best: number, combo: number) =>
    `${near} near ${near === 1 ? 'miss' : 'misses'} · ${drift} ${drift === 1 ? 'drift' : 'drifts'} · best combo ×${combo} (${best} points)`,
  skillMore: (spin: number, escape: number, perfect: number, rival: number) =>
    `${spin} × 180 · ${escape} police escaped · ${perfect} perfect ${perfect === 1 ? 'delivery' : 'deliveries'} · ${rival} ${rival === 1 ? 'challenge' : 'challenges'} beaten`,
  skillBonusHow:
    'More comes on top: a 180 spin (hold the handbrake at full lock, or on a touch screen hold the brake at speed with the stick pointed back the way you came), shaking off the police (more the more stars they had), a perfect delivery (with plenty of time left and no dent), and beating a friend\'s challenge.',
  skillHow: 'Earn it by driving: scrape past moving traffic at speed, or drift through a bend (Space, or hold the brake in a hard turn on a touch screen). Moves in quick succession build a combo that multiplies. A crash loses the combo and costs a few points, but never a level. There are 30 levels, each taking longer than the one before, and levels will open up new vehicles and hidden places.',
  cameraNorth: 'Camera: north up',
  cameraTurns: 'Camera: turns with the car',
  cameraTitle: 'C switches it while you drive. On a touch screen, with the view turning, hold the stick to one side to steer that way.',
  cameraTurnsToast: 'The camera turns with the car (C to switch back)',
  cameraTurnsToastTouch: 'The camera turns with the car (☰ to switch back)',
  cameraNorthToast: 'The camera keeps north up',

  // ---------------------------------------------------------------- trophies (trophies.ts)
  trophiesLine: (n: number, of: number) => `${n} of ${of} earned. Nothing is paid for them: they are for you, and for showing friends.`,
  trophiesEarnedOf: (n: number, of: number) => `${n} of ${of} earned`,
  /** how far along a trophy that counts something is: "312 of 500" */
  sofarOf: (have: string, need: string) => `${have} of ${need}`,
  trophyGroups: ['Getting started', 'Real estate', 'Driving', 'Places'] as string[],
  trophyText: {
    car: ['First car', 'Take a car'],
    delivery: ['First delivery', 'Deliver a package'],
    run: ['A run of three', 'Finish a run of three deliveries'],
    home: ['First home', 'Buy a home'],
    bank: ['Money in the bank', 'Pay cash in at a bank'],
    homes5: ['Five homes', 'Own 5 homes'],
    homes10: ['Ten homes', 'Own 10 homes'],
    building: ['A whole building', 'Own a whole building'],
    painted: ['A fresh coat', 'Paint a house or building you own'],
    renovated: ['Good as new', 'Renovate a home whose walls have worn down'],
    towns2: ['Two towns', 'Own homes in two towns'],
    towns5: ['Five towns', 'Own homes in five towns'],
    rent1000: ['$1,000 a day', 'Own homes that pay $1,000 rent a day'],
    party: ['Full house', 'Throw a party at a home of yours: bring the food to the door in time'],
    story: ['The whole story', 'Play the story to its last chapter: settle a dispute with your tenants'],
    lost: ['Shaken off', 'Lose the police'],
    clean: ['A clean run', 'Finish a run of three without being caught, wrecked or knocked out'],
    rush: ['Time to spare', 'Finish a rush job with 30 seconds left'],
    care: ['Not a dent', 'Deliver a car for a garage: not a dent on the way'],
    book: ['By the book', 'Finish a police station’s job: no law broken on the way'],
    found: ['Found it', 'Find the car the pump asks you to look for, and drive it back'],
    bus: ['By bus', 'Deliver a package in a bus'],
    deliveries100: ['100 deliveries', 'Deliver 100 packages'],
    deliveries500: ['500 deliveries', 'Deliver 500 packages'],
    places5: ['Five places', 'Play in 5 places, each a town or more apart'],
    places20: ['Twenty places', 'Play in 20 places, each a town or more apart'],
    far: ['Far from home', 'Play a place 5,000 km or more from your home town'],
    equator: ['Across the equator', 'Play a place north of the equator and one south of it'],
    guessed: ['City guessed', 'Guess a city right in Where am I?'],
    sight: ['At first sight', 'Make 800 points or more in Where am I?'],
    movein: ['Moved in fast', 'Buy your first flat within 10 minutes of play'],
  } as Record<TrophyId, [string, string]>,
};

/** The shape every language's table has: the English one, with each text widened to any string. */
export type Texts = {
  [K in keyof typeof en]: (typeof en)[K] extends (...a: infer A) => string ? (...a: A) => string : (typeof en)[K] extends string ? string : (typeof en)[K];
};
