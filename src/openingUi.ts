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
 * - Otto takes one of two deliveries and the player drives the other; his is not shown and pays nothing, and
 *   he is hired nowhere: his yes is a flag in the opening's record and a line. After a yes his rent stops
 *   (his line says so);
 * - after a no the player drives one delivery, and Otto asks again at its end, whatever its outcome;
 * - the opening is done with the yes; the delivery driven then is ordinary play. With the switch on, today's
 *   story (the first flat, its chapters) stays quiet after it too (`main.ts`, `storyQuiet`);
 * - while it runs the menu offers no run of three, and no level banner and no driving-skill row is shown;
 * - where the map has no pump in reach, the repair is done at a made-up spot by the opening itself;
 * - the amounts (`DEBT`, `OTTO_RENT`, `DELIVERY_PAY`, `LIMP_HP`).
 *
 * The stages: `lawyer`, `bank`, `home` and `gate` (Otto's two cards), then `delivery` (an order of the game's
 * own, `Game.startOrder`), `pump` (`repairDue()` and `repaired()` are the pump's hooks, `pumpUi.ts`: `free`,
 * `freeUsed`), `offer` and `done`.
 */
import type { Car } from './game/cars';
import { wayToFace } from './game/firstDelivery';
import type { Game } from './game/game';
import {
  arrived, begun, clearRecord, debtText, DELIVERY_HOLD, DELIVERY_PAY, dropFor, EDGE_M, fresh, inVan, LIMP_HP, loadRecord, ORDER, ORDER_MORE, ottoAfter, OTTO_BRINGS, OTTO_RENT,
  pickPlaces, PLACES, PUMP_NEAR_M, storeRecord, type OpeningRecord, type Places, type Stage,
} from './game/opening';
import type { LngLat } from './geo/projection';
import { makeWhole, PUMP_M } from './game/repair';
import { RING } from './game/services';
import { startSpot } from './game/startSpot';
import { money, T } from './i18n';
import { countOpening, countOpeningHarm, countOpeningHomeTime, countOtto, countPump } from './linkCount';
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
  /** lines waiting to be said, one card after another: the customer's, the breakdown, the pump man's */
  private readonly lines: Array<{ kicker: string; text: string }> = [];
  /** what the opening last set as the way (`Game.teamTarget` or `Game.guide`) */
  private led: { x: number; y: number } | null = null;
  /** after a no: the player drives a delivery, and Otto asks again at its end. Not kept: a page loaded again asks at once */
  private driving = false;
  /** the arrival at the pump was counted on this page */
  private atPump = false;
  /** this visit's place yielded no places for the opening: the visit is today's, tour and all */
  private failed = false;

  constructor(private readonly host: OpeningHost) {
    if (!host.trial.on) return;
    if (host.trial.again) clearRecord();
    this.record = loadRecord();
    const { game } = host;
    game.ticks.push((dt) => this.tick(dt));
    // a station's job card waits while the opening runs (the later stages lead by `guide`, where packages lie again)
    const before = game.offerWait;
    game.offerWait = () => this.running() || !!before?.();
    // Otto's one delivery is at the door: the game's own order, seen as any delivery is
    game.events.push((e) => {
      if (e.kind === 'delivered' && e.order === ORDER) this.delivered();
    });
  }

  /** Whether the place about to be loaded is the opening's: asked once for each place, before it is loaded. */
  wanted(v: { guess: boolean; sent: boolean; party: boolean; invite: boolean; demo: boolean; baked: boolean }): boolean {
    this.leave();
    this.laid = false;
    this.failed = false;
    this.owns = this.host.trial.on && this.record.stage !== 'done' && !v.guess && !v.sent && !v.party && !v.invite && !v.demo && !v.baked;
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
    return s === 'lawyer' ? T.openingGoal : s === 'bank' ? T.openingToBank : s === 'home' ? T.openingToHome : s === 'pump' ? T.openingToPump : this.company();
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
    return this.host.trial.on && (id === ORDER || id === ORDER_MORE) ? T.openingDelivery : null;
  }

  /** The order on board is Otto's one delivery, whose clock is held: no countdown is shown for it. */
  held(id: string): boolean {
    return this.running() && id === ORDER;
  }

  /** The task in sight on the way to a place; `far`: how far it is, as the game writes it. */
  taskLine(far: string): string | null {
    if (!this.running() || !this.laid) return null;
    const s = this.record.stage;
    const line = s === 'lawyer' ? T.openingGoal : s === 'bank' ? T.openingToBank : s === 'home' ? T.openingToHome : s === 'pump' ? T.openingToPump : null;
    return line && line + far;
  }

  /** The story's free repair at the pump is due (the owner: "The first repair is free as part of the story"). */
  repairDue(): boolean {
    return this.running() && this.laid && this.record.stage === 'pump' && !this.record.free && this.host.game.car?.kind === 'van';
  }

  /**
   * And it was had: knocks are harm from here on, and the pump man's line is said, then Otto's offer. True
   * where it was the opening's (the pump then says nothing of its own).
   */
  repaired(): boolean {
    if (!this.repairDue()) return false;
    const r = this.record;
    r.free = true;
    for (const c of [...this.spared]) this.unspare(c);
    if (!this.atPump) countOpening('pump');
    this.atPump = true;
    countOpening('repaired');
    this.lines.push({ kicker: T.thePump, text: T.openingPumpSays });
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
    if (!this.running() || !this.laid) return this.leave();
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
    const to = stage === 'lawyer' ? spots.lawyer : stage === 'bank' ? spots.bank : stage === 'home' || stage === 'gate' ? spots.home : stage === 'pump' ? spots.pump : null;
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
    // a van that is gone (sunk, left far behind, lost with a square) stands beside the player again
    if (inVan(stage) && !game.car && !game.recovering && !busy) {
      if (!game.cars.some((c) => c.kind === 'van' && !c.gone && c.hp > 0 && c.driver === 'none' && Math.hypot(c.x - px, c.y - py) < 80)) {
        const spot = this.kerb(px, py);
        if (spot) game.place('van', spot.x, spot.y, spot.th);
      }
    }
    // the one delivery's clock is the game's own and does not run out: it is the first, and it cannot be lost
    const job = game.job;
    if (job && job.order === ORDER && job.left < DELIVERY_HOLD) job.left = DELIVERY_HOLD;
    if (busy) return;
    const line = this.lines.shift();
    if (line) return this.say(line.kicker, line.text, T.gotIt, () => undefined);
    if (stage === 'gate') return this.gate();
    if (stage === 'delivery') {
      // too late or put down, and after a page loaded again: it begins again from where the player is
      if (!game.order && !game.job) this.deliver(ORDER, r.places!.customer);
      return;
    }
    if (stage === 'offer') return this.offer();
    if (!to) return;
    const d = Math.hypot(to.x - px, to.y - py);
    if (stage === 'pump') {
      // at a pump of the map the pump's own screen repairs (`repairDue`, `repaired`); at a made-up one, the opening
      // (the opening's own pump, in the van: another station of the map on the way is not the arrival)
      if (!this.atPump && van && (made ? d <= PUMP_M : d <= PUMP_NEAR_M && game.pumpHere())) {
        this.atPump = true;
        countOpening('pump');
      }
      if (made && van && arrived(d, game.speed(), false) && makeWhole(van)) {
        countPump('free');
        this.repaired();
      }
      return;
    }
    if (!arrived(d, game.speed(), false)) return;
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
      // the van home: in the player's own car, or on foot, the drive is not made
      if (!van) return;
      countOpening('home');
      countOpeningHomeTime(r.s);
      this.ownCarHome(spots.home);
      this.go('gate');
    }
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

  /** Otto's delivery was taken: the stage `delivery` begins, and the order with its next step. */
  private afterGate(): void {
    this.go('delivery');
  }

  /** An order of the game's own, from where the player is to `drop`: the goods are on board at once. */
  private deliver(id: string, drop: LngLat): void {
    const { game } = this.host;
    const [px, py] = game.pos();
    game.startOrder({ id, pick: game.world.proj.toLngLat(px, py), drop, pay: DELIVERY_PAY, say: '' });
  }

  /** The one delivery is at the door: the customer's line, and the van breaks down on the spot. */
  private delivered(): void {
    if (!this.running() || !this.laid || this.record.stage !== 'delivery') return;
    countOpening('delivered');
    this.lines.push({ kicker: T.openingCustomer, text: T.openingCustomerSays }, { kicker: '', text: T.openingBreakdown });
    this.go('pump');
  }

  /**
   * Otto's offer: two deliveries wait, he would take one. A yes ends the opening. A no costs nothing: the
   * player drives one themselves, and he asks again at its end.
   */
  private offer(): void {
    const { host } = this;
    const { game } = host;
    const r = this.record;
    if (this.driving) {
      if (game.order || game.job) return;
      this.driving = false;
    }
    countOtto('shown');
    this.asking = true;
    host.coach(null);
    host.card(this.company(), r.asks > 0 ? T.openingOttoAgain : T.openingOttoOffer, T.openingOttoYes, T.openingOttoNo, (yes) => {
      this.asking = false;
      countOtto(yes ? 'yes' : 'no');
      Object.assign(r, ottoAfter(r, yes));
      if (!yes) {
        storeRecord(r);
        this.say('Otto', T.openingOttoAfterNo, T.gotIt, () => {
          this.driving = true;
          this.deliver(ORDER_MORE, this.further());
        });
        return;
      }
      // the opening is done: the law and the harm are as in any play, and the delivery driven now is ordinary
      countOpening('done');
      const drop = this.further();
      this.go('done');
      // (his line ends in a question: the button answers it)
      // his delivery brings its share, once, and the card says how much: more than the rent given up
      if (!r.brought) {
        r.brought = true;
        game.cash += OTTO_BRINGS;
        game.onSave();
        storeRecord(r);
      }
      this.say('Otto', `${T.openingOttoBrings(money(OTTO_BRINGS), money(OTTO_RENT))} ${T.openingOttoAfterYes}`, T.garageOfferOk, () => this.deliver(ORDER_MORE, drop));
    }, 'Otto');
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
    this.lead(null, null);
    this.lines.length = 0;
    this.driving = false;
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
