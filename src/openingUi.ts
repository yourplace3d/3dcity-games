/**
 * The haulage opening, on screen: a new first few minutes, as a trial behind a switch (`openingTrial.ts`:
 * `?try=haulage` on a preview or the dev server), not live. With the switch off this does nothing at all: it
 * pushes no tick, wraps nothing, and reads and writes nothing. The rules are in `game/opening.ts`, the plan in
 * `docs/opening-build.md`, the lines in `docs/opening-lines.md`.
 *
 * The owner, 23 December 2026: the player inherits an uncle's small haulage company ("Just use the word
 * uncle"): a flat, an old delivery van, a tenant, Otto. Five drives: to the lawyer, to the bank, the van home,
 * one delivery, to the pump. The loan is a gag ("it s just a gag at this point so it must not necessarily be
 * accounted"): at the bank the cash shows a minus, the bank explains it in one phrase, and Otto at the gate says
 * his saved-up rent settles it ("Yes as a line Otto says, no sums shown"); rent is by the day. Otto gives the
 * one delivery ("He does offer the delivery and starts the tutorial doesn t he?"). "The damage physics should
 * start only later." "complexity is built up slowly".
 *
 * RULES OF THE TRIAL, built so that it can be played, NOT decisions of the owner's:
 * - no fines and no police chase until the opening is done (`Game.lawOff`);
 * - no knock becomes harm to the car the player drives (`Car.dent = 0`) for as long as the opening runs here;
 * - at the bank the player is put into the van when the card closes, and a van that is gone stands beside
 *   them again;
 * - the home is the spot the visit starts at: no home, tenant or garage record is made, saves stay as they are;
 * - Otto's ask at the gate has one button;
 * - the amounts (`DEBT`, `OTTO_RENT`).
 *
 * Built here: the frame, and the stages `lawyer`, `bank`, `home` and `gate`. THE SEAM for the build of the
 * later stages is `afterGate()`: it is called when Otto's delivery card is closed, and for now calls `rest()`,
 * a stand-in that ends the opening without counting `done`, so that this much can be played and leaves an
 * ordinary game. `delivery`, `pump` and `offer` take its place; `repairDue()` and `repaired()` are the pump's
 * hooks (`pumpUi.ts`: `free`, `freeUsed`) and answer nothing yet.
 */
import type { Car } from './game/cars';
import { wayToFace } from './game/firstDelivery';
import type { Game } from './game/game';
import { arrived, begun, clearRecord, debtText, EDGE_M, fresh, inVan, loadRecord, OTTO_RENT, pickPlaces, PLACES, storeRecord, type OpeningRecord, type Places, type Stage } from './game/opening';
import { RING } from './game/services';
import { startSpot } from './game/startSpot';
import { money, T } from './i18n';
import { countOpening, countOpeningHomeTime } from './linkCount';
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
}

/** The two things the opening puts on the page itself: the first seconds' line in the tour's box, and the line under the cash. */
export function openingPage(): Pick<OpeningHost, 'coach' | 'caption'> {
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
  };
}

