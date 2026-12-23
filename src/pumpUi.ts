/**
 * The repair at a pump, on screen. A trial behind a switch (`pumpTrial.ts`: `?try=pump` on a preview or the
 * dev server), not live; with the switch off this does nothing at all.
 *
 * The owner, 23 December 2026: "Every pump as a rule write a handoff"; "Sorry that was wrong pumps do not
 * repair for free i just meant every pump can do the job"; "repair costs 40"; "Short of cash it is
 * refused"; "The first repair is free as part of the story". The rules are in `game/repair.ts`, the notes in
 * `docs/pump-repair.md`.
 *
 * Stopped at a pump in a car that has taken harm, the player is asked once, on a card with the price: yes
 * pays and makes the car whole, "Not now" leaves it. Short of cash there is no card: one line says what a
 * repair costs, and nothing is taken. Asked once a stop: not again until the pump has been left.
 *
 * During a job or an order the pump keeps quiet, unless the address also says `pumpjob`. What a repair does
 * to the job then (`Game.repairedOnJob`: it counts as dented) is a rule of the trial, so that it can be
 * played, not a decision: the owner has only said he would not rule a repair during a job out.
 *
 * The story's first repair costs nothing. The story is not built yet: the host says when it is due (`free`)
 * and is told that it was had (`freeUsed`); without them every repair is paid.
 */
import type { Car } from './game/cars';
import type { Game } from './game/game';
import { makeWhole, PUMP_PRICE, PUMP_STOP, pumpDoes } from './game/repair';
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
  /** and it has been had */
  freeUsed?: () => void;
}

export class PumpUi {
  /** this stop has had its answer: nothing more until the pump is left */
  private asked = false;

  constructor(private readonly host: PumpHost) {
    if (host.trial.on) host.game.ticks.push(() => this.tick());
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

  /** One step: public for the tests. */
  tick(): void {
    const { host } = this;
    const { game, trial } = host;
    if (!trial.on) return;
    const car = game.car;
    const atPump = game.pumpHere();
    if (!atPump) this.asked = false;
    if (!car || !atPump) return;
    const job = !!(game.job || game.order);
    const does = pumpDoes({
      on: trial.on,
      jobs: trial.jobs,
      atPump,
      stopped: game.speed() < PUMP_STOP,
      hp: car.hp,
      busy: !!(host.quiet?.() || host.blocked?.() || game.held || game.atArrival || game.bell || game.pausedBesideJob),
      job,
      // the garage's delivery of a customer's car ends at the first dent: never repaired on the way
      customer: !!game.job?.care || !!host.customer?.(car),
      asked: this.asked,
      free: !!host.free?.(),
      cash: this.budget(),
    });
    if (does === 'nothing') return;
    this.asked = true;
    const price = money(PUMP_PRICE);
    if (does === 'free') {
      if (!this.mend(car)) return;
      host.freeUsed?.();
      countPump('free');
      host.toast(T.pumpFree, 'good', 6000);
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

  /** Make the car whole; on a job that counts as a dent (the trial's rule, `Game.repairedOnJob`). */
  private mend(car: Car): boolean {
    if (!makeWhole(car)) return false;
    this.host.game.repairedOnJob();
    return true;
  }
}
