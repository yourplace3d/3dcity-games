/**
 * The haulage opening: its rules, with no screen in them. Built as a trial behind `?try=haulage`; the game's
 * opening since 24 December 2026, on with no word in the address (`openingTrial.ts`; `?try=classic` on a preview
 * or the dev server turns it off). The screen is `openingUi.ts`, the plan `docs/opening-build.md`. Where this
 * file and its neighbours say "the trial" and "the switch", they mean the opening and whether it is on.
 *
 * The owner, 23 December 2026: the player inherits an uncle's small haulage company ("Just use the word
 * uncle"): a flat, an old delivery van, a tenant, Otto. Five drives: to the lawyer, to the bank, the van home,
 * one delivery, to the pump. The loan is a gag: "it s just a gag at this point so it must not necessarily be
 * accounted".
 *
 * What the opening remembers is one record in one browser key, read and written only with the switch on. The
 * key's name is outside `3da-` on purpose: every `3da-` key is gathered into a game saved online and replaced
 * when one is loaded (`cloud.ts`), and saves stay as they are.
 *
 * The amounts and the bands of the ways are numbers of the plan, to tune from play: none is the owner's.
 */
import type { LngLat } from '../geo/projection';
import { onAlong, wayToFace } from './firstDelivery';
import type { Pt } from '../geo/polygon';
import type { RoadNet } from './roads';
import { orderPay } from './depot';
import { WAGE } from './staff';

export const KEY = 'haulage-opening';
/**
 * the minus on the cash after the bank ($): shown, never taken. $750 is the other sessions' number (an assumed
 * debt in Codex's simulation, drawn in the Home page the owner accepted), not the owner's own
 */
export const DEBT = 750;
/**
 * today's rent, which Otto hands over at the gate ($): what the game's own rule gives a first $900 flat
 * (`homes.ts`), and the sum in the Home page the owner accepted; not a number the owner named
 */
export const OTTO_RENT = 72;
/**
 * what the delivery Otto takes after a yes brings the player ($), once, paid as he reports at home (the closing
 * card, `openingUi.ts`), not at the yes: the player's share (60%, `staff.ts`
 * `WAGE`) of a 0.6 km order's base pay ($160), as the tutorial session calculated it. It is more than the rent
 * given up. The owner, 23 December 2026: "Otto can make an amount of deliveries per day. One alone is worth the
 * rent". How many a day he drives after the opening (five at first, ten at most) is not built.
 */
export const OTTO_BRINGS = 96;
/** what the one delivery pays ($), before the time left over that any delivery pays on top */
export const DELIVERY_PAY = 120;
/** the van's condition after it breaks down: under 35 a car is slow and smokes (`cars.ts`) */
export const LIMP_HP = 33;
/**
 * The one delivery's clock does not run out: it is the game's own, and holds at this many seconds (s). A long
 * clock set at the start would have paid for itself, $2 for every second left over: with 240 s the delivery
 * paid the most a job can ($300) instead of its own pay and a little on top.
 */
export const DELIVERY_HOLD = 20;
/**
 * After a delivery of the opening's is at its door, the opening's next card waits this long (s): the game's own
 * "Delivered +$X" (the line at the top, the sum at the ring, the sound, the cash) is seen first. Until 23
 * December the customer's card came up in the same frame and hid all of it. 1.5 s until the owner drove it that
 * evening ("the feeling a job is done either is not strong enough emphasized or it just didn't t happen"): a
 * card hides the line at the top, so 1.5 s was all of it; 3 s is nearly the whole of that line's own time.
 */
export const FEEDBACK_S = 3;
/** the names of the opening's orders (`Game.startOrder`): Otto's one delivery, and the one driven after his offer */
export const ORDER = 'opening';
export const ORDER_MORE = 'opening-more';
/** nearer the pump than this (m) the way is led so that the pump's own screen answers (`openingUi.ts`) */
export const PUMP_NEAR_M = 45;
/** a place is reached this near it (m), slower than this (m/s) */
export const ARRIVE_M = 12;
export const ARRIVE_SPEED = 1.2;
/** places are laid out this far inside the square (m): the square is held while the way leads to one */
export const EDGE_M = 200;

/**
 * What the player is on the way to. `gate`: Otto's cards at home. `shared`: after a yes, the delivery the player
 * drives of Otto's two. `back`: the way home after it, where Otto's closing card ends the opening (`done`).
 */
export const STAGES = ['lawyer', 'bank', 'home', 'gate', 'delivery', 'pump', 'offer', 'shared', 'back', 'done'] as const;
export type Stage = (typeof STAGES)[number];

export type Place = LngLat & { made?: true };
export interface Places {
  lawyer: LngLat;
  /** `made`: no bank of the map there */
  bank: Place;
  home: LngLat;
  customer: LngLat;
  /** `made`: no pump of the map there */
  pump: Place;
}
export const PLACES = ['lawyer', 'bank', 'home', 'customer', 'pump'] as const;

export interface OpeningRecord {
  v: 1;
  stage: Stage;
  /** places on the earth; null until a first visit laid them out */
  places: Places | null;
  /** the minus is showing */
  debt: boolean;
  /** today's rent was handed over */
  rent: boolean;
  /** the free repair was had */
  free: boolean;
  /** how often Otto's offer was turned down: the one thing a no changes */
  asks: number;
  /** Otto was said yes to */
  otto: boolean;
  /** his first delivery's share was paid (`OTTO_BRINGS`), at home, once; absent in a record kept before it existed */
  brought?: boolean;
  /** what the opening's own deliveries paid the player so far ($), summed as each is paid; absent before it existed */
  earned?: number;
  /** active seconds in the opening so far, over reloads: for the time to the home */
  s: number;
  /** the orders at Home (the first visit to Home and the loop after it); absent until that first visit */
  board?: Board;
  /**
   * Home was closed at the home once: the first visit is over. Absent before. A record that finished the opening
   * before Home existed (`done`, `brought`, no `board`) has it not, and so still gets its first visit
   */
  visited?: boolean;
  /**
   * The benchmark's count (`linkCount.ts`, `OPENING_BENCH`): what this opening has sent of it. Absent: nothing
   * yet; `below`: "belowcash", and one more word may follow; `done`: nothing more. Here, in the opening's own
   * record, so that an opening begun anew ("Start fresh", `clearRecord`) counts anew, and so that it travels with
   * a game saved online as the record does. Never sent. Absent in a record kept before it existed
   */
  bench?: 'below' | 'done';
  /** a list that is judged for the benchmark is finished and not yet paid for whole (`benchDue`, `benchPaid`) */
  benchDue?: true;
  /**
   * Otto's line about the taxi was used up at Home, once a game (`taxiDue`, `taxiSpent`). A field of its own because
   * "once" cannot be read off anything else the record holds. Absent before; absent in a record kept before it existed
   */
  taxi?: true;
}

export const fresh = (): OpeningRecord => ({ v: 1, stage: 'lawyer', places: null, debt: false, rent: false, free: false, asks: 0, otto: false, s: 0 });

