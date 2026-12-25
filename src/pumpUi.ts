/**
 * The repair at a pump, on screen. Built as a trial behind `?try=pump`; since 24 December 2026 it is on with the
 * haulage opening, with no word in the address (`pumpTrial.ts`; `?try=classic` on a preview or the dev server
 * turns both off). Not live until the owner deploys it. With the switch off this does nothing at all.
 *
 * The owner, 23 December 2026: "Every pump as a rule write a handoff"; "Sorry that was wrong pumps do not
 * repair for free i just meant every pump can do the job"; "repair costs 40"; "Short of cash it is
 * refused"; "The first repair is free as part of the story". The rules are in `game/repair.ts`, the notes in
 * `docs/pump-repair.md`.
 *
 * Standing at a pump in a car that has taken harm (`PUMP_STOP`, `PUMP_WAIT`), the player is asked once, on a
 * card with the price: yes pays and makes the car whole, "Not now" leaves it. Short of cash there is no card:
 * one line says what a repair costs, and nothing is taken. Asked once a stop for a car: not again until the
 * pump has been left, and getting out beside it is not leaving.
 *
 * The station's own job waits for the repair's answer at the same stop (`Game.offerWait`), so that the car
 * can be repaired first and the job taken after. A customer's car is never repaired: the garage's, and the
 * car found for the story and handed back at the pump, for as long as the player sits in it.
 *
 * During a job or an order the pump keeps quiet, unless the address also says `pumpjob`. What a repair does
 * to the job then (`Game.repairedOnJob`: with a dent taken on the job it counts as dented) is a rule of the
 * trial, so that it can be played, not a decision: the owner has only said he would not rule a repair during
 * a job out.
 *
 * The story's first repair costs nothing: the host says when it is due (`free`) and is told that it was had
 * (`freeUsed`); without them every repair is paid. The haulage opening's trial (`openingUi.ts`) is that host.
 * It also asks before that repair (`freeAsk`): the car stays as it is until the button on the host's own card
 * is tapped, as the approved study of that card draws it. A host without `freeAsk` gets the repair as the car
 * stops, as before.
 */
import type { Car } from './game/cars';
import type { Game } from './game/game';
import { makeWhole, PUMP_PRICE, PUMP_STOP, PUMP_WAIT, pumpDoes } from './game/repair';
import { money, T } from './i18n';
import { countPump } from './linkCount';
import type { PumpTrial } from './pumpTrial';

export interface PumpHost {
  game: Game;
  /** the switch, as the address set it */
  trial: PumpTrial;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a card with two answers */
  card: (title: string, text: string, yes: string, no: string, answer: (yes: boolean) => void, kicker?: string) => void;
  /** a city being guessed, the first visit's tour, a friend's run: no repair meanwhile (as the garage) */
  quiet?: () => boolean;
  /** another card, a menu or a map is up */
  blocked?: () => boolean;
  /** what can be spent here: the cash carried, and in the home town the savings too */
  budget?: () => number;
  /** pay a bill from that; false where it does not reach, and then nothing is taken */
  spend?: (amount: number) => boolean;
  /** a customer's car of the garage: not repaired here */
  customer?: (car: Car) => boolean;
  /** the story's first repair, which costs nothing, is due */
  free?: () => boolean;
  /** and it has been had. True where the host says so itself (the pump man's line in the opening): no line from here then */
  freeUsed?: () => boolean | void;
  /**
   * The host asks before the free repair, on a card of its own with one button, and calls `repair` as it is
   * tapped: true where it does. The car is not touched until then. Without it, or where it answers false, the
   * car is repaired as it stops.
   */
  freeAsk?: (repair: () => void) => boolean;
}

export class PumpUi {
  /** the car that has had its answer at this stop: nothing more for it until the pump is left */
  private asked: Car | null = null;
  /** how long the car has stood at the pump (s) */
  private still = 0;
  /** the car found and handed back (`find.ts`), while the player sits in it: the customer's, not repaired */
  private handed: Car | null = null;

