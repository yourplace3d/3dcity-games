import { applySolarLight } from './solar';
/**
 * The game: you, the cars, the people on the pavements, the police and the delivery jobs, on
 * one square of the city at a time. Everything lives in the square's local metres (E, N).
 */

import {
  BufferGeometry,
  CircleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PlaneGeometry,
  PCFShadowMap,
  BasicShadowMap,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { VisualQuality } from './visualQuality';
import { turnSigns } from './upright';
import { Crowd, figureGroup, officerLook, poseFigure, randomLook, stepAlong, type Look, type Pose } from './figures';
import type { Pt } from '../geo/polygon';
import { aheadOf, wayAhead } from './wayAhead';
import type { LngLat } from '../geo/projection';
import { Car, collideCars, type CarKind, type CarLook } from './cars';
import { bodiesOn } from './carBody';
import { carMixAt, trafficLook, type CarMix } from './carRegions';
import { closeIn, FIND_FAR, FIND_NEAR, CLOSE_IN_S, HAND_M, HAND_SPEED, seen, zoneAround, ZONE_MIN } from './find';
import type { Input } from './input';
import { Strip, boreEdges, drawnAfterRoads, drawnOverGround } from './roadMesh';
import { laneOffset, mayGo, RAIL_ON, SPEED_LIMIT, type PathState, type Pick, type RouteField } from './roads';
import { areaCentre, riseUnder, SUBWAY_RIDES, World } from './world';
import type { Ears, Sfx } from '../sound';
import { passengerCar } from './taxi';
import { anchorSun } from './shadowGrid';
import { hornDue } from './ownChoice';
import { DROP, JOB_MAX, JOB_OF, jobCash, jobWorth, openPay, openSpot, RING, ringAlong, type JobKind } from './services';
import { partyClock } from './party';
import { cargoFor, placeAt, PLACE_M, type Cargo } from './cargo';
import { money, T } from '../i18n';
import { PUMP_M } from './repair';
import { gemClock, STOP_WAY } from './specials';
import type { Gift } from './christmas';
import { carLoad, footLoad, standingTree, trot, twinkle } from './christmasLoads';
import { Snowfall, snowing, SNOW_LYING } from './snow';
import { SNOW_COVER } from '../scene/snowCover';
import { drivingLevel, loadSkill, PERFECT_LEFT, SkillTracker, slipOf, storeSkill, type Bonus, type SkillEvent } from './skill';
import { COOL_SECONDS, MAX_HEAT, STOP_SECONDS, cooled, oneStar, pursuit, sentFor, type Pursuit } from './pursuit';
import { besideCar, carFits, startSpot } from './startSpot';
import { comingAlong, FIRST_DROP, FIRST_DROP_TRIES, FIRST_DROP_WAY, FIRST_RING, FIRST_RING_OFF, FIRST_RING_ON, FIRST_RING_WAY, FIRST_TRIES, onAlong, setsOffAhead, streetAt, wayToFace } from './firstDelivery';

const FOV = 42;
/** cars down in a tunnel, seen through the ground above it */
const SHADOW_MAT = new MeshBasicMaterial({ color: '#2b2f36', transparent: true, opacity: 0.55, depthTest: false, depthWrite: false });
/** A place opens seen from this high (m): about a kilometre of it, to show where you are. */
const ARRIVE_M = 1100;
/** It holds there a moment, then comes down to you in this many seconds. */
const ARRIVE_HOLD_S = 0.9;
const DESCENT_S = 3.4;
const TRAFFIC = 13;
const PEOPLE = 26;
const PARKED = 70;
export const WALK_SPEED = 6.2;
/** how much room someone on foot takes (m): the player, and the people in the street */
const ME_R = 0.4;
const PERSON_R = 0.35;
/** Distance from a parked starting car before nearby offers can open again. */
const ARRIVAL_M = 6;
/** followed only for the wrong way: how far behind the police car keeps (m), how near it counts as stopping for it (m), and how many seconds of driving the right way before it lets go */
const FOLLOW_M = 18;
const FOLLOW_STOP_M = 30;
const FOLLOW_COOL_S = 6;
/**
 * one star (`pursuit.ts`): how near a patrol car has to be to see you (m), the fastest it follows (m/s, about
 * 50 km/h: any car gets away from it), and how near you have to be driving at it for it to try to stop you (m)
 */
const LIGHT_SEE_M = 75;
const LIGHT_TOP = 14;
const LIGHT_STOP_M = 60;

/** seconds a funicular's car waits at each end of its track (a train turns back after 2.5) */
const FUNICULAR_WAIT_S = 8;
/** What a vehicle keeps to: its rails, or the streets. */
const railsOf = (kind: CarKind): 'tram' | 'train' | null => (kind === 'tram' || kind === 'train' ? kind : null);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** how many tyre marks lie on the road at once, and how long each stays (s) */
const SKIDS = 160;
const SKID_S = 7;
/** on a touch screen, the brake held in a turn this sharp (radians off the nose) at this speed (m/s) is a slide */
const TOUCH_SLIDE_ERR = 0.5;
const TOUCH_SLIDE_SPEED = 9;
/** a touch slide under way holds down to this speed (m/s), however the car is turned */
const TOUCH_SLIDE_HOLD = 3;
/** the slow moment after a run's last delivery: how long (real seconds) and how slow */
const SLOW_S = 0.9;
const SLOW = 0.3;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

interface Person {
  x: number;
  y: number;
  th: number;
  vx: number;
  vy: number;
  state: 'walk' | 'flee' | 'down';
  t: number;
  path: PathState | null;
  side: number;
  pace: number;
  /** their slot in `Game.crowd` */
  fig: number;
  /** where they are in their step */
  pose: Pose;
}

interface Marker {
  at: LngLat;
  mesh: Group;
  /** for a package: the kind of job it is */
  kind?: JobKind;
  /** the colour of its ring (`RING`), and the one it shows this moment (green while a home waits) */
  colour?: string;
  shown?: string;
  /** driving distances to it, in the square they were worked out for */
  field?: RouteField | null;
  fieldIn?: World;
  /**
   * a package's drop-off, chosen when the ring is laid, so that its pay can be shown over it (the owner, 2
   * December 2026, after Svrljig Auto Theft: the pay floats over each job there). Not for a mission's package,
   * whose drop-off is the mission's, nor for a run a friend sent. Null where none was found: then as before.
   */
  plan?: Plan | null;
}

/** A drop-off chosen ahead: its ring (not yet put up), the way there, the cash it pays, and the square it was worked out in. */
interface Plan {
  to: Marker;
  metres: number;
  pay: number;
  in: World;
}

/**
 * The places of a run: where it began, and each delivery's package and drop-off. At Christmas each leg is one of
 * the tree, the presents and Santa's sled (`gift`, `christmas.ts`), all to the same home.
 */
export interface Course {
  start: LngLat;
  legs: Array<{ from: LngLat; to: LngLat; kind?: JobKind; gift?: Gift }>;
}

export interface Job {
  to: Marker;
  left: number;
  pay: number;
  metres: number;
  kind: JobKind;
  /** how whole the car was when the load came on board */
  hp0: number;
  /** a mission's package, going to `Game.special` */
  special?: boolean;
  /** a supply run's load is lighter: this share of a heavy load's slowing */
  light?: number;
  /** the car the package came on board in, if any: whether the load took a dent is judged on it */
  car0?: Car | null;
  /** the car was repaired at a pump on the way, after a dent taken with the load on board (`Game.repairedOnJob`): a trial's rule, it counts as dented */
  mended?: boolean;
  /** a party's food (`Game.party`): no pay, and the time from pickup to door is what counts */
  party?: boolean;
  /** a business's order from the depot's board (`Game.order`): its id; it pays the order's own pay */
  order?: string;
  /** the clock it started with (s) */
  clock0?: number;
  /**
   * the clock has not started yet: the load came on board as the player got into a standing car (a Christmas
   * run's tree, `waitOn`), and it starts once they set off (`CLOCK_GO`). Before, that clock ran from the moment
   * of getting in, while a new player was still reading how to drive.
   */
  wait?: true;
  /** what the package is, where it goes to a place of a kind (`cargo.ts`): "Flour for the bakery" */
  cargo?: Cargo;
  /** a Christmas run's load (`christmas.ts`): the tree rides on the roof */
  gift?: Gift;
  /**
   * a car delivery from a garage (`specials.ts`): the load is this car itself. It is handed over stopped at
   * the ring, sitting in it; a new dent on it and the job is gone. No clock runs.
   */
  care?: Car;
  /**
   * a hidden gem's mission (`specials.ts`): a car delivery whose car is won, not handed over. `need` near
   * misses on the way, or `need` stops of a round, are asked for, and `got` are done; nothing is paid.
   * Won at the ring, the car still has to be brought `home`, to the player's garage: `back` is that way,
   * the same job, so that nothing else begins before the car is parked (the owner, 3 December: "only one
   * mission at a time").
   */
  gem?: { what: 'near' | 'stops' | 'clock'; need: number; got: number; home?: LngLat; back?: boolean };
}

/**
 * A party run (`game/party.ts`): the food is picked up at `pick` and goes to the door at `door`, on a
 * clock that starts at the pickup. While it is on there are no other jobs and no run.
 */
export interface PartyRun {
  pick: LngLat;
  door: LngLat;
  /** said as the food comes on board */
  say: string;
  /** the last metres to the door on foot, up a lane too narrow for a car: they get time on the clock */
  walk?: number;
}

/**
 * An order from the depot's board (`depot.ts`): the goods are picked up at `pick` and go to `drop`, on a clock
 * that starts at the pickup. While it is on there are no other jobs and no run. It pays `pay`, with the time
 * left on top as any job.
 */
export interface OrderRun {
  fare?: { passenger: string; destination: string; tenant?: string };
  stock?: 'in' | 'out';
  id: string;
  pick: LngLat;
  drop: LngLat;
  pay: number;
  /**
   * A contract: it pays `pay` and nothing on top, whatever the clock, the car's state and the driving level
   * (the owner, 24 December 2026, relayed by Codex in Now: "Let s keep the existing game as it is and separate
   * the Spedition economy from the driving bonuses"). Only the haulage trial's orders set it; every other
   * order and job pays as before.
   */
  fixed?: boolean;
  /** said as the goods come on board */
  say: string;
}

/**
 * A car to find (`find.ts`): parked at `car`, somewhere in the circle around `zone`; once seen and taken, it
 * goes to the ring at `to`. Kept as places on the earth, so a new square doesn't lose it.
 */
export interface FindRun {
  car: LngLat;
  th: number;
  kind: CarKind;
  colour: string;
  zone: LngLat;
  /** the circle's radius (m) */
  r: number;
  to: LngLat;
  /** the ring is at a garage, not at the pump (the owner, 29 November) */
  garage?: boolean;
}

/** What happens while a car is looked for: seen, got in, out again, the circle closed in, back at the ring, wrecked, or put off. */
export type FindEvent = 'spotted' | 'in' | 'out' | 'closer' | 'done' | 'wrecked' | 'dropped';

export interface Hud {
  cash: number;
  heat: number;
  /** the heat is for the wrong way down a one-way street only: the police follow and never fine (`soft`) */
  soft: boolean;
  pursuit: Pursuit | null;
  health: number;
  carHp: number | null;
  kmh: number;
  job: { left: number; metres: number; /** how far it is by road, while driving with a way to the door known; else null, and `metres` (a straight line) is all there is */ road: number | null; pay: number; kind: JobKind; party: boolean; /** a car delivery: no clock, and the way is the car's */ care: boolean; /** what the package is ("Flour"), if it is for a place */ cargo: string | null; /** a hidden gem's mission: near misses or stops asked for and done */ gem: { what: 'near' | 'stops' | 'clock'; need: number; got: number; back?: boolean } | null } | null;
  hint: string;
  /** where the arrow points: the drop-off, or the nearest job; `colour` is the colour of the ring it points to */
  /**
   * The goal the arrow shows: where it is on the screen (-1 … 1 each way). `way`, in a car with a route to
   * it: the direction on the screen from the player to a spot some way along the route (`wayAhead.ts`).
   * `metres` is a straight line; `road`, in a car with a route to it, how far it is by road (`Game.byRoad`).
   */
  target: { ndcX: number; ndcY: number; metres: number; road: number | null; kind: 'drop' | 'job' | 'guide' | 'bell'; colour: string; way: [number, number] | null } | null;
  delivered: number;
  /** well-known sights in the picture, to write their names over them */
  sights: Array<{ name: string; ndcX: number; ndcY: number; metres: number | null }>;
  /** the cash each package in the picture pays, to write over its ring (`Marker.plan`), with the ring's colour */
  tags: Array<{ pay: number; ndcX: number; ndcY: number; colour: string }>;
  /** the run of deliveries being scored: which one is next, and the score so far */
  run: { n: number; of: number; score: number } | null;
  /**
   * A car being looked for, so the task can be read while playing: `search` on the way to the orange circle,
   * `look` inside it, `seen` once the car has been seen (get in), `back` driving it to the pump's ring;
   * `metres` to where the arrow points, null inside the circle.
   */
  find: { stage: 'search' | 'look' | 'seen' | 'back'; metres: number | null } | null;
  /** driving skill: the total kept, and the chain open (moves in it, points it holds), and a slide under way */
  skill: { total: number; combo: number; pending: number; drifting: boolean };
}

/** What happened in play, for whoever listens (the trophies). */
export type GameEvent =
  | {
      kind: 'delivered';
      job: JobKind;
      left: number;
      /** what it paid into the cash ($), where it was a job's delivery */
      cash?: number;
      special: boolean;
      /** the car the load came on board in took harm on the way */
      dented?: boolean;
      /** where an ordinary job's package came from and went, and its own pay: a route a driver can work (`staff.ts`) */
      route?: { from: LngLat; to: LngLat; pay: number };
      /** an order from the depot's board, by its id (`depot.ts`) */
      order?: string;
      fare?: string;
      tenant?: string;
      stock?: 'in' | 'out';
    }
  | { kind: 'fined' }
  | { kind: 'lost' }
  | { kind: 'run'; fined: boolean }
  /** the car looked for is back at its ring (`find.ts`) */
  | { kind: 'found' }
  /** a car delivered for a garage, without a dent (`specials.ts`) */
  | { kind: 'carDelivered' }
  /** a Christmas run's load brought home (`christmas.ts`), at that home's ring */
  | { kind: 'gift'; gift: Gift; at: LngLat };

/** A run is this many deliveries; each asks a little more than the one before. A run someone sent keeps its own number. */
export const RUN_JOBS = 3;
/** how near a station's package the card offering its job comes (m), and how slow the player has to be: stopped (m/s) */
const OFFER_M = 14;
const OFFER_SPEED = 1.5;
/** how near a station, or the spot on the road beside it, counts as being at it (m) */
const STATION_M = 35;
/** how far from a mission's door a station's package still goes to it, once the next square has left its building behind (m, as the crow flies) */
const DOOR_REACH_M = 2000;
/**
 * the way by road to a door beyond what the square shows, guessed from the straight line: more than a run's
 * guess (1.35), as its clock is set by it, and a home's package that comes late can cost a court's order
 */
const DOOR_WAY = 1.6;
/** the autopilot leaves a wedged car and walks when the drop-off is this much further by road than the party's walk (m) */
const WALK_AUTO_M = 80;
/** The most cash a player can hold, for now: above it, pay and rent are not added. */
export const MAX_CASH = 1_000_000;
/** open jobs pay more with each delivery made, up to this many */
const OPEN_JOBS_GROW = 50;
/** a load that came on board in a standing car: its clock starts once the player moves faster than this (m/s) */
export const CLOCK_GO = 1;

export type JobOutcome = 'delivered' | 'late' | 'caught' | 'offence' | 'dropped' | 'dented' | 'wrecked';
/** the package the arrow leads to is chosen again this often (s) */
const AIM_EVERY_S = 0.5;
/** another package takes the arrow only when its way by road is under this share of the chosen one's, and shorter by this many metres */
const AIM_NEARER = 0.85;
const AIM_NEARER_M = 30;
/** a crash is the player's doing only when they were driving at the other car faster than this (m/s) */
const RAM_SPEED = 4;
/** in a chase, a patrol car hit while it drove at the player was rammed only at more than this many times its own speed */
const RAM_SHARE = 2;

/**
 * Whether a crash with a patrol car is the player ramming it. `mine`: how fast the player was driving at the
 * patrol car (m/s); `theirs`: how fast it was driving at the player; `chasing`: it is after the player.
 *
 * Until 13 December 2026 only the player's own speed counted, so a patrol car in a chase that drove head on into
 * a player keeping their lane was "You rammed the police" and another badge (measured: the player at 90 km/h,
 * the patrol car at 97, two badges after). A patrol car that is after the player and drives into them is its own
 * doing: the player rammed it only by driving into it at more than `RAM_SHARE` times its speed towards them, so
 * one that stands across the road, crosses or creeps is still rammed. A patrol car on its round, not chasing,
 * keeps to its lane, and driving into it counts as it always did.
 */
export function rammedPolice(mine: number, theirs: number, chasing: boolean): boolean {
  if (mine <= RAM_SPEED) return false;
  return !chasing || mine > theirs * RAM_SHARE;
}
/** Per delivery of a run: how far the drop-off is (m, from, to) and the speed the clock assumes (m/s). */
const RUN_STEPS: Array<[number, number, number]> = [
  [250, 550, 7],
  [350, 700, 7.5],
  [450, 850, 8],
  [550, 1000, 8.5],
  [650, 1200, 9],
];
/** How far each delivery of a run goes (m, from, to), for a run laid out ahead (Christmas, `christmas.ts`). */
export const RUN_BANDS: ReadonlyArray<readonly [number, number]> = RUN_STEPS.map(([near, far]) => [near, far] as const);

/** you, on foot: a figure in yellow with a yellow ring round it */
function playerMesh(): Group {
  const g = figureGroup({ shirt: '#ffd400', trousers: '#2b3a55', skin: '#e6bd98', hair: '#4a3020' });
  const ring = new Mesh(new RingGeometry(1.25, 1.75, 28), new MeshBasicMaterial({ color: '#ffd400', side: DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.6;
  g.add(ring);
  drawnAfterRoads(g);
  return g;
}

/** the colours of a car blowing up */
const BLAST = ['#ff8a2a', '#ffd400', '#ff5a4d', '#2a2a2a', '#1c1c1c'];

function markerMesh(colour: string): Group {
  const g = new Group();
  const flat = (geo: RingGeometry | CircleGeometry, opacity: number) => {
    const m = new Mesh(geo, new MeshBasicMaterial({ color: colour, side: DoubleSide, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.7;
    return m;
  };
  g.add(flat(new RingGeometry(3.7, 5, 44), 0.95), flat(new CircleGeometry(3.7, 44), 0.25));
  return g;
}

/** Colour a ring made by `markerMesh` anew. */
/** the colour the chosen ring flashes to, between its own: white, as yellow is the drop-off's */
const CHOSEN = '#ffffff';

function tintMarker(g: Group, colour: string): void {
  // The passenger is a child group beside the two flat meshes. Only recolour the ring.
  for (const c of g.children) if (c instanceof Mesh && c.material instanceof MeshBasicMaterial) c.material.color.set(colour);
}

/** A camera position for the developer console's recording mode: metres east and north, height, which way is up, lean. */
export interface Shot {
  x: number;
  y: number;
  h: number;
  yaw: number;
  tilt: number;
}

export class Game {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 2, 4000);
  private readonly fill = new HemisphereLight('#dceaff', '#c8b29a', 1.4);
  private lightDirection?: Vector3;
  private solarHour: number | null = null;
  lightAt(hour: number | null): void {
    this.solarHour = hour;
    this.lightDirection = applySolarLight(this.sun, this.fill, this.scene.background as Color,
      this.world.centre.lat, hour, this.scenery.level);
  }
  private readonly sun = new DirectionalLight('#ffe3bd', 2.7);
  world!: World;
  readonly cars: Car[] = [];
  readonly people: Person[] = [];
  /** how the people in `people` are drawn: all at once */
  private readonly crowd = new Crowd(PEOPLE + 24);
  /** you, on foot */
  readonly me = { x: 0, y: 0, th: 0, vx: 0, vy: 0, hp: 100, mesh: playerMesh(), pose: { phase: 0, swing: 0 } as Pose };
  /** the car you are driving, or null on foot */
  car: Car | null = null;
  private money = 0;
  /** Cash, never more than `MAX_CASH`: whatever adds to it (pay, rent, an add-on, a loaded save) stops there. */
  get cash(): number {
    return this.money;
  }
  set cash(v: number) {
    const was = this.money;
    this.money = Math.min(MAX_CASH, Math.max(0, Number.isFinite(v) ? v : 0));
    if (this.money === MAX_CASH && was < MAX_CASH && was > 0) this.onToast(T.maxCash(money(MAX_CASH)), 'good');
  }
  delivered = 0;
  heat = 0;
  /** the most stars the chase under way has reached: shaking it off is worth driving skill by them */
  private heatTop = 0;
  job: Job | null = null;
  private pickups: Marker[] = [];
  chosenOnly = false;
  private trainSeen = new WeakMap<Car, number>();
  private cam = { x: 0, y: 0, h: 90 };
  /**
   * The developer console's recording mode (`src/devConsole.ts`): while set, it places the camera each frame
   * instead of the camera following the player. `tilt` (radians, 0 straight down) leans it back from the spot.
   */
  director: ((dt: number, follow: Shot) => Shot) | null = null;
  /** seconds left of the look from above that a place opens with */
  private descent = 0;
  /** the height it comes down from; 0 for the full look from above */
  private descentFrom = 0;
  /** the camera is on its way up over the town, after a run */
  private rising = false;
  private viewR = 100;
  private clock = 0;
  private spawnT = 0;
  private copT = 0;
  private caughtT = 0;
  private pursuit: Pursuit | null = null;
  /** A game without the chase HUD still receives the original police announcements. */
  onPolice: (notice: 'wrongWay' | 'letGo' | 'warning' | 'lostThem') => void =
    (notice) => this.onToast(T[notice], notice === 'wrongWay' ? 'bad' : 'good');
  /**
   * The heat is for the wrong way down a one-way street and nothing else: the police follow, at a distance,
   * and never catch for it (the owner, 27 November: "catching after only seeing wrong direction is too
   * much"). It goes once the player drives the right way again, stops for them, or is out of their sight.
   * Any other offence makes it a chase like any other.
   */
  private soft = false;
  /** how many places for a package in a row had no road leading to them */
  private noWay = 0;
  /** where tracks and a street cross at different heights, by the metre, worked out once a frame (`apart`) */
  private bridged = new Map<string, boolean>();
  /** seconds left of the car you sat in blowing up, and that car */
  private blowT = 0;
  private blown: Car | null = null;
  private routeT = 0;
  private routePts: Pt[] | null = null;
  /** where the goal stood that `routePts` leads to, to tell it from another goal the arrow shows */
  private routeAt: Pt | null = null;
  /** how far it is by road to the goal at `routeAt`, as last worked out with the way (m); null: no way known */
  private routeM: number | null = null;
  /** the package the arrow leads to, and when it was last chosen (`nearestPickup`) */
  private aim: { m: Marker; at: number } | null = null;
  /** the ring the way leads to (null: the drop-off), for its colour */
  private routeTo: Marker | null = null;
  private readonly routeLine = new Mesh<BufferGeometry, MeshBasicMaterial>(new BufferGeometry(), new MeshBasicMaterial({ color: DROP, transparent: true, opacity: 0.6, side: DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  /** drive yourself (for filming and tests), how fast, and whether to brake for what's ahead */
  auto = false;
  /** draw the way to the next ring as a line on the road; off: the arrow alone shows the direction */
  showRoute = false;
  /** the car you last drove, ringed while you're on foot so you can find it again */
  private mine: Car | null = null;
  /** you, drawn over a roof you are beneath (a passage through a building): the camera looks straight down */
  /** the dashed edges of the tunnel you are driving in, and which one it is (`showBore`) */
  private bore: { world: World; run: number[]; mesh: Mesh<BufferGeometry, MeshStandardMaterial> } | null = null;
  /** other cars in a tunnel, drawn over the ground (`tunnelShadows`) */
  private readonly shadows: Mesh[] = [];
  private readonly ghost = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#ffd400', transparent: true, opacity: 0.6, depthTest: false, depthWrite: false }));
  private readonly mineRing = new Mesh(new RingGeometry(3.3, 3.8, 40), new MeshBasicMaterial({ color: '#ffffff', side: DoubleSide, transparent: true, opacity: 0.85, depthWrite: false }));
  autoSpeed = 16;
  autoAvoid = true;
  /** the autopilot's car has come no nearer its drop-off for so long (s), and it walks the rest of the way */
  private autoStuck = 0;
  private autoBest = Infinity;
  private autoGoal: Marker | null = null;
  private autoWalk = false;
  /** seconds left of backing up, where there was no room to get out */
  private autoBack = 0;
  private offenceAt = 0;
  private loading = false;
  /** A city change makes any pending neighbouring square obsolete. */
  private loadVersion = 0;
  private retryAt = 0;
  private frozen = 0;
  private readonly smoke: Array<{ mesh: Mesh<SphereGeometry, MeshBasicMaterial>; life: number }> = [];
  private smokeT = 0;
  private sprayT = 0;
  /** the player's car is going down in water: where the shore was, and for how long it has sunk */
  private sinking: { car: Car; t: number; shore: [number, number] } | null = null;
  /** where the player's car last stood on dry ground */
  private dry: [number, number] = [0, 0];
  private noSmoke = false;
  /** off in tests that only step the game */
  render = true;
  /**
   * Draw at a lower resolution when frames come slowly, and at full again when there is room. Off
   * when a script drives the page: filming steps the game at its own pace, which says nothing
   * about the device.
   */
  adaptive = !navigator.webdriver;
  private fullRatio = 1;
  private ratio = 1;
  private readonly scenery = new VisualQuality();
  private adjustScenery = true;
  private readonly pace = { t: 0, n: 0, hold: 0, calm: 0, wait: 9, sinceRaise: 1e9, before: 0, useless: 0 };
  /** a line over the game; `ms`: how long it stays, for one that takes longer to read */
  onToast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void = () => undefined;
  /** Show the way back into a car until the player acts. */
  onRecovery: (text: string) => void = (text) => this.onToast(text, 'info', 6000);
  onFlash: (text: string) => void = () => undefined;
  onRide: (text: string) => void = () => undefined;
  onSquare: (state: 'loading' | 'ready') => void = () => undefined;
  onSave: () => void = () => undefined;
  /**
   * Openings for add-ons (see `src/addon.ts`). `actions`: asked in turn when the in/out key or
   * button is pressed; the first to return true has used the press. `hints`: asked in turn for the
   * line beside that key; the first to give one is shown.
   */
  readonly actions: Array<() => boolean> = [];
  readonly hints: Array<() => string | null> = [];
  /** asked every step of the game, with the seconds it covers */
  readonly ticks: Array<(dt: number) => void> = [];
  /**
   * Asked before a station's job is offered on a card: true keeps the card back for now. Null, as in the live
   * game, changes nothing. The pump's repair (`pumpUi.ts`, a trial) asks first at the same stop with it. `kind`:
   * the job the card would offer (the haulage opening's trial keeps the police's back right after it).
   */
  offerWait: ((kind?: JobKind) => boolean) | null = null;
  /**
   * No heat and no fine while set: the haulage opening's trial (`openingUi.ts`), a rule built so that the trial
   * can be played, not a decision of the owner's. False in the live game.
   */
  lawOff = false;
  /** while true the game stands still (an add-on has a menu open); the picture is still drawn */
  held = false;
  /** A spot an add-on sends the player to (a mission's): the arrow points there, unless a package is on board. */
  guide: { x: number; y: number } | null = null;
  /** A shared job has a temporary target separate from story and custom directions. */
  teamTarget: { x: number; y: number } | null = null;
  passengerIn: Car | null = null;
  /** a door to walk to, on foot (a home's tenants who want to talk): a small green ring there */
  visit: { x: number; y: number } | null = null;
  private readonly visitMesh = markerMesh(RING.home);
  /**
   * The door someone rang at, once the doorbell was tapped (`doorbellUi.ts`): from that moment the arrow leads
   * there before anything else, and no package is offered on the way (the owner, 6 December 2026: "Important
   * that we tie the arrow to it from the moment the reminder is clicked"). A place on the earth, so it holds
   * from the next part of town too. Any new way of playing (a run, a party, a car to find) ends it.
   */
  bell: LngLat | null = null;
  /** the way to `bell` as a marker, for the little map's line: made again when the bell's door changes */
  private bellMark: { for: LngLat; m: Marker } | null = null;
  /** people waiting at a door (the doorbell's callers): figures standing in a ring, at a place on the earth */
  private waiting: { at: LngLat; group: Group; ring: Group; people: Group[]; colour: string } | null = null;
  /** the car you start beside, and a yellow ring round it while `markStart` (the tour's first step) */
  private startCar: Car | null = null;
  /** Keep the car clear of nearby offers until the player leaves the starting spot, even after getting in. */
  private arrival: { car: Car; x: number; y: number; afterFine: boolean } | null = null;
  private arriveBeside(car: Car, afterFine = false): void {
    this.arrival = { car, x: car.x, y: car.y, afterFine };
  }
  get atArrival(): boolean {
    return !!this.arrival;
  }
  get atRecovery(): boolean {
    return this.arrival?.afterFine === true;
  }
  private get ringedCar(): Car | null {
    return this.arrival?.afterFine ? this.arrival.car : this.markStart ? this.startCar : null;
  }
  private readonly startMesh = markerMesh('#ffd400');
  markStart = false;
  /** A stationary recipient outside the traffic simulation, only during the local tour. */
  showRecipient = false;
  private recipient: Group | null = null;
  /** seconds left inside a door (`goInside`): you and the door's ring are out of sight, and stand still */
  private insideS = 0;
  /** the way to `guide` as a marker, for the little map's line: made again when the guide changes */
  private guideMark: { for: { x: number; y: number }; m: Marker } | null = null;
  /**
   * A mission's drop-off, such as the player's own building. While it is set, the packages at the
   * stations flash green in open play, and whichever is taken goes there, with the line for its kind.
   * `kinds`: only the packages of these stations (a dispute's part comes from a fire station); `clock`:
   * the clock is this much longer; `light`: a supply run's load slows the car this share of a heavy one's.
   */
  special: { at: LngLat; say: Record<JobKind, string>; kinds?: JobKind[]; clock?: number; light?: number } | null = null;
  /**
   * The spot on the street at the mission's place (`for`) where its packages are put down, as last found:
   * kept as a place on the earth, so a package can still be taken for it once the next square has left the
   * building behind. A square is 1.5 km across and the next one loads 450 m from its middle: without this,
   * a station across that line handed out an ordinary job though its ring had just flashed green.
   */
  private door: { for: LngLat; at: LngLat } | null = null;
  /** A package for `special` has been picked up (its kind). */
  onSpecialTaken: (kind: JobKind) => void = () => undefined;
  /** A package for `special` has been delivered; `dented`: the car took harm on the way. */
  onSpecialDone: (dented: boolean) => void = () => undefined;
  /**
   * A package for `special` did not get there: too late, the police caught the player or they were knocked
   * out, a clean run was broken, or it was put down (a new run, or another place loaded).
   */
  onSpecialLost: (why: 'late' | 'caught' | 'offence' | 'dropped') => void = () => undefined;
  /** Something that makes a noise has happened; `strength` from 0 to 1 where it varies. */
  onSound: (what: Sfx, strength?: number) => void = () => undefined;
  /** driving skill (`skill.ts`): fed each frame while you drive; what it says goes to `onSkill` */
  readonly skill = new SkillTracker(loadSkill(), storeSkill);

  /** The driving level that job pay goes by (`jobCash`): +10 % a level, up to level 10. */
  payLevel(): number {
    return drivingLevel(this.skill.save.total);
  }
  /** a driving move, a chain banked or lost, a crash's cost; `at`: where the car is on the screen (-1 … 1) */
  onSkill: (e: SkillEvent, at: [number, number] | null) => void = () => undefined;
  /** a word to float up from a place in the picture (the pay at the ring); `at` on the screen (-1 … 1) */
  onPop: (text: string, at: [number, number]) => void = () => undefined;
  /**
   * The camera turns with the car, so the car's nose points up the screen (the player's switch, off by
   * default, kept apart for keys and for a touch screen by `src/main.ts`). With the touch stick and a
   * turning view, the stick points where to go on the turned screen: held to one side it steers that way.
   */
  turnView = false;
  /** which way is up the screen (radians, east 0, north π/2) */
  private yaw = Math.PI / 2;
  /** real seconds left of the slow moment after a run's last delivery */
  private slowT = 0;
  /** the car you drive was wrecked or went into water: one crash for the skill, however long it lasts */
  private skillDown = false;
  /** a slide on a touch screen is under way (`steerMine`) */
  private touchSlide = false;
  /** marks of tyres sliding on the road, fading */
  private readonly skids: Array<{ mesh: Mesh<PlaneGeometry, MeshBasicMaterial>; life: number }> = [];
  private skidNext = 0;
  /** where each rear wheel left its last mark, while sliding */
  private skidFrom: Array<[number, number]> | null = null;
  /** The last delivery of a run is in: what it scored and how long it took (s). */
  /** The tour needs the actual outcome, even outside a scored run. */
  onJobEnd: (outcome: JobOutcome) => void = () => undefined;
  onRunEnd: (score: number, seconds: number) => void = () => undefined;
  /** The party run being played, if any. */
  party: PartyRun | null = null;
  /** The depot's order being driven, if any (`depot.ts`). */
  order: OrderRun | null = null;
  // A failed ride reserves the next choice, never the passenger, pay or clock.
  // Like the active trip it exists only in this play session.
  retryFare: OrderRun | null = null;
  private offersAfter = 0;

  get recovering(): boolean {
    return !!this.sinking || this.frozen > 0 || this.blowT > 0;
  }

  /** Priority for unsolicited missions. Doorbells can still complete their own visit. */
  get offersPaused(): boolean {
    return !!(this.order || this.job || this.pausedBesideJob);
  }

  /** `offersPaused` without the job and the order: what else keeps an unasked card away (the pump's repair, `pumpUi.ts`). */
  get pausedBesideJob(): boolean {
    return !!(this.teamTarget || this.recovering || this.heat || this.retryFare || this.find || this.party ||
      this.clock < this.offersAfter || (this.atRecovery && !this.car));
  }

  /**
   * The car was repaired at a pump while a job is on; `before` is its condition as it came to the pump. A
   * rule of the trial "a repair at every pump", built so that it can be played, not a decision of the owner's
   * (23 December 2026, on a repair during a job: "Would not rule this out just yet.").
   *
   * A car that took a dent since the load came on board counts as dented from then on, so a supply run's
   * fifth on top, a package "arrived whole" and the perfect delivery are gone, whatever the car looks like at
   * the door: without this a repair would wipe the dent the delivery is judged by (`hp0`). A car with no new
   * dent loses nothing: the delivery is judged from the repaired car on (`hp0` 100), so a dent after the
   * repair counts as any other.
   */
  repairedOnJob(before: number): void {
    const j = this.job;
    if (!j || j.care) return;
    if (before < j.hp0 - 1) j.mended = true;
    else if (!j.mended) j.hp0 = 100;
  }

  get canAnswerFare(): boolean {
    return !!this.retryFare && !this.recovering && !this.held && !this.heat && this.run.over &&
      !this.order && !this.job && !this.party && !this.find && !this.bell;
  }

  private interruptFare(why: 'caught' | 'late' | 'dropped'): void {
    if (!this.order?.fare) return;
    this.retryFare = this.order;
    if (this.job?.order) this.endJob(false, why);
    else this.endOrder();
  }

  answerFare(retry: boolean): void {
    if (!this.canAnswerFare || !this.retryFare) return;
    const ride = this.retryFare;
    this.retryFare = null;
    if (retry) this.startOrder(ride);
    else this.offersAfter = this.clock + 5;
  }
  /** The car being looked for (`FindRun`): while it is on, no other jobs and no run. */
  find: FindRun | null = null;
  /** What happened with the car looked for; `metres`: for 'done', how far it was driven back. */
  onFind: (e: FindEvent, metres: number) => void = () => undefined;
  /**
   * A car delivery is over: `done`, handed over without a dent, with the cash it paid; `dented`; or `lost`
   * (wrecked, sunk, or put off by whatever else began). `car`: the car it was, which stays in the world
   * unless it was handed over.
   */
  onCare: (e: 'done' | 'dented' | 'lost' | 'late' | 'won', car: Car, cash: number) => void = () => undefined;
  private findStage: 'search' | 'seen' | 'back' = 'search';
  private findCar: Car | null = null;
  /** seconds of searching since the circle last closed in */
  private findT = 0;
  /** the ring around the car once seen, and the one it goes back to */
  private findRing: Marker | null = null;
  private findDrop: Marker | null = null;
  /** "stop at the ring" has been said */
  private findSlow = false;
  /** where the car was when it was taken, on the earth: how far it was driven back */
  private findFrom: LngLat | null = null;
  /**
   * A party run is over: the food got to the door (and how long it took from the pickup, s), it got cold
   * (the clock ran out), or it was lost (the player was caught or knocked out with it on board).
   */
  onPartyEnd: (end: 'done' | 'cold' | 'lost', seconds: number) => void = () => undefined;
  /**
   * A station's job is offered on a card before it is taken (the owner, 23 November): `special` is the
   * line of a mission's package, when it goes to one. Without it, a package is taken by driving onto it.
   */
  onOffer: ((kind: JobKind, special: string | null, answer: (yes: boolean) => void, pay?: number) => void) | null = null;
  /** the stations' packages the player said no to, each until they drive off */
  private declined = new Set<Marker>();
  /** the station spot where moving a package there found no way, so it is not tried again while there */
  private triedAt: string | null = null;
  /** the stations' rings are green this moment: a home waits for one of their packages */
  private flash = false;
  /** "slow down at the ring" has been said */
  private slowSaid = false;
  /** the player has got going since the start: no job's card at the very start, standing where the game put them */
  private moved = false;
  /** Listeners to what happens in play: deliveries, fines, the police shaken off, runs finished, a car found. */
  readonly events: Array<(e: GameEvent) => void> = [];
  private emit(e: GameEvent): void {
    for (const f of this.events) f(e);
  }
  /** the run in which the last fine came */
  private finedIn: unknown = null;
  /** The run being scored: deliveries done, what they earned less fines, and the time played. */
  run = { done: 0, score: 0, seconds: 0, over: false, of: RUN_JOBS };
  /** Where the run being scored has led so far, so that someone else can be sent the same run. */
  course: Course = { start: { lon: 0, lat: 0 }, legs: [] };
  /** A run someone sent: its packages and drop-offs are used instead of new ones. */
  private set: Course | null = null;
  /** how often a newcomer's first ring has been tried for in this run (`firstDelivery.ts`) */
  private firstTries = 0;
  private retried = false;
  private firstLeg: { metres: number; world: World } | null = null;
  /**
   * A Christmas run (`christmas.ts`): a run laid out ahead, its legs the tree, the presents and the sled, all to
   * one home. `where` names that home for the words ("your flat on Lindenstraße"); '' for a run a friend sent.
   * `onCar`: the tree is on a car: it waits on one from the start (`waitOn`), then rides home on it. No longer
   * once it was lost on the way (`endJob`): then it waits in a ring.
   */
  xmas: { where: string; onCar?: true } | null = null;
  /**
   * The car a Christmas run's tree waits on until the player is in it (the owner, 8 December: "it starts
   * immediately with the tree on top"): the one they start beside, or the one they are in. Null once taken, or
   * where there is none: then the tree waits in a ring, as any run's package.
   */
  private waitOn: Car | null = null;
  /**
   * A Christmas run's load as it is carried (`christmasLoads.ts`): the tree or a present on the roof of the car it
   * rides in, or the car in Santa's sleigh; on foot, carried. Hung on what carries it (`holder`).
   */
  private load: { gift: Gift; holder: Group; mesh: Group } | null = null;
  /** the reindeer's trot: how far their legs have gone round */
  private trotT = 0;
  /** the trees standing at homes (`setTrees`), and those drawn in the square loaded now */
  private trees: LngLat[] = [];
  private treeMeshes: Group[] = [];
  private treesIn: World | null = null;
  /** where the package on board was picked up */
  private from: LngLat | null = null;
  /** where the last job was taken, so that the next comes from somewhere else */
  private lastFrom: LngLat | null = null;
  private offerT = 0;

  /** No run: the open jobs from the start, as many as one likes. */
  openPlay(): void {
    this.party = null;
    this.bell = null;
    this.order = null;
    this.retryFare = null;
    this.offersAfter = 0;
    this.comeDown();
    this.declined.clear();
    this.slowSaid = false;
    this.moved = false;
    this.run = { done: 0, score: 0, seconds: 0, over: true, of: RUN_JOBS };
    this.set = null;
    this.xmas = null;
    this.waitOn = null;
    this.from = null;
    this.lastFrom = null;
    this.offerT = 0;
    if (this.job) this.endJob(false, 'dropped');
    for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
    this.stopFind('dropped');
  }

  /**
   * Start counting a new run of deliveries; with a course, the run goes to its places. A course whose legs are a
   * Christmas run's is one, a friend's too; `xmas` names the home it goes to, for the words.
   */
  newRun(course: Course | null = null, xmas: { where: string } | null = null): void {
    this.party = null;
    this.bell = null;
    this.order = null;
    this.retryFare = null;
    this.offersAfter = 0;
    this.comeDown();
    this.declined.clear();
    this.slowSaid = false;
    this.moved = false;
    this.lastFrom = null;
    this.set = course && course.legs.length >= 1 && course.legs.length <= RUN_STEPS.length ? course : null;
    this.xmas = this.set?.legs.some((l) => l.gift) ? { where: xmas?.where ?? '' } : null;
    // at Christmas the tree is on a car from the start: the one standing where its leg begins (`treeCar`)
    this.waitOn = null;
    const first = this.set?.legs[0];
    if (this.xmas && first?.gift === 'tree') {
      const [fx, fy] = this.local({ at: first.from } as Marker);
      const off = (c: Car) => Math.hypot(c.x - fx, c.y - fy);
      const near = (c: Car) => !c.gone && c.hp > 0 && off(c) < 8;
      // the car standing where the leg begins (`treeCar`), not another parked within reach of it: parked cars stand
      // 7 m apart at the least (`parkCars`), and the first in the list was taken
      const parked = this.cars.filter((c) => c.driver === 'none' && !railsOf(c.kind) && near(c)).sort((a, b) => off(a) - off(b));
      this.waitOn = this.car && near(this.car) ? this.car : (parked[0] ?? null);
      if (this.waitOn && this.xmas) this.xmas.onCar = true;
    }
    this.run = { done: 0, score: 0, seconds: 0, over: false, of: this.set?.legs.length ?? RUN_JOBS };
    this.firstTries = 0;
    this.retried = false;
    this.firstLeg = null;
    const [x, y] = this.pos();
    this.course = { start: this.set?.start ?? this.world.proj.toLngLat(x, y), legs: [] };
    this.from = null;
    if (this.job) this.endJob(false, 'dropped');
    for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
    this.stopFind('dropped');
  }

  /** A party run from here: no run and no other jobs, only the food from its place to the door. */
  startParty(p: PartyRun): void {
    this.openPlay();
    this.party = p;
  }

  /**
   * The place the last job was taken at is forgotten: the station there hands its package out again. For the
   * haulage opening's trial alone (`openingUi.ts`), whose own orders begin wherever the player stands, often at
   * a pump, and are no station's job.
   */
  forgetLast(): void {
    this.lastFrom = null;
  }

  /** An order from the depot's board, from here: no run and no other jobs, only its goods from its place to the next. */
  startOrder(o: OrderRun): void {
    this.openPlay();
    this.order = o;
  }

  /** The order is called off: its goods and its drop-off go, and the open jobs come back. */
  endOrder(): void {
    if (!this.order) return;
    this.order = null;
    if (this.job?.order) this.endJob(false);
    for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
  }

  /** The party is called off: its food and its drop-off go, and the open jobs come back. */
  endParty(): void {
    if (!this.party) return;
    this.party = null;
    if (this.job?.party) this.endJob(false);
    for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
  }

  /**
   * The doorbell is answered (`doorbellUi.ts`): whatever was on is put down, as a new way of playing puts it down
   * (a run of three, a package on board, a car looked for, a party), and the arrow leads to the door `at`.
   */
  answerBell(at: LngLat): void {
    this.openPlay();
    this.bell = { lat: at.lat, lon: at.lon };
    this.routeT = 0;
  }

  /** The arrow's colour on the way to a door someone rang at: of the ring they wait in (green for tenants, pink for friends). */
  private bellColour(): string {
    return this.waiting?.colour ?? RING.home;
  }

  /**
   * People waiting at a door (the doorbell's callers): figures of these looks, standing side by side in a ring
   * of `colour`, facing the player. Null: nobody waits.
   */
  waitAt(at: LngLat | null, looks: Look[] = [], colour: string = RING.home): void {
    const w = this.waiting;
    if (w && at && w.at.lat === at.lat && w.at.lon === at.lon && w.people.length === looks.length && w.colour === colour) return;
    if (w) {
      this.scene.remove(w.group);
      this.waiting = null;
    }
    if (!at || !looks.length) return;
    const group = new Group();
    const ring = markerMesh(colour);
    group.add(ring);
    const people = looks.map((l) => {
      const f = figureGroup(l);
      group.add(f);
      return f;
    });
    this.scene.add(group);
    this.waiting = { at: { lat: at.lat, lon: at.lon }, group, ring, people, colour };
  }

  constructor(readonly canvas: HTMLCanvasElement, private readonly small: boolean) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.fullRatio = this.ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NeutralToneMapping;
    // for tracking down a fault in the picture on one device: `?try=noshadow`, `hard`, `nosmoke`
    // or `fullres` in the link (several with commas) each turn one thing off
    const tries = (new URLSearchParams(location.search).get('try') ?? '').split(',');
    this.noSmoke = tries.includes('nosmoke');
    this.adjustScenery = !tries.includes('classic') && !tries.includes('fixedscenery');
    if (tries.includes('fullres')) this.adaptive = false;
    this.renderer.shadowMap.enabled = !tries.includes('noshadow');
    this.renderer.shadowMap.type = tries.includes('hard') ? BasicShadowMap : PCFShadowMap;
    this.scene.background = new Color('#d8d2c2');
    drawnOverGround(this.routeLine.material);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 2.6;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.25;
    this.scene.add(this.fill, this.sun, this.sun.target, this.me.mesh, this.crowd.group, this.routeLine, this.mineRing, this.ghost);
    this.ghost.renderOrder = 20;
    this.ghost.visible = false;
    this.mineRing.rotation.x = -Math.PI / 2;
    this.mineRing.visible = false;
    this.visitMesh.visible = false;
    this.scene.add(this.visitMesh);
    this.startMesh.visible = false;
    this.scene.add(this.startMesh);
    this.routeLine.visible = false;
    this.camera.up.set(0, 0, -1);
    const geo = new SphereGeometry(0.6, 8, 6);
    for (let i = 0; i < 48; i++) {
      const mesh = new Mesh(geo, new MeshBasicMaterial({ color: '#3a3a3a', transparent: true, opacity: 0, depthWrite: false }));
      mesh.visible = false;
      this.scene.add(mesh);
      this.smoke.push({ mesh, life: 0 });
    }
    const mark = new PlaneGeometry(1, 0.32);
    for (let i = 0; i < SKIDS; i++) {
      const mesh = new Mesh(mark, new MeshBasicMaterial({ color: '#1d1d1f', transparent: true, opacity: 0, depthWrite: false }));
      mesh.rotation.order = 'YXZ';
      mesh.rotation.x = -Math.PI / 2;
      mesh.renderOrder = 2;
      mesh.visible = false;
      this.scene.add(mesh);
      this.skids.push({ mesh, life: 0 });
    }
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement ?? canvas);
    this.resize();
  }

  get texturePx(): number {
    const gl = this.renderer.getContext();
    return Math.min(this.small ? 2048 : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
  }

  private resize(): void {
    const el = this.canvas.parentElement ?? this.canvas;
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Keep the game smooth on a device that can't draw every pixel in time. Called once per frame
   * with the real time since the last one. Below 48 frames a second the picture gets coarser a
   * step at a time; when frames come easily for a while it gets finer again, and each raise
   * that doesn't hold doubles the wait before the next. If coarser pictures don't come any
   * faster, resolution isn't what is slow here (a screen held at 30 a second, say) and it goes
   * back to full for good.
   */
  tune(dt: number): void {
    const p = this.pace;
    if (!this.adaptive || !this.render || dt <= 0) return;
    if (this.adjustScenery) {
      const was = this.scenery.level;
      if (this.loading || p.hold > 0 || document.hidden) this.scenery.resetWindow();
      else this.scenery.sample(dt);
      if (this.world && was !== this.scenery.level) this.lightAt(this.solarHour);
      if ((was === 2) !== (this.scenery.level === 2) && this.renderer.shadowMap.enabled) {
        const shadow = this.sun.shadow;
        const size = this.scenery.level === 2 ? 1024 : 2048;
        shadow.mapSize.set(size, size);
        shadow.map?.dispose();
        shadow.map = null;
      }
    }
    if (p.useless >= 2) {
      // The resolution experiment has stopped. Scenery timing still needs
      // to resume once the hold for a new map square expires.
      if (p.hold > 0 && !this.loading) p.hold -= dt;
      return;
    }
    // a pause, another tab or the next square arriving says nothing about the device
    if (dt > 0.25 || this.loading) {
      p.t = p.n = 0;
      return;
    }
    p.sinceRaise += dt;
    if (p.hold > 0) {
      p.hold -= dt;
      return;
    }
    p.t += dt;
    p.n++;
    if (p.t < 1.5) return;
    const fps = p.n / p.t;
    p.t = p.n = 0;
    const floor = Math.max(0.75, this.fullRatio * 0.5);
    if (p.before) {
      // the step down just taken: did it help?
      if (fps < p.before * 1.08) p.useless++;
      else p.useless = 0;
      p.before = 0;
      if (p.useless >= 2) {
        this.setRatio(this.fullRatio);
        return;
      }
    }
    if (fps < 48 && this.ratio > floor + 1e-3) {
      if (p.sinceRaise < 8) p.wait = Math.min(240, p.wait * 2);
      p.before = fps;
      p.calm = 0;
      this.setRatio(Math.max(floor, this.ratio * 0.85));
    } else if (fps >= 57 && this.ratio < this.fullRatio - 1e-3) {
      p.calm += 1.5;
      if (p.calm >= p.wait) {
        p.calm = 0;
        p.sinceRaise = 0;
        this.setRatio(Math.min(this.fullRatio, this.ratio / 0.85));
      }
    } else p.calm = 0;
  }

  private setRatio(r: number): void {
    this.ratio = r;
    this.renderer.setPixelRatio(r);
    this.pace.hold = 0.5;
  }

  /** What is being drawn, for the frame-rate readout. */
  drawn(): { width: number; height: number; ratio: number; fullRatio: number; triangles: number; calls: number } {
    const { triangles, calls } = this.renderer.info.render;
    return { width: this.canvas.width, height: this.canvas.height, ratio: this.ratio, fullRatio: this.fullRatio, triangles, calls };
  }

  // ------------------------------------------------------------------ squares

  /** Start in the square around a place, on foot beside a car. */
  async start(at: LngLat, starter: 'sedan' | 'van' = 'sedan'): Promise<void> {
    const world = await World.load(areaCentre(at), this.texturePx);
    const [x, y] = world.proj.toLocal(at.lon, at.lat);
    const spot = world.roads.nearest(x, y, 500, 'traffic') ?? world.roads.nearest(x, y, 900, 'drive');
    // the car stands the way its street goes on: never against a one-way street, nor facing a dead end (`wayToFace`)
    const place: PathState | null = spot ? { line: spot.line, s: spot.s, dir: wayToFace(world.roads, spot.line, spot.s) } : world.roads.randomPlace('drive', 0, 0, 0, 2000);
    if (!place) {
      // nowhere to stand: keep whatever was loaded before
      world.dispose();
      throw new Error('no roads here');
    }
    this.loadVersion++;
    this.loading = false;
    this.clear();
    this.clearSkids();
    this.reveal = null;
    this.firstLeg = null;
    this.teamTarget = this.passengerIn = null;
    this.world = world;
    this.scene.add(world.model.group);
    // the car where a car fits, and the player beside it (`startSpot.ts`)
    const parked = this.parkedBeside(place);
    const car = this.addCar(starter, parked.car[0], parked.car[1], parked.th);
    car.driver = 'none';
    this.startCar = car;
    this.arriveBeside(car);
    const [px, py] = parked.me;
    this.me.x = px;
    this.me.y = py;
    this.me.hp = 100;
    this.me.vx = this.me.vy = 0;
    this.car = null;
    this.sinking = null;
    this.heat = 0;
    this.cam = { x: px, y: py, h: ARRIVE_M };
    this.descent = ARRIVE_HOLD_S + DESCENT_S;
    this.descentFrom = 0;
    this.rising = false;
    this.parkCars(null);
    // the look from above draws far more than play does: it says nothing about how the device copes
    this.pace.hold = ARRIVE_HOLD_S + DESCENT_S + 1.5;
    this.onSquare('ready');
  }

  /** Whether the camera has come down to you after arriving, so that what is beside you can be seen. */
  get landed(): boolean {
    return this.descent <= 0 && !this.rising;
  }

  private clear(): void {
    this.retryFare = null;
    this.offersAfter = 0;
    this.startCar = null;
    this.arrival = null;
    if (this.world) {
      this.scene.remove(this.world.model.group);
      this.world.dispose();
    }
    for (const c of this.cars.splice(0)) this.scene.remove(c.mesh);
    this.people.splice(0);
    this.crowd.clear();
    for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
    if (this.job) this.scene.remove(this.job.to.mesh);
    this.job = null;
    this.order = null;
    this.party = null;
    this.stopFind('dropped');
    this.routeLine.visible = false;
    this.routePts = null;
    this.routeT = 0;
    this.mine = null;
    this.blowT = 0;
    this.blown = null;
    this.frozen = 0;
    this.caughtT = 0;
    this.soft = false;
    this.heatTop = 0;
    this.pursuit = null;
    this.copT = 0;
    this.spawnT = 0;
    this.noWay = 0;
    this.retryAt = 0;
    this.offenceAt = 0;
    this.dry = [0, 0];
    for (const s of this.smoke) {
      s.life = 0;
      s.mesh.visible = false;
    }
  }

  /** The next square is ready: move everything near you over to it. */
  private swap(next: World): void {
    // a home that waits for a package stays within reach across the edge of its square
    this.keepDoor();
    this.clearSkids();
    const old = this.world;
    const move = (o: { x: number; y: number }) => {
      const ll = old.proj.toLngLat(o.x, o.y);
      [o.x, o.y] = next.proj.toLocal(ll.lon, ll.lat);
    };
    const [px, py] = this.pos();
    const near = (o: { x: number; y: number }) => Math.hypot(o.x - px, o.y - py) < 330;
    for (const c of this.cars) if (c !== this.car && !near(c)) this.dropCar(c);
    this.sweep();
    for (let i = this.people.length - 1; i >= 0; i--) if (!near(this.people[i])) this.dropPerson(i);
    for (const o of [this.me, this.cam, ...this.cars, ...this.people]) move(o);
    if (this.arrival) move(this.arrival);
    const moveShore = ([x, y]: [number, number]): [number, number] => {
      const ll = old.proj.toLngLat(x, y);
      return next.proj.toLocal(ll.lon, ll.lat);
    };
    this.dry = moveShore(this.dry);
    if (this.sinking) this.sinking.shore = moveShore(this.sinking.shore);
    // puffs in the air belong to the old square: put them away, or they hang where they were
    for (const s of this.smoke) {
      s.life = 0;
      s.mesh.visible = false;
    }
    this.scene.remove(old.model.group);
    this.scene.add(next.model.group);
    this.firstLeg = null;
    this.world = next;
    // the trees at homes stand in the new square's metres at once, as the cars do: until the next frame they stood
    // where they were in the old one, a square's step off (and behind a run's result, where no frame moves them)
    this.putTrees(next);
    old.dispose();
    for (const c of this.cars) {
      c.lastStop = -1;
      c.rail = null;
      if (c.path) c.path = this.attach(c.x, c.y, c.th, railsOf(c.kind) ?? 'drive');
      c.ahead = c.path ? [c.path.line] : [];
    }
    for (const p of this.people) p.path = this.attach(p.x, p.y, p.th, 'walk');
    this.parkCars(this.pos());
    this.routeT = 0;
    this.routePts = null;
    // the new square's first frames are slow for reasons of their own
    this.pace.hold = 2;
  }

  private maybeLoadNext(): void {
    if (this.loading || this.clock < this.retryAt) return;
    const [x, y] = this.pos();
    // Shared jobs use two cars and stops on this square. Keep it until the trip ends,
    // unless the player actually leaves the loaded streets.
    if (this.teamTarget) {
      const margin = this.world.half - Math.max(Math.abs(x),Math.abs(y));
      const nearStop = Math.hypot(x-this.teamTarget.x,y-this.teamTarget.y) < 120;
      // Leave time to load streets when driving away. Keep a nearby stop on this square.
      if (this.passengerIn || margin > (nearStop ? 24 : 160)) return;
    }
    const next = this.world.needsRecentre(x, y);
    if (!next) return;
    this.loading = true;
    const version = this.loadVersion;
    this.onSquare('loading');
    World.load(next, this.texturePx)
      .then((w) => {
        if (version !== this.loadVersion) {
          w.dispose();
          return;
        }
        this.swap(w);
        this.onSquare('ready');
      })
      .catch((err) => {
        if (version !== this.loadVersion) return;
        console.warn('next square failed', err);
        this.retryAt = this.clock + 6;
        this.onSquare('ready');
      })
      .finally(() => {
        if (version === this.loadVersion) this.loading = false;
      });
  }

  /**
   * The place on the network nearest to a point, facing the way `th` points, one-way or not (a car put
   * on a one-way street the wrong way leaves at the next street: `drive`).
   */
  private attach(x: number, y: number, th: number, want: 'drive' | 'walk' | 'tram' | 'train', under = false): PathState | null {
    // a tram or train: its own track, the way it faces, and none too short to run on. A car down in a
    // tunnel: the tunnel, not the street over it.
    const n = want === 'tram' || want === 'train' ? this.world.roads.nearestAlong(x, y, 60, want, Math.cos(th), Math.sin(th)) : (under && this.world.roads.nearest(x, y, 30, want, false, true)) || this.world.roads.nearest(x, y, 60, want);
    if (!n) return null;
    const p: PathState = { line: n.line, s: n.s, dir: 1 };
    const [hx, hy] = this.world.roads.heading(p);
    if (hx * Math.cos(th) + hy * Math.sin(th) < 0) p.dir = -1;
    return p;
  }

  // ------------------------------------------------------------------ cars

  /**
   * For add-ons: stand a car in the world, with nobody in it. `make` gives it a colour, a top
   * speed (m/s), a pull (m/s²) and how much of a knock becomes damage.
   */
  place(kind: 'sedan' | 'sport' | 'van' | 'police' | 'bus', x: number, y: number, th: number, make: { colour?: string; top?: number; acc?: number; dent?: number; len?: number; look?: CarLook } = {}): Car {
    const tune = { ...(make.top ? { top: make.top } : {}), ...(make.acc ? { acc: make.acc } : {}), ...(make.len ? { len: make.len } : {}) };
    const c = new Car(kind, make.colour, make.top || make.acc || make.len ? tune : undefined, make.look ?? '');
    if (make.dent) c.dent = make.dent;
    c.x = x;
    c.y = y;
    c.th = th;
    this.cars.push(c);
    this.scene.add(c.mesh);
    return c;
  }

  /** For add-ons: take a car out of the world. If you sit in it, you stand where it stood. */
  remove(c: Car): void {
    if (this.car === c) {
      this.me.x = c.x;
      this.me.y = c.y;
      this.me.vx = 0;
      this.me.vy = 0;
      this.car = null;
    }
    c.driver = 'none';
    this.dropCar(c);
  }

  /** For add-ons: sit in a car that stands in the world. A car you sat in stays where it is, let go of. */
  seat(c: Car): void {
    if (this.car && this.car !== c) {
      this.car.driver = 'none';
      this.car.controls.throttle = 0;
      this.car.controls.steer = 0;
      this.car.controls.handbrake = false;
    }
    c.driver = 'player';
    this.car = c;
  }

  /**
   * One of the player's drivers (`staff.ts`) steers `c` towards a point (local metres), at no more than `limit`
   * (m/s), slowing for what is ahead as the town's drivers do.
   */
  pilotTo(c: Car, tx: number, ty: number, limit: number, dt: number): void {
    c.controls.handbrake = false;
    this.pilot(c, tx, ty, limit, true, false, dt);
  }

  /** For add-ons: a ring on the ground of the loaded square, like the ring of a package. It goes when the square goes. */
  ring(colour: string, x: number, y: number): { remove: () => void } {
    const group = this.world.model.group;
    const mesh = markerMesh(colour);
    mesh.position.set(x, this.world.groundY(x, y) + riseUnder((gx, gy) => this.world.groundY(gx, gy), x, y, 5), -y);
    group.add(mesh);
    return { remove: () => void group.remove(mesh) };
  }

  private addCar(kind: CarKind, x: number, y: number, th: number, colour?: string, look: CarLook = ''): Car {
    const c = new Car(kind, colour || undefined, undefined, look);
    c.x = x;
    c.y = y;
    c.th = th;
    this.cars.push(c);
    this.scene.add(c.mesh);
    return c;
  }

  /** Fording a stream: the water holds the car back and sprays. */
  private ford(c: Car, dt: number): void {
    if (c.speed > 4) {
      const k = Math.exp(-3.2 * dt);
      c.vx *= k;
      c.vy *= k;
    }
    this.sprayT -= dt;
    if (this.sprayT <= 0) {
      this.sprayT = 0.07;
      this.cloud(c.x + (Math.random() - 0.5) * 2, c.y + (Math.random() - 0.5) * 2, 0.5, '#bfe0f2');
    }
  }

  /** The player's car going down. After a moment it is gone, and the player stands where it left the shore. */
  private sink(dt: number): void {
    const s = this.sinking!;
    const c = s.car;
    s.t += dt;
    const k = Math.exp(-2.5 * dt);
    c.vx *= k;
    c.vy *= k;
    c.sink = Math.min(2.6, s.t * s.t * 1.8);
    this.sprayT -= dt;
    if (s.t < 0.8 && this.sprayT <= 0) {
      this.sprayT = 0.05;
      this.cloud(c.x + (Math.random() - 0.5) * 4, c.y + (Math.random() - 0.5) * 4, 0.4 + Math.random(), pickOne(['#bfe0f2', '#e6f3fa', '#9ccbe6']));
    }
    if (s.t < 1.3 && this.car === c) return;
    this.sinking = null;
    c.sink = 0;
    if (this.car === c) {
      c.driver = 'none';
      c.controls.throttle = 0;
      this.car = null;
      // out a step further on dry ground, away from the water
      const [sx, sy] = s.shore;
      const dx = sx - c.x;
      const dy = sy - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const out: [number, number] = [sx + (dx / d) * 1.5, sy + (dy / d) * 1.5];
      const [x, y] = this.world.inWater(out[0], out[1]) ? [sx, sy] : out;
      this.me.x = x;
      this.me.y = y;
      this.me.vx = 0;
      this.me.vy = 0;
      this.frozen = 0.5;
      this.onToast(T.carSank, 'bad');
    }
    this.dropCar(c);
  }

  private dropCar(c: Car): void {
    c.gone = true;
    this.scene.remove(c.mesh);
  }

  private sweep(): void {
    for (let i = this.cars.length - 1; i >= 0; i--) if (this.cars[i].gone) this.cars.splice(i, 1);
  }

  private carNear(x: number, y: number, r: number): boolean {
    return this.cars.some((c) => !c.gone && Math.hypot(c.x - x, c.y - y) < r);
  }

  /** Parked cars along the smaller streets; `keepClear` leaves the part you came from alone. */
  private parkCars(keepClear: [number, number] | null): void {
    const w = this.world;
    for (let k = 0; k < PARKED * 3 && this.cars.filter((c) => c.driver === 'none').length < PARKED; k++) {
      const p = w.roads.randomPlace('drive', 0, 0, 0, 5000);
      if (!p) return;
      const line = w.roads.lines[p.line];
      if (line.kind === 'motorway' || line.kind === 'primary') continue;
      const [x, y] = w.roads.lanePoint(p, line.w / 2 + 1);
      if (keepClear && Math.hypot(x - keepClear[0], y - keepClear[1]) < 330) continue;
      const [hx, hy] = w.roads.heading(p);
      if (!w.free(x, y, 1.3) || !w.free(x + hx * 1.6, y + hy * 1.6, 1.2) || !w.free(x - hx * 1.6, y - hy * 1.6, 1.2)) continue;
      if (this.carNear(x, y, 7)) continue;
      const r = Math.random();
      const kind = r < 0.6 ? 'sedan' : r < 0.8 ? 'sport' : 'van';
      const pick = this.regional(kind, true);
      this.addCar(kind, x, y, Math.atan2(hy, hx), pick.colour, pick.look);
    }
  }

  /** the cars of the place loaded, worked out once for it (`carRegions.ts`): [the square, its mix] */
  private carMix: [World, CarMix] | null = null;

  /**
   * The body of a car of traffic or one parked, by the place's habits (`carRegions.ts`): a car or a van may be one
   * of traffic's other bodies, in the paint that body has (a taxi's, an ambulance's) or any. With `?try=boxcars`,
   * none: the cars of boxes are the plain kinds.
   */
  private regional(kind: CarKind, parked: boolean): { look: CarLook; colour?: string } {
    if (!bodiesOn() || (kind !== 'sedan' && kind !== 'van')) return { look: '' };
    const w = this.world;
    if (this.carMix?.[0] !== w) {
      const at = w.proj.toLngLat(0, 0);
      this.carMix = [w, carMixAt(at.lat, at.lon)];
    }
    const pick = trafficLook(kind, this.carMix[1], Math.random, parked);
    return { look: pick.look, ...(pick.colour ? { colour: pick.colour } : {}) };
  }

  private spawnTraffic(kind: CarKind, minD: number, maxD: number): Car | null {
    const w = this.world;
    const [px, py] = this.pos();
    const p = w.roads.randomPlace(railsOf(kind) ?? 'traffic', px, py, minD, maxD);
    if (!p) return null;
    const line = w.roads.lines[p.line];
    // on a one-way street, the way it goes
    if (line.oneway) p.dir = line.oneway;
    // a tram on double track: on the track of its side of the road, so the way that track is run
    if (kind === 'tram') p.dir = w.roads.railWay(p.line, p.s) || p.dir;
    // buses keep to the bigger streets
    if (kind === 'bus' && (line.kind === 'minor' || line.kind === 'motorway')) return null;
    // a funicular has one car: a second train on its track met the first head on, half way up the hill
    if (line.funicular && this.cars.some((o) => !o.gone && o.kind === 'train' && w.roads.lines[o.rail?.p.line ?? o.path?.line ?? -1]?.piece === line.piece)) return null;
    const [x, y] = w.roads.lanePoint(p, this.lane(p, kind));
    if (this.carNear(x, y, kind === 'bus' || railsOf(kind) ? 30 : 12) || !w.free(x, y, 1.2)) return null;
    const [hx, hy] = w.roads.heading(p);
    // on a funicular, its one short car (`FUNICULAR`), not the long train
    const pick: { look: CarLook; colour?: string } = line.funicular ? { look: 'funicular' } : this.regional(kind, false);
    const c = this.addCar(kind, x, y, Math.atan2(hy, hx), pick.colour, pick.look);
    c.driver = kind === 'police' ? 'cop' : 'ai';
    c.path = p;
    const v = line.funicular ? c.spec.top * 0.8 : kind === 'train' ? 14 : kind === 'tram' || kind === 'bus' ? 6 : SPEED_LIMIT[line.kind] * 0.7;
    c.vx = hx * v;
    c.vy = hy * v;
    return c;
  }

  /** How far to the side of a line a vehicle keeps: its lane, on the side this country drives on. */
  private lane(p: PathState, kind: CarKind): number {
    if (railsOf(kind)) return 0;
    return laneOffset(this.world.roads.lines[p.line], p.dir) * (this.world.leftHand ? -1 : 1);
  }

  private chasing(c: Car): boolean {
    return c.driver === 'cop' && this.heat > 0 && this.frozen <= 0;
  }

  /** Steer a car along its road, or at you. */
  private drive(c: Car, dt: number): void {
    const w = this.world;
    const net = w.roads;
    const [px, py] = this.pos();
    const chase = this.chasing(c);
    // only the wrong way: behind you at a distance and giving way like any driver, never at you
    const follow = chase && this.soft;
    // one star: it follows you while it sees you, steps into your way when you drive at it, and out of its sight
    // goes on with its round; the hunt through the streets is for two stars and more
    const easy = chase && !this.soft && oneStar(this.heat);
    const hunt = chase && !easy;
    const toMe = Math.hypot(px - c.x, py - c.y);
    let tx: number;
    let ty: number;
    let limit: number;
    // gives way to what is ahead of it, like any driver
    let calm = !chase || follow;
    const vf = c.forward;
    const want = railsOf(c.kind) ?? 'drive';
    const transit = want !== 'drive' || c.kind === 'bus';
    if (chase && toMe < (easy ? LIGHT_SEE_M : 110) && c.under === this.under && !w.solids.blocked(c.x, c.y, px, py)) {
      // in sight: straight at where you'll be
      const [vx, vy] = this.vel();
      const lead = Math.min(1, toMe / 30);
      tx = px + vx * lead;
      ty = py + vy * lead;
      const sp = this.speed();
      if (easy) {
        // driving at it: it moves into your way and stands there. Stop for it and you are caught; drive into it and
        // it is a chase of two stars (`rammedPolice`); go round it and it only follows
        const atIt = sp > 3 && toMe < LIGHT_STOP_M && (vx * (c.x - px) + vy * (c.y - py)) / (sp * toMe || 1) > 0.7;
        if (atIt) limit = Math.min(8, toMe * 0.25);
        else {
          // behind you, no faster than town traffic; if you stop it comes up to you
          limit = sp < 3 ? 6 : toMe > 30 ? LIGHT_TOP : clamp(sp + (toMe - FOLLOW_M) * 0.5, 0, LIGHT_TOP);
          calm = true;
        }
      } else limit = follow ? (toMe > 40 ? 33 : clamp(sp + (toMe - FOLLOW_M) * 0.5, 0, 33)) : toMe < 14 ? 12 + sp : 33;
      c.path = this.attach(c.x, c.y, c.th, 'drive', c.under) ?? c.path;
    } else {
      // out of sight with one star: back on its round, as if nothing had happened
      if (easy) calm = true;
      if (!c.path) {
        c.path = this.attach(c.x, c.y, c.th, want, c.under);
        c.ahead = c.path ? [c.path.line] : [];
      }
      if (!c.path) {
        // a tram or train with no track it can run on (a new square left it on a bit too short): out of
        // sight it goes; in sight it stands till it is
        if (want !== 'drive' && toMe > this.viewR) {
          this.dropCar(c);
          return;
        }
        c.controls.throttle = 0;
        return;
      }
      const p = c.path;
      const fx = Math.cos(c.th);
      const fy = Math.sin(c.th);
      const pick: Pick = hunt
        ? (options, from) => {
            const d = Math.hypot(px - c.x, py - c.y) || 1;
            const score = (o: PathState) => {
              const [hx, hy] = net.heading(o);
              return (hx * (px - c.x) + hy * (py - c.y)) / d;
            };
            const best = options.reduce((a, b) => (score(b) > score(a) ? b : a));
            return !from || score(best) > score(from) + 0.3 ? best : null;
          }
        : (options, from) => {
            if (want !== 'drive') {
              // a tram keeps to the track of its side on double track (`RoadNet.railMay`); a train goes anywhere
              const may = (o: PathState) => want !== 'tram' || net.railMay(o);
              // trams and trains mostly carry straight on; a tram on the wrong track leaves it at the first points
              if (from && may(from) && Math.random() > 0.08) return null;
              // by the look ahead's own direction there, which on a bend is not the body's
              const [lx, ly] = net.heading(p);
              const dot = (o: PathState) => net.heading(o)[0] * lx + net.heading(o)[1] * ly;
              // points lead off at a slant; where two lines only cross, there is no turning (45° at most);
              // at the end of a line, on unless the only way on leads back
              const can = options.filter((o) => dot(o) > (from ? 0.7 : RAIL_ON));
              const right = can.filter(may);
              // at points only onto a track it may run along; at the end of a line, onto the wrong one too
              // where the map leaves no other
              const pool = right.length || from ? right : can;
              return pool.length ? pool.reduce((a, b) => (dot(b) > dot(a) ? b : a)) : null;
            }
            const ahead = options.filter((o) => {
              const [hx, hy] = net.heading(o);
              return hx * fx + hy * fy > -0.7;
            });
            const may = (o: PathState) => mayGo(net.lines[o.line], o.dir);
            // going against a one-way street (turned at a dead end the map left): off it at the first street
            // ahead, never into a driveway or car park, nor by turning round on the spot
            if (from && !may(from)) {
              const out = ahead.filter((o) => may(o) && net.lines[o.line].traffic);
              if (out.length) return pickOne(out);
            }
            // buses mostly carry straight on; cars turn off more often
            if (from && Math.random() > (transit ? 0.08 : 0.25)) return null;
            // never into a one-way street the wrong way, while there is another way on, a sharp turn
            // included; where the map leaves none (a one-way street that ends at the edge of the
            // square, say), on as before
            const legal = ahead.filter(may);
            const real = legal.filter((o) => net.lines[o.line].traffic);
            const anyLegal = options.filter(may);
            const pool = real.length ? real : from ? [] : legal.length ? legal : anyLegal.length ? anyLegal : ahead.length ? ahead : options;
            return pool.length ? pickOne(pool) : null;
          };
      // a tram or train aims beyond its own front, which is half its length ahead
      const look = (want === 'drive' ? 0 : c.spec.len * 0.5) + 7 + Math.abs(vf) * 0.55;
      [tx, ty] = net.lanePoint(p, this.lane(p, c.kind));
      for (let k = 0; k < 30 && Math.hypot(tx - c.x, ty - c.y) < look; k++) {
        net.advance(p, 2, want, pick);
        [tx, ty] = net.lanePoint(p, this.lane(p, c.kind));
        // a tram's front takes the branches its look ahead took
        if (want !== 'drive' && c.ahead[c.ahead.length - 1] !== p.line) {
          c.ahead.push(p.line);
          // track split into many short pieces: enough lines for all of the look ahead and more
          if (c.ahead.length > 32) c.ahead.shift();
        }
      }
      // turned round against a one-way street where the map leaves no way on: out of sight, the car goes
      // (cars that drive off go too); in sight, it turns as before
      if (want === 'drive' && c.driver === 'ai' && !mayGo(net.lines[p.line], p.dir) && toMe > this.viewR) {
        this.dropCar(c);
        return;
      }
      // at the end of a track a tram or train stops, waits a moment and sets off the other way
      if (want !== 'drive' && (tx - c.x) * fx + (ty - c.y) * fy < -2) {
        // on double track a tram does not come back along the track it went out on: out of sight it goes
        // (another sets off elsewhere); in sight it changes to the other track, where that is beside it
        const here = c.kind === 'tram' && this.onRightTrack(c) ? net.nearestAlong(c.x, c.y, 8, 'tram', fx, fy) : null;
        const other = here && net.otherTrack(here.line, here.s);
        if (here && toMe > this.viewR) {
          this.dropCar(c);
          return;
        }
        if (other) {
          [c.x, c.y] = net.point(other.line, other.s);
          c.path = other;
          c.rail = null;
        }
        c.th = wrap(c.th + Math.PI);
        c.vx = 0;
        c.vy = 0;
        // a funicular's car waits at its station a while, for people to get on and off
        c.dwell = c.look === 'funicular' ? FUNICULAR_WAIT_S : 2.5;
        c.ahead = [other ? other.line : p.line];
      }
      const base = SPEED_LIMIT[net.lines[p.line].kind] ?? 8;
      limit = hunt ? Math.min(31, base * 2.3) : c.look === 'funicular' ? c.spec.top : c.kind === 'train' ? 19 : transit ? Math.min(base, 11) : base;
      // buses and trams wait a moment at each of their stops
      if (transit) {
        if (c.dwell > 0) {
          c.dwell -= dt;
          limit = 0;
        } else {
          const stops = w.stops;
          for (let i = 0; i < stops.length; i++) {
            const st = stops[i];
            if (st.kind !== c.kind || i === c.lastStop || Math.abs(st.x - c.x) > 11 || Math.abs(st.y - c.y) > 11) continue;
            c.dwell = 3.5;
            c.lastStop = i;
            break;
          }
        }
      }
    }
    this.pilot(c, tx, ty, limit, calm, !calm, dt);
  }

  /** Whether a tram is on double track, on the track of its side of the road and going the way that is run. */
  private onRightTrack(c: Car): boolean {
    const net = this.world.roads;
    const fx = Math.cos(c.th);
    const fy = Math.sin(c.th);
    const n = net.nearestAlong(c.x, c.y, 8, 'tram', fx, fy);
    const way = n ? net.railWay(n.line, n.s) : 0;
    if (!n || !way) return false;
    const [hx, hy] = net.heading({ line: n.line, s: n.s, dir: way });
    return hx * fx + hy * fy > 0;
  }

  /**
   * A tram or train on its rails: the front bogie runs along the track, taking the branch the driver is
   * headed for; the back bogie follows where the front has been; the body lies between the two. Steered
   * like a car, a 19 m tram aimed at a point inside its own length and stood across the rails on bends
   * and after points: in Dresden one tram in ten was 15° or more off its rails, at worst 70° (24 November).
   * Speed and braking stay the car's own, and a knock slows it, but nothing pushes it off its rails: the
   * car that hits it takes all of the push (`collideCars`).
   */
  private onRails(c: Car, dt: number): void {
    const net = this.world.roads;
    const want = c.kind as 'tram' | 'train';
    const bogie = c.spec.len * 0.35;
    const fx = Math.cos(c.th);
    const fy = Math.sin(c.th);
    const vf = c.vx * fx + c.vy * fy;
    let r = c.rail;
    if (r) {
      // turned round at the end of the track, carried into the next square, or knocked off: on again
      const [ex, ey] = r.trail[r.trail.length - 1];
      if (r.world !== this.world || (ex - c.x) * fx + (ey - c.y) * fy < 0 || Math.hypot(ex - c.x, ey - c.y) > bogie + 6) r = null;
    }
    if (!r) {
      const n = net.nearestAlong(c.x, c.y, 8, want, fx, fy);
      if (!n) {
        // no rails of its own near (knocked far off them, or a new square): out of sight it goes rather than
        // jump to others; in sight it is let go
        const [px, py] = this.pos();
        if (Math.hypot(c.x - px, c.y - py) > this.viewR) this.dropCar(c);
        c.rail = null;
        return;
      }
      const [hx, hy] = net.heading({ line: n.line, s: n.s, dir: 1 });
      const mid: PathState = { line: n.line, s: n.s, dir: hx * fx + hy * fy >= 0 ? 1 : -1 };
      // the front on the branch its driver's look ahead took, if it is just before points
      const front = this.alongRails(mid, bogie, want, c.path ? net.point(c.path.line, c.path.s) : null, c.ahead);
      // where the front has been: the rails behind it, a metre at a time, past where the back bogie is
      let q: PathState = { ...front, dir: front.dir > 0 ? -1 : 1 };
      const trail: Array<[number, number]> = [];
      for (let k = 0; k < bogie * 3 + 2; k++) {
        trail.unshift(net.point(q.line, q.s));
        q = this.alongRails(q, 1, want, null);
      }
      r = { p: front, world: this.world, trail };
    }
    c.rail = r;
    // the front on by as far as the car went, along the lines the driver's look ahead took from the front
    // on (a line it took on an earlier lap is not a turn to take now)
    const at = c.ahead.lastIndexOf(r.p.line);
    if (at > 0) c.ahead.splice(0, at);
    const target = c.path ? net.point(c.path.line, c.path.s) : null;
    if (vf > 0) r.p = this.alongRails(r.p, vf * dt, want, target, c.ahead);
    const front = net.point(r.p.line, r.p.s);
    const last = r.trail[r.trail.length - 1];
    if (Math.hypot(front[0] - last[0], front[1] - last[1]) > 0.3) r.trail.push(front);
    // the back bogie: on the trail, twice the bogie's reach behind the front
    let left = bogie * 2;
    // (put on near the end of its track the trail is short, and the back bogie stays at its start: the body
    // stays on the rails all the same; left to the steering, it drifted off them and lost them)
    let back: [number, number] = r.trail[0];
    for (let i = r.trail.length - 1; i > 0; i--) {
      const [ax, ay] = r.trail[i];
      const [bx, by] = r.trail[i - 1];
      const seg = Math.hypot(ax - bx, ay - by);
      if (seg >= left) {
        back = [ax + ((bx - ax) * left) / seg, ay + ((by - ay) * left) / seg];
        // what is further back is not needed again
        if (i > 2) r.trail.splice(0, i - 2);
        break;
      }
      left -= seg;
    }
    const th = Math.atan2(front[1] - back[1], front[0] - back[0]);
    if (Math.hypot(front[0] - back[0], front[1] - back[1]) < 1) return;
    c.th = th;
    c.x = (front[0] + back[0]) / 2;
    c.y = (front[1] + back[1]) / 2;
    const v = Math.max(0, vf);
    c.vx = Math.cos(th) * v;
    c.vy = Math.sin(th) * v;
  }

  /**
   * A place on the rails `d` metres on from `from`. At points it takes a line of `follow` (the lines the
   * driver's look ahead went along) where one leads off, else carries on; with no `follow`, the way that
   * leads most towards `toward`, or the straightest. At the end of the track, or where the only way on
   * leads back, it stops there.
   */
  private alongRails(from: PathState, d: number, want: 'tram' | 'train', toward: Pt | null, follow: number[] = []): PathState {
    const net = this.world.roads;
    const p = { ...from };
    let left = d;
    for (let k = 0; k < 400 && left > 1e-3; k++) {
      const [x0, y0] = net.point(p.line, p.s);
      const [hx, hy] = net.heading(p);
      const line0 = p.line;
      const dir0 = p.dir;
      const score = (o: PathState): number => {
        const [ox, oy] = net.heading(o);
        if (!toward) return ox * hx + oy * hy;
        const dx = toward[0] - x0;
        const dy = toward[1] - y0;
        return (ox * dx + oy * dy) / (Math.hypot(dx, dy) || 1);
      };
      net.advance(p, Math.min(1, left), want, (options, at) => {
        // a followed line, where a tram can take it: at a slant at points, forwards at the end of a line
        const onward = (o: PathState) => net.heading(o)[0] * hx + net.heading(o)[1] * hy > (at ? 0.7 : RAIL_ON);
        const known = options.filter((o) => follow.includes(o.line) && o.line !== p.line && onward(o));
        if (known.length) return known.reduce((a, b) => (score(b) > score(a) ? b : a));
        // points: carry on, unless there is no look ahead to follow and a way a tram can take leads better
        if (at) {
          const can = options.filter(onward);
          if (follow.length || !can.length) return null;
          const best = can.reduce((a, b) => (score(b) > score(a) ? b : a));
          return score(best) > score(at) ? best : null;
        }
        // the end of a line: the best of the ways a tram can go on along
        const can = options.filter(onward);
        return can.length ? can.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;
      });
      if (p.line === line0 && p.dir !== dir0) {
        p.dir = dir0;
        break;
      }
      const [x1, y1] = net.point(p.line, p.s);
      left -= Math.max(0.01, Math.hypot(x1 - x0, y1 - y0));
    }
    return p;
  }

  /**
   * Whether a vehicle on rails and one on the road pass each other at different heights, one on a
   * bridge over the other: then they neither meet nor wait for each other. The game has no heights for
   * them, and a train under North Bridge in Edinburgh carried a car stopped on it 273 m along the
   * tracks; every railway under a road bridge did the same. It is told where they meet (`at`, the road
   * vehicle by default) from the tracks and streets there (`RoadNet.crossesApart`); two on rails, or
   * two on the road, meet as before. Where a road bridge crosses a street with tram tracks in it, the
   * place alone can't tell the bridge from the street, and they meet as before; and whoever walks along
   * the tracks right under a bridge is taken to be on it.
   */
  private apart(p: Car, q: Car, at?: [number, number]): boolean {
    // a wreck of a train lies on its tracks too
    const rail = railsOf(p.kind) ? p : railsOf(q.kind) ? q : null;
    const road = rail === p ? q : p;
    if (!rail || railsOf(road.kind)) return false;
    const [x, y] = at ?? [road.x, road.y];
    return this.passesAt(x, y, 'drive');
  }

  /** `RoadNet.crossesApart` for a car (`drive`) or someone on foot (`walk`), by the metre, once a frame. */
  private passesAt(x: number, y: number, on: 'drive' | 'walk'): boolean {
    const key = `${on}${Math.round(x)},${Math.round(y)}`;
    let apart = this.bridged.get(key);
    if (apart === undefined) {
      apart = this.world.roads.crossesApart(x, y, on);
      this.bridged.set(key, apart);
    }
    return apart;
  }

  /** Work the wheel and pedals of a car towards a point, at up to `limit` m/s. */
  private pilot(c: Car, tx: number, ty: number, limit: number, avoid: boolean, chase: boolean, dt: number): void {
    const vf = c.forward;
    const err = wrap(Math.atan2(ty - c.y, tx - c.x) - c.th);
    let want = limit * (1 - Math.min(0.72, Math.abs(err) * 0.9));

    // what's ahead: other cars, people, you
    let blocked = false;
    if (avoid && c.pushy <= 0) {
      const fx = Math.cos(c.th);
      const fy = Math.sin(c.th);
      // a train needs longer to stop, and the one coming the other way is closing too. A funicular's car is no such
      // train: Lisbon's run up streets with the traffic, and it slows for what is on its track as a tram does
      const heavy = c.kind === 'train' && c.look !== 'funicular';
      const look = heavy ? 30 + Math.max(0, vf) * 4 : 9 + Math.max(0, vf) * 1.3;
      const gapTo = (ox: number, oy: number, r: number, wide: number) => {
        const dx = ox - c.x;
        const dy = oy - c.y;
        const ahead = dx * fx + dy * fy;
        if (ahead <= 0 || ahead > look + r || Math.abs(dx * fy - dy * fx) > wide) return;
        const gap = ahead - r - c.a - c.r;
        const cap = heavy ? Math.max(0, gap - 8) * 0.3 : Math.max(0, gap - 2.5) * 1.1;
        if (cap < want) {
          want = cap;
          blocked = cap < 1;
        }
      };
      // a train brakes for another train and for nothing else: keeping off the track is up to you
      const train = heavy;
      // a tram, held on its rails and never giving way, also slows for a car close beside its track
      const wide = c.kind === 'tram' || c.look === 'funicular' ? c.spec.wid / 2 + 1 : 1.5;
      for (const o of this.cars) {
        if (o === c || o.gone || (train && o.kind !== 'train') || Math.abs(o.x - c.x) >= 110 || Math.abs(o.y - c.y) >= 110) continue;
        // a car looking at a train ahead asks where its own way meets the train; a tram, where the car is
        const ahead = Math.max(0, (o.x - c.x) * fx + (o.y - c.y) * fy);
        if ((railsOf(c.kind) || railsOf(o.kind)) && this.apart(c, o, railsOf(o.kind) ? [c.x + fx * ahead, c.y + fy * ahead] : [o.x, o.y])) continue;
        gapTo(o.x, o.y, o.a + o.r, wide);
      }
      if (!train) {
        const apart = (o: { x: number; y: number }) => !!railsOf(c.kind) && Math.abs(o.x - c.x) < 60 && Math.abs(o.y - c.y) < 60 && this.passesAt(o.x, o.y, 'walk');
        for (const o of this.people) if (o.state !== 'down' && !apart(o)) gapTo(o.x, o.y, 0.4, 1.4);
        if (!this.car && c !== this.car && !apart(this.me)) gapTo(this.me.x, this.me.y, 0.4, 1.4);
      }
    }
    c.pushy = Math.max(0, c.pushy - dt);

    if (c.backing > 0) {
      c.backing -= dt;
      c.controls.throttle = -1;
      c.controls.steer = clamp(-err * 2, -1, 1);
      return;
    }
    c.controls.steer = clamp(err * 2.2, -1, 1);
    c.controls.throttle = clamp((want - vf) * 0.6, -1, 1);
    if (want < 0.3 && vf < 0.3) c.controls.throttle = vf > 0.05 ? -1 : 0;
    if (c.speed < 0.5 && (want > 1 || blocked)) {
      c.stuck += dt;
      // a train that can't get on (another one coming the other way, something it can't
      // shove aside) goes back the way it came; so does a tram that meets another head on, on one track
      const headOn = () =>
        this.cars.some((o) => {
          if (o === c || o.gone || !railsOf(o.kind) || Math.cos(o.th - c.th) > -0.5) return false;
          // ahead of it, on its own track (the line its front is on, or one its look ahead went along), not
          // one passing on the track beside it, on a bend too
          const line = o.rail?.p.line;
          if (line === undefined || !c.rail || (line !== c.rail.p.line && !c.ahead.includes(line))) return false;
          const ahead = (o.x - c.x) * Math.cos(c.th) + (o.y - c.y) * Math.sin(c.th);
          return ahead > 0 && ahead < (c.spec.len + o.spec.len) * 0.7;
        });
      // from where it stands, not from the point ahead it was steering for; only where there is track to go back on
      // (the tram on the track of its own side stays; the one that came the wrong way along it goes back)
      // (a funicular's car held up in its street waits, as a tram does, and then edges through: it has no other way)
      const turn = !!c.path && c.stuck > 2.5 && ((c.kind === 'train' && c.look !== 'funicular') || (c.kind === 'tram' && !this.onRightTrack(c) && headOn()) || (c.look === 'funicular' && headOn()));
      const back = turn ? this.attach(c.x, c.y, wrap(c.th + Math.PI), railsOf(c.kind) ?? 'train') : null;
      // a train turns round even where no track is found behind it, as it always did; a tram only onto track
      if (back || (turn && c.kind === 'train')) {
        c.th = wrap(c.th + Math.PI);
        if (back) c.path = back;
        c.ahead = c.path ? [c.path.line] : [];
        c.dwell = 1;
        c.stuck = 0;
        return;
      }
      if (blocked && c.stuck > 5) {
        c.pushy = 3;
        c.stuck = 0;
      } else if (!blocked && !railsOf(c.kind) && c.stuck > (chase ? 0.8 : 2.2)) {
        c.backing = 1.1;
        c.stuck = 0;
      }
    } else c.stuck = 0;
  }

  // ------------------------------------------------------------------ people

  private spawnPerson(): void {
    const w = this.world;
    const [px, py] = this.pos();
    const p = w.roads.randomPlace('walk', px, py, this.viewR + 6, this.viewR + 110);
    if (!p) return;
    const line = w.roads.lines[p.line];
    if (line.kind === 'primary' && Math.random() < 0.6) return;
    const side = line.kind === 'path' ? 0 : line.w / 2 + 1.4;
    const [x, y] = w.roads.lanePoint(p, side);
    if (!w.free(x, y, 0.4)) return;
    const fig = this.crowd.add(randomLook(undefined, this.winter()));
    if (fig < 0) return;
    this.people.push({ x, y, th: 0, vx: 0, vy: 0, state: 'walk', t: 0, path: p, side, pace: 1.2 + Math.random() * 0.8, fig, pose: { phase: Math.random() * 6, swing: 0 } });
  }

  private dropPerson(i: number): void {
    this.crowd.remove(this.people[i].fig);
    this.people.splice(i, 1);
  }

  private stepPeople(dt: number): void {
    const w = this.world;
    const net = w.roads;
    const [px, py] = this.pos();
    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i];
      if (Math.hypot(p.x - px, p.y - py) > this.viewR + 160 || Math.abs(p.x) > w.half - 5 || Math.abs(p.y) > w.half - 5) {
        this.dropPerson(i);
        continue;
      }
      if (p.state === 'down') {
        p.t -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.exp(-4 * dt);
        p.vy *= Math.exp(-4 * dt);
        if (p.t <= 0) {
          p.state = 'flee';
          p.t = 3;
          p.vx = 0;
          p.vy = 0;
          p.path = this.attach(p.x, p.y, p.th, 'walk');
        }
      } else {
        // a fast car close by and coming this way: jump aside
        if (p.state === 'walk') {
          for (const c of this.cars) {
            if (c.gone || c.speed < 6) continue;
            const dx = p.x - c.x;
            const dy = p.y - c.y;
            const d = Math.hypot(dx, dy);
            if (d > 11 || dx * c.vx + dy * c.vy < 0) continue;
            const side = Math.sign(dx * c.vy - dy * c.vx) || 1;
            p.state = 'flee';
            p.t = 1.2;
            p.vx = (c.vy / c.speed) * side;
            p.vy = (-c.vx / c.speed) * side;
            break;
          }
        }
        let speed = p.pace;
        let dx = 0;
        let dy = 0;
        if (p.state === 'flee' && p.t > 0 && (p.vx || p.vy)) {
          p.t -= dt;
          dx = p.vx;
          dy = p.vy;
          speed = 5;
          if (p.t <= 0) {
            p.state = 'walk';
            p.vx = 0;
            p.vy = 0;
          }
        } else if (p.path) {
          if (p.state === 'flee') {
            p.t -= dt;
            speed = 4.5;
            if (p.t <= 0) p.state = 'walk';
          }
          let [tx, ty] = net.lanePoint(p.path, p.side);
          if (Math.hypot(tx - p.x, ty - p.y) < 1.6) {
            net.advance(p.path, 2.5, 'walk', (options, from) => (from && Math.random() > 0.3 ? null : pickOne(options)));
            const line = net.lines[p.path.line];
            p.side = line.kind === 'path' ? 0 : line.w / 2 + 1.4;
            [tx, ty] = net.lanePoint(p.path, p.side);
          }
          dx = tx - p.x;
          dy = ty - p.y;
        } else {
          p.path = this.attach(p.x, p.y, p.th, 'walk');
        }
        const d = Math.hypot(dx, dy);
        if (d > 0.01) {
          p.x += (dx / d) * speed * dt;
          p.y += (dy / d) * speed * dt;
          p.th = Math.atan2(dy, dx);
          stepAlong(p.pose, speed * dt, speed);
        } else stepAlong(p.pose, 0, 0);
      }
      w.solids.push(p, 0.35);
      if (w.water.at(p.x, p.y) && !net.onRoad(p.x, p.y)) {
        this.dropPerson(i);
        continue;
      }
      this.crowd.place(p.fig, p.x, w.groundY(p.x, p.y), -p.y, p.th, p.pose, p.state === 'down');
    }
  }

  /** Cars against people and against you on foot. */
  private bumps(): void {
    for (const c of this.cars) {
      // Company cars are scenery for other road users.
      if (c.gone || c.under || c.driver === 'staff') continue;
      const fx = Math.cos(c.th);
      const fy = Math.sin(c.th);
      const reach = c.a + c.r + 0.5;
      const touch = (o: { x: number; y: number }, r: number): [number, number] | null => {
        if (Math.abs(o.x - c.x) > reach || Math.abs(o.y - c.y) > reach) return null;
        for (const s of c.offs) {
          const dx = o.x - (c.x + fx * c.a * s);
          const dy = o.y - (c.y + fy * c.a * s);
          const d = Math.hypot(dx, dy);
          if (d < c.r + r && d > 1e-6) {
            const push = c.r + r - d;
            o.x += (dx / d) * push;
            o.y += (dy / d) * push;
            return [dx / d, dy / d];
          }
        }
        return null;
      };
      // a train or tram doesn't touch whoever is on a bridge over its track, or under its bridge
      const apart = (o: { x: number; y: number }) => !!railsOf(c.kind) && Math.abs(o.x - c.x) <= reach && Math.abs(o.y - c.y) <= reach && this.passesAt(o.x, o.y, 'walk');
      for (const p of this.people) {
        if (apart(p)) continue;
        const n = touch(p, 0.35);
        if (!n || p.state === 'down') continue;
        const closing = c.vx * n[0] + c.vy * n[1];
        if (closing > 3.5) {
          p.state = 'down';
          p.t = 4.5;
          p.vx = c.vx * 0.7;
          p.vy = c.vy * 0.7;
          if (c === this.car) this.offence(1, T.knockedOver);
        }
      }
      if (!this.car && !this.passengerIn && this.frozen <= 0 && !apart(this.me)) {
        const n = touch(this.me, 0.4);
        if (n) {
          const closing = c.vx * n[0] + c.vy * n[1];
          if (closing > 4) {
            this.me.hp -= (closing - 3) * 5;
            this.me.vx = c.vx * 0.8;
            this.me.vy = c.vy * 0.8;
          }
        }
      }
    }
  }

  // ------------------------------------------------------------------ you

  /** Whether you are down in a tunnel, in your car (on foot you never are). */
  get under(): boolean {
    return !!this.car?.under;
  }

  pos(): [number, number] {
    const p = this.car ?? this.passengerIn ?? this.me;
    return [p.x, p.y];
  }

  private vel(): [number, number] {
    const p = this.car ?? this.passengerIn ?? this.me;
    return [p.vx, p.vy];
  }

  speed(): number {
    const [vx, vy] = this.vel();
    return Math.hypot(vx, vy);
  }

  /** The car you could get into from where you stand. */
  private carInReach(): Car | null {
    let best: Car | null = null;
    let bd = Infinity;
    for (const c of this.cars) {
      // trams and trains stay on their rails: you can't take one; nor one of your drivers' cars, at work
      if (c.gone || railsOf(c.kind) || c.under || c.driver === 'staff') continue;
      const d = Math.hypot(c.x - this.me.x, c.y - this.me.y) - c.a - c.r;
      if (d < 2.2 && c.speed < 9) {
        // Prefer the ringed car to passing traffic, even if a driver pulls up closer.
        if (c === this.ringedCar && c.driver === 'none' && c.hp > 0) return c;
        if (d >= bd) continue;
        bd = d;
        best = c;
      }
    }
    return best;
  }

  /** Get into the car beside you, or out of the one you're in. */
  action(): void {
    if (this.passengerIn) return;
    if (this.insideS > 0) return;
    if (this.frozen > 0) return;
    // an add-on may take the press for something of its own
    for (const take of this.actions) if (take()) return;
    const w = this.world;
    if (this.car) {
      const c = this.car;
      if (c.speed > 4) {
        this.onToast(T.slowDown, 'info');
        return;
      }
      // down in a tunnel there is nowhere to stand: the game has no inside to it
      if (c.under) {
        this.onToast(T.noRoom, 'info');
        return;
      }
      const fx = Math.cos(c.th);
      const fy = Math.sin(c.th);
      const out = c.r + 0.9;
      const spots: Array<[number, number]> = [[-fy * out, fx * out], [fy * out, -fx * out], [-fx * (c.a + out), -fy * (c.a + out)], [fx * (c.a + out), fy * (c.a + out)]];
      const s = spots.find(([dx, dy]) => w.free(c.x + dx, c.y + dy, 0.4));
      if (!s) {
        this.onToast(T.noRoom, 'info');
        return;
      }
      this.me.x = c.x + s[0];
      this.me.y = c.y + s[1];
      this.me.vx = 0;
      this.me.vy = 0;
      c.driver = 'none';
      c.controls.throttle = 0;
      c.controls.steer = 0;
      c.controls.handbrake = false;
      this.car = null;
      return;
    }
    const c = this.carInReach();
    if (!c) {
      this.rideSubway();
      return;
    }
    if (c.driver !== 'none') {
      // the driver gets out and runs
      const fig = this.crowd.add(c.driver === 'cop' ? officerLook() : randomLook(undefined, this.winter()));
      const side = c.r + 1;
      if (fig >= 0) this.people.push({ x: c.x + Math.sin(c.th) * side, y: c.y - Math.cos(c.th) * side, th: c.th, vx: 0, vy: 0, state: 'flee', t: 6, path: this.attach(c.x, c.y, c.th + Math.PI, 'walk'), side: 3, pace: 1.6, fig, pose: { phase: 0, swing: 0 } });
      this.offence(c.driver === 'cop' ? 2 : 1, c.driver === 'cop' ? T.tookPolice : c.kind === 'bus' ? T.tookBus : T.tookCar);
    }
    c.driver = 'player';
    c.path = null;
    this.car = c;
    this.mine = c;
  }

  /** The subway entrance you're standing at, if any. */
  private subwayHere(): number {
    if (!SUBWAY_RIDES) return -1;
    const stops = this.world.stops;
    for (let i = 0; i < stops.length; i++) if (stops[i].kind === 'subway' && Math.hypot(stops[i].x - this.me.x, stops[i].y - this.me.y) < 4.5) return i;
    return -1;
  }

  /** Down the stairs here, up again at the station nearest to where you're headed. */
  private rideSubway(): void {
    const w = this.world;
    const here = this.subwayHere();
    if (here < 0) return;
    const goal = this.goal();
    const [gx, gy] = goal ? this.local(goal) : [NaN, NaN];
    let best = -1;
    let bd = Infinity;
    w.stops.forEach((st, i) => {
      if (st.kind !== 'subway' || Math.hypot(st.x - this.me.x, st.y - this.me.y) < 200) return;
      const d = goal ? Math.hypot(st.x - gx, st.y - gy) : Math.random();
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best < 0) {
      this.onToast(T.noOtherStation, 'info');
      return;
    }
    const to = w.stops[best];
    // riding only pays when it brings you closer
    if (goal && bd > Math.hypot(this.me.x - gx, this.me.y - gy)) {
      this.onToast(T.noCloserStation, 'info');
      return;
    }
    const spots: Array<[number, number]> = [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]];
    const s = spots.find(([dx, dy]) => w.free(to.x + dx, to.y + dy, 0.4)) ?? spots[0];
    this.me.x = to.x + s[0];
    this.me.y = to.y + s[1];
    this.me.vx = 0;
    this.me.vy = 0;
    this.frozen = 1.3;
    this.cam.x = this.me.x;
    this.cam.y = this.me.y;
    this.onRide(to.name ? T.subwayTo(to.name) : T.subway);
    this.onSound('subway');
  }

  /** Stop first. Move only a few metres to clear a wall or a very tight turn.
   * Keep the same car, clock, fuel, health, passenger and destination. */
  straighten(): boolean {
    const c=this.car, w=this.world;
    if (!c || this.heat || this.frozen>0 || c.hp<=0 || c.speed>1.5 || c.under || this.sinking) return false;
    const free=(x:number,y:number,r:number)=>w.free(x,y,r) &&
      !this.cars.some(o=>o!==c && !o.gone && Math.hypot(o.x-x,o.y-y)<r+o.r+1);
    const near=w.roads.nearest(c.x,c.y,10,'drive');
    if(!near)return false;
    const l=w.roads.lines[near.line];
    const p:PathState={line:near.line,s:near.s,dir:l.oneway||1};
    const [hx,hy]=w.roads.heading(p);
    if(!l.oneway && hx*Math.cos(c.th)+hy*Math.sin(c.th)<0)p.dir=-1;
    for(const delta of [0,-3,3,-6,6,-9,9]){
      p.s=near.s+delta;
      if(p.s<0 || p.s>l.len || !carFits(w.roads,free,p,0))continue;
      const [x,y]=w.roads.point(p.line,p.s);
      const [a,b]=w.roads.heading(p);
      Object.assign(c,{x,y,th:Math.atan2(b,a),vx:0,vy:0});
      this.routeT=0;
      return true;
    }
    return false;
  }

  /** Back onto the nearest road, on foot: for when you're stuck. */
  reset(): void {
    if (this.frozen > 0) return;
    this.toRoad(0, 60);
  }

  /**
   * The player, on foot, put at another place on a road, with the car they started beside parked next to them
   * again: a guest who comes to a party from further off (`game/invite.ts`). Nothing happens while in a car.
   */
  moveStart(place: PathState): void {
    const w = this.world;
    if (!w || this.car) return;
    const spot = this.parkedBeside(place);
    const c = this.startCar;
    if (c && !c.gone && c.driver === 'none') {
      Object.assign(c, { x: spot.car[0], y: spot.car[1], th: spot.th, vx: 0, vy: 0 });
      this.arriveBeside(c);
    }
    const [px, py] = spot.me;
    this.me.x = px;
    this.me.y = py;
    this.me.vx = this.me.vy = 0;
    this.cam = { ...this.cam, x: px, y: py };
  }

  /**
   * A car parked for the player at a place on a street, and where they stand beside it: at the kerb where a car
   * fits, else a few metres along the street, else in the road, never in a house wall on a lane narrower than the
   * map says (`startSpot.ts`); the player on its pavement side, or in the road where a wall is in the way.
   */
  private parkedBeside(place: PathState): { car: [number, number]; th: number; me: [number, number] } {
    const w = this.world;
    const free = (x: number, y: number, r: number): boolean => w.free(x, y, r);
    const at = startSpot(w.roads, free, place);
    const [hx, hy] = w.roads.heading(at.place);
    return { car: w.roads.lanePoint(at.place, at.side), th: Math.atan2(hy, hx), me: besideCar(w.roads, free, at.place, at.side) };
  }

  private toRoad(minD: number, maxD: number): PathState | null {
    const w = this.world;
    const [x, y] = this.pos();
    if (this.car) {
      this.car.driver = 'none';
      this.car.controls.throttle = 0;
      this.car = null;
    }
    const p = (minD > 0 ? w.roads.randomPlace('drive', x, y, minD, maxD) : null) ?? this.attach(x, y, 0, 'drive') ?? w.roads.randomPlace('drive', x, y, 0, 3000);
    if (!p) return null;
    const [nx, ny] = w.roads.lanePoint(p, w.roads.lines[p.line].w / 2 + 1.5);
    this.me.x = nx;
    this.me.y = ny;
    this.me.vx = 0;
    this.me.vy = 0;
    return p;
  }

  private walk(input: Input, dt: number): void {
    const me = this.me;
    const w = this.world;
    const m = Math.hypot(input.moveX, input.moveY);
    const x0 = me.x;
    const y0 = me.y;
    me.x += (input.moveX * WALK_SPEED + me.vx) * dt;
    me.y += (input.moveY * WALK_SPEED + me.vy) * dt;
    // other people are solid to someone on foot: you step round them, and they give a little way (a player
    // on r/WebGames, 5 December 2026: "As pedestrian (i.e. not in a car), you can walk through other
    // pedestrians"). Before the water's edge is looked at, so that nobody nudges you into a river.
    for (const p of this.people) {
      if (p.state === 'down') continue;
      const dx = me.x - p.x;
      const dy = me.y - p.y;
      const d = Math.hypot(dx, dy);
      const gap = ME_R + PERSON_R - d;
      if (gap <= 0 || d < 1e-6) continue;
      me.x += (dx / d) * gap * 0.75;
      me.y += (dy / d) * gap * 0.75;
      p.x -= (dx / d) * gap * 0.25;
      p.y -= (dy / d) * gap * 0.25;
    }
    if (w.inWater(me.x, me.y) && !w.inWater(x0, y0)) {
      me.x = x0;
      me.y = y0;
    }
    me.vx *= Math.exp(-5 * dt);
    me.vy *= Math.exp(-5 * dt);
    if (m > 0.05) me.th = Math.atan2(input.moveY, input.moveX);
    w.solids.push(me, ME_R);
    const edge = w.half - 4;
    me.x = clamp(me.x, -edge, edge);
    me.y = clamp(me.y, -edge, edge);
    const moved = Math.hypot(me.x - x0, me.y - y0);
    stepAlong(me.pose, moved, dt > 0 ? moved / dt : 0);
    poseFigure(me.mesh, me.pose);
    me.hp = Math.min(100, me.hp + 1.5 * dt);
  }

  private steerMine(c: Car, input: Input, dt: number): void {
    const k = c.controls;
    k.handbrake = input.handbrake;
    if (input.stick) {
      const err = wrap(Math.atan2(input.moveY, input.moveX) - c.th);
      const m = Math.hypot(input.moveX, input.moveY);
      const vf = c.forward;
      // a touch screen has no handbrake: the brake held in a hard turn at speed throws the car into a
      // slide instead of stopping it (the owner plays on an iPad, and drifts earn driving skill)
      // once sliding it holds while the brake does, as the car swings round and its speed along it runs out,
      // nearly until it points where the stick does: so a 180 can be done with the stick pointed back
      const held = this.touchSlide && c.speed > TOUCH_SLIDE_HOLD && Math.abs(err) > TOUCH_SLIDE_ERR / 5;
      if (input.brake && ((vf > TOUCH_SLIDE_SPEED && Math.abs(err) > TOUCH_SLIDE_ERR) || held)) {
        this.touchSlide = true;
        k.handbrake = true;
        k.steer = clamp(err * 2.4, -1, 1);
        k.throttle = m;
        return;
      }
      this.touchSlide = false;
      if (Math.abs(err) > 2.2 && vf < 4) {
        // pointing behind you: back up
        k.throttle = -m;
        k.steer = clamp(-wrap(err + Math.PI) * 2.5, -1, 1);
      } else {
        k.steer = clamp(err * 2.4, -1, 1);
        k.throttle = m * (1 - Math.min(0.6, Math.abs(err) * 0.4));
      }
    } else {
      k.throttle = input.throttle;
      // keys are all or nothing: turn the wheel over a moment, not at once
      k.steer += clamp(input.steer - k.steer, -7 * dt, 7 * dt);
    }
    if (input.brake) k.throttle = -1;
  }

  // ------------------------------------------------------------------ the law

  private offence(points: number, text: string, wrongWayOnly = false): void {
    // the haulage opening's trial: no heat, so no chase and no "caught"
    if (this.lawOff) return;
    // one crash is one offence, however many things it hit
    if (this.clock < this.offenceAt) return;
    this.offenceAt = this.clock + 1.2;
    this.soft = wrongWayOnly;
    const before = Math.ceil(this.heat);
    this.heat = Math.min(MAX_HEAT, this.heat + points);
    if (Math.ceil(this.heat) > before) {
      if (wrongWayOnly) this.onPolice('wrongWay');
      else this.onToast(text, 'bad');
    }
    if (this.job?.kind === 'clean') {
      this.onToast(T.cleanGone, 'bad');
      this.onSound('late');
      this.endJob(false, 'offence');
    }
  }

  /** Whether the player is driving the wrong way down a one-way street now: along it, not across it at a junction. */
  private againstOneWay(): boolean {
    const c = this.car;
    if (!c || c.speed < 3) return false;
    const w = this.world;
    const n = w.roads.nearest(c.x, c.y, 12, 'drive');
    if (!n) return false;
    const l = w.roads.lines[n.line];
    if (!l.oneway || n.d > l.w / 2 + 1.5) return false;
    // along the street, not across it: crossing a one-way street at a junction is no offence
    const [hx, hy] = w.roads.heading({ line: n.line, s: n.s, dir: l.oneway });
    return (c.vx * hx + c.vy * hy) / c.speed <= -0.7;
  }

  /**
   * Driving the wrong way down a one-way street costs nothing by itself; a police car that sees it
   * follows you (`soft`): at a distance, and without ever catching you for it. Seen means as near and as
   * clear a view as keeps a chase going (`law`).
   */
  private wrongWay(cops: Car[]): void {
    const c = this.car;
    if (!c || this.heat > 0 || !this.againstOneWay()) return;
    const w = this.world;
    if (!cops.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 75 && o.under === c.under && !w.solids.blocked(o.x, o.y, c.x, c.y))) return;
    this.offence(1, T.wrongWay, true);
  }

  private law(dt: number): void {
    const w = this.world;
    const [px, py] = this.pos();
    const cops = this.cars.filter((c) => c.driver === 'cop' && !c.gone);
    this.pursuit = null;
    this.wrongWay(cops);
    if (this.heat <= 0) {
      this.caughtT = 0;
      this.soft = false;
      this.heatTop = 0;
      return;
    }
    if (!this.soft) this.heatTop = Math.max(this.heatTop, Math.ceil(this.heat));
    let seen = false;
    let close = false;
    for (const c of cops) {
      const d = Math.hypot(c.x - px, c.y - py);
      // a police car that can't get to you gives way to one that can
      c.stale = d > 90 && c.speed < 2 ? c.stale + dt : 0;
      if (c.stale > 4) this.dropCar(c);
      // down in a tunnel you are out of sight of the police up on the ground, and the other way round
      const clear = d < 75 && c.under === this.under && !w.solids.blocked(c.x, c.y, px, py);
      if (clear) seen = true;
      // one that only follows keeps its distance: stopping in its sight is stopping for it
      if (this.soft ? clear && d < FOLLOW_STOP_M : d < 8.5) close = true;
    }
    const wrong = this.soft && this.againstOneWay();
    if (this.soft) {
      // only the wrong way: the right way again for a moment, or out of their sight, and they let it go
      if (!wrong) this.heat -= dt / FOLLOW_COOL_S;
      if (!seen) this.heat -= dt / COOL_SECONDS;
      if (this.heat <= 0) {
        this.letGo('letGo');
        return;
      }
    } else {
      this.heat = cooled(this.heat, dt, seen);
      if (this.heat <= 0) {
        this.heat = 0;
        if (this.heatTop > 1) {
          this.onPolice('lostThem');
          this.emit({ kind: 'lost' });
          // shaking off the police is driving skill too (the owner, 28 November)
          this.skillBonus('escape', this.heatTop);
        } else this.onPolice('letGo'); // one star is no chase to get away from: no bonus, no trophy
        this.heatTop = 0;
      }
    }
    // more heat, more police: none sent for one star, only those already about
    this.copT -= dt;
    if (cops.length < sentFor(this.heat) && this.copT <= 0) {
      this.copT = 1.5;
      this.spawnTraffic('police', this.viewR + 25, this.viewR + 150);
    }
    const stopping = close && this.speed() < 2.2;
    if (stopping) {
      this.caughtT += dt;
      // stopped for the police: caught and fined in a chase; for the wrong way alone, a warning
      if (this.caughtT > STOP_SECONDS) {
        if (this.soft) this.letGo('warning');
        else this.fine(T.caught, 0.25);
      }
    } else this.caughtT = Math.max(0, this.caughtT - dt);
    if (this.heat > 0) this.pursuit = pursuit({
      heat: this.heat, peak: this.heatTop, soft: this.soft, wrong, seen, stopping, stopped: this.caughtT,
    });
  }

  /** The police who followed for the wrong way alone give it up: nothing is paid, nothing on board is lost. */
  private letGo(notice: 'letGo' | 'warning'): void {
    this.heat = 0;
    this.caughtT = 0;
    this.soft = false;
    this.onPolice(notice);
  }

  /** Stopped by the police or knocked out: pay up and start again a few streets away. */
  private fine(title: string, share: number): void {
    const cost = this.lawOff ? 0 : Math.min(this.cash, Math.max(50, Math.round((this.cash * share) / 10) * 10));
    this.cash -= cost;
    if (!this.run.over) this.run.score = Math.max(0, this.run.score - cost);
    this.finedIn = this.run;
    this.emit({ kind: 'fined' });
    this.pursuit = null;
    this.heat = 0;
    this.caughtT = 0;
    this.soft = false;
    this.me.hp = 100;
    this.frozen = 1.6;
    this.onFlash(cost > 0 ? `${title}  −${money(cost)}` : title);
    this.onSound('fine');
    // a party's food on board is lost with it: the party says so, and offers to fetch it again
    const food = !!this.job?.party;
    const load = !!this.job && !food;
    this.interruptFare('caught');
    if (this.job) this.endJob(false, 'caught');
    if (this.order) this.endOrder();
    if (food) {
      this.party = null;
      this.onPartyEnd('lost', 0);
    }
    // start again as the game began: on foot, with a parked car to take right beside you
    const p = this.toRoad(120, 320);
    this.arrival = null;
    if (p) {
      const spot = this.parkedBeside(p);
      const car = this.addCar('sedan', spot.car[0], spot.car[1], spot.th);
      car.driver = 'none';
      [this.me.x, this.me.y] = spot.me;
      this.arriveBeside(car, true);
      // Re-centre during the fine instead of flying through the intervening buildings.
      this.reveal = null;
      this.cam.x = this.me.x;
      this.cam.y = this.me.y;
    }
    // what else it cost, and where one is now: the word in the middle says the fine alone, and a load silently
    // gone and a strange street were left for the player to work out
    if (p) this.onRecovery(T.afterFine(load, true));
    else this.onToast(T.afterFine(load, false), 'info', 6000);
    this.onSave();
  }

  // ------------------------------------------------------------------ jobs

  private local(m: Marker): [number, number] {
    return this.world.proj.toLocal(m.at.lon, m.at.lat);
  }

  /**
   * Whether the player has never delivered anything (kept in the browser, `delivered`): their first delivery is
   * laid out as a short one (`firstDelivery.ts`), in a plain run here (`jobs`) and in a Christmas run in
   * `christmasUi.ts`. Not in a run a friend sent: its places are theirs.
   */
  get newcomer(): boolean {
    return this.delivered === 0;
  }

  /**
   * A newcomer's first ring (`firstDelivery.ts`): a short way by road, with a drop-off a short way on.
   * `along`: a place on along the streets from the car beside them, the way it faces, so that they drive off
   * forwards and need not turn round in the street first; otherwise any street near by. Null where this try
   * found none.
   */
  private firstRing(px: number, py: number, along: boolean): Marker | null {
    const w = this.world;
    const car = this.treeCar();
    // from the car where one stands by: that is where the drive begins
    const [ox, oy] = car ? [car.x, car.y] : [px, py];
    const from = along ? streetAt(w.roads, ox, oy, car ? car.th : Math.random() * Math.PI * 2) : null;
    const at = along ? from && onAlong(w.roads, from, FIRST_RING_ON[0] + Math.random() * (FIRST_RING_ON[1] - FIRST_RING_ON[0])) : w.roads.randomPlace('traffic', px, py, FIRST_RING[0], FIRST_RING[1]);
    const p = at && this.standOn(at);
    if (!p) return null;
    const [x, y] = w.roads.point(p.line, p.s);
    const edge = w.half - 25;
    if (Math.hypot(x - ox, y - oy) < FIRST_RING_OFF || Math.abs(x) > edge || Math.abs(y) > edge) return null;
    const m = this.newMarker(RING.plain, p);
    const f = this.fieldOf(m);
    const r = f && w.roads.route(f, ox, oy);
    // its drop-off on from there the way the player comes to it, which is the way by road, whichever way the ring
    // was found. No ring whose only way in this square runs against a one-way street (`RoadNet.route`): the arrow
    // would send a newcomer up it against the traffic
    if (r && !r.against && r.metres <= FIRST_RING_WAY) m.plan = this.plan(m, comingAlong(w.roads, p, r.pts));
    if (m.plan) return m;
    this.scene.remove(m.mesh);
    return null;
  }

  /**
   * A package to pick up at a place on a street, or null if no road leads there from where you
   * are: a street cut off from the rest (by the edge of the loaded square, a river, a gap in the
   * map) would be a ring you can see and never reach. If place after place fails, you yourself
   * stand on such a cut-off street, and a ring is laid anyway, so the game never runs dry.
   */
  private pickupAt(at: PathState, kind?: JobKind): Marker | null {
    // never where a car can't stand: a street the map has running into a building (North Bridge in
    // Edinburgh ran into the roof of the station below it); a step along it, where that is near. None
    // within 24 m either way is rare enough that another place, or another station, gives the package
    const p = this.standOn(at);
    if (!p) return null;
    const m = this.newMarker(RING[kind ?? 'plain'], p);
    if (kind) m.kind = kind;
    const [px, py] = this.pos();
    const f = this.fieldOf(m);
    if ((f && this.world.roads.route(f, px, py)) || this.noWay >= 40) {
      this.noWay = 0;
      m.plan = this.plan(m);
      return m;
    }
    this.noWay++;
    this.scene.remove(m.mesh);
    return null;
  }

  /** The place along its street nearest `p` where a ring can go (`ringAlong`), under the open sky (`openSpot`), or null. */
  private standOn(p: PathState): PathState | null {
    const s = ringAlong(this.world.roads, openSpot(this.world), p.line, p.s);
    return s === null ? null : { ...p, s };
  }

  private newMarker(colour: string, p: PathState): Marker {
    const [x, y] = this.world.roads.point(p.line, p.s);
    const mesh = markerMesh(colour);
    this.scene.add(mesh);
    return { at: this.world.proj.toLngLat(x, y), mesh, colour };
  }

  private markerAt(colour: string, at: LngLat): Marker {
    const mesh = markerMesh(colour);
    this.scene.add(mesh);
    return { at, mesh, colour };
  }

  private tickRunClock(dt: number): void {
    // The preloaded tree waits through the walk to the car and the driving instructions.
    // Once underway the run clock continues even if the package is lost.
    if (this.run.over || this.waitOn || (this.job?.wait && this.speed() <= CLOCK_GO)) return;
    this.run.seconds += dt;
  }

  private jobs(dt: number): void {
    if (this.teamTarget && !this.job && !this.order) return;
    if (this.retryFare || (!this.order && !this.job && !this.party && !this.find && !this.bell && this.run.over && this.clock < this.offersAfter)) return;
    const w = this.world;
    const [px, py] = this.pos();
    if (this.job) {
      const j = this.job;
      const [x, y] = this.local(j.to);
      if (j.care) {
        this.careTick(j, x, y, dt);
        return;
      }
      j.metres = Math.hypot(x - px, y - py);
      // a load taken on board standing (`Job.wait`): its clock starts as the player sets off
      if (j.wait && this.speed() > CLOCK_GO) delete j.wait;
      if (!j.wait) j.left -= dt;

      if (j.metres < 6.5 && j.party) {
        // the food is at the door: no pay, and the time from the pickup is what counts
        const seconds = Math.max(0, (j.clock0 ?? 0) - j.left);
        this.endJob(true);
        this.party = null;
        this.onSound('run');
        this.onPartyEnd('done', seconds);
        this.onSave();
        return;
      }
      const fare = this.order?.fare;
      const stock = this.order?.stock;
      if (fare && (!passengerCar(this.car) || this.car !== j.car0 || !this.car || this.car.hp <= 0)) {
        this.interruptFare('dropped');
        this.onToast(T.rideLost, 'bad');
        return;
      }
      if (j.metres < 6.5 && (!fare || (this.speed() < 2 && j.left > 0))) {
        // what comes on top: time left over, three times as much on a rush job; on a supply run a
        // fifth more for a car that took no harm. The cash is never more than a job's most; a run of
        // three counts the whole worth as its score, so that runs compare with those made before
        // a contract (`OrderRun.fixed`) pays its quoted sum and no more
        const contract = !!this.order?.fixed;
        const worth = contract ? j.pay : jobWorth(j.kind, j.pay, j.left, !!this.car && this.car.hp >= j.hp0 - 1 && !j.mended);
        const before = this.cash;
        if (stock !== 'in') this.cash += contract ? worth : jobCash(worth, this.payLevel());
        const cash = this.cash - before;
        this.delivered++;
        // a new dent on the car the load came on board in; a load moved to another car counts as dented
        const harmed = !!j.mended || (!!j.car0 && j.car0.hp < j.hp0 - 1);
        const dented = harmed || (!!j.car0 && !!this.car && this.car !== j.car0);
        const r = this.run;
        // an ordinary job, from a place to a place: a route a driver can work later (`staff.ts`)
        // an order keeps its own pay, which went by its distance
        const route = this.from && !j.special ? { from: this.from, to: j.to.at, pay: j.order ? Math.min(JOB_MAX, j.pay) : openPay(j.kind, j.pay) } : undefined;
        if (!r.over) {
          r.done++;
          r.score += worth;
          if (this.from) this.course.legs.push({ from: this.from, to: j.to.at, kind: j.kind, ...(j.gift ? { gift: j.gift } : {}) });
          const paid = cash < worth ? T.forRunAndCash(money(worth), money(cash)) : `+${money(worth)}`;
          // at Christmas, what has happened at the home: the tree is up, the presents under it, Santa's sled back
          this.onToast(j.gift ? `${T.xmasDelivered(j.gift)} (${r.done}/${r.of})  ${paid}` : `${T.deliveryOf(r.done, r.of)}  ${paid}`, 'good');
        } else this.onToast(stock === 'in' ? T.stockIn : `${fare ? T.fareDone : T.delivered}  +${money(cash)}`, 'good');
        this.onSound(!r.over && r.done >= r.of ? 'run' : 'deliver');
        this.arrived(x, y, stock === 'in' ? T.stockIn : `+${money(cash)}`, !r.over && r.done >= r.of);
        this.endJob(true);
        if (j.special) this.onSpecialDone(dented);
        this.emit({ kind: 'delivered', job: j.kind, left: j.left, cash, special: !!j.special, dented: harmed, ...(route ? { route } : {}), ...(j.order ? { order: j.order } : {}), ...(fare ? { fare: fare.destination, tenant: fare.tenant } : {}), ...(stock ? {stock} : {}) });
        if (j.gift) this.emit({ kind: 'gift', gift: j.gift, at: j.to.at });
        // a perfect delivery: in good time and without a dent is driving skill too (the owner, 28 November:
        // "certain missions with a perfect time")
        if (!dented && j.clock0 && j.left >= PERFECT_LEFT * j.clock0) this.skillBonus('perfect', j.special ? 2 : j.kind === 'rush' ? 1.5 : 1);
        this.onSave();
        if (!r.over && r.done >= r.of) {
          r.over = true;
          this.emit({ kind: 'run', fined: this.finedIn === r });
          this.onRunEnd(r.score, r.seconds);
        }
      } else if (j.left <= 0) {
        this.onSound('late');
        if (fare) this.interruptFare('late');
        else this.endJob(false, 'late');
        if (j.party) {
          this.party = null;
          this.onPartyEnd('cold', 0);
        } else {
          // an order too late: it goes back on the board, to be driven again
          if (j.order) this.order = null;
          this.onToast(T.tooLate, 'bad');
        }
      }
      return;
    }
    if (!this.moved && this.speed() > 3) this.moved = true;
    // on the way to a door someone rang at: no package on the way, so the arrow stays the door's
    if (this.bell) {
      for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
      return;
    }
    // a car to find: nothing else
    if (this.find) {
      this.findTick(dt);
      return;
    }
    // a party: one ring, at its food place, and nothing else
    if (this.party) {
      if (!this.pickups.length) this.pickups.push(this.markerAt(RING.party, this.party.pick));
      const m = this.pickups[0];
      const [x, y] = this.local(m);
      if (Math.hypot(x - px, y - py) < 6.5) this.takeParty(m);
      return;
    }
    // one mission at a time (the owner, 6 December 2026: "Only one mission a time meaning only one gps a time is
    // necessary"): on a run, only the run's packages. A home's stations, and every other station's, wait until it is over
    if (!this.run.over) for (let i = this.pickups.length - 1; i >= 0; i--) if (this.pickups[i].kind) this.scene.remove(this.pickups.splice(i, 1)[0].mesh);
    // at Christmas the tree waits on a car from the start: getting into it begins the drive home (`waitOn`)
    if (this.waitOn && !this.run.over && this.run.done === 0) {
      const c = this.waitOn;
      if (c.gone || c.hp <= 0 || !this.cars.includes(c)) {
        // that car is gone: the tree waits where it stood, in a ring as any run's package (and the tour no longer
        // says it is on the car beside them)
        this.waitOn = null;
        if (this.xmas) delete this.xmas.onCar;
        for (const m of this.pickups.splice(0)) this.scene.remove(m.mesh);
      } else {
        const at = this.world.proj.toLngLat(c.x, c.y);
        // a mark for the arrow, nothing drawn: the tree on the car is what is seen
        if (!this.pickups.length) this.pickups.push({ at, mesh: new Group(), colour: RING.plain });
        this.pickups[0].at = at;
        if (this.car === c) {
          this.waitOn = null;
          // its clock waits until they drive off
          if (this.take(this.pickups[0]) && this.job) (this.job as Job).wait = true;
        }
        return;
      }
    }
    // an order from the depot's board: one ring, at the business, and nothing else
    if (this.order) {
      if (!this.pickups.length) {
        const marker = this.markerAt(this.order.fare ? '#ffc844' : RING.supply, this.order.pick);
        if (this.order.fare) {
          const person = figureGroup(randomLook(undefined, this.winter()));
          person.position.set(1.7, 0, 0);
          marker.mesh.add(person);
        }
        this.pickups.push(marker);
      }
      const m = this.pickups[0];
      const [x, y] = this.local(m);
      if (Math.hypot(x - px, y - py) < 6.5 && (!this.order.fare || (passengerCar(this.car) && this.speed() < 2))) this.takeOrder(m);
      return;
    }
    // in a run someone sent there is one package at a time, where theirs was
    const sent = this.run.over ? null : this.set?.legs[this.run.done] ?? null;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const m = this.pickups[i];
      const [x, y] = this.local(m);
      const d = Math.hypot(x - px, y - py);
      // a station's job (the open jobs): a card first, once the player has stopped at the ring
      if (this.asks(m)) {
        if (!this.moved || this.offersPaused || this.offerWait?.(m.kind)) continue;
        const atIt = d < OFFER_M || (d < 160 && this.atStationOf(m));
        if (this.declined.has(m)) {
          // asked once: again only after driving off, away from the ring and from the station
          if (d > 40 && !atIt) this.declined.delete(m);
        } else if (atIt && this.speed() < OFFER_SPEED && !this.held) {
          this.offerJob(m);
          return;
        } else if (d < 6.5 && !this.slowSaid) {
          this.slowSaid = true;
          this.onToast(T.stopForJob, 'info');
        }
      } else if (d < 6.5) {
        if (this.take(m)) return;
        continue;
      }
      if (d > 1100 && !sent) {
        this.scene.remove(m.mesh);
        this.pickups.splice(i, 1);
      }
    }
    if (sent) {
      // a run's package is taken by driving through it, whatever kind of job it was for the sender: turquoise
      if (!this.pickups.length) this.pickups.push(this.markerAt(RING.plain, sent.from));
      return;
    }
    // a run is three plain packages from street corners near you, the same game for everyone, so
    // that runs compare
    if (!this.run.over) {
      // but a player's very first package waits in one ring a short way on along the street and goes a short
      // way on from there (`firstDelivery.ts`): the first "Delivered" inside the first minute. Where the streets
      // here have no such ring, the usual three
      if (this.newcomer && this.run.done === 0 && this.firstTries < FIRST_TRIES) {
        if (!this.pickups.length) {
          const m = this.firstRing(px, py, this.firstTries++ < FIRST_TRIES / 2);
          if (m) this.pickups.push(m);
        }
        return;
      }
      if (this.pickups.length < 3) {
        const p = w.roads.randomPlace('traffic', px, py, 90, 520);
        if (p) {
          const [x, y] = w.roads.point(p.line, p.s);
          if (!this.pickups.some((m) => Math.hypot(this.local(m)[0] - x, this.local(m)[1] - y) < 150)) {
            const m = this.pickupAt(p);
            if (m) this.pickups.push(m);
          }
        }
      }
      return;
    }
    // after it, the open jobs: a package waits at the nearest fuel, fire and police station, one of
    // each kind, as often as you go there
    this.offerT -= dt;
    if (this.offerT > 0) return;
    this.offerT = 0.6;
    const last = this.lastFrom ? this.local({ at: this.lastFrom } as Marker) : null;
    for (const kind of ['fuel', 'fire', 'police'] as const) {
      const job = JOB_OF[kind];
      // driven to a station of this kind: its package waits right there, wherever it waited before.
      // Players drove to the symbol they saw and found no package there (23 November).
      const at = this.speed() < OFFER_SPEED ? this.stationHere(kind) : null;
      const atLast = at && last && ((([ax, ay]) => Math.hypot(ax - last[0], ay - last[1]) < 30)(w.roads.point(at.line, at.s)));
      const spot = at && `${at.line}:${Math.round(at.s)}`;
      if (at && !atLast && spot !== this.triedAt) {
        const [ax, ay] = w.roads.point(at.line, at.s);
        const i = this.pickups.findIndex((m) => m.kind === job);
        const there = i >= 0 && Math.hypot(this.local(this.pickups[i])[0] - ax, this.local(this.pickups[i])[1] - ay) < 30;
        if (there) continue;
        const m = this.pickupAt(at, job);
        if (m) {
          if (i >= 0) this.scene.remove(this.pickups.splice(i, 1)[0].mesh);
          this.pickups.push(m);
          continue;
        }
        // no way from this station: its package stays where it was, and this spot is not tried again while here
        this.triedAt = spot;
      } else if (!at) this.triedAt = null;
      if (this.pickups.some((m) => m.kind === job)) continue;
      // the nearest station of the kind that a road leads to
      const near: Array<{ d: number; p: PathState }> = [];
      for (const s of w.services) {
        if (s.kind !== kind) continue;
        const n = w.roads.nearest(s.x, s.y, 150, 'traffic');
        if (!n) continue;
        const [x, y] = w.roads.point(n.line, n.s);
        const d = Math.hypot(x - px, y - py);
        // not the one a job was just taken from, and not one you are standing on
        if (d < 40 || d >= 1000 || (last && Math.hypot(x - last[0], y - last[1]) < 30)) continue;
        near.push({ d, p: { line: n.line, s: n.s, dir: 1 } });
      }
      near.sort((a, b) => a.d - b.d);
      let m: Marker | null = null;
      for (const c of near.slice(0, 4)) if ((m = this.pickupAt(c.p, job))) break;
      if (m) this.pickups.push(m);
    }
    // no station in reach at all: a package from a street corner, as it always was
    if (!this.pickups.length) {
      const p = w.roads.randomPlace('traffic', px, py, 90, 520);
      const m = p && this.pickupAt(p);
      if (m) this.pickups.push(m);
    }
  }

  /** The party's food on board: to the door, on its clock. */
  private takeParty(m: Marker): void {
    const p = this.party!;
    const w = this.world;
    const [px, py] = this.pos();
    const to = this.markerAt(DROP, p.door);
    const f = this.fieldOf(to);
    const [tx, ty] = this.local(to);
    const inside = Math.abs(tx) < w.half - 10 && Math.abs(ty) < w.half - 10;
    const r = inside && f ? w.roads.route(f, px, py) : null;
    const metres = r ? r.metres : Math.hypot(tx - px, ty - py) * 1.35;
    const clock = partyClock(metres, p.walk ?? 0);
    this.job = { to, metres, left: clock, clock0: clock, pay: 0, kind: 'plain', hp0: this.car ? this.car.hp : 100, party: true };
    this.from = m.at;
    this.lastFrom = m.at;
    this.routeT = 0;
    this.routePts = null;
    for (const o of this.pickups.splice(0)) this.scene.remove(o.mesh);
    this.onToast(p.say, 'info');
    this.onSound('pickup');
  }

  /** The order's goods on board: to the next business, on a supply run's clock. */
  private takeOrder(m: Marker): void {
    const o = this.order!;
    const w = this.world;
    const [px, py] = this.pos();
    const to = this.markerAt(DROP, o.drop);
    const f = this.fieldOf(to);
    const [tx, ty] = this.local(to);
    const inside = Math.abs(tx) < w.half - 10 && Math.abs(ty) < w.half - 10;
    const r = inside && f ? w.roads.route(f, px, py) : null;
    const metres = r ? r.metres : Math.hypot(tx - px, ty - py) * 1.35;
    const [clock] = this.terms('supply', metres, RUN_STEPS[2][2]);
    const left = clock + 15;
    this.job = { to, metres, left, clock0: left, pay: Math.min(JOB_MAX, o.pay), kind: o.fare ? 'plain' : 'supply', hp0: this.car ? this.car.hp : 100, car0: this.car, order: o.id };
    this.from = m.at;
    this.lastFrom = m.at;
    this.routeT = 0;
    this.routePts = null;
    for (const p of this.pickups.splice(0)) this.scene.remove(p.mesh);
    if (!o.fare && o.say) this.onToast(o.say, 'info');
    this.onSound('pickup');
  }

  /** The colour of the way drawn: of the ring it leads to, steady; yellow to the drop-off. */
  private routeColour(): string {
    if (this.job || !this.routeTo) return DROP;
    return this.pickups.includes(this.routeTo) ? this.ringNow(this.routeTo) : this.routeTo.colour ?? RING.plain;
  }

  /** A package's colour: its own, or green while a home waits for a station's package. Steady, never flashing. */
  private ringNow(m: Marker): string {
    return this.flash && this.wanted(m) ? RING.home : m.colour ?? RING[m.kind ?? 'plain'];
  }

  /** Whether a package is a station's job, which is offered on a card before it is taken. */
  private asks(m: Marker): boolean {
    return !!m.kind && this.run.over && !!this.onOffer && !this.auto;
  }

  /** Whether the player is at the station whose package this is: parked by its symbol, set back from the road. */
  private atStationOf(m: Marker): boolean {
    const station = (Object.keys(JOB_OF) as Array<keyof typeof JOB_OF>).find((k) => JOB_OF[k] === m.kind);
    const at = station && this.stationHere(station);
    if (!at) return false;
    const [ax, ay] = this.world.roads.point(at.line, at.s);
    const [mx, my] = this.local(m);
    return Math.hypot(ax - mx, ay - my) < 30;
  }

  /** A station's job on a card: taken only if the player says yes. Asked once until they drive off. */
  private offerJob(m: Marker): void {
    this.declined.add(m);
    const kind = m.kind!;
    // the mission's package goes to its place only when that is in the part of town loaded now (`take`)
    const sp = this.special && (!this.special.kinds || this.special.kinds.includes(kind)) ? this.special : null;
    const there = sp && (this.inSquare(sp.at) || !!this.doorOf(sp));
    // a station's package is offered only when no run is on (`asks`): one mission at a time
    this.onOffer!(
      kind,
      there ? sp!.say[kind] : null,
      (yes) => {
      if (!yes) {
        // no to one is no to every station's package here, until the player drives off
        const [px, py] = this.pos();
        for (const o of this.pickups) if (o.kind && Math.hypot(this.local(o)[0] - px, this.local(o)[1] - py) < 160) this.declined.add(o);
        return;
      }
      if (this.job || !this.pickups.includes(m) || !this.run.over) return;
      if (!this.take(m)) {
        this.onToast(T.noDropOff, 'bad');
        return;
      }
      this.declined.delete(m);
      // `take` has set the job
      if (there && !(this.job as Job | null)?.special) this.onToast(T.noRoadHome, 'info');
      },
      sp ? undefined : m.plan?.pay,
    );
  }

  /** A package taken: the job it brings, to a drop-off the roads lead to. False when none was found. */
  private take(m: Marker): boolean {
    const w = this.world;
    const [px, py] = this.pos();
    const leg = this.run.over ? null : this.set?.legs[this.run.done];
    const [near, far, pace] = RUN_STEPS[this.run.over ? 2 : Math.min(this.run.done, RUN_STEPS.length - 1)];
    let marker: Marker | null = null;
    let metres = 0;
    if (leg) {
      // a run someone sent: the drop-off is where theirs was, so that runs compare (not moved off a
      // street that runs into a building, as one laid here is)
      marker = this.markerAt(DROP, leg.to);
      const f = this.fieldOf(marker);
      const [tx, ty] = this.local(marker);
      const inside = Math.abs(tx) < w.half - 10 && Math.abs(ty) < w.half - 10;
      const r = inside && f ? w.roads.route(f, px, py) : null;
      metres = r ? r.metres : Math.hypot(tx - px, ty - py) * 1.35;
    }
    const kind: JobKind = leg ? leg.kind ?? 'plain' : m.kind ?? 'plain';
    // a mission's package from a station: it goes to the mission's place, where a road leads there
    const special = !leg && this.run.over && m.kind && (!this.special?.kinds || this.special.kinds.includes(m.kind)) ? this.special : null;
    if (special) {
      const d = this.dropFor(special);
      if (d) {
        marker = d.marker;
        metres = d.metres;
      }
    }
    const isSpecial = !!(special && marker);
    // the drop-off chosen when the ring was laid, whose pay was shown over it
    const planned = !leg && !marker && m.plan && m.plan.in === w ? m.plan : null;
    if (planned) {
      marker = planned.to;
      metres = planned.metres;
      this.scene.add(marker.mesh);
    }
    if (!marker) {
      const d = this.dropFrom(px, py, near, far);
      if (d) [marker, metres] = [d.marker, d.metres];
    }
    if (!marker) return false;
    const [clock, pay, plainSay] = this.terms(kind, metres, pace);
    // at Christmas the load is the tree, the presents or Santa's sled, for the home (`christmas.ts`)
    const gift = leg?.gift;
    // a package for a place of a kind is what such a place waits for (`cargo.ts`); a mission's is the mission's
    const [tx, ty] = this.local(marker);
    const at = isSpecial || gift ? null : placeAt(w.places ?? [], tx, ty);
    const cargo = at ? cargoFor(at) : null;
    const say = gift ? T.xmasOnBoard(gift, this.xmas?.where ?? '') : cargo && kind === 'plain' ? T.flashCargo(cargo.line) : plainSay;
    // a mission's package: a little more time, for a drop-off that was not chosen to suit the clock
    const light = isSpecial && kind === 'supply' && special!.light !== undefined ? { light: special!.light } : {};
    // an open job's own pay stops at its kind's top; a run's delivery keeps its worth, which is its score
    const left = isSpecial ? clock * (special!.clock ?? 1) + 20 : clock;
    this.firstLeg = !this.set && this.newcomer && !this.run.over && !this.run.done ? { metres, world: w } : null;
    this.job = { to: marker, metres, left, clock0: left, pay: this.run.over ? openPay(kind, pay) : pay, kind, hp0: this.car ? this.car.hp : 100, car0: this.car, ...(isSpecial ? { special: true } : {}), ...light, ...(cargo ? { cargo } : {}), ...(gift ? { gift } : {}) };
    this.from = m.at;
    this.lastFrom = m.at;
    this.routeT = 0;
    this.routePts = null;
    for (const o of this.pickups.splice(0)) this.scene.remove(o.mesh);
    this.onToast(isSpecial ? special!.say[kind] : say, 'info');
    this.onSound('pickup');
    if (isSpecial) this.onSpecialTaken(kind);
    return true;
  }

  /**
   * A drop-off between `near` and `far` from (px, py) that the roads lead to, and the way there (m). A shop
   * or public place of a kind a package can be for (`cargo.ts`), or a well-known sight, makes it where one
   * lies at a fitting distance; otherwise a real street. Null when none was found.
   *
   * `first`: a newcomer's first (`firstDelivery.ts`), from the ring at this place on its street, going the way
   * the player comes to it: only one whose way by road is within `FIRST_DROP_WAY` and nowhere against a one-way
   * street, and none further off than `far`. The first tries go on along the streets from the ring that way, so that they drive on and need not turn
   * round, and count only where the way by road sets off that way too; then a place or sight near by, then any
   * street. Fewer are tried (`FIRST_DROP_TRIES`), as each costs a search of the streets and its ring is tried for
   * again in the next frame.
   */
  private dropFrom(px: number, py: number, near: number, far: number, first?: PathState): { marker: Marker; metres: number } | null {
    const w = this.world;
    const fits = (s: { x: number; y: number }) => {
      const d = Math.hypot(s.x - px, s.y - py);
      return d > near * 0.8 && d < far * (first ? 1 : 1.5);
    };
    const sights = w.sights.filter(fits);
    // a stand-in world in the tests may have none
    const places = (w.places ?? []).filter(fits);
    const edge = w.half - 25;
    const [wayMin, wayMax] = FIRST_DROP_WAY;
    // the way the player comes to the ring, along its street
    const onward = first ? w.roads.heading(first) : null;
    for (let k = 0; k < (first ? FIRST_DROP_TRIES : 10); k++) {
      let place: PathState | null;
      if (first && k < 2) place = this.dropOn(first);
      else {
        // the first tries at a place or sight, a sight now and then where both are near
        const toPlace = places.length > 0 && !(k === 0 && sights.length && Math.random() < 0.4);
        const pool: Array<{ x: number; y: number }> = (first ? k > 2 : k >= 3) ? [] : toPlace ? places : sights;
        const spot = pool.length ? pickOne(pool) : null;
        // a place's package goes to the street in front of it (`PLACE_M`), a sight's may be a little further off
        const at = spot && w.roads.nearest(spot.x, spot.y, toPlace ? PLACE_M - 5 : 160, 'traffic');
        place = at ? { line: at.line, s: at.s, dir: 1 } : w.roads.randomPlace('traffic', px, py, k < 6 || first ? near : 150, k < 6 || first ? far : 3000);
      }
      const to = place && this.standOn(place);
      if (!to) continue;
      const [x, y] = w.roads.point(to.line, to.s);
      if (first && (Math.abs(x) > edge || Math.abs(y) > edge)) continue;
      const cand = this.newMarker(DROP, to);
      const f = this.fieldOf(cand);
      const r = f && w.roads.route(f, px, py);
      // one found by going on from the ring counts only where the way by road goes on too: round a block the
      // shorter way can lead back past where the player came from, and the arrow would turn them round
      const on = !onward || k >= 2 || (!!r && setsOffAhead(r.pts, Math.atan2(onward[1], onward[0])));
      // nor, for a newcomer's first, one whose only way runs against a one-way street
      if (r && on && (first ? !r.against && r.metres >= wayMin && r.metres <= wayMax : r.metres < 2400)) return { marker: cand, metres: r.metres };
      this.scene.remove(cand.mesh);
    }
    return null;
  }

  /**
   * A place for a newcomer's first drop-off, on along the streets from its ring (`onAlong`): of a few such, one
   * in front of a shop or public place a package can be for, where there is one, so that the first package is
   * somebody's. Null where the streets lead no further.
   */
  private dropOn(ring: PathState): PathState | null {
    const w = this.world;
    const [wayMin, wayMax] = FIRST_DROP_WAY;
    let any: PathState | null = null;
    for (let k = 0; k < 5; k++) {
      // a little inside the two lengths: the ring is moved a step along its street where it cannot stand (`standOn`)
      const p = onAlong(w.roads, ring, wayMin + 15 + Math.random() * (wayMax - wayMin - 30));
      if (!p) continue;
      const [x, y] = w.roads.point(p.line, p.s);
      if (placeAt(w.places ?? [], x, y)) return p;
      any ??= p;
    }
    return any;
  }

  /**
   * A job's clock, pay and the line said at pickup, by its kind and its way (m). Open jobs pay more the more
   * one has delivered, up to the 50th delivery: after that it no longer grows. Since no job pays more than
   * `JOB_MAX`, that shows on short ways only: a longer one is at its kind's top.
   */
  private terms(kind: JobKind, metres: number, pace: number): [number, number, string] {
    const base = Math.max(50, Math.round((metres * (0.5 + (this.run.over ? Math.min(this.delivered, OPEN_JOBS_GROW) : this.run.done) * 0.03)) / 10) * 10);
    return {
      plain: [25 + metres / pace, base, T.flashPlain],
      supply: [32 + metres / (pace * 0.8), Math.round((base * 1.25) / 10) * 10, T.flashSupply],
      rush: [10 + metres / (pace * 1.3), Math.round((base * 0.9) / 10) * 10, T.flashRush],
      clean: [28 + metres / (pace * 0.9), Math.round((base * 1.7) / 10) * 10, T.flashClean],
    }[kind] as [number, number, string];
  }

  /**
   * A package's drop-off, chosen as its ring is laid, and the cash it will pay (before the time left on top):
   * as `take` would choose it from there. None for a mission's package or in a run a friend sent. `first`: a
   * newcomer's first, whose ring is at this place on its street: a short way on (`firstDelivery.ts`); its clock
   * and pay by its way, as any delivery's.
   */
  private plan(m: Marker, first?: PathState): Plan | null {
    const kind = m.kind ?? 'plain';
    if (!this.run.over && this.set) return null;
    if (this.run.over && m.kind && this.special && (!this.special.kinds || this.special.kinds.includes(m.kind))) return null;
    const [near, far, pace] = RUN_STEPS[this.run.over ? 2 : Math.min(this.run.done, RUN_STEPS.length - 1)];
    const [mx, my] = this.local(m);
    const d = first ? this.dropFrom(mx, my, FIRST_DROP[0], FIRST_DROP[1], first) : this.dropFrom(mx, my, near, far);
    if (!d) return null;
    // put up only once the package is taken
    this.scene.remove(d.marker.mesh);
    const pay = this.terms(kind, d.metres, pace)[1];
    // at the driving level that job pay goes by now (`payLevel`)
    return { to: d.marker, metres: d.metres, pay: jobCash(this.run.over ? openPay(kind, pay) : pay, this.payLevel()), in: this.world };
  }

  /**
   * The spot on the road beside a station of a kind, when the player is at it: within `reach` (m) of that
   * spot or of the symbol itself. Null when not at one.
   */
  private stationHere(kind: 'fuel' | 'fire' | 'police', reach = STATION_M): PathState | null {
    const w = this.world;
    const [px, py] = this.pos();
    for (const s of w.services) {
      if (s.kind !== kind || Math.hypot(s.x - px, s.y - py) > 200) continue;
      const n = w.roads.nearest(s.x, s.y, 150, 'traffic');
      if (!n) continue;
      const [x, y] = w.roads.point(n.line, n.s);
      if (Math.hypot(x - px, y - py) < reach || Math.hypot(s.x - px, s.y - py) < reach) return { line: n.line, s: n.s, dir: 1 };
    }
    return null;
  }

  /**
   * Whether the player is at a pump for a repair (`pumpUi.ts`): in a car, within `PUMP_M` of the road spot
   * beside a fuel station or of its symbol. A made-up pump counts like a real one.
   */
  pumpHere(): boolean {
    return !!this.car && this.nearPump();
  }

  /** The same place, in a car or on foot: getting out beside the pump is not leaving it. */
  nearPump(): boolean {
    return this.stationHere('fuel', PUMP_M) !== null;
  }

  /** Driving distances to a marker, in the square that is loaded now. */
  private fieldOf(m: Marker): RouteField | null {
    if (m.fieldIn !== this.world) {
      const edge = this.world.half - 10;
      const [x, y] = this.local(m);
      m.field = this.world.roads.field(clamp(x, -edge, edge), clamp(y, -edge, edge));
      m.fieldIn = this.world;
    }
    return m.field ?? null;
  }

  /** Same selection as the HUD, including a guided home, bank or story task. */
  navigationPoint(): Pt | null {
    if (this.guide) return [this.guide.x,this.guide.y];
    const target = this.goal();
    return target ? this.local(target) : null;
  }
  /** Where you're headed: the drop-off, or else the nearest package. */
  private goal(): Marker | null {
    if (this.bell) {
      // the colour of the ring they wait in: pink for friends, so that it is not taken for a home's green rings
      const colour = this.bellColour();
      if (this.bellMark?.for !== this.bell || this.bellMark.m.colour !== colour) this.bellMark = { for: this.bell, m: { at: this.bell, mesh: new Group(), colour } };
      return this.bellMark.m;
    }
    if (this.job) return this.job.to;
    if (this.find) return this.findStage === 'back' ? this.findDrop : this.findRing;
    // a way asked for (a home, the bank, a station): the little map shows it too, not the nearest package
    // (the owner, 28 November 2026: at the tenants' home, the arrow to the pump showed instead). Not on a run of
    // three: one mission at a time, and the run is it (a way asked for in the menu puts the run down first)
    const guide = this.teamTarget ?? this.guide;
    if (guide && !this.order && !this.retryFare && !this.party && this.run.over) {
      if (this.guideMark?.for !== guide) {
        const at = this.world.proj.toLngLat(guide.x, guide.y);
        this.guideMark = { for: guide, m: { at, mesh: new Group(), colour: RING.home } };
      }
      return this.guideMark.m;
    }
    return this.nearestPickup();
  }

  /**
   * The package the arrow and the way lead to: the nearest by road. Until 13 December 2026 it was the nearest in a
   * straight line, which in a town with a river or a railway is often the one across it, the long way round.
   * Chosen again twice a second, and the one chosen is kept unless another is clearly nearer (`AIM_NEARER`,
   * `AIM_NEARER_M`), so that the arrow does not swing between two rings about as far away. Where no way by road
   * is known from here (on foot far from any street), the nearest in a straight line, as before.
   */
  private nearestPickup(): Marker | null {
    if (this.chosenOnly && this.run.over && !this.order && !this.party && !this.retryFare) {
      this.aim = null;
      return null;
    }
    const list = this.aimed();
    const was = this.aim && list.includes(this.aim.m) ? this.aim : null;
    if (was && this.clock - was.at < AIM_EVERY_S) return was.m;
    const [px, py] = this.pos();
    let best: Marker | null = null;
    let bd = Infinity;
    let kept = Infinity;
    let nearAir: Marker | null = null;
    let ad = Infinity;
    for (const m of list) {
      const [x, y] = this.local(m);
      const air = Math.hypot(x - px, y - py);
      if (air < ad) {
        ad = air;
        nearAir = m;
      }
      const f = this.fieldOf(m);
      const r = f ? this.world.roads.route(f, px, py, 0, this.under) : null;
      if (!r) continue;
      const d = Math.max(air, r.metres);
      if (m === was?.m) kept = d;
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    const m = best && was && Number.isFinite(kept) && !(bd < kept * AIM_NEARER && bd < kept - AIM_NEARER_M) ? was.m : best ?? nearAir;
    this.aim = m ? { m, at: this.clock } : null;
    return m;
  }

  /**
   * The packages the arrow and the way may lead to: while a home waits for a station's package, only the
   * rings flashing green for it, so that the nearest other package does not lead the player off (the owner,
   * 2 December 2026: "the navigation still shows a different mission after accepting the tenants' task").
   */
  private aimed(): Marker[] {
    const waits = !this.job && this.specialHere() && this.run.over;
    const wanted = waits ? this.pickups.filter((m) => this.wanted(m)) : [];
    return wanted.length ? wanted : this.pickups;
  }

  private drawRoute(to: Marker | null, colour: string): void {
    const f = to && this.fieldOf(to);
    const [px, py] = this.pos();
    const r = f ? this.world.roads.route(f, px, py, 600, this.under) : null;
    // the little map always shows the way; the line on the road is a choice
    this.routePts = r && r.pts.length > 1 ? r.pts : null;
    this.routeAt = to && this.routePts ? this.local(to) : null;
    this.routeM = r && this.routePts ? r.metres : null;
    this.routeLine.visible = this.showRoute && !!this.routePts;
    if (!this.routeLine.visible || !r) return;
    this.routeLine.material.color.set(colour);
    const strip = new Strip();
    strip.add(r.pts, 1.7, 0.4, (x, y) => this.world.groundY(x, y));
    this.routeLine.geometry.dispose();
    this.routeLine.geometry = strip.geometry();
  }

  /** Drive yourself: to the drop-off, or to the nearest job. For filming and tests. */
  private autopilot(dt: number): void {
    const w = this.world;
    // a drop-off up a lane too narrow for the car: on foot the rest of the way, along the road
    if (!this.car && this.autoWalk && this.job) {
      const f = this.fieldOf(this.job.to);
      const r = f ? w.roads.route(f, this.me.x, this.me.y, 40) : null;
      const [gx, gy] = this.local(this.job.to);
      let [tx, ty] = [gx, gy];
      if (r && r.metres > 8) {
        let left = 4;
        for (let i = 1; i < r.pts.length; i++) {
          const d = Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
          [tx, ty] = r.pts[i];
          if ((left -= d) <= 0) break;
        }
      }
      const d = Math.hypot(tx - this.me.x, ty - this.me.y) || 1;
      this.walk({ moveX: (tx - this.me.x) / d, moveY: (ty - this.me.y) / d, stick: true, throttle: 0, steer: 0, brake: false, handbrake: false }, dt);
      return;
    }
    if (!this.job) {
      // a new goal starts afresh: no walking, backing up or waiting left over from the last
      this.autoWalk = false;
      this.autoBack = 0;
      this.autoStuck = 0;
      this.autoGoal = null;
    }
    if (!this.car) {
      const near = this.carInReach();
      if (near && near.hp > 40) {
        this.action();
        return;
      }
      let best: Car | null = null;
      for (const c of this.cars) if (!c.gone && c.driver === 'none' && c.hp > 40 && (!best || Math.hypot(c.x - this.me.x, c.y - this.me.y) < Math.hypot(best.x - this.me.x, best.y - this.me.y))) best = c;
      if (!best) return;
      const d = Math.hypot(best.x - this.me.x, best.y - this.me.y) || 1;
      this.walk({ moveX: (best.x - this.me.x) / d, moveY: (best.y - this.me.y) / d, stick: true, throttle: 0, steer: 0, brake: false, handbrake: false }, dt);
      return;
    }
    const c = this.car;
    const goal = this.goal();
    const f = goal && this.fieldOf(goal);
    const r = f ? w.roads.route(f, c.x, c.y, 90) : null;
    // a party's food for a door up a lane too narrow for a car, and the car wedged near it (no nearer by road
    // for a few seconds, however it bumps about, and hardly moving): out of the car, and on foot (`autoWalk`).
    // Other jobs are driven as they always were.
    const gd = r ? r.metres : Infinity;
    if (!this.job?.party || !this.party?.walk || goal !== this.autoGoal || gd < this.autoBest - 1) {
      this.autoGoal = goal;
      this.autoBest = gd;
      this.autoStuck = 0;
    } else this.autoStuck += dt;
    if (this.autoBack > 0) {
      // no room to get out between the walls: back up a little first
      this.autoBack -= dt;
      c.controls.throttle = -0.6;
      c.controls.steer = 0;
      c.controls.handbrake = false;
      return;
    }
    if (this.autoStuck > 4 && gd < (this.party?.walk ?? 0) + WALK_AUTO_M && Math.abs(c.forward) < 2) {
      this.autoStuck = 0;
      this.action();
      if (!this.car) this.autoWalk = true;
      else this.autoBack = 1.5;
      return;
    }
    if (!goal || !r) {
      c.controls.throttle = 0;
      return;
    }
    // aim at a point a little way down the route, on the right of the road
    let [tx, ty] = this.local(goal);
    if (r.metres > 14) {
      let left = 9 + Math.abs(c.forward) * 0.55;
      for (let i = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1];
        const b = r.pts[i];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d < 1e-3) continue;
        const t = Math.min(1, left / d);
        const side = w.leftHand ? -1.7 : 1.7;
        tx = a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) / d) * side;
        ty = a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) / d) * side;
        left -= d;
        if (left <= 0) break;
      }
    }
    c.controls.handbrake = false;
    this.pilot(c, tx, ty, this.autoSpeed, this.autoAvoid, false, dt);
  }

  // ------------------------------------------------------------------ a car to find (`find.ts`)

  /**
   * A car to find near you: parked on a smaller street `FIND_NEAR` to `FIND_FAR` metres away, well inside
   * the square, with the circle around it. It goes to the road beside `garage` (the owner, 29 November:
   * "the delivery of the car is the spot of the garage"); where none is given, or it has no street well
   * inside the square, back to the road beside the fuel station nearest `back` (the story's pump), or the
   * one nearest you. Null where there is no such place.
   */
  planFind(look: { kind: CarKind; colour: string }, back: LngLat | null, garage: LngLat | null = null): FindRun | null {
    const w = this.world;
    if (!w) return null;
    const [px, py] = this.pos();
    const [bx, by] = back ? w.proj.toLocal(back.lon, back.lat) : [px, py];
    let pump: { x: number; y: number } | null = null;
    let best = Infinity;
    for (const s of w.services) {
      const d = s.kind === 'fuel' ? Math.hypot(s.x - bx, s.y - by) : Infinity;
      if (d < best) {
        best = d;
        pump = s;
      }
    }
    const inside = (x: number, y: number, m: number) => Math.abs(x) < w.half - m && Math.abs(y) < w.half - m;
    // the spot on the road beside a place, where it lies well inside the square
    const roadBy = (p: { x: number; y: number } | null): [number, number] | null => {
      const n = p && w.roads.nearest(p.x, p.y, 150, 'traffic');
      if (!n) return null;
      const [x, y] = w.roads.point(n.line, n.s);
      return inside(x, y, 30) ? [x, y] : null;
    };
    const [gx, gy] = garage ? w.proj.toLocal(garage.lon, garage.lat) : [0, 0];
    const atGarage = garage ? roadBy({ x: gx, y: gy }) : null;
    const ring = atGarage ?? roadBy(pump);
    if (!ring) return null;
    const [tx, ty] = ring;
    for (let k = 0; k < 80; k++) {
      const p = w.roads.randomPlace('drive', px, py, FIND_NEAR, FIND_FAR);
      if (!p) return null;
      const line = w.roads.lines[p.line];
      // parked on a street, not on a main road nor in a yard
      if (!line.traffic || line.kind === 'motorway' || line.kind === 'primary') continue;
      const [x, y] = w.roads.lanePoint(p, line.w / 2 + 1);
      if (!inside(x, y, 170) || Math.hypot(x - tx, y - ty) < 120) continue;
      const [hx, hy] = w.roads.heading(p);
      // and where it can be seen from above, not under a roof (`openSpot`)
      const open = openSpot(w);
      if (!open(x, y, 1.3) || !w.free(x + hx * 1.6, y + hy * 1.6, 1.2) || !w.free(x - hx * 1.6, y - hy * 1.6, 1.2) || this.carNear(x, y, 7)) continue;
      const z = zoneAround([x, y]);
      return { car: w.proj.toLngLat(x, y), th: Math.atan2(hy, hx), kind: look.kind, colour: look.colour, zone: w.proj.toLngLat(z.x, z.y), r: z.r, to: w.proj.toLngLat(tx, ty), ...(atGarage ? { garage: true } : {}) };
    }
    return null;
  }

  /** Look for a car: whatever run or job was on ends, and nothing else is offered until it is back or put off. */
  startFind(f: FindRun): void {
    this.openPlay();
    this.find = f;
    this.findStage = 'search';
    this.findT = 0;
    this.findSlow = false;
    this.findFrom = null;
  }

  /** The search is over: its rings go, and the car stays where it is. `why`: said to whoever listens. */
  stopFind(why?: FindEvent): void {
    if (!this.find) return;
    this.find = null;
    for (const m of [this.findRing, this.findDrop]) if (m) this.scene.remove(m.mesh);
    this.findRing = null;
    this.findDrop = null;
    this.findCar = null;
    if (why) this.onFind(why, 0);
  }

  /** Where the arrow points while a car is looked for: the circle until you are in it, the car once seen, then the ring. */
  private findTarget(): { x: number; y: number; drop: boolean } | null {
    const f = this.find;
    if (!f) return null;
    const c = this.findCar;
    if (this.findStage === 'back' && this.findDrop) {
      const [x, y] = this.local(this.findDrop);
      return { x, y, drop: true };
    }
    if (this.findStage === 'seen' && c && !c.gone) return { x: c.x, y: c.y, drop: false };
    const [zx, zy] = this.world.proj.toLocal(f.zone.lon, f.zone.lat);
    const [px, py] = this.pos();
    // inside the circle, no arrow: look around
    return Math.hypot(zx - px, zy - py) > f.r * 0.85 ? { x: zx, y: zy, drop: false } : null;
  }

  /**
   * On foot, in through a door for a moment (the owner, 28 November 2026: talking to the tenants, "the figure
   * vanishes for a moment, then reappears in the spot it vanished"): out of sight for `seconds` of play.
   */
  goInside(seconds: number): void {
    if (this.car) return;
    this.insideS = seconds;
    this.me.vx = this.me.vy = 0;
  }

  /** Whether you are inside a door just now (`goInside`). */
  get inside(): boolean {
    return this.insideS > 0;
  }

  /** The step of the search the player is at, for the line on the screen. */
  private findHud(): Hud['find'] {
    if (!this.find) return null;
    const t = this.findTarget();
    const [px, py] = this.pos();
    const metres = t ? Math.hypot(t.x - px, t.y - py) : null;
    if (this.findStage === 'search') return { stage: t ? 'search' : 'look', metres };
    return { stage: this.findStage, metres };
  }

  private findTick(dt: number): void {
    const f = this.find!;
    const w = this.world;
    const [px, py] = this.pos();
    const [cx, cy] = w.proj.toLocal(f.car.lon, f.car.lat);
    // the car where it was parked: put back when a new square left it behind
    if ((!this.findCar || this.findCar.gone) && this.findStage !== 'back' && Math.abs(cx) < w.half - 8 && Math.abs(cy) < w.half - 8) {
      this.findCar = this.addCar(f.kind, cx, cy, f.th, f.colour);
    }
    const c = this.findCar;
    if (this.findStage === 'back' && (!c || c.gone)) {
      // gone while it was being driven back: sunk in the water, say
      this.endFind('wrecked');
      return;
    }
    if (!c || c.gone) return;
    if (c.hp <= 0) {
      if (this.findStage === 'search') {
        // knocked about by traffic before anyone saw it: it is found as it was parked
        this.dropCar(c);
        this.findCar = null;
        return;
      }
      this.endFind('wrecked');
      return;
    }
    if (this.car === c) {
      if (this.findStage !== 'back') {
        this.findStage = 'back';
        if (this.findRing) this.scene.remove(this.findRing.mesh);
        this.findRing = null;
        this.findDrop ??= this.markerAt(DROP, f.to);
        this.findFrom ??= w.proj.toLngLat(c.x, c.y);
        this.onFind('in', 0);
      }
      const [dx, dy] = this.local(this.findDrop!);
      const d = Math.hypot(dx - c.x, dy - c.y);
      if (d < HAND_M && c.speed < HAND_SPEED) this.endFind('done');
      else if (d < HAND_M && !this.findSlow) {
        this.findSlow = true;
        this.onToast(T.stopToHand, 'info');
      }
      return;
    }
    if (this.findStage === 'back') {
      // out of it again: the ring at the car, until you are back in; parked where it was left
      this.findStage = 'seen';
      f.car = w.proj.toLngLat(c.x, c.y);
      f.th = c.th;
      this.onFind('out', 0);
    }
    if (this.findStage === 'seen') {
      this.findRing ??= this.markerAt(RING.supply, w.proj.toLngLat(c.x, c.y));
      this.findRing.at = w.proj.toLngLat(c.x, c.y);
      return;
    }
    // looking: seen once near enough with a clear view; after a while the circle closes in on it
    const d = Math.hypot(c.x - px, c.y - py);
    if (seen(d, d < 45 && !c.under && !w.solids.blocked(px, py, c.x, c.y))) {
      this.findStage = 'seen';
      this.onSound('pickup');
      this.onFind('spotted', 0);
      return;
    }
    this.findT += dt;
    if (this.findT > CLOSE_IN_S && f.r > ZONE_MIN) {
      this.findT = 0;
      const [zx, zy] = w.proj.toLocal(f.zone.lon, f.zone.lat);
      const z = closeIn({ x: zx, y: zy, r: f.r }, [cx, cy]);
      f.zone = w.proj.toLngLat(z.x, z.y);
      f.r = z.r;
      this.onFind('closer', 0);
    }
  }

  /** Back at the ring, or wrecked on the way: the search is over, and how far it was driven back is said. */
  private endFind(e: 'done' | 'wrecked'): void {
    const c = this.findCar;
    const from = this.findFrom && this.world.proj.toLocal(this.findFrom.lon, this.findFrom.lat);
    const [ex, ey] = c && !c.gone ? [c.x, c.y] : this.pos();
    const metres = from ? Math.hypot(ex - from[0], ey - from[1]) * 1.3 : 0;
    this.stopFind();
    this.onFind(e, metres);
    if (e === 'done') this.emit({ kind: 'found' });
    this.onSave();
  }

  private endJob(done: boolean, why?: Exclude<JobOutcome, 'delivered'>, carCredit = 0): void {
    this.routeLine.visible = false;
    // the way to the drop-off goes with it; the next is worked out at once
    this.routePts = null;
    this.routeT = 0;
    if (!this.job) return;
    if (this.order?.fare) this.offersAfter = this.clock + 5;
    if (this.job.order) this.order = null;
    this.onJobEnd(done ? 'delivered' : why ?? 'dropped');
    const special = !!this.job.special;
    const care = this.job.care;
    const pay = this.job.pay;
    const gift = this.job.gift;
    this.scene.remove(this.job.to.mesh);
    // Seasonal and shared courses already supply their own fixed pickups.
    // Retry a local opener once at the original ring with its exact distance.
    if (why === 'late' && !this.retried && this.firstLeg && this.firstLeg.world === this.world &&
        this.from && !this.set && !this.run.over && this.newcomer && !this.run.done && !special && !care && !gift) {
      const [x, y] = this.world.proj.toLocal(this.from.lon, this.from.lat);
      const [px, py] = this.pos();
      const distance = Math.hypot(x - px, y - py);
      // Avoid instantly reloading a stationary car or sending a lost player far back.
      // In those cases the ordinary short pickup ahead is easier.
      if (distance > 12 && distance < 350) {
        const ring = this.markerAt(RING.plain, this.from);
        ring.plan = { to: this.job.to, metres: this.firstLeg.metres, pay, in: this.world };
        this.pickups.push(ring);
      }
      this.retried = true;
    }
    this.firstLeg = null;
    this.job = null;
    // a Christmas tree that did not get home (too late, caught, wrecked) is on no car any more: it waits in a ring
    // where its leg began, as any run's package, and the words no longer say it is on the car beside the player.
    // Not when the run itself is put down (`dropped`): a new run has its own tree by then (`newRun`)
    if (!done && why !== 'dropped' && gift === 'tree' && this.xmas) delete this.xmas.onCar;
    if (special && !done) this.onSpecialLost(why === 'late' || why === 'caught' || why === 'offence' ? why : 'dropped');
    // a car delivery: whoever handed it out hears how it went
    if (care) this.onCare(done ? 'done' : why === 'dented' ? 'dented' : why === 'late' ? 'late' : 'lost', care, carCredit);
  }

  // ------------------------------------------------------------------ a car to deliver (`specials.ts`)

  /**
   * A car delivery from a garage: the car stands at `stand` and you sit in it; its owner waits `near` to
   * `far` metres away, where a way leads there. Null where something else is on, or no such place is found.
   * A run of three that is on ends with it, as it does when a car is looked for (`startFind`).
   */
  startCare(
    make: { kind: 'sedan' | 'sport' | 'van'; colour: string; top: number; acc: number; dent: number; len?: number; look: CarLook },
    stand: { x: number; y: number; th: number },
    near: number,
    far: number,
    pay: number,
    /** a hidden gem's mission: so many near misses on the way, or stops of a round; nothing paid, and the car is won */
    task?: { what: 'near' | 'stops' | 'clock'; n: number; /** the player's garage, where the car won is brought */ home?: LngLat },
  ): Car | null {
    if (this.job || this.party || this.find || this.order || this.retryFare) return null;
    const ring = this.careRing(stand.x, stand.y, near, far);
    if (!ring) return null;
    const { marker, metres } = ring;
    // a run of three that was on is over: the garage's job is taken in its place
    if (!this.run.over) this.openPlay();
    const c = this.place(make.kind, stand.x, stand.y, stand.th, make);
    this.seat(c);
    this.mine = c;
    this.job = { to: marker, metres, left: 0, pay: task ? 0 : pay, kind: 'plain', hp0: c.hp, car0: c, care: c, ...(task ? { gem: { what: task.what, need: task.n, got: 0, ...(task.home ? { home: task.home } : {}) } } : {}) };
    if (task?.what === 'clock') {
      // the clock goes by the way by road, at the pace the mission asks
      this.job.left = gemClock(metres, task.n);
      this.job.gem!.need = this.job.left;
    }
    this.careSlow = false;
    this.routeT = 0;
    this.routePts = null;
    for (const o of this.pickups.splice(0)) this.scene.remove(o.mesh);
    this.onSound('pickup');
    return c;
  }

  /** A ring for a car delivery, `near` to `far` metres from (x, y) where a way by road leads there; null where there is none. */
  private careRing(x: number, y: number, near: number, far: number): { marker: Marker; metres: number } | null {
    const w = this.world;
    for (let k = 0; k < 12; k++) {
      // the last tries look nearer and further, where the town has little at the distance asked for
      const place = w.roads.randomPlace('traffic', x, y, k < 8 ? near : near * 0.6, k < 8 ? far : far * 1.5);
      const to = place && this.standOn(place);
      if (!to) continue;
      const cand = this.newMarker(DROP, to);
      const f = this.fieldOf(cand);
      const r = f && w.roads.route(f, x, y);
      if (r && r.metres < 2400) return { marker: cand, metres: r.metres };
      this.scene.remove(cand.mesh);
    }
    return null;
  }

  /** "Stop at the ring" has been said for this delivery */
  private careSlow = false;

  /** A car delivery, step by step: lost with the car, gone at a new dent, handed over stopped at the ring. */
  private careTick(j: Job, x: number, y: number, dt: number): void {
    const c = j.care!;
    // how far the car still has to go, wherever you are
    j.metres = Math.hypot(x - c.x, y - c.y);
    if (c.gone || c.hp <= 0) {
      this.endJob(false, 'wrecked');
      return;
    }
    // (a gem that is won and on its way home may take a dent: the garage makes it whole)
    if (c.hp < j.hp0 - 1 && !j.gem?.back) {
      this.onSound('late');
      this.endJob(false, 'dented');
      return;
    }
    // a gem's mission against a clock: it runs from the start, and at nought the mission is off
    if (j.gem?.what === 'clock' && !j.gem.back) {
      j.left -= dt;
      if (j.left <= 0) {
        j.left = 0;
        this.onSound('late');
        this.endJob(false, 'late');
        return;
      }
    }
    if (this.car !== c || j.metres >= HAND_M) return;
    // a gem's mission: its near misses come first
    if (j.gem?.what === 'near' && !j.gem.back && j.gem.got < j.gem.need) {
      if (!this.careSlow) {
        this.careSlow = true;
        this.onToast(T.gemNotYet(j.gem.need - j.gem.got), 'info');
      }
      return;
    }
    if (c.speed >= HAND_SPEED) {
      if (!this.careSlow) {
        this.careSlow = true;
        this.onToast(j.gem?.back ? T.gemSlowHome : j.gem ? T.gemSlow(j.gem.what) : T.stopToHand, 'info');
      }
      return;
    }
    if (j.gem?.what === 'stops' && !j.gem.back) {
      // a round: this stop is done, and the next ring is a little further on; after the last, the car is won
      j.gem.got++;
      const next = j.gem.got < j.gem.need ? this.careRing(c.x, c.y, STOP_WAY[0], STOP_WAY[1]) : null;
      if (next) {
        this.scene.remove(j.to.mesh);
        j.to = next.marker;
        this.routePts = null;
        this.routeT = 0;
        this.careSlow = false;
        this.onSound('pickup');
        this.onToast(T.gemStop(j.gem.got, j.gem.need), 'good');
        return;
      }
      // (where the town has no further place for a ring, the round ends here)
      j.gem.got = j.gem.need;
    }
    if (j.gem?.home && !j.gem.back) {
      // won: the car is the player's, and the same job now leads it home to their garage, so nothing else begins
      j.gem.back = true;
      this.scene.remove(j.to.mesh);
      j.to = this.markerAt(DROP, j.gem.home);
      this.routePts = null;
      this.routeT = 0;
      this.careSlow = false;
      this.onSound('deliver');
      this.arrived(x, y, '★', false);
      this.onCare('won', c, 0);
      this.onSave();
      return;
    }
    if (j.gem) {
      // at the garage (or won where no garage was named): the car stays, and whoever handed it out keeps it
      this.onSound('deliver');
      if (!j.gem.back) this.arrived(x, y, '★', false);
      this.endJob(true);
      this.onSave();
      return;
    }
    // a customer's car handed over without a dent is a perfect delivery (the owner, 29 November: "Yes")
    this.skillBonus('perfect');
    const before = this.cash;
    this.cash += jobCash(j.pay, this.payLevel());
    const credit = this.cash - before;
    this.delivered++;
    this.onSound('deliver');
    this.arrived(x, y, `+${money(credit)}`, false);
    // handed over: the car is its owner's now, and you stand where it stood
    const [hx, hy] = [Math.cos(c.th), Math.sin(c.th)];
    this.remove(c);
    this.endJob(true, undefined, credit);
    // an ordinary car at the kerb to go on with, where there is room for one
    const w = this.world;
    const n = w.roads.nearest(x, y, 30, 'drive');
    if (n) {
      const p: PathState = { line: n.line, s: n.s, dir: 1 };
      const [kx, ky] = w.roads.lanePoint(p, w.roads.lines[n.line].w / 2 + 1);
      if (w.free(kx, ky, 1.3) && !this.carNear(kx, ky, 5)) this.addCar('sedan', kx, ky, Math.atan2(hy, hx)).driver = 'none';
    }
    this.emit({ kind: 'delivered', job: 'plain', left: 0, special: false, dented: false });
    this.emit({ kind: 'carDelivered' });
    this.onSave();
  }

  /** Whether a station's package is one the mission's drop-off waits for: its ring flashes green. */
  private wanted(m: Marker): boolean {
    return !!m.kind && (!this.special?.kinds || this.special.kinds.includes(m.kind));
  }

  /**
   * Whether a package can be taken to the mission's drop-off from here: it is in the square being played,
   * or the next square has left it behind and its door is known and near (`door`).
   */
  specialHere(): boolean {
    return !!this.special && (this.inSquare(this.special.at) || !!this.doorOf(this.special));
  }

  /** Whether a place lies in the square being played. */
  private inSquare(at: LngLat): boolean {
    const [x, y] = this.world.proj.toLocal(at.lon, at.lat);
    return Math.abs(x) < this.world.half - 10 && Math.abs(y) < this.world.half - 10;
  }

  /** The door kept for a mission's place, when the player is within `DOOR_REACH_M` of it; else null. */
  private doorOf(sp: { at: LngLat }): LngLat | null {
    const d = this.door;
    if (!d || d.for.lat !== sp.at.lat || d.for.lon !== sp.at.lon) return null;
    const [x, y] = this.world.proj.toLocal(d.at.lon, d.at.lat);
    const [px, py] = this.pos();
    return Math.hypot(x - px, y - py) < DOOR_REACH_M ? d.at : null;
  }

  /**
   * The drop-off for a mission's package: a yellow ring where a road leads to it from the player, and how
   * far that is. In the square of its place, the street at the door where a car may go (an old town's
   * lanes too), else the nearest main road: the lane at the door can be a yard's driveway that no road
   * leads to. Once the next square has left the place behind, or holds it at its rim with its street cut
   * off there, the door as it was last found. Null where neither gives one: the package is then an
   * ordinary job's.
   */
  private dropFor(sp: { at: LngLat }): { marker: Marker; metres: number } | null {
    const w = this.world;
    const [px, py] = this.pos();
    if (this.inSquare(sp.at)) {
      const [sx, sy] = w.proj.toLocal(sp.at.lon, sp.at.lat);
      for (const n of [w.roads.nearest(sx, sy, 60, 'drive'), w.roads.nearest(sx, sy, 200, 'traffic')]) {
        const at = n ? this.standOn({ line: n.line, s: n.s, dir: 1 }) : null;
        if (!at) continue;
        const cand = this.newMarker(DROP, at);
        const f = this.fieldOf(cand);
        const r = f && w.roads.route(f, px, py);
        if (r) {
          this.door = { for: sp.at, at: cand.at };
          return { marker: cand, metres: r.metres };
        }
        this.scene.remove(cand.mesh);
      }
      // no road to it in this square: squares overlap by half, so the place can lie at the rim of the next
      // one, where its street is cut off. The door found before is still the way
    }
    const door = this.doorOf(sp);
    if (!door) return null;
    // the way by road is not known from here: a guess from the straight line (`DOOR_WAY`)
    const marker = this.markerAt(DROP, door);
    const [tx, ty] = this.local(marker);
    return { marker, metres: Math.hypot(tx - px, ty - py) * DOOR_WAY };
  }

  /** Before the square goes: the door of a mission's place in it is found and kept, if it is not known yet. */
  private keepDoor(): void {
    const sp = this.special;
    if (!sp || !this.inSquare(sp.at) || (this.door && this.door.for.lat === sp.at.lat && this.door.for.lon === sp.at.lon)) return;
    const d = this.dropFor(sp);
    // only the place is wanted: the ring is laid when a package is taken
    if (d) this.scene.remove(d.marker.mesh);
  }

  private placeMarkers(): void {
    const pulse = 1 + 0.08 * Math.sin(this.clock * 5);
    const v = this.visit;
    this.visitMesh.visible = !!v && this.insideS <= 0;
    if (v) {
      this.visitMesh.position.set(v.x, this.world.groundY(v.x, v.y) + 0.05, -v.y);
      // a door's ring: about a person wide, not a car's
      this.visitMesh.scale.set(0.42 * pulse, 1, 0.42 * pulse);
    }
    this.placeWaiting(pulse);
    if (this.showRecipient && this.job && this.newcomer && !this.run.over) {
      const [x,y] = this.local(this.job.to);
      const [px,py] = this.pos();
      const near = Math.hypot(x-px,y-py) < 120;
      if (near && !this.recipient) {
        this.recipient = figureGroup({ shirt: '#17897c', skin: '#a95633', trousers: '#23324b',
          hair: '#301f36', cut: 'bun', scarf: '#ffda83' });
        this.scene.add(this.recipient);
      }
      if (this.recipient) {
        this.recipient.visible = near;
        if (near) {
          this.recipient.position.set(x, this.world.groundY(x,y), -y);
          this.recipient.rotation.y = Math.atan2(py-y, px-x);
        }
      }
    } else if (this.recipient) this.recipient.visible = false;
    // a home waits for a package from a station: those rings are green, the colour of homes (steady: the
    // arrow and the way no longer flash with them)
    this.flash = this.specialHere() && this.run.over && !this.job;
    // the ring the arrow points to, chosen: it flashes white and is bigger, the others stay as they are (the
    // owner, 2 December 2026: "sometimes it's not quite clear which mission or side mission is selected")
    const chosen = this.job || this.find ? null : this.goal();
    const on = Math.sin(this.clock * 7) < -0.2;
    for (const m of [...this.pickups, ...(this.job ? [this.job.to] : []), ...(this.findRing ? [this.findRing] : []), ...(this.findDrop ? [this.findDrop] : [])]) {
      const [x, y] = this.local(m);
      const inside = Math.abs(x) < this.world.half && Math.abs(y) < this.world.half;
      m.mesh.visible = inside && !this.teamTarget;
      const sel = m === chosen;
      if (this.pickups.includes(m)) {
        const own = this.ringNow(m);
        const want = sel && on ? CHOSEN : own;
        if (m.shown !== want) {
          tintMarker(m.mesh, want);
          m.shown = want;
        }
      }
      if (m === this.routeTo && this.routeLine.visible) this.routeLine.material.color.set(this.routeColour());
      if (!inside) continue;
      // the ring lies flat: on a slope it is lifted over the highest ground under it, or the slope hides part of it
      m.mesh.position.set(x, this.world.groundY(x, y) + riseUnder((gx, gy) => this.world.groundY(gx, gy), x, y, 5 * pulse), -y);
      // the chosen one is a third bigger and beats harder, so it shows to those who can't tell the colours apart
      const grow = sel ? 1.3 + 0.12 * Math.sin(this.clock * 7) : 1;
      m.mesh.scale.set(pulse * grow, 1, pulse * grow);
    }
  }

  /** The people waiting at a door: side by side in their ring, turned to the player, in the square being played. */
  private placeWaiting(pulse: number): void {
    const wt = this.waiting;
    if (!wt) return;
    const [x, y] = this.world.proj.toLocal(wt.at.lon, wt.at.lat);
    const h = this.world.half;
    wt.group.visible = Math.abs(x) < h && Math.abs(y) < h;
    if (!wt.group.visible) return;
    const g = this.world.groundY(x, y);
    wt.group.position.set(x, g + 0.05, -y);
    // a ring a little wider for each one waiting, about a person wide for one, never a car's
    const n = wt.people.length;
    const r = (0.42 + 0.14 * (n - 1)) * pulse;
    wt.ring.scale.set(r, 1, r);
    const [px, py] = this.pos();
    const th = Math.atan2(py - y, px - x);
    // they stand across the way they look, a little apart
    const sx = -Math.sin(th);
    const sy = Math.cos(th);
    wt.people.forEach((f, i) => {
      const off = (i - (n - 1) / 2) * 1.25;
      f.position.set(sx * off, 0, -sy * off);
      f.rotation.y = th;
    });
  }

  // ------------------------------------------------------------------ the frame

  update(dtRaw: number, input0: Input): void {
    const real = Math.max(0, Math.min(dtRaw, 0.05));
    // the moment after a run's last delivery goes by slowly
    const dt = this.slowT > 0 ? real * SLOW : real;
    this.slowT = Math.max(0, this.slowT - real);
    const input = this.turned(input0);
    if (this.held) {
      if (this.render) this.renderer.render(this.scene, this.camera);
      return;
    }
    // Keep the walk-back instruction clear until the player gets in or skips the lesson.
    // Getting in only moves the player a couple of metres. Wait for them to walk or drive away.
    const arrival = this.arrival;
    if (arrival) {
      const [x, y] = this.pos();
      const guiding = this.markStart && !arrival.afterFine && !this.car;
      if (arrival.car.gone || arrival.car.hp <= 0 || (!guiding && Math.hypot(x - arrival.x, y - arrival.y) > ARRIVAL_M)) this.arrival = null;
    }
    for (const tick of this.ticks) tick(dt);
    const w = this.world;
    this.bridged.clear();
    this.clock += dt;
    if (this.frozen > 0) this.frozen -= dt;
    const live = this.frozen <= 0;

    if (this.passengerIn) {
      this.me.vx = this.me.vy = 0;
    } else if (this.auto && live) this.autopilot(dt);
    else if (this.car && !this.sinking) this.steerMine(this.car, input, dt);
    else if (this.car) Object.assign(this.car.controls, { throttle: 0, steer: 0, handbrake: false });
    else if (live && this.insideS > 0) this.insideS = Math.max(0, this.insideS - dt);
    else if (live) this.walk(input, dt);
    for (const c of this.cars) if (!c.gone && (c.driver === 'ai' || c.driver === 'cop')) this.drive(c, dt);

    let fastest = 0;
    for (const c of this.cars) {
      c.heavy = c === this.car && this.job?.kind === 'supply' ? (this.job.light ?? 1) : 0;
      c.knock = 0;
      fastest = Math.max(fastest, c.speed);
    }
    const steps = Math.max(1, Math.ceil((fastest * dt) / 0.45));
    const h = dt / steps;
    for (let s = 0; s < steps; s++) {
      for (const c of this.cars) if (!c.gone && !c.asleep) c.step(h, w);
      for (let i = 0; i < this.cars.length; i++) {
        const p = this.cars[i];
        if (p.gone) continue;
        for (let j = i + 1; j < this.cars.length; j++) {
          const q = this.cars[j];
          if (p.driver === 'staff' || q.driver === 'staff' || q.gone || (p.asleep && q.asleep)) continue;
          // one down in a tunnel, the other up on the ground
          if (p.under !== q.under) continue;
          if ((railsOf(p.kind) || railsOf(q.kind)) && Math.abs(p.x - q.x) < 80 && Math.abs(p.y - q.y) < 80 && this.apart(p, q)) continue;
          // whose fault a crash is: yours if you were driving into the other car; not if a patrol car that is
          // after you drove into you (`rammedPolice`)
          const mine = p === this.car ? p : q === this.car ? q : null;
          let closing = 0;
          let theirs = 0;
          if (mine) {
            const other = mine === p ? q : p;
            const d = Math.hypot(other.x - mine.x, other.y - mine.y) || 1;
            closing = (mine.vx * (other.x - mine.x) + mine.vy * (other.y - mine.y)) / d;
            theirs = (other.vx * (mine.x - other.x) + other.vy * (mine.y - other.y)) / d;
          }
          const impact = collideCars(p, q);
          if (mine && impact > 5 && closing > RAM_SPEED) {
            const other = mine === p ? q : p;
            if (other.driver === 'cop') {
              if (rammedPolice(closing, theirs, this.chasing(other))) this.offence(1, T.rammedPolice);
            } else if (other.driver === 'ai' && impact > 9) this.offence(1, T.crash);
          }
        }
      }
    }
    // trams and trains lie on their rails, whatever the steering did
    for (const c of this.cars) if (!c.gone && !c.asleep && c.driver === 'ai' && c.hp > 0 && railsOf(c.kind)) this.onRails(c, dt);
    if (this.car && this.car.knock > 2.5) this.onSound('crash', Math.min(1, this.car.knock / 16));
    this.stepPeople(dt);
    this.bumps();

    // water, wrecks and cars that have driven out of the picture
    const [px, py] = this.pos();
    for (const c of this.cars) {
      if (c.gone) continue;
      const far = Math.hypot(c.x - px, c.y - py);
      if (!c.under && w.inWater(c.x, c.y)) {
        // your own car goes down slowly, with you in it, and you come up on the shore
        if (c === this.car) {
          if (!this.sinking) {
            this.sinking = { car: c, t: 0, shore: this.dry };
            this.interruptFare('dropped');
            this.onToast(T.splash, 'bad');
            this.onSound('splash');
          }
          continue;
        }
        this.dropCar(c);
      } else if (c === this.car) {
        this.dry = [c.x, c.y];
        if (c.speed > 1 && !c.under && w.inStream(c.x, c.y)) this.ford(c, dt);
      } else if (c.driver === 'ai' || c.driver === 'cop') {
        const limit = this.chasing(c) ? 420 : this.viewR + 190;
        if (far > limit || Math.abs(c.x) > w.half - 8 || Math.abs(c.y) > w.half - 8 || (c.hp <= 0 && far > this.viewR + 20)) this.dropCar(c);
        else if (c.hp <= 0) {
          c.driver = 'none';
          c.rail = null;
        }
      }
    }
    if (this.sinking) this.sink(dt);
    this.sweep();
    if (!this.car && !this.passengerIn && live && w.inWater(this.me.x, this.me.y)) {
      this.onToast(T.splash, 'bad');
      this.onSound('splash');
      this.toRoad(0, 0);
    }
    if (this.me.hp <= 0) this.fine(T.knockedOut, 0.15);
    // the car you sit in is wrecked: it blows up, and a moment later you start again as when caught
    if (this.blowT > 0) {
      this.blowT -= dt;
      const c = this.blown;
      if (c) for (let i = 0; i < 2; i++) this.cloud(c.x + (Math.random() - 0.5) * 5, c.y + (Math.random() - 0.5) * 5, 0.8 + Math.random() * 2.5, pickOne(BLAST));
      if (this.blowT <= 0) {
        this.blown = null;
        this.fine(T.wrecked, 0.15);
      }
    } else if (this.car && this.car.hp <= 0 && live) {
      this.blown = this.car;
      this.blowT = 0.9;
      this.frozen = 1;
      this.car.controls.throttle = 0;
      this.car.vx *= 0.3;
      this.car.vy *= 0.3;
      this.onSound('crash', 1);
    }

    if (live) this.drivingSkill(dt);
    this.skidMarks(dt);

    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnT = 0.25;
      const traffic = this.cars.filter((c) => c.driver === 'ai' || c.driver === 'cop').length;
      if (traffic < TRAFFIC) {
        const r = Math.random();
        this.spawnTraffic(r < 0.07 ? 'police' : r < 0.2 ? 'bus' : r < 0.65 ? 'sedan' : r < 0.83 ? 'van' : 'sport', this.viewR + 20, this.viewR + 150);
      }
      // a few trams wherever the map has tracks
      if (w.roads.hasTrams && this.cars.filter((c) => c.kind === 'tram').length < 3) this.spawnTraffic('tram', this.viewR + 25, this.viewR + 220);
      // and a train or two on the railway
      if (w.roads.hasTrains && this.cars.filter((c) => c.kind === 'train').length < 2) this.spawnTraffic('train', this.viewR + 30, this.viewR + 170);
      if (this.people.length < PEOPLE) this.spawnPerson();
      this.maybeLoadNext();
    }
    if (live) {
      this.law(dt);
      this.tickRunClock(dt);
      this.jobs(dt);
      // a line on the road to the drop-off, or to the nearest package
      this.routeT -= dt;
      if (this.routeT <= 0) {
        // Refresh the turn sooner after a missed junction at speed.
        this.routeT = this.car && this.car.speed > 10 ? 0.16 : 0.3;
        const goal = this.goal();
        this.routeTo = this.job ? null : goal;
        this.drawRoute(goal, this.routeColour());
      }
    }
    this.draw(dt, dtRaw);
  }

  private draw(dt: number, dtRaw = dt): void {
    const w = this.world;
    for (const c of this.cars) {
      c.place(w);
      if (c.lights.length) {
        const on = this.chasing(c) ? Math.floor(this.clock * 6) % 2 : -1;
        c.lights.forEach((l, i) => ((l.material as MeshStandardMaterial).emissiveIntensity = on < 0 ? 0.25 : on === i ? 3 : 0.1));
      }
    }
    this.me.mesh.visible = !this.car && !this.passengerIn && this.insideS <= 0;
    const mine = this.mine;
    this.mineRing.visible = !this.car && !this.passengerIn && !this.atRecovery && !!mine && !mine.gone && mine.hp > 0;
    if (mine && this.mineRing.visible) this.mineRing.position.set(mine.x, w.groundY(mine.x, mine.y) + 0.6, -mine.y);
    this.me.mesh.position.set(this.me.x, w.groundY(this.me.x, this.me.y), -this.me.y);
    this.me.mesh.rotation.y = this.me.th;
    this.placeMarkers();
    this.drawTrees(dt);
    this.puff(dt);
    // A slow renderer must not make the opening wait for 86 full frames. Use elapsed
    // time only for the descent, allowing at most one second after a stall or tab switch.
    this.view(dt, Math.max(0, Math.min(1, dtRaw)));
  }

  /**
   * Christmas (`christmas.ts`): the load on board goes with whatever carries it, made again for each car (a sleigh
   * fits its car), and the reindeer trot as fast as it goes; the trees brought home stand lit there, in the square
   * loaded now.
   */
  private drawTrees(dt: number): void {
    const w = this.world;
    // a tree waiting on its car is on that car's roof; a load on board goes with whoever carries it
    const waiting = !this.job && this.waitOn && !this.waitOn.gone ? this.waitOn : null;
    const gift = this.job?.gift ?? (waiting ? 'tree' : null);
    const carrier = this.job?.gift ? this.car : waiting;
    const holder = !gift ? null : carrier ? carrier.mesh : this.me.mesh;
    if (this.load && (this.load.gift !== gift || this.load.holder !== holder)) {
      this.load.mesh.removeFromParent();
      this.load = null;
    }
    if (gift && holder && !this.load) {
      const mesh = carrier ? carLoad(gift, carrier) : footLoad(gift);
      holder.add(mesh);
      this.load = { gift, holder, mesh };
    }
    if (this.load?.gift === 'sled' && this.car) {
      const speed = Math.abs(this.car.speed);
      this.trotT += dt * (2 + speed * 0.7);
      trot(this.load.mesh, this.trotT, speed);
    }
    // the trees at the homes: put up again for each square, those in it
    if (this.treesIn !== w) this.putTrees(w);
    for (const m of this.treeMeshes) m.visible = !this.hideTrees;
    if (this.treeMeshes.length && !this.hideTrees) twinkle(this.clock);
  }

  /** The trees standing at homes, put up in the square `w`: those in it. */
  private putTrees(w: World): void {
    for (const m of this.treeMeshes.splice(0)) this.scene.remove(m);
    this.treesIn = w;
    for (const at of this.trees) {
      const [x, y] = w.proj.toLocal(at.lon, at.lat);
      if (Math.abs(x) > w.half || Math.abs(y) > w.half) continue;
      const m = standingTree();
      m.position.set(x, w.groundY(x, y), -y);
      m.visible = !this.hideTrees;
      this.scene.add(m);
      this.treeMeshes.push(m);
    }
  }

  /** the trees at homes are not shown: while a city is guessed, a tree at the player's home would give it away */
  hideTrees = false;

  /**
   * The car a Christmas run's tree goes on (`christmasUi.ts`): the one the player is in; else, standing near them,
   * the one they started beside, the one they drove last, or the nearest parked car. Null where none is near.
   */
  treeCar(): Car | null {
    if (this.car) return this.car;
    const [px, py] = this.pos();
    const ok = (c: Car | null): c is Car => !!c && !c.gone && c.hp > 0 && !railsOf(c.kind) && c.kind !== 'bus' && this.cars.includes(c) && Math.hypot(c.x - px, c.y - py) < 40;
    if (ok(this.startCar)) return this.startCar;
    if (ok(this.mine)) return this.mine;
    return this.cars.filter((c) => c.driver === 'none' && ok(c)).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0] ?? null;
  }

  /** The Christmas trees standing at homes now (`christmas.ts`): drawn where they are in the square loaded. */
  setTrees(trees: LngLat[]): void {
    this.trees = trees.map((t) => ({ lat: t.lat, lon: t.lon }));
    // put up again at the next frame
    this.treesIn = null;
  }

  private inPicture(x: number, y: number): boolean {
    const h = this.world.half;
    if (Math.abs(x) > h || Math.abs(y) > h) return false;
    const v = new Vector3(x, this.world.groundY(x, y), -y).project(this.camera);
    return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1;
  }

  /** What can be heard around the player, for the sounds. */
  ears(): Ears {
    const c = this.car;
    const [px, py] = this.pos();
    let siren = 0;
    let horn = 0;
    for (const o of this.cars) {
      if (o.gone) continue;
      const d = Math.hypot(o.x - px, o.y - py);
      if (o.driver === 'cop' && this.heat > 0 && o.hp > 0) siren = Math.max(siren, 1 - d / 190);
      else if (o.kind === 'train' && o.look !== 'funicular' && o.speed > 3 && !o.under && this.inPicture(o.x, o.y)) {
        if (hornDue(this.trainSeen.get(o), this.clock)) horn = Math.max(horn, 0.2, 1 - d / 150);
        this.trainSeen.set(o, this.clock);
      }
    }
    return {
      driving: !!c && c.hp > 0,
      speed: c ? Math.abs(c.forward) : 0,
      throttle: c ? Math.min(1, Math.abs(c.controls.throttle)) : 0,
      skid: !!c && c.hp > 0 && ((c.controls.handbrake && c.speed > 7) || (c.speed > 6 && slipOf(c) > 0.3)),
      siren: Math.max(0, siren),
      horn,
    };
  }

  /** Only the camera moves and the picture is drawn: for behind the result of a run, while the game waits. */
  watch(dt: number): void {
    this.view(Math.max(0, Math.min(dt, 0.05)));
  }

  /** Rise over the part of town, as a run ends. */
  overview(): void {
    this.rising = true;
    this.descent = 0;
  }

  /** Where the camera is now, as the developer console's recording mode marks it. */
  shot(): Shot {
    return { x: this.cam.x, y: this.cam.y, h: this.cam.h, yaw: this.yaw, tilt: 0 };
  }

  /** Back down to the player from wherever the camera is. */
  comeDown(): void {
    if (!this.rising) return;
    this.rising = false;
    this.descentFrom = this.cam.h;
    this.descent = DESCENT_S;
    this.pace.hold = DESCENT_S + 1.5;
  }

  private reveal: { world: World; x: number; y: number; elapsed: number; label: string } | null = null;

  /** A brief look at the actual building after the purchase card or the repair. */
  revealHome(x: number, y: number, label: string): void {
    if (!this.run.over || this.director || !this.landed ||
        (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const [px, py] = this.pos();
    if (Math.hypot(x - px, y - py) > 85) return;
    this.reveal = { world: this.world, x, y, elapsed: 0, label };
  }

  private homeView(dt: number, follow: Shot): Shot {
    const r = this.reveal;
    if (!r) return follow;
    const d = Math.hypot(r.x - follow.x, r.y - follow.y);
    r.elapsed += dt;
    if (r.world !== this.world || !this.run.over || this.job || this.speed() > 4 ||
        !this.landed || r.elapsed >= 3) {
      this.reveal = null;
      return follow;
    }
    // A recent change of position may still be catching up in the follow camera.
    if (d > 85) return follow;
    const blend = Math.sin(Math.PI * r.elapsed / 3) ** 2;
    if (r.label && r.elapsed >= 1) {
      this.arrived(r.x, r.y, r.label, false);
      r.label = '';
    }
    const roof = this.world.solids.tallestNear(r.x, r.y, 45);
    return { ...follow, x: follow.x + (r.x - follow.x) * blend,
      y: follow.y + (r.y - follow.y) * blend, tilt: .32 * blend,
      h: follow.h + (Math.max(roof + 38, d * 1.5, 48) - follow.h) * blend };
  }

  private view(dt: number, arrivalTime = dt): void {
    const w = this.world;
    const [px, py] = this.pos();
    const [vx, vy] = this.vel();
    const speed = Math.hypot(vx, vy);
    // the camera: straight down, north up, higher the faster you go, and above the roofs
    const k = 1 - Math.exp(-4 * dt);
    const lead = this.car ? 0.5 : 0;
    this.cam.x += (px + vx * lead - this.cam.x) * k;
    this.cam.y += (py + vy * lead - this.cam.y) * k;
    const portrait = Math.max(1, 1 / this.camera.aspect) ** 0.8;
    let h = (this.car || this.passengerIn ? 60 + speed * 2.7 : 40) * portrait;
    h = Math.max(h, w.solids.tallestNear(px, py, 45) + 34);
    if (this.atRecovery && this.frozen > 0) this.cam.h = Math.max(this.cam.h, h);
    if (this.rising) {
      // a run has ended: up and away, to see where it led
      this.cam.h += (ARRIVE_M * portrait - this.cam.h) * (1 - Math.exp(-0.8 * dt));
    } else if (this.descent > 0) {
      // arriving: a look at the part of town from high up, then down to you
      this.descent -= arrivalTime;
      const p = clamp(1 - this.descent / DESCENT_S, 0, 1);
      const eased = p * p * p * (p * (p * 6 - 15) + 10);
      const from = this.descentFrom || ARRIVE_M * portrait;
      this.cam.h = Math.exp(Math.log(from) + (Math.log(h) - Math.log(from)) * eased);
    } else this.cam.h += (h - this.cam.h) * (1 - Math.exp(-1.8 * dt));
    // the car to get into, for someone who has never played: a ring that fits round it
    // (trial 118) or the replacement car after a fine, ringed whether or not the camera has come down
    const startCar = this.ringedCar;
    const ringNow = this.atRecovery || this.landed;
    this.startMesh.visible = ringNow && !!startCar && !startCar.gone && !this.car && this.cars.includes(startCar);
    if (startCar && this.startMesh.visible) {
      const pulse = 1 + 0.08 * Math.sin(this.clock * 5);
      this.startMesh.position.set(startCar.x, w.groundY(startCar.x, startCar.y) + 0.05, -startCar.y);
      this.startMesh.scale.set(0.8 * pulse, 1, 0.8 * pulse);
    }
    // under a roof, you are drawn over it
    this.ghost.visible = !this.rising && (this.under || w.roofs.over(px, py));
    this.tunnelShadows(w);
    this.showBore(w);
    if (this.ghost.visible) {
      const c = this.car;
      this.ghost.scale.set(c ? c.spec.len : 0.9, 1, c ? c.spec.wid : 0.9);
      this.ghost.position.set(px, w.groundY(px, py) + 0.3, -py);
      this.ghost.rotation.y = c ? c.th : this.me.th;
    }
    // which way is up the screen: north, or the car's nose when the view turns with it
    const up = this.turnView && !this.rising ? (this.car ? this.car.th : this.yaw) : Math.PI / 2;
    this.yaw = wrap(this.yaw + wrap(up - this.yaw) * (1 - Math.exp(-2.2 * dt)));
    turnSigns(this.yaw);
    // the developer console's recording mode may place the camera itself (the follow camera goes on underneath)
    const follow: Shot = { x: this.cam.x, y: this.cam.y, h: this.cam.h, yaw: this.yaw, tilt: 0 };
    const s = this.director?.(dt, follow) ?? this.homeView(dt, follow);
    this.camera.up.set(Math.cos(s.yaw), 0, -Math.sin(s.yaw));
    const gy = w.groundY(s.x, s.y);
    // leaned back: the camera moves away from the spot, against the way up the screen, and still looks at it
    const lean = Math.sin(s.tilt) * s.h;
    this.camera.position.set(s.x - Math.cos(s.yaw) * lean, gy + Math.cos(s.tilt) * s.h, -(s.y - Math.sin(s.yaw) * lean));
    this.camera.lookAt(s.x, gy, -s.y);
    const halfH = s.h * Math.tan((FOV * Math.PI) / 360);
    this.viewR = Math.hypot(halfH, halfH * this.camera.aspect) * (1 + 2 * Math.sin(s.tilt));

    const reach = Math.max(120, this.viewR * 1.15);
    anchorSun(this.sun, s.x, gy, -s.y, reach, this.lightDirection);
    const sc = this.sun.shadow.camera;
    if (sc.right !== reach) {
      sc.left = -reach;
      sc.right = reach;
      sc.top = reach;
      sc.bottom = -reach;
      // only as deep as what is in view, so the depths are told apart more finely
      const sunAt = 500 * Math.hypot(0.55, 0.78, 0.55);
      sc.near = Math.max(10, sunAt - reach - 160);
      sc.far = sunAt + reach + 120;
      // the same slack in metres whatever the depth
      this.sun.shadow.bias = -0.46 / (sc.far - sc.near);
      sc.updateProjectionMatrix();
    }
    this.snow(dt, w, s);
    if (this.render) {
      w.updateGraphics?.(s.x, s.y, s.h, this.camera.position.y, this.canvas.height * s.h / (2 * halfH),
        s.tilt, this.pace.useless >= 2 ? 0.5 : this.ratio / this.fullRatio, this.loading, undefined, this.scenery.level);
      this.renderer.render(this.scene, this.camera);
    }
  }

  /** the snowfall, made the first time it snows (`snow.ts`) */
  private snowfall: Snowfall | null = null;
  /** whether snow lies in the square loaded, worked out once for it: [the square, its latitude] */
  private snowWhere: [World, number] | null = null;

  /**
   * Whether snow lies here just now: the people in the street then come in coats, woolly hats and scarves
   * (`figures.ts`). Asked of the square itself, not of what `snow` worked out for the last picture: the first
   * people of a visit are put in the street before a picture is drawn.
   */
  private winter(): boolean {
    const w = this.world;
    return !!w && snowing(this.snowLat(w));
  }

  /** the latitude snow is asked for in this square, worked out once for it */
  private snowLat(w: World): number {
    if (this.snowWhere?.[0] !== w) this.snowWhere = [w, w.proj.toLngLat(0, 0).lat];
    return this.snowWhere[1];
  }

  /** At Christmas in the north: snow lying on the roofs and the trees, and flakes falling over the picture. */
  private snow(dt: number, w: World, s: Shot): void {
    const on = snowing(this.snowLat(w));
    SNOW_COVER.value = on ? SNOW_LYING : 0;
    // the ground's white is painted with the square (`World.load`): painted again when the snow comes or goes while
    // it is played, as the roofs' does (a city guessed, its name out; midnight at the end of 26 December)
    const ground = w.model.overlay;
    if (ground.snow !== on) {
      ground.snow = on;
      w.model.repaint();
    }
    if (on && !this.snowfall) {
      this.snowfall = new Snowfall(this.small);
      this.scene.add(this.snowfall.points);
    }
    this.snowfall?.frame(dt, on && this.render, s, FOV, this.camera.aspect, this.canvas.height / 2, this.ratio);
  }

  /** The dashed edges of the tunnel you are in, while you are in it; none otherwise. */
  private showBore(w: World): void {
    // the piece of tunnel you are in, and the tunnel it is part of, straight on both ways
    let line = -1;
    if (this.under && !this.rising) {
      const [px, py] = this.pos();
      const n = w.roads.nearest(px, py, 25, 'drive', false, true);
      if (n) line = n.line;
    }
    if (this.bore && (this.bore.world !== w || !this.bore.run.includes(line))) {
      this.scene.remove(this.bore.mesh);
      this.bore.mesh.geometry.dispose();
      this.bore.mesh.material.dispose();
      this.bore = null;
    }
    if (line >= 0 && !this.bore) {
      const run = w.roads.tunnelRun(line);
      const mesh = boreEdges(w.roads, run, (x, y) => w.groundY(x, y));
      this.scene.add(mesh);
      this.bore = { world: w, run, mesh };
    }
  }

  /**
   * Other cars down in a tunnel, as shadows over the ground: the one ahead of you in there is seen, so
   * it isn't run into blind. Only those near enough to be in the picture.
   */
  private tunnelShadows(w: World): void {
    let k = 0;
    if (w.tunnels.any && !this.rising) {
      const [px, py] = this.pos();
      for (const c of this.cars) {
        if (c.gone || !c.under || c === this.car || Math.hypot(c.x - px, c.y - py) > this.viewR + 20) continue;
        let m = this.shadows[k];
        if (!m) {
          m = new Mesh(this.ghost.geometry, SHADOW_MAT);
          m.renderOrder = 19;
          this.scene.add(m);
          this.shadows.push(m);
        }
        m.visible = true;
        m.scale.set(c.spec.len, 1, c.spec.wid);
        m.position.set(c.x, w.groundY(c.x, c.y) + 0.25, -c.y);
        m.rotation.y = c.th;
        if (++k >= 12) break;
      }
    }
    for (let i = k; i < this.shadows.length; i++) this.shadows[i].visible = false;
  }

  /** One puff of smoke or spray that rises and fades; false when all of them are in the air. */
  private cloud(x: number, y: number, up: number, colour: string): boolean {
    const s = this.noSmoke ? undefined : this.smoke.find((o) => o.life <= 0);
    if (!s) return false;
    s.life = 1;
    s.mesh.visible = true;
    s.mesh.material.color.set(colour);
    s.mesh.position.set(x, this.world.groundY(x, y) + up, -y);
    return true;
  }

  /** Smoke from cars that have taken a beating. */
  private puff(dt: number): void {
    this.smokeT -= dt;
    if (this.smokeT <= 0) {
      this.smokeT = 0.09;
      const [px, py] = this.pos();
      for (const c of this.cars) {
        if (c.hp >= 35 || Math.hypot(c.x - px, c.y - py) > this.viewR) continue;
        if (!this.cloud(c.x + Math.cos(c.th) * c.a + (Math.random() - 0.5), c.y + Math.sin(c.th) * c.a + (Math.random() - 0.5), 1.4, c.hp <= 0 ? '#1c1c1c' : '#6a6a6a')) break;
      }
    }
    for (const s of this.smoke) {
      if (s.life <= 0) continue;
      s.life -= dt / 1.4;
      s.mesh.position.y += 3 * dt;
      s.mesh.scale.setScalar(1 + (1 - s.life) * 2.2);
      s.mesh.material.opacity = Math.max(0, s.life) * 0.5;
      if (s.life <= 0) s.mesh.visible = false;
    }
  }

  /** What the little map draws: you, the rings, the way there, and the police while they're after you. */
  mapView(): {
    x: number;
    y: number;
    th: number;
    pickups: Array<{ at: Pt; colour: string }>;
    drop: Pt | null;
    cops: Pt[];
    /** the player's drivers at work (`staff.ts`), each in its car's paint */
    staff: Array<{ at: Pt; colour: string }>;
    route: Pt[] | null;
    routeColour: string;
    /** the circle to search for a car, and the car once seen */
    zone: { x: number; y: number; r: number } | null;
    sought: { at: Pt; colour: string } | null;
  } {
    const [x, y] = this.pos();
    const f = this.find;
    const zone = f && this.findStage === 'search' ? (([zx, zy]) => ({ x: zx, y: zy, r: f.r }))(this.world.proj.toLocal(f.zone.lon, f.zone.lat)) : null;
    const car = this.findCar;
    const sought = f && car && !car.gone && this.findStage !== 'search' && this.car !== car ? { at: [car.x, car.y] as Pt, colour: f.colour } : null;
    return {
      x,
      y,
      // backing up, the arrowhead shows the way you are going, not the way the bonnet points
      th: this.car ? (this.car.forward < -0.5 ? this.car.th + Math.PI : this.car.th) : this.me.th,
      pickups: this.job ? [] : this.pickups.map((m) => ({ at: this.local(m), colour: this.ringNow(m) })),
      drop: this.job ? this.local(this.job.to) : this.findDrop ? this.local(this.findDrop) : null,
      zone,
      sought,
      cops: this.heat > 0 ? this.cars.filter((c) => c.driver === 'cop' && !c.gone).map((c): Pt => [c.x, c.y]) : [],
      staff: this.cars.filter((c) => c.driver === 'staff' && !c.gone).map((c) => ({ at: [c.x, c.y] as Pt, colour: c.colour })),
      route: this.routePts,
      routeColour: this.routeColour(),
    };
  }

  /**
   * How far it is by road to a goal at (x, y), `air` metres off in a straight line: known while driving, for the goal
   * the way was last worked out to (three times a second); never less than the straight line, so that the last
   * metres to a ring beside the road count down to it. Null on foot (a walk does not follow the one-way streets)
   * and where no way is known: the straight line is then all there is to show.
   */
  private byRoad(x: number, y: number, air: number): number | null {
    const at = this.routeAt;
    if (!this.car || !at || this.routeM === null || Math.hypot(at[0] - x, at[1] - y) > 25) return null;
    return Math.max(air, this.routeM);
  }

  /** Position and heading of the car on the actual camera, including the lead
   * at speed, slopes and the optional rotating view. Only the local tour uses it. */
  firstDriveCar(width: number, height: number) {
    const c = this.car;
    if (!c || c.hp <= 0 || this.sinking || !this.landed || this.director) return null;
    const v = c.mesh.position.clone();
    v.y += 1;
    const nose = v.clone().add(new Vector3(Math.cos(c.th), 0, -Math.sin(c.th))).project(this.camera);
    v.project(this.camera);
    const dx = (nose.x - v.x) * width / 2;
    const dy = (v.y - nose.y) * height / 2;
    return {
      x: (1 + v.x) * width / 2, y: (1 - v.y) * height / 2,
      heading: Math.atan2(dy, dx), length: Math.hypot(dx, dy) * c.spec.len,
    };
  }

  /** What the screen shows around the picture. */
  hud(): Hud {
    const [px, py] = this.pos();
    let target: Hud['target'] = null;
    let best: { x: number; y: number; d: number; kind: 'drop' | 'job' | 'guide' | 'bell'; colour: string } | null = null;
    if (this.bell) {
      const [x, y] = this.world.proj.toLocal(this.bell.lon, this.bell.lat);
      best = { x, y, d: Math.hypot(x - px, y - py), kind: 'bell', colour: this.bellColour() };
    } else if (this.job) {
      const [x, y] = this.local(this.job.to);
      best = { x, y, d: Math.hypot(x - px, y - py), kind: 'drop', colour: DROP };
    } else if (this.find) {
      const t = this.findTarget();
      if (t) best = { x: t.x, y: t.y, d: Math.hypot(t.x - px, t.y - py), kind: t.drop ? 'drop' : 'guide', colour: t.drop ? DROP : RING.supply };
    } else if ((this.teamTarget || this.guide) && !this.order && !this.retryFare && !this.party && this.run.over) {
      const guide = this.teamTarget ?? this.guide!;
      best = { ...guide, d: Math.hypot(guide.x - px, guide.y - py), kind: 'guide', colour: RING.home };
    } else {
      // the same package the way on the road leads to: the nearest by road
      const m = this.nearestPickup();
      if (m) {
        const [x, y] = this.local(m);
        best = { x, y, d: Math.hypot(x - px, y - py), kind: 'job', colour: this.ringNow(m) };
      }
    }
    if (best) {
      const h = this.world.half;
      const ndc = (x: number, y: number) => new Vector3(x, this.world.groundY(clamp(x, -h, h), clamp(y, -h, h)), -y).project(this.camera);
      const v = ndc(best.x, best.y);
      // in a car, where the way goes next: only a route to this same goal (it is worked out a moment apart)
      let way: [number, number] | null = null;
      const at = this.routeAt;
      if (this.car && at && Math.hypot(at[0] - best.x, at[1] - best.y) < 25) {
        const next = wayAhead(this.routePts, px, py, aheadOf(this.speed()));
        if (next) {
          const a = ndc(next[0], next[1]);
          const me = ndc(px, py);
          if (Math.hypot(a.x - me.x, a.y - me.y) > 1e-4) way = [a.x - me.x, a.y - me.y];
        }
      }
      target = { ndcX: v.x, ndcY: v.y, metres: best.d, road: this.byRoad(best.x, best.y, best.d), kind: best.kind, colour: best.colour, way };
    }
    let hint = '';
    if (!this.car) {
      const c = this.carInReach();
      if (c) hint = c.driver === 'none' ? T.hintGetIn : c.kind === 'bus' ? T.hintTakeBus : T.hintTakeCar;
      else if (this.subwayHere() >= 0) hint = T.hintSubway;
    } else if (this.car.hp <= 0) hint = 'wrecked';
    // an add-on's hint for what the press would do here comes before the game's own
    for (const say of this.hints) {
      const t = say();
      if (t) {
        hint = t;
        break;
      }
    }
    if (this.passengerIn || (this.atRecovery && this.frozen > 0)) hint = '';
    return {
      cash: this.cash,
      heat: Math.ceil(this.heat),
      soft: this.soft,
      pursuit: this.pursuit,
      health: Math.max(0, this.me.hp),
      carHp: this.car ? this.car.hp : null,
      kmh: this.speed() * 3.6,
      job: this.job ? { left: this.job.left, metres: this.job.metres, road: this.byRoad(...this.local(this.job.to), this.job.metres), pay: this.job.pay, kind: this.job.kind, party: !!this.job.party, care: !!this.job.care, cargo: this.job.gift ? T.giftName[this.job.gift] : this.job.cargo?.what ?? null, gem: this.job.gem ? { ...this.job.gem } : null } : null,
      hint,
      target,
      delivered: this.delivered,
      // the pay over each package's ring, high enough to clear the arrow on it, while no job is on board and the ring is in the picture
      tags: this.job
        ? []
        : this.pickups.flatMap((m): Hud['tags'] => {
            if (!m.plan) return [];
            const [x, y] = this.local(m);
            const v = new Vector3(x, this.world.groundY(clamp(x, -this.world.half, this.world.half), clamp(y, -this.world.half, this.world.half)) + 14, -y).project(this.camera);
            if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.9 || v.z > 1) return [];
            return [{ pay: m.plan.pay, ndcX: v.x, ndcY: v.y, colour: this.ringNow(m) }];
          }),
      sights: this.world.sights.flatMap((s): Hud['sights'] => {
        const v = new Vector3(s.x, this.world.groundY(s.x, s.y) + 12, -s.y).project(this.camera);
        if (Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.82) return [{ name: s.name, ndcX: v.x, ndcY: v.y, metres: null }];
        // close by but out of the picture: its name at the edge, on the side it lies
        const [mx, my] = this.pos();
        const d = Math.hypot(s.x - mx, s.y - my);
        if (d > 320) return [];
        const over = Math.max(Math.abs(v.x) / 0.8, Math.abs(v.y) / 0.72);
        return [{ name: s.name, ndcX: v.x / over, ndcY: v.y / over, metres: d }];
      }),
      run: this.run.over ? null : { n: this.run.done + 1, of: this.run.of, score: this.run.score },
      find: this.findHud(),
      skill: { total: this.skill.save.total, combo: this.skill.combo, pending: this.skill.pending, drifting: this.skill.driftS > 0.3 },
    };
  }

  // ------------------------------------------------------------------ driving feel

  /** A direction on the screen (keys on foot, the stick) as a direction on the map, the view being turned by `yaw`. */
  private turned(input: Input): Input {
    if (Math.abs(this.yaw - Math.PI / 2) < 1e-4) return input;
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    return { ...input, moveX: input.moveY * c + input.moveX * s, moveY: input.moveY * s - input.moveX * c };
  }

  /** Where a place on the map is on the screen (-1 … 1 each way). */
  onScreen(x: number, y: number, up = 0): [number, number] {
    const v = new Vector3(x, this.world.groundY(clamp(x, -this.world.half, this.world.half), clamp(y, -this.world.half, this.world.half)) + up, -y).project(this.camera);
    return [v.x, v.y];
  }

  /** Feeds the driving skill: the car you drive and the moving traffic around it. */
  private drivingSkill(dt: number): void {
    const c = this.car;
    const down = !!c && (c.hp <= 0 || !!this.sinking);
    const crash = down && !this.skillDown;
    this.skillDown = down;
    const me = c && !this.auto && (!down || crash) ? c : null;
    const others: Array<[object, Car]> = [];
    if (me) for (const o of this.cars) if (o !== me && !o.gone && o.hp > 0 && (o.driver === 'ai' || o.driver === 'cop') && o.speed > 1.5 && Math.abs(o.x - me.x) < 20 && Math.abs(o.y - me.y) < 20) others.push([o, o]);
    this.skill.step(
      dt,
      me,
      others,
      (e) => {
        // a gem's mission counts the near misses done in that car
        const g = this.job?.gem;
        if (g?.what === 'near' && e.kind === 'move' && e.move === 'near' && c === this.job?.care && g.got < g.need) {
          g.got++;
          this.careSlow = false;
        }
        this.onSkill(e, c ? this.onScreen(c.x, c.y, 2) : null);
      },
      crash,
    );
  }

  /** Driving skill that comes on its own (`SkillTracker.bonus`): from the car you drive, or from you on foot. */
  skillBonus(what: Bonus, times = 1): void {
    const [x, y] = this.pos();
    this.skill.bonus(what, (e) => this.onSkill(e, this.onScreen(x, y, 2)), times);
  }

  /** A delivery at the ring at (x, y): a burst of colour, the pay floating up, and after a run's last a slow moment. */
  private arrived(x: number, y: number, pay: string, last: boolean): void {
    const colours = ['#ffd400', '#fff3a6', '#5fd08a', '#ffffff'];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 2 + Math.random() * 3;
      if (!this.cloud(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.6 + Math.random() * 2.5, colours[i % colours.length])) break;
    }
    this.onPop(pay, this.onScreen(x, y, 3));
    if (last) this.slowT = SLOW_S;
  }

  /** The tyre marks go: a new place, or the next square (whose metres are counted from elsewhere). */
  private clearSkids(): void {
    for (const s of this.skids) {
      s.life = 0;
      s.mesh.visible = false;
    }
    this.skidFrom = null;
  }

  /** Tyre marks where the car you drive slides, left on the road for a while: one strip from each rear wheel's last mark. */
  private skidMarks(dt: number): void {
    const c = this.car;
    const sliding = !!c && c.hp > 0 && !this.sinking && c.speed > 6 && (slipOf(c) > 0.3 || (c.controls.handbrake && c.speed > 7));
    if (!c || !sliding) this.skidFrom = null;
    else {
      const fx = Math.cos(c.th);
      const fy = Math.sin(c.th);
      const back = c.spec.len / 2 - 0.85;
      const side = c.spec.wid / 2 - 0.15;
      const now: Array<[number, number]> = [-1, 1].map((z) => [c.x - fx * back + fy * side * z, c.y - fy * back - fx * side * z]);
      const from = this.skidFrom ?? now;
      if (!this.skidFrom || Math.hypot(now[0][0] - from[0][0], now[0][1] - from[0][1]) > 0.5) {
        for (let i = 0; i < 2; i++) {
          const [x0, y0] = from[i];
          const [x1, y1] = now[i];
          const len = Math.min(4, Math.hypot(x1 - x0, y1 - y0));
          const x = (x0 + x1) / 2;
          const y = (y0 + y1) / 2;
          const s = this.skids[this.skidNext];
          this.skidNext = (this.skidNext + 1) % this.skids.length;
          s.life = 1;
          s.mesh.visible = true;
          s.mesh.scale.set(Math.max(0.4, len + 0.15), 1, 1);
          s.mesh.position.set(x, this.world.groundY(x, y) + 0.1, -y);
          s.mesh.rotation.y = len > 0.05 ? Math.atan2(y1 - y0, x1 - x0) : c.th;
        }
        this.skidFrom = now;
      }
    }
    for (const s of this.skids) {
      if (s.life <= 0) continue;
      s.life -= dt / SKID_S;
      s.mesh.material.opacity = Math.max(0, s.life) * 0.45;
      if (s.life <= 0) s.mesh.visible = false;
    }
  }
}