const isPlace = (p: unknown): p is LngLat =>
  !!p && typeof p === 'object' && Number.isFinite((p as LngLat).lon) && Number.isFinite((p as LngLat).lat);

/** The record a kept text holds; a fresh one for anything that cannot be read. */
export function readRecord(raw: string | null): OpeningRecord {
  if (!raw) return fresh();
  try {
    const r = JSON.parse(raw) as Partial<OpeningRecord> | null;
    if (!r || typeof r !== 'object' || r.v !== 1 || !STAGES.includes(r.stage as Stage)) return fresh();
    const p = r.places as Record<string, unknown> | null | undefined;
    if (p != null && !(typeof p === 'object' && PLACES.every((k) => isPlace(p[k])))) return fresh();
    const s = Number(r.s);
    const asks = Number(r.asks);
    const earned = Number(r.earned);
    return {
      v: 1, stage: r.stage as Stage, places: (p as unknown as Places | null) ?? null,
      debt: r.debt === true, rent: r.rent === true, free: r.free === true, asks: Number.isFinite(asks) && asks > 0 ? Math.floor(asks) : 0, otto: r.otto === true,
      s: Number.isFinite(s) && s > 0 ? s : 0,
      // (until 23 December `brought` was written and never read back: a page loaded again would have paid Otto's share twice)
      ...(r.brought === true ? { brought: true } : {}),
      ...(Number.isFinite(earned) && earned > 0 ? { earned } : {}),
      // a board that cannot be read is dropped alone: the list is made again at the next visit to Home
      ...(() => {
        const board = readBoard(r.board);
        return { ...(board ? { board } : {}), ...(r.visited === true ? { visited: true } : {}) };
      })(),
      // (anything else there, as in a record kept before the benchmark was counted: nothing sent yet)
      ...(r.bench === 'below' || r.bench === 'done' ? { bench: r.bench } : {}),
      ...(r.benchDue === true ? { benchDue: true } : {}),
      ...(r.taxi === true ? { taxi: true } : {}),
    };
  } catch {
    return fresh();
  }
}

export function loadRecord(): OpeningRecord {
  try {
    return readRecord(localStorage.getItem(KEY));
  } catch {
    return fresh();
  }
}

/**
 * Write the record. While Otto is out, the moment of the writing is put with his clock (`out.at`, `now`: the
 * wall clock in ms), in the record given too: from it is worked out how long the game was closed (`ottoAway`).
 */
export function storeRecord(r: OpeningRecord, now: number = Date.now()): void {
  try {
    if (r.board?.out && Number.isFinite(now)) r.board = { ...r.board, out: { ...r.board.out, at: now } };
    localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* nothing kept in this browser: the opening begins again on the next visit */
  }
}

export function clearRecord(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing was kept */
  }
}

/** From this stage on the player drives the van: the kind of car a reload starts beside. */
export const inVan = (s: Stage): boolean => s !== 'lawyer' && s !== 'bank' && s !== 'done';

/** A record beyond a fresh one: the opening was begun in this browser, or finished. */
export const begun = (r: OpeningRecord): boolean => r.places !== null || r.stage !== 'lawyer';

/**
 * The cash as the opening shows it while the uncle's debt is on it, or null for the cash as it is. A gag on
 * the screen only: nothing is taken, and nothing is reckoned ("it s just a gag at this point so it must not
 * necessarily be accounted"): the minus is the debt alone, whatever cash the browser carries. Reckoned against
 * the cash it grew with it at $1,200, the debt then: a tester's save with $1,100 read −$100, one with $1,300 read −$1,200.
 */
export function debtText(r: OpeningRecord, _cash: number, money: (n: number) => string): string | null {
  if (!r.debt || r.stage === 'done') return null;
  return '−' + money(DEBT);
}

/**
 * Otto's offer answered. After a yes he drives one of the two and the player the other (`shared`); the opening
 * ends at home after it. A no changes nothing but the number of times he was turned down (the owner, 23
 * December 2026: "the task stays same until the offer is accepted besides that nothing it is the tutorial"); he
 * asks again.
 */
export function ottoAfter(r: OpeningRecord, yes: boolean): OpeningRecord {
  return yes ? { ...r, otto: true, stage: 'shared' } : { ...r, asks: r.asks + 1 };
}

/**
 * What the delivery Otto takes after a yes pays ($): the order whose share for the player is `OTTO_BRINGS`
 * (`share`, 60%). Shown on his row of the first visit to Home; nothing else hangs on it.
 */
export const OTTO_FIRST_PAY = 160;

/**
 * Otto's offer is made at home, in Home, as one fixed step (the owner, 25 December 2026, on his card at the
 * pump: "i thought we established these actions should take place in the home s/business menu"; and on choosing
 * among marked rows: "maybe for first don t have that option anyways?"). Two orders and nothing to choose among
 * them: `given` is the one tap on Otto's card, which gives him the first and the player the second. `km`: how
 * far the player's own goes; Otto's is as much farther as it pays more (his delivery of the opening is a flag
 * and a sum, not a drive: the distance of his row is made up from the pay).
 *
 * `line`: Otto asks (`offer`; `again` after a no), or has one and says what it means (`given`: the rent stops).
 * `give`: his card's button is there. `go`: "Drive" can be pressed. A rule of the trial.
 */
export interface OfferView {
  line: 'offer' | 'again' | 'given';
  give: boolean;
  go: boolean;
  rows: Array<{ id: 'otto' | 'you'; km: number; pay: number; share: number; keeps: number; mark: 'otto' | 'you' | null }>;
}
export function offerView(r: OpeningRecord, given: boolean, km: number): OfferView {
  const far = Math.max(0, km);
  return {
    line: given ? 'given' : r.asks > 0 ? 'again' : 'offer',
    give: !given,
    go: given,
    rows: [
      { id: 'otto', km: (far * OTTO_FIRST_PAY) / DELIVERY_PAY, pay: OTTO_FIRST_PAY, share: share(OTTO_FIRST_PAY), keeps: OTTO_FIRST_PAY - share(OTTO_FIRST_PAY), mark: given ? 'otto' : null },
      { id: 'you', km: far, pay: DELIVERY_PAY, share: DELIVERY_PAY, keeps: 0, mark: given ? 'you' : null },
    ],
  };
}

/**
 * Whether the way leads home in a stage of the opening: home with the van, to the gate, to Otto's offer (from
 * the pump, and again after a delivery driven alone; not while that delivery is on: `alone`), and back after
 * the player's own of the two.
 */
export const homeStage = (stage: Stage, alone = false): boolean => stage === 'home' || stage === 'gate' || stage === 'back' || (stage === 'offer' && !alone);

/** Whether a place `metres` away is reached: stopped near it, with nothing else on the screen. */
export const arrived = (metres: number, speed: number, blocked: boolean): boolean => !blocked && metres <= ARRIVE_M && speed < ARRIVE_SPEED;