  constructor(private readonly host: PumpHost) {
    if (!host.trial.on) return;
    const { game } = host;
    game.ticks.push((dt) => this.tick(dt));
    game.events.push((e) => {
      if (e.kind === 'found') this.handed = game.car;
    });
    // the station's own job card waits while the repair is still to be answered here
    game.offerWait = () => !!game.car && this.does(game.car, true) !== 'nothing';
  }

  /** What the player can spend here, and a bill paid from it (as the garage, `garageUi.ts`). */
  private budget(): number {
    return this.host.budget?.() ?? this.host.game.cash;
  }

  private spend(amount: number): boolean {
    const { game } = this.host;
    if (this.host.spend) return this.host.spend(amount);
    if (game.cash < amount) return false;
    game.cash -= amount;
    game.onSave();
    return true;
  }

  /** What the pump does for this car now (`pumpDoes`); `stopped`: whether it stands. */
  private does(car: Car, stopped: boolean): ReturnType<typeof pumpDoes> {
    const { host } = this;
    const { game, trial } = host;
    return pumpDoes({
      on: trial.on,
      jobs: trial.jobs,
      atPump: game.pumpHere(),
      stopped,
      hp: car.hp,
      busy: !!(host.quiet?.() || host.blocked?.() || game.held || game.atArrival || game.bell || game.pausedBesideJob),
      job: !!(game.job || game.order),
      // the garage's delivery of a customer's car ends at the first dent: never repaired on the way
      customer: !!game.job?.care || car === this.handed || !!host.customer?.(car),
      asked: this.asked === car,
      free: !!host.free?.(),
      cash: this.budget(),
    });
  }

  /** One step of `dt` seconds: public for the tests. */
  tick(dt: number): void {
    const { host } = this;
    const { game, trial } = host;
    if (!trial.on) return;
    const car = game.car;
    if (this.handed && car !== this.handed) this.handed = null;
    // left: away from the pump, in a car or on foot
    if (!game.nearPump()) this.asked = null;
    const atPump = game.pumpHere();
    this.still = car && atPump && game.speed() < PUMP_STOP ? this.still + dt : 0;
    if (!car || !atPump) return;
    const job = !!(game.job || game.order);
    const does = this.does(car, this.still >= PUMP_WAIT);
    if (does === 'nothing') return;
    this.asked = car;
    const price = money(PUMP_PRICE);
    if (does === 'free') {
      const repair = (): void => {
        // (a card of the host's may have held the game meanwhile: the car is the one it was asked for, if it is still driven)
        if (game.car !== car || !this.mend(car)) return;
        const said = host.freeUsed?.() === true;
        countPump('free');
        if (!said) host.toast(T.pumpFree, 'good', 6000);
      };
      if (!host.freeAsk?.(repair)) repair();
    } else if (does === 'short') {
      countPump(job ? 'short-job' : 'short');
      host.toast(T.pumpShort(price, money(Math.max(0, Math.floor(this.budget())))), 'bad', 7000);
    } else {
      countPump('shown');
      host.card(
        T.pumpRepairTitle,
        T.pumpRepairText(price),
        T.pumpRepairYes(price),
        T.notNow,
        (yes) => {
          if (!yes) return countPump('closed');
          // the card held the game: the car is the one it was shown for, if it is still driven
          if (game.car !== car || car.hp <= 0 || car.hp >= 100) return;
          if (this.budget() < PUMP_PRICE || !this.spend(PUMP_PRICE)) {
            countPump(job ? 'short-job' : 'short');
            host.toast(T.pumpShort(price, money(Math.max(0, Math.floor(this.budget())))), 'bad', 7000);
            return;
          }
          this.mend(car);
          countPump(job ? 'paid-job' : 'paid');
          host.toast(T.pumpRepaired(price), 'good', 5000);
        },
        T.thePump,
      );
    }
  }

  /** Make the car whole, and tell a job on board (the trial's rule, `Game.repairedOnJob`). */
  private mend(car: Car): boolean {
    const before = car.hp;
    if (!makeWhole(car)) return false;
    this.host.game.repairedOnJob(before);
    return true;
  }
}