/** driven this far (m), the first seconds' line goes */
const DRIVEN_M = 30;
/** the record is written this often while the opening runs (s): its active time */
const KEEP_S = 5;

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

  constructor(private readonly host: OpeningHost) {
    if (!host.trial.on) return;
    if (host.trial.again) clearRecord();
    this.record = loadRecord();
    const { game } = host;
    game.ticks.push((dt) => this.tick(dt));
    // a station's job card waits while the opening runs (the later stages lead by `guide`, where packages lie again)
    const before = game.offerWait;
    game.offerWait = () => this.running() || !!before?.();
  }

  /** Whether the place about to be loaded is the opening's: asked once for each place, before it is loaded. */
  wanted(v: { guess: boolean; sent: boolean; party: boolean; invite: boolean; demo: boolean; baked: boolean }): boolean {
    this.leave();
    this.laid = false;
    this.owns = this.host.trial.on && this.record.stage !== 'done' && !v.guess && !v.sent && !v.party && !v.invite && !v.demo && !v.baked;
    return this.owns;
  }

  /** This place is the opening's, and it is not done. */
  running(): boolean {
    return this.owns && this.record.stage !== 'done';
  }

  /** The opening was begun in this browser, or finished: the tour is not for it while the switch is on. */
  begun(): boolean {
    return this.host.trial.on && begun(this.record);
  }

  /** The car a reload starts beside is the van. */
  inVan(): boolean {
    return inVan(this.record.stage);
  }

  stage(): Stage {
    return this.record.stage;
  }

  /**
   * The place is loaded and shown: lay the places out, or keep those of a visit before where they lie in this
   * square. False where none can be laid out (a thin map): the visit is then today's.
   */
  begin(): boolean {
    if (!this.running()) return false;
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
        return false;
      }
      this.record.places = places;
    }
    this.laid = true;
    this.world = null;
    this.driven = 0;
    storeRecord(this.record);
    countOpening('begin');
    return true;
  }

  /** The line under the place's name as the visit starts. */
  arriveLine(): string {
    const s = this.record.stage;
    return s === 'lawyer' ? T.openingGoal : s === 'bank' ? T.openingToBank : s === 'home' ? T.openingToHome : this.company();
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

  /** The task in sight on the way to a place; `far`: how far it is, as the game writes it. */
  taskLine(far: string): string | null {
    if (!this.running() || !this.laid) return null;
    const s = this.record.stage;
    const line = s === 'lawyer' ? T.openingGoal : s === 'bank' ? T.openingToBank : s === 'home' ? T.openingToHome : null;
    return line && line + far;
  }

  /** The story's free repair at the pump is due. Not yet: a later stage's. */
  repairDue(): boolean {
    return false;
  }

  /** And it was had. Not yet: a later stage's. */
  repaired(): void {
    /* the build of the stage `pump` */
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
    if (!this.running() || !this.laid) return this.leave();
    const r = this.record;
    r.s += dt;
    this.keep -= dt;
    if (this.keep <= 0) {
      this.keep = KEEP_S;
      storeRecord(r);
    }
    // trial rules, not decisions: no fines, no chase, and no knock becomes harm to the car driven
    game.lawOff = true;
    if (game.car && !this.spared.has(game.car)) {
      this.spared.add(game.car);
      game.car.dent = 0;
    }
    const spots = this.local();
    const stage = r.stage;
    const to = stage === 'lawyer' ? spots.lawyer : stage === 'bank' ? spots.bank : spots.home;
    // the way there, as a shared job leads (`teamDrive.ts`): no package is laid out or offered meanwhile, and
    // the square is held. Put back each step: a new place and a new square drop it
    if (game.teamTarget !== to) game.teamTarget = to;
    const ringed = stage !== 'gate' && Math.max(Math.abs(to.x), Math.abs(to.y)) <= game.world.half;
    if (this.ring && (!ringed || this.ring.at !== to)) {
      this.ring.remove();
      this.ring = null;
    }
    if (ringed && !this.ring) this.ring = { ...game.ring(RING.home, to.x, to.y), at: to };
    const minus = this.cashText(game.cash) !== null;
    if (minus !== this.noted) {
      this.noted = minus;
      host.caption(minus ? T.openingDebt : null);
      host.invalidate();
    }
    if (!game.landed) return host.coach(null);
    const busy = this.asking || host.blocked();
    this.firstSeconds(dt, busy);
    // a van that is gone (sunk, left far behind, lost with a square) stands beside the player again
    if (inVan(stage) && !game.car && !game.recovering && !busy) {
      const [px, py] = game.pos();
      if (!game.cars.some((c) => c.kind === 'van' && !c.gone && c.hp > 0 && c.driver === 'none' && Math.hypot(c.x - px, c.y - py) < 80)) {
        const spot = this.kerb(px, py);
        if (spot) game.place('van', spot.x, spot.y, spot.th);
      }
    }
    if (busy) return;
    if (stage === 'gate') return this.gate();
    const [px, py] = game.pos();
    if (!arrived(Math.hypot(to.x - px, to.y - py), game.speed(), false)) return;
    if (stage === 'lawyer') {
      countOpening('lawyer');
      this.say(T.openingLawyer, T.openingLawyerSays, T.gotIt, () => this.go('bank'));
    } else if (stage === 'bank') {
      countOpening('bank');
      // the minus shows while the bank's one phrase is read; it is kept once the card is closed
      r.debt = true;
      this.say(T.openingBank, T.openingBankSays, T.gotIt, () => {
        this.intoVan();
        this.go('home');
      });
    } else if (stage === 'home') {
      countOpening('home');
      countOpeningHomeTime(r.s);
      this.ownCarHome(spots.home);
      this.go('gate');
    }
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

  /** Otto at the gate: his line (the minus goes, today's rent is handed over, once), then the one delivery. */
  private gate(): void {
    const r = this.record;
    if (!r.rent || r.debt) {
      this.say('Otto', T.openingOttoGate, T.gotIt, () => {
        const { game } = this.host;
        r.debt = false;
        if (!r.rent) {
          r.rent = true;
          game.cash += OTTO_RENT;
          game.onSave();
        }
        storeRecord(r);
      });
      return;
    }
    // one button: it cannot be refused (a trial rule)
    this.say('Otto', T.openingOttoDelivery, T.takeJob, () => this.afterGate());
  }

  /**
   * THE SEAM: Otto's delivery was taken. The stages `delivery`, `pump` and `offer` begin here; until they are
   * built, the opening ends (`rest`).
   */
  private afterGate(): void {
    this.rest();
  }

  /** A stand-in for the stages not built yet: the opening is over, nothing is said, and `done` is NOT counted. */
  private rest(): void {
    this.go('done');
  }

  private say(kicker: string, text: string, yes: string, then: () => void): void {
    this.asking = true;
    this.host.coach(null);
    this.host.card(this.company(), text, yes, '', () => {
      this.asking = false;
      then();
    }, kicker);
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
    if (this.spots && Object.values(this.spots).includes(game.teamTarget as { x: number; y: number })) game.teamTarget = null;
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