/** One candidate for a place: which it is, its ways by road (m), and whether one of them runs against a one-way street. */
export interface Cand {
  at: number;
  metres: number[];
  against: boolean;
}

/**
 * The candidate whose ways lie each in its band (m, both ends counted) and together nearest the ideal; never one
 * with a way against a one-way street. Null when none fits. Among equals, the first.
 */
export function choose(cands: Cand[], bands: Array<[number, number]>, ideal: number[]): number | null {
  let best: number | null = null;
  let off = Infinity;
  for (const c of cands) {
    if (c.against || c.metres.length < bands.length) continue;
    if (!bands.every(([a, b], i) => c.metres[i] >= a && c.metres[i] <= b)) continue;
    const d = bands.reduce((n, _, i) => n + Math.abs(c.metres[i] - ideal[i]), 0);
    if (d < off) {
      off = d;
      best = c.at;
    }
  }
  return best;
}

/** The part of a loaded square the places are laid out from. */
export interface PlacesWorld {
  roads: RoadNet;
  services: Array<{ kind: string; x: number; y: number }>;
  banks: Array<{ x: number; y: number }>;
  half: number;
  proj: { toLngLat(x: number, y: number): LngLat };
}

/** road spots tried for the lawyer, the customer and a made-up bank or pump */
const SAMPLES = 40;
/** and of those, how many have their ways by road worked out */
const WORKED = 12;
/** the bands of the ways by road (m), and what is aimed at */
const BANK: [number, number] = [350, 900];
const LAWYER: Array<[number, number]> = [[250, 500], [250, 600]];
const PUMP: [number, number] = [300, 1000];
const CUSTOMER: Array<[number, number]> = [[300, 500], [300, 600]];
/** a band that found nothing is tried once more, wider by half at each end */
const wider = (bands: Array<[number, number]>): Array<[number, number]> => bands.map(([a, b]) => [a * 0.5, b * 1.5]);

/**
 * The five places for a square, from where the visit starts (local metres), or null where the streets yield
 * none (a thin map): the home is the road spot at the start; the bank and the pump are the map's or made-up ones
 * where a way of the right length leads there, else a road spot (`made`); the lawyer and the customer are road
 * spots. Every way is by road and none against a one-way street.
 */
export function pickPlaces(world: PlacesWorld, at: { x: number; y: number }, rnd: () => number = Math.random): Places | null {
  const { roads } = world;
  const n = roads.nearest(at.x, at.y, 80, 'traffic') ?? roads.nearest(at.x, at.y, 80, 'drive');
  if (!n) return null;
  const S = roads.point(n.line, n.s);
  const inside = ([x, y]: Pt): boolean => Math.max(Math.abs(x), Math.abs(y)) <= world.half - EDGE_M;
  const beside = (list: Array<{ x: number; y: number }>): Pt[] => {
    const out: Pt[] = [];
    for (const p of list) {
      const q = roads.nearest(p.x, p.y, 150, 'traffic');
      if (q && inside([q.x, q.y])) out.push(roads.point(q.line, q.s));
    }
    return out;
  };
  const sampled: Pt[] = [];
  for (let k = 0; k < SAMPLES; k++) {
    const p = roads.randomPlace('traffic', S[0], S[1], 150, 600, rnd);
    if (!p || roads.lines[p.line].tunnel) continue;
    const q = roads.point(p.line, p.s);
    if (inside(q)) sampled.push(q);
  }
  /** the way by road from one spot to another: a field for each goal, worked out once */
  const fields = new Map<Pt, ReturnType<RoadNet['field']>>();
  const way = (from: Pt, to: Pt): { metres: number; against: boolean } | null => {
    if (!fields.has(to)) fields.set(to, roads.field(to[0], to[1]));
    const f = fields.get(to);
    return f ? roads.route(f, from[0], from[1]) : null;
  };
  /** a way from or to another spot, in a band (m), aimed at so many metres */
  interface Leg {
    other: Pt;
    way: (c: Pt) => ReturnType<typeof way>;
    band: [number, number];
    ideal: number;
  }
  const from = (other: Pt, band: [number, number], ideal: number): Leg => ({ other, way: (c) => way(other, c), band, ideal });
  const to = (other: Pt, band: [number, number], ideal: number): Leg => ({ other, way: (c) => way(c, other), band, ideal });
  /**
   * Of these spots, the one whose ways fit their bands (`wide`: the bands widened once). Only a few have their
   * ways worked out: those a straight line already rules out are left aside first.
   */
  const pick = (spots: Pt[], legs: Leg[], wide = false): Pt | null => {
    const bands = wide ? wider(legs.map((l) => l.band)) : legs.map((l) => l.band);
    const near = spots.filter((c) => legs.every((l, i) => Math.hypot(c[0] - l.other[0], c[1] - l.other[1]) <= bands[i][1])).slice(0, WORKED);
    const cands: Cand[] = [];
    near.forEach((c, at) => {
      const ways = legs.map((l) => l.way(c));
      if (ways.every((w) => w)) cands.push({ at, metres: ways.map((w) => w!.metres), against: ways.some((w) => w!.against) });
    });
    const i = choose(cands, bands, legs.map((l) => l.ideal));
    return i === null ? null : near[i];
  };
  /** the map's own places first, then road spots (`made`); the bands as they are first, then widened */
  const real = (own: Pt[], spots: Pt[], band: [number, number]): { at: Pt; made: boolean } | null => {
    for (const wide of [false, true]) {
      const mine = pick(own, [from(S, band, band[0])], wide);
      if (mine) return { at: mine, made: false };
      const spot = pick(spots, [from(S, band, 500)], wide);
      if (spot) return { at: spot, made: true };
    }
    return null;
  };

  const bank = real(beside(world.banks), sampled, BANK);
  if (!bank) return null;
  const B = bank.at;
  // the lawyer: first straight on from the parked car, never against a one-way street; else a road spot
  const on = onAlong(roads, { line: n.line, s: n.s, dir: wayToFace(roads, n.line, n.s, rnd) }, 350, rnd);
  const ahead = on ? [roads.point(on.line, on.s)].filter(inside) : [];
  const free = sampled.filter((p) => p !== B);
  const lawyers = [from(S, LAWYER[0], 400), to(B, LAWYER[1], 400)];
  const lawyer = pick(ahead, lawyers) ?? pick(free, lawyers) ?? pick(ahead, lawyers, true) ?? pick(free, lawyers, true);
  if (!lawyer) return null;

  const pump = real(beside(world.services.filter((s) => s.kind === 'fuel')), free.filter((p) => p !== lawyer), PUMP);
  if (!pump) return null;
  const P = pump.at;
  const customers = [from(S, CUSTOMER[0], 400), to(P, CUSTOMER[1], 450)];
  const others = free.filter((p) => p !== lawyer && p !== P);
  const customer = pick(others, customers) ?? pick(others, customers, true);
  if (!customer) return null;

  const earth = (p: Pt): LngLat => world.proj.toLngLat(p[0], p[1]);
  return {
    lawyer: earth(lawyer),
    bank: bank.made ? { ...earth(B), made: true } : earth(B),
    home: earth(S),
    customer: earth(customer),
    pump: pump.made ? { ...earth(P), made: true } : earth(P),
  };
}

