/**
 * The haulage opening: its rules, with no screen in them. A trial behind `?try=haulage` (`openingTrial.ts`), on
 * a preview and the dev server only; the screen is `openingUi.ts`, the plan `docs/opening-build.md`.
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

export function storeRecord(r: OpeningRecord): void {
  try {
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