/**
 * Where a further delivery goes (the one the player drives of Otto's two): a road spot a few hundred metres
 * from where they are, inside the square, or null where the streets yield none. Numbers of the trial.
 */
export function dropFor(world: PlacesWorld, at: { x: number; y: number }, rnd: () => number = Math.random): LngLat | null {
  const { roads } = world;
  for (let k = 0; k < 30; k++) {
    const p = roads.randomPlace('traffic', at.x, at.y, 250, 500, rnd);
    if (!p || roads.lines[p.line].tunnel) continue;
    const [x, y] = roads.point(p.line, p.s);
    if (Math.max(Math.abs(x), Math.abs(y)) <= world.half - EDGE_M) return world.proj.toLngLat(x, y);
  }
  return null;
}

// ------------------------------------------------------------------ the first visit to Home, and the loop after it
//
// The owner, 24 December 2026, after driving the preview: "This is after the split run. Really good gameplay
// until there. Now we need to either do the next run (already possible) or look into the Homebase see Otto s
// card and address tasks ... starting with maybe the one we already delegated we could use that as a set up
// example." And to the proposal built here: "Yes do it accordingly, in the trial the menu, dialogue hand t had
// the new design yet. Check if there s already something available that fits."
// Earlier, on Otto's work: "Otto can make an amount of deliveries per day. One alone is worth the rent but more
// is in question how many. I would introduce it as first only few available demand rises. Until one driver is
// not enough. I d start with five and max ten he can do".
//
// What he said yes to: the card at home becomes the first visit to Home, with two things only, Otto's card and
// the list of orders; Otto's card shows the delivery already given to him as the example; the player taps one
// order for Otto and one for themselves and drives; coming home shows the result on the same two cards; a
// "Just drive" button stays.
//
// RULES OF THE TRIAL, built so that the loop can be played, NOT decisions for the live game
// (`docs/opening-home.md`, "Trial rules invented for this plan"): one shared list both draw from; Otto drives
// while the player drives and is paid as Home is closed at home; a day is one list, not a calendar day, and
// each completed list makes the next one order longer, five to ten; the times, distances and limits below.
// Otto's share of an order is `share(pay)` and nothing caps it: today's limit on what all drivers bring in a
// day (`DAY_MAX` in `staff.ts`, $600) belongs to the staff book, which the trial does not use.

/** orders in the first day's list: "I d start with five" */
export const DEMAND_START = 5;
/** and in the longest: "max ten he can do" */
export const DEMAND_MAX = 10;
/** what Otto drives on one day at most: the same sentence of the owner's */
export const OTTO_DAY_MAX = 10;
/**
 * how far from the home an order goes (km, as the crow flies). `orderPay` gives $120 to $200 for it, so that
 * Otto's share is $72 to $120: never under the rent given up ("One alone is worth the rent"). A number of the plan
 */
export const ORDER_KM: [number, number] = [0.4, 0.9];
/** a band that yields no spot is tried once more out to this far (km): farther only, so that no order pays under the rent */
const ORDER_KM_WIDE = 1.2;
/** no two orders of a list lie nearer each other than this (m) */
const ORDER_APART_M = 80;
/**
 * HOW LONG A DELIVERY TAKES OTTO. Until 24 December 2026 it was 45 s of play, whatever the order. The owner that
 * day: "I think we should make it longer maybe, more realtime. So in the mechanics it is first almost a question
 * if you use him cause there s not so many tasks yet. The real advantage shows in the build and when more tasks
 * are available". So his time now depends on the order's distance, like a real drive: out and back along roads
 * at a town's pace, plus the loading.
 *
 * THE THREE NUMBERS ARE THIS SESSION'S GUESS FOR THE TRIAL, not the owner's and not measured on any drive:
 * the way by road is taken as the straight distance times `OTTO_ROAD`, his pace as `OTTO_KMH`, the loading and
 * unloading as `OTTO_LOAD_S`. With orders 0.4 to 0.9 km from the home (`ORDER_KM`) a delivery takes him 160 to
 * 322 s (2 min 40 s to 5 min 22 s); the widened band's 1.2 km takes 419 s (just under 7 min).
 *
 * In a page in sight it runs with the game's own clock and stands while the game is held (a card, Home, the
 * pause menu); while the page is closed or out of sight it goes on by the wall clock (`ottoAway`). Nothing is
 * paid until Home is closed at the home. A rule of the trial, not a decision.
 */
/** a way by road for each metre as the crow flies: this session's guess for the trial */
export const OTTO_ROAD = 1.35;
/** Otto's pace on the road (km/h): this session's guess for the trial */
export const OTTO_KMH = 30;
/** loading at the yard and unloading at the door, together (s): this session's guess for the trial */
export const OTTO_LOAD_S = 30;
/** Active seconds a delivery `km` from the home (as the crow flies) takes Otto: there and back by road, and the loading. */
export const ottoTripS = (km: number): number => Math.round(((Math.max(0, km) * 2 * OTTO_ROAD) / OTTO_KMH) * 3600 + OTTO_LOAD_S);
/** The whole minutes Home names for so many seconds left of his delivery: rounded up, and never under one ("about 1 min"). */
export const minutesLeft = (seconds: number): number => Math.max(1, Math.ceil(seconds / 60));
/** this near the home (m), Home hands out orders and settles; farther off it can only be read */
export const HOME_NEAR_M = 30;
/** this far from the home (m), Home is armed to open by itself again when the player stops there */
export const HOME_AWAY_M = 40;
/** the names of the list's orders begin so (`Game.startOrder`): 'opening-d<day>-<n>' */
export const ORDER_LIST = 'opening-d';

/** one order of the day's list */
export interface BoardOrder {
  /** 'opening-d<day>-<n>', the name given to `Game.startOrder` */
  id: string;
  /** where it goes, on the earth */
  drop: LngLat;
  /** from the home, as the crow flies */
  km: number;
  /** `orderPay(km)`, $: what the row shows, before what any delivery pays on top */
  pay: number;
  at: 'open' | 'mine' | 'otto' | 'done';
  /** who delivered it, once done */
  by?: 'me' | 'otto';
}
export interface Board {
  /** 1, 2, ...: the number of the list. A day of the trial is one list, not a calendar day */
  day: number;
  /** orders asked for in this day's list, `DEMAND_START` to `DEMAND_MAX` (thin streets may yield fewer) */
  demand: number;
  orders: BoardOrder[];
  /**
   * Otto is out on this order; seconds left, of `ottoTripS` of its distance. `at`: the wall clock (ms) as the
   * record was last written with him out, put there by `storeRecord`; a record from before 24 December has none
   */
  out?: { id: string; left: number; at?: number };
  /** Otto's finished deliveries not yet paid at Home */
  owed: { n: number; sum: number };
  /** the player's deliveries from the list since Home was last closed at home */
  own: { n: number; sum: number };
  /** orders given to Otto on this day */
  ottoDay: number;
  /** what his finished ones brought the player on this day ($), for his card */
  ottoSum: number;
}

const count = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
const tally = (v: unknown): { n: number; sum: number } | null => {
  const t = v as { n?: unknown; sum?: unknown } | null;
  if (!t || typeof t !== 'object') return null;
  const n = count(t.n);
  const sum = count(t.sum);
  return n === null || sum === null ? null : { n: Math.floor(n), sum };
};

/**
 * The board a kept record holds, or null for one that cannot be read in any part (it is then made again at the
 * next visit; the rest of the record stands). An order read as the player's (`mine`) is open again: the game
 * keeps no order over a page loaded again.
 */
export function readBoard(raw: unknown): Board | null {
  const b = raw as Partial<Board> | null | undefined;
  if (!b || typeof b !== 'object' || !Array.isArray(b.orders)) return null;
  const day = count(b.day);
  const demand = count(b.demand);
  const owed = tally(b.owed);
  const own = tally(b.own);
  const ottoDay = count(b.ottoDay);
  const ottoSum = count(b.ottoSum);
  if (day === null || day < 1 || demand === null || demand < 1 || demand > DEMAND_MAX || !owed || !own || ottoDay === null || ottoSum === null) return null;
  if (b.orders.length > DEMAND_MAX) return null;
  const orders: BoardOrder[] = [];
  const ids = new Set<string>();
  for (const o of b.orders as Array<Partial<BoardOrder> | null>) {
    if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !o.id.startsWith(ORDER_LIST) || ids.has(o.id) || !isPlace(o.drop)) return null;
    const km = count(o.km);
    const pay = count(o.pay);
    if (km === null || pay === null || !['open', 'mine', 'otto', 'done'].includes(o.at as string)) return null;
    if (o.at === 'done' && o.by !== 'me' && o.by !== 'otto') return null;
    ids.add(o.id);
    orders.push({
      id: o.id, drop: { lon: o.drop.lon, lat: o.drop.lat }, km, pay, at: o.at === 'mine' ? 'open' : (o.at as BoardOrder['at']),
      ...(o.at === 'done' ? { by: o.by } : {}),
    });
  }
  // Otto is out on exactly the order that is his, or on none
  const his = orders.filter((o) => o.at === 'otto');
  const out = b.out as { id?: unknown; left?: unknown; at?: unknown } | undefined;
  if (his.length > 1) return null;
  if (his.length === 1) {
    const left = out && typeof out === 'object' ? count(out.left) : null;
    if (!out || out.id !== his[0].id || left === null) return null;
    const at = count(out.at);
    return { day: Math.floor(day), demand: Math.floor(demand), orders, out: { id: his[0].id, left: Math.min(left, ottoTripS(his[0].km)), ...(at === null ? {} : { at }) }, owed, own, ottoDay: Math.floor(ottoDay), ottoSum };
  }
  if (out != null) return null;
  return { day: Math.floor(day), demand: Math.floor(demand), orders, owed, own, ottoDay: Math.floor(ottoDay), ottoSum };
}

/** What a delivery of Otto's brings the player ($): the 60% a driver's delivery leaves (`staff.ts`, `WAGE`). $160 gives the $96 of `OTTO_BRINGS`. */
export const share = (pay: number): number => Math.round(pay * (1 - WAGE));

/**
 * A day's list: up to `n` road spots around the home (local metres), each `ORDER_KM` away as the crow flies,
 * inside the square less `EDGE_M`, not in a tunnel, no two nearer each other than 80 m. As long as the streets
 * yield: fewer, or none, in a thin map. The pay is the depot's by distance (`orderPay`).
 */
export function makeOrders(world: PlacesWorld, home: { x: number; y: number }, day: number, n: number, rnd: () => number = Math.random): BoardOrder[] {
  const { roads } = world;
  const spots: Array<{ x: number; y: number; km: number }> = [];
  const find = (min: number, max: number): boolean => {
    for (let k = 0; k < 30; k++) {
      const p = roads.randomPlace('traffic', home.x, home.y, min * 1000, max * 1000, rnd);
      if (!p || roads.lines[p.line].tunnel) continue;
      const [x, y] = roads.point(p.line, p.s);
      const km = Math.round(Math.hypot(x - home.x, y - home.y)) / 1000;
      if (km < min || km > max || Math.max(Math.abs(x), Math.abs(y)) > world.half - EDGE_M) continue;
      if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < ORDER_APART_M)) continue;
      spots.push({ x, y, km });
      return true;
    }
    return false;
  };
  for (let i = 0; i < Math.min(n, DEMAND_MAX); i++) if (!find(ORDER_KM[0], ORDER_KM[1])) find(ORDER_KM[0], ORDER_KM_WIDE);
  return spots.map((s, i) => ({ id: `${ORDER_LIST}${day}-${i + 1}`, drop: world.proj.toLngLat(s.x, s.y), km: s.km, pay: orderPay(s.km), at: 'open' as const }));
}

/** The first day's board, with these orders. */
export const firstBoard = (orders: BoardOrder[]): Board => ({ day: 1, demand: DEMAND_START, orders, owed: { n: 0, sum: 0 }, own: { n: 0, sum: 0 }, ottoDay: 0, ottoSum: 0 });

/** Whether Otto can be given an order now: not while he is out, and not more than `OTTO_DAY_MAX` on a day. */
export const ottoFree = (b: Board): boolean => !b.out && b.ottoDay < OTTO_DAY_MAX;

/**
 * The board after "Drive" or "Send Otto": one order for Otto (or null), one for the player (or null). Anything
 * that cannot be is refused and the board comes back as it was: an order that is not open, the same order for
 * both, a second order for Otto while he is out, an eleventh for him on a day, a second for the player.
 */
export function assign(b: Board, ottoId: string | null, myId: string | null): Board {
  // (what is refused is refused whole: `stepOf` and `tap` never mark what cannot be, so a refusal here is a fault kept harmless)
  const open = (id: string | null): boolean => id === null || b.orders.some((o) => o.id === id && o.at === 'open');
  if ((ottoId === null && myId === null) || !open(ottoId) || !open(myId) || (ottoId !== null && ottoId === myId)) return b;
  if (ottoId !== null && !ottoFree(b)) return b;
  if (myId !== null && b.orders.some((o) => o.at === 'mine')) return b;
  const his = b.orders.find((o) => o.id === ottoId);
  return {
    ...b,
    orders: b.orders.map((o) => (o.id === ottoId ? { ...o, at: 'otto' as const } : o.id === myId ? { ...o, at: 'mine' as const } : o)),
    // (his time is the order's own: a real drive there and back, `ottoTripS`)
    ...(his ? { out: { id: his.id, left: ottoTripS(his.km) }, ottoDay: b.ottoDay + 1 } : {}),
  };
}

/**
 * Otto's trip goes on while the game is closed. The owner, 24 December 2026, asked "Let his trip go on while
 * the game is closed, paid when you come back": "Yes". (Most visits are under five minutes, so with a clock
 * that stood across a closed page a visit shorter than his order would have paid his rent for nothing.) A rule
 * of the trial.
 *
 * `now`: the wall clock (ms). The time since the record was last written with him out (`out.at`) is taken off
 * his delivery; at its end it is done by him and owed, once, as in `ottoTick`, and paid at Home as ever. A
 * clock set back counts nothing (never negative), and one set far forward no more than what was left of his
 * one delivery. A record without the moment (one from before this rule) counts nothing. The moment is then
 * `now`, so that the same time away is not counted twice.
 */
export function ottoAway(b: Board, now: number): Board {
  if (!b.out) return b;
  const at = b.out.at;
  const away = at === undefined || !Number.isFinite(now) ? 0 : (now - at) / 1000;
  const on = away > 0 ? ottoTick(b, Math.min(away, b.out.left)) : b;
  return on.out && Number.isFinite(now) ? { ...on, out: { ...on.out, at: now } } : on;
}

/** `dt` seconds on: Otto's delivery runs down; at zero it is done by him and its share is owed, once. Nothing is paid here. */
export function ottoTick(b: Board, dt: number): Board {
  if (!b.out || !(dt > 0)) return b;
  const left = b.out.left - dt;
  if (left > 0) return { ...b, out: { ...b.out, left } };
  const { out, ...rest } = b;
  const o = b.orders.find((x) => x.id === out.id && x.at === 'otto');
  if (!o) return rest;
  const sum = share(o.pay);
  return {
    ...rest,
    orders: b.orders.map((x) => (x === o ? { ...x, at: 'done' as const, by: 'otto' as const } : x)),
    owed: { n: b.owed.n + 1, sum: b.owed.sum + sum },
    ottoSum: b.ottoSum + sum,
  };
}

/** The player's order of the list is at its door and the game paid `cash` for it. */
export function mineDelivered(b: Board, id: string, cash: number): Board {
  if (!b.orders.some((o) => o.id === id && o.at === 'mine')) return b;
  return { ...b, orders: b.orders.map((o) => (o.id === id ? { ...o, at: 'done' as const, by: 'me' as const } : o)), own: { n: b.own.n + 1, sum: b.own.sum + Math.max(0, cash) } };
}

/** The player's order was lost (too late, put down, wrecked): it is open again, and nothing else happens. */
export function mineLost(b: Board, id: string): Board {
  if (!b.orders.some((o) => o.id === id && o.at === 'mine')) return b;
  return { ...b, orders: b.orders.map((o) => (o.id === id ? { ...o, at: 'open' as const } : o)) };
}

/**
 * Home is closed at home: what Otto has to report is paid, once. The record after it (`brought` and `visited`
 * set, `owed` and `own` emptied) and the sum to pay: his first delivery's share (`OTTO_BRINGS`) where it was not
 * paid yet and he was said yes to (a record of an older build can be `done` with neither), and what his
 * finished orders of the list brought.
 */
export function settle(r: OpeningRecord): { record: OpeningRecord; pay: number } {
  const pay = (r.brought || !r.otto ? 0 : OTTO_BRINGS) + (r.board?.owed.sum ?? 0);
  return {
    pay,
    record: { ...r, brought: true, visited: true, ...(r.board ? { board: { ...r.board, owed: { n: 0, sum: 0 }, own: { n: 0, sum: 0 } } } : {}) },
  };
}

/**
 * How much of the delivery he is out on Otto has behind him, 0 to 1 (0 where he is not out): what is left of it
 * against the whole trip of its order (`ottoTripS`). For the bar on his card in Home (the owner, 25 December
 * 2026: "you can see a progress bar in home menu?"). His clock is the game's while the page is in sight and
 * the wall clock while it is not (`ottoAway`), and the bar follows both.
 */
export function ottoPart(b: Board | undefined): number {
  if (!b?.out) return 0;
  const o = b.orders.find((x) => x.id === b.out!.id);
  const whole = o ? ottoTripS(o.km) : 0;
  if (!(whole > 0)) return 0;
  return Math.max(0, Math.min(1, 1 - b.out.left / whole));
}

/**
 * Otto's line "Boss, let me take care of business. You've got more important things to do." with its button
 * "Drive a taxi" is due: Home shows him out (`line`), the player has nothing on board (`idle`), and the offer
 * was not used up in this game yet (the record's `taxi`, `taxiSpent`). An offer, once a game; nothing of the
 * taxi's pay or rules hangs on it, and it says nothing of the sums.
 */
export const taxiDue = (r: OpeningRecord, line: HomeView['otto']['line'], idle: boolean): boolean => !r.taxi && r.stage === 'done' && line === 'out' && idle;

/**
 * Whether the visit that showed the taxi's line used the offer up, by how Home was closed: by its button
 * (`tapped`) only if a fare really began (`started`: the game finds none in an empty town, and says so in its own
 * words); by any other button it is used up, the player read it and chose something else. Until 25 December it
 * was used up the moment it was shown, so a tap that found no passenger lost it for good.
 */
export const taxiSpent = (tapped: boolean, started: boolean): boolean => !tapped || started;

/**
 * The opening is behind the player (`begun`, not `running`) and nothing of a friend's or a guessed city is on
 * (`guest`): the street's "Taxi" button is theirs, as it is everyone's in the game without the opening.
 */
export const afterOpening = (begun: boolean, running: boolean, guest: boolean): boolean => begun && !running && !guest;

/**
 * OTTO IS BACK WITH SOMETHING TO REPORT: how many of his deliveries are finished and not yet paid at Home. The
 * owner, 25 December 2026, after his first delivery of the list was done: "At this point the game told me Otto is
 * back from the first delivery but to me it seems nothing s going on"; and to the proposal of a task line, a
 * button in the pause menu and the Home button's badge: "Yes build the task box, menu button and badge".
 *
 * It is exactly what `settle` pays as Home is closed at the home: his finished orders of the list (`owed`, written
 * at the moment his delivery ends, by the game's clock in `ottoTick` and by the wall clock in `ottoAway`), and his
 * delivery of the opening where a record finished the opening without it being paid (an older build's). Nothing
 * before the opening is done: its last drive home has its own task ("Otto is waiting").
 */
export const ottoToReport = (r: OpeningRecord): number => (r.stage !== 'done' ? 0 : (r.board?.owed.n ?? 0) + (r.otto && !r.brought ? 1 : 0));
/** Whether he has anything to report: the one question the task line, the pause menu's button and the Home button's badge ask. */
export const ottoReports = (r: OpeningRecord): boolean => ottoToReport(r) > 0;

/**
 * What of it is shown where, as plain data. `badge`: the number on the Home button, on the road and at home
 * alike. `lead`: the task line "Drive home: Otto has news" and the pause menu's line and button "Drive home",
 * which ask for nothing and hold nothing: only while the player has nothing of their own on (`idle`: no job, no
 * order, no run of three, nothing else the game leads to), is away from the home (`atHome`: within
 * `HOME_NEAR_M`), and Home is not up (`homeOpen`). A job begun takes the line away for as long as it lasts.
 */
export function reportShown(r: OpeningRecord, at: { idle: boolean; atHome: boolean; homeOpen: boolean }): { badge: number; lead: boolean } {
  const badge = ottoToReport(r);
  return { badge, lead: badge > 0 && at.idle && !at.atHome && !at.homeOpen };
}

/**
 * THE BEAT BEFORE THE WAY LEADS HOME. The owner, 25 December 2026, to "the arrow and the task disagree": "Arrow
 * could lead home after some time let s say a few seconds felt like free driving no mission then it pos up. Must
 * keep the tension like in the original so maybe some message pops up in the aftermath to stretch time?"
 *
 * So, once Otto has something to report (`reportShown`): first nothing, for `REPORT_BEAT_S` seconds of the game's
 * time with nothing of the player's own on; then Otto's line comes up on the road, once (no card, the game is
 * not held); `REPORT_SAY_S` seconds later the task line shows and the way leads home, and stays so until Home has
 * reported. The badge and the pause menu's line and button are there from the first moment.
 *
 * BOTH NUMBERS ARE THIS SESSION'S READING OF "a few seconds" FOR THE TRIAL, not the owner's and not played.
 */
export const REPORT_BEAT_S = 6;
export const REPORT_SAY_S = 4;
/** where the beat stands: seconds counted, Otto's line said, the way leads. Kept in memory only (a page loaded again begins it again) */
export interface ReportCue {
  t: number;
  said: boolean;
  led: boolean;
}
export const noCue = (): ReportCue => ({ t: 0, said: false, led: false });
/**
 * `dt` seconds of the game's time on. `due`: Otto has something to report (`ottoReports`). `free`: the line may
 * lead now (`reportShown().lead`: nothing of the player's own on, away from the home, Home not up) and no card is
 * up. `skip`: the player asked for it (the Home button, "Drive home" in the menu, "Show the way home"), or the
 * way leads home already: no wait, and no line of Otto's afterwards.
 *
 * Returns the cue after it, whether Otto's line is to be said NOW (once for each report), and whether the task
 * line and the way lead home now. While something of the player's own is on, nothing leads; before his line the
 * count begins again after it (the beat is free driving, unbroken), after his line it waits; once the way has
 * led, it leads again the moment the player is free, with no second beat and no second line. With nothing to
 * report any more (Home has reported) all of it is forgotten.
 */
export function reportStep(c: ReportCue, dt: number, at: { due: boolean; free: boolean; skip?: boolean }): { cue: ReportCue; say: boolean; lead: boolean } {
  if (!at.due) return { cue: c.t || c.said || c.led ? noCue() : c, say: false, lead: false };
  if (c.led) return { cue: c, say: false, lead: at.free };
  if (at.skip) return { cue: { ...c, said: true, led: true }, say: false, lead: at.free };
  if (!at.free) return { cue: c.said || !c.t ? c : { ...c, t: 0 }, say: false, lead: false };
  const t = c.t + Math.max(0, dt);
  const say = !c.said && t >= REPORT_BEAT_S;
  const led = t >= REPORT_BEAT_S + REPORT_SAY_S;
  return { cue: { t, said: c.said || say, led }, say, lead: led };
}

/** Every order of the day's list is delivered, whoever drove it (a list of none is no day made). */
export const dayOver = (b: Board): boolean => b.orders.length > 0 && b.orders.every((o) => o.at === 'done');

/**
 * The length of the list that this change of the board completed (its last order delivered, by the player or by
 * Otto), or null where it completed none: what is counted as a list finished (`linkCount.ts`, `countOpeningList`).
 */
export const listDone = (was: Board, now: Board): number | null => (!dayOver(was) && dayOver(now) ? now.orders.length : null);

/**
 * THE BENCHMARK'S MOMENT (`linkCount.ts`, `OPENING_BENCH`; the owner, 24 December 2026: "Yes approved, pass it to
 * the builder"). $1,500 and driving level 2 are benchmarks for research only: no price and no rule hangs on them.
 *
 * A list of `orders` orders of day `day` was just completed (`listDone`): the record with the list marked as one
 * to judge once it is paid for (`benchDue`), or as it was. Judged are the first day's list, where it had its five
 * orders, and, for an opening that sent "belowcash", every later list until one sends the second word. An opening
 * whose first list completed is not that one (streets that yielded fewer than five, or a record kept before this
 * was counted and already past its first day) sends none of the three: `done`.
 */
export function benchDue(r: OpeningRecord, day: number, orders: number): OpeningRecord {
  if (r.bench === 'done' || r.benchDue) return r;
  if (r.bench === 'below') return { ...r, benchDue: true };
  return day === 1 && orders >= DEMAND_START ? { ...r, benchDue: true } : { ...r, bench: 'done' };
}

/**
 * The list to judge is paid for whole: nothing of Otto's is owed any more. The player's own deliveries are paid
 * by the game at the door; Otto's are paid as Home is closed at the home (`settle`). So where the player drove the
 * last order and Otto is owed nothing, that is the moment of the delivery; in every other case it is the closing
 * of Home at the home that pays his share, which is always the case where Otto drove the last order.
 */
export const benchPaid = (r: OpeningRecord): boolean => r.benchDue === true && !!r.board && r.board.owed.n === 0 && r.board.owed.sum === 0;

/** The next day: one more order asked for, up to `DEMAND_MAX`; Otto's tally of the day begins again; what is owed and the player's own are carried. */
export const demandAfter = (demand: number): number => Math.min(DEMAND_MAX, demand + 1);
export function nextDay(b: Board, orders: BoardOrder[]): Board {
  const { out: _out, ...rest } = b;
  return { ...rest, day: b.day + 1, demand: demandAfter(b.demand), orders, ottoDay: 0, ottoSum: 0 };
}

/** What is marked on the list before "Drive": nothing is written by a tap. */
export interface Picks {
  otto: string | null;
  me: string | null;
}

/** The player can take an order of the list: none of it is on board, and nothing else is (`busy`: a station's job, another order, a run). */
export const meFree = (b: Board, busy = false): boolean => !busy && !b.orders.some((o) => o.at === 'mine');

/**
 * Whom the next tap is for: Otto first (skipped while he is out or at his day's limit), then the player (skipped
 * while they have an order of the list on board, or anything else: `busy`); null with all marked that can be.
 * Until the reviews of 24 December an order on board was not looked at: Home said "Now tap one for yourself",
 * marked a second row "You", and "Drive" then did nothing.
 */
export function stepOf(b: Board, p: Picks, busy = false): 'otto' | 'you' | null {
  if (p.otto === null && ottoFree(b)) return 'otto';
  return p.me === null && meFree(b, busy) ? 'you' : null;
}

/** The marks after a tap on a row: a marked row loses its mark; an open one gets the mark of the step; any other tap changes nothing. */
export function tap(b: Board, p: Picks, id: string, busy = false): Picks {
  if (p.otto === id) return { ...p, otto: null };
  if (p.me === id) return { ...p, me: null };
  if (!b.orders.some((o) => o.id === id && o.at === 'open')) return p;
  const step = stepOf(b, p, busy);
  return step === 'otto' ? { ...p, otto: id } : step === 'you' ? { ...p, me: id } : p;
}

/** Everything Home shows, as plain data: the screen renders it and decides nothing. */
export interface HomeView {
  /** the first visit: Otto's own delivery of the opening is the example on his card */
  first: boolean;
  /** opened at the home: orders are handed out and Otto is paid as it closes. Else it can only be read */
  atHome: boolean;
  /**
   * Otto's line: `first` (his example, with `sum` and `rent`), `back` (he reports `sum`), `out`, `ready`, `off`
   * (off for the day: nothing of the list is left for him; with `sum` where he still has one to report),
   * `away` (he is back, the player is not), `newDay` (all `done` delivered, `next` today), `full` (all `done`
   * delivered and the list stays as long: it is at its longest). `sum`: what he has to report, also on the visit
   * that turns the day (until the reviews of 24 December that visit showed no figure of his at all). `left`: the
   * active seconds left of the delivery he is out on, 0 where he is not out: Home says so in minutes. `part`:
   * how much of that delivery is behind him, 0 to 1 (`ottoPart`): the bar on his card
   */
  otto: { line: 'first' | 'back' | 'out' | 'ready' | 'away' | 'newDay' | 'full' | 'off'; sum: number; rent: number; done: number; next: number; left: number; part: number };
  /**
   * his tally of the day: deliveries finished and what they brought the player; null on a day with none yet.
   * On the first day his delivery of the opening is one of them, on every visit: until the reviews of 24
   * December it was counted on the first visit only, so that the count stood still and the sum fell at the next
   */
  today: { n: number; sum: number } | null;
  /** orders nobody has yet (not delivered, not Otto's on the road, not the player's on board), and all of the day's list */
  open: number;
  of: number;
  /** the player's own result: on the first visit what the opening's deliveries paid (`earned`), later what the list's paid since Home was closed */
  own: { kind: 'earned' | 'own'; sum: number } | null;
  /**
   * whom the next tap is for; `busy`: Otto's is marked or he is out, and the player cannot take one because
   * something else is on board (a station's job, a run); null where nothing can be tapped
   */
  step: 'otto' | 'you' | 'busy' | null;
  /** the rows: every order not yet delivered. `keeps`: what Otto keeps of it, `share` the player's; `left`: on the row he is out on, the active seconds left */
  rows: Array<{ id: string; km: number; pay: number; share: number; keeps: number; mark: 'otto' | 'you' | 'out' | null; can: boolean; left?: number }>;
  /** the yellow button: `drive`, `send` (Otto alone), `way` (the way home), or none; `on`: it can be pressed */
  go: { kind: 'drive' | 'send' | 'way'; on: boolean } | null;
  /** the second button: `just` drive, or `back` to driving */
  skip: 'just' | 'back';
}

/**
 * Home as it is shown for this record. `atHome`: opened within `HOME_NEAR_M` of the home. `picks`: the rows
 * marked. `turned`: the demand of the day that was completed as this visit opened, or null. `busy`: the player
 * has something on board that is not an order of the list (a station's job, another order, a run of three).
 */
export function homeView(r: OpeningRecord, atHome: boolean, picks: Picks = { otto: null, me: null }, turned: number | null = null, busy = false): HomeView {
  const b = r.board ?? firstBoard([]);
  const first = !r.visited;
  const left = b.orders.filter((o) => o.at !== 'done');
  const his = b.orders.filter((o) => o.at === 'done' && o.by === 'otto').length;
  // his delivery of the opening is the first of his first day
  const eg = b.day === 1 && r.otto ? { n: 1, sum: OTTO_BRINGS } : { n: 0, sum: 0 };
  const someOpen = left.some((o) => o.at === 'open');
  // Otto is off for the day: he is not out, and nothing of today's list is left that he can take (every order
  // is delivered or taken, or his ten are reached). The owner, 24 December 2026: "when all his task s are done
  // he can be seen back in the menu feierabend für haute" ("Feierabend für heute"). Never while an order is
  // still open for him. A rule of the trial
  const off = b.orders.length > 0 && !b.out && !(someOpen && b.ottoDay < OTTO_DAY_MAX);
  const line: HomeView['otto']['line'] = first && r.otto ? 'first'
    : atHome && turned !== null ? (turned >= DEMAND_MAX ? 'full' : 'newDay')
    // (what he still has to report comes first, with it where he is done: `sum`)
    : b.owed.n > 0 ? (atHome ? (off ? 'off' : 'back') : 'away')
    : b.out ? 'out' : off ? 'off' : 'ready';
  const forMe = meFree(b, busy);
  // a row answers where somebody can take it (a marked one always: its mark comes off)
  const tappable = atHome && someOpen && (ottoFree(b) || forMe);
  const rows = left.map((o) => ({
    id: o.id, km: o.km, pay: o.pay, share: share(o.pay), keeps: o.pay - share(o.pay),
    // (an order the player has on board is theirs already: it says so and does not answer)
    mark: o.at === 'otto' ? 'out' as const : o.at === 'mine' || picks.me === o.id ? 'you' as const : picks.otto === o.id ? 'otto' as const : null,
    can: tappable && o.at === 'open',
    ...(o.at === 'otto' && b.out ? { left: b.out.left } : {}),
  }));
  const step = tappable ? stepOf(b, picks, busy) : null;
  return {
    first, atHome,
    otto: { line, sum: line === 'first' ? OTTO_BRINGS : b.owed.sum, rent: OTTO_RENT, done: turned ?? 0, next: b.demand, left: b.out?.left ?? 0, part: ottoPart(b) },
    today: his + eg.n > 0 ? { n: his + eg.n, sum: b.ottoSum + eg.sum } : null,
    open: left.filter((o) => o.at === 'open').length, of: b.orders.length,
    own: first ? ((r.earned ?? 0) > 0 ? { kind: 'earned', sum: r.earned! } : null) : b.own.n > 0 ? { kind: 'own', sum: b.own.sum } : null,
    // (with a job of another kind on board the player is told why no row is theirs)
    step: step ?? (tappable && busy && picks.me === null && !b.orders.some((o) => o.at === 'mine') ? 'busy' : null),
    rows,
    go: !atHome ? { kind: 'way', on: true } : !tappable ? null
      : picks.me !== null ? { kind: 'drive', on: true } : picks.otto !== null ? { kind: 'send', on: true }
      : forMe ? { kind: 'drive', on: false } : { kind: 'send', on: false },
    skip: atHome ? 'just' : 'back',
  };
}
