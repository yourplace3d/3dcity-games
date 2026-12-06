/**
 * Chapter 1, the tutorial: an empty tank after the first run of three (the owner, 6 December 2026: "the first
 * mission after the three runs now maybe is a tutorial showing the feature of the map ... find the nearest gas
 * post on the minimap go there fill your car. The three runs emptied the tank"; he chose "story moment only", and
 * "It's a tutorial mission so name it chapter 1"). There is no fuel in the game otherwise: while chapter 1 is open
 * and no run is on, the tank is empty and the car the player drives crawls (`Car.dry`) until it is filled at a
 * pump. The line says how: open the big map, tap the nearest pump, follow the arrow. Each fill is counted, and
 * chapter 1 is done by a fill since it opened (`story.ts`), so playing it again from the Story tab empties the
 * tank again.
 *
 * Kept under `3da-tank`: whether it is empty, and the fills.
 */

import type { Game } from './game/game';
import { money, T } from './i18n';

const STORE = '3da-tank';
/** what filling up costs, where the cash is there; nothing where it is not */
export const FILL_COST = 20;
/** how often the line comes again while the tank is empty and no way to a pump is shown (s) */
const AGAIN_S = 75;

export interface Tank {
  empty: boolean;
  fills: number;
}

export function readTank(raw: string | null): Tank {
  try {
    const t = JSON.parse(raw ?? 'null') as Partial<Tank> | null;
    const fills = typeof t?.fills === 'number' && Number.isFinite(t.fills) && t.fills >= 0 ? Math.floor(t.fills) : 0;
    return { empty: t?.empty === true, fills };
  } catch {
    return { empty: false, fills: 0 };
  }
}

export function loadTank(): Tank {
  try {
    return readTank(localStorage.getItem(STORE));
  } catch {
    return { empty: false, fills: 0 };
  }
}

export interface TankHost {
  game: Game;
  toast: (text: string, kind?: 'good' | 'bad' | 'info', ms?: number) => void;
  /** a card, the result, the menu or a map is up: the line waits */
  blocked: () => boolean;
  /** a city being guessed, a friend's run: no tank */
  quiet: () => boolean;
  /** chapter 1 is open, and the tank not filled since it came: it empties once no run is on */
  chapterOne: () => boolean;
  /** what is kept changed: for saving online */
  stored?: () => void;
}

export class TankUi {
  private tank: Tank = loadTank();
  /** seconds until the line is said (again); below 0, not due */
  private sayIn = -1;

  constructor(private readonly host: TankHost) {
    host.game.empty = this.tank.empty;
    if (this.tank.empty) this.sayIn = 3;
    host.game.ticks.push((dt) => this.tick(dt));
  }

  /** Whether the tank is empty now, for tests. */
  isEmpty(): boolean {
    return this.tank.empty;
  }

  private keep(t: Tank): void {
    this.tank = t;
    this.host.game.empty = t.empty;
    try {
      localStorage.setItem(STORE, JSON.stringify(t));
    } catch {
      /* private window */
    }
    this.host.stored?.();
  }

  private tick(dt: number): void {
    const { game } = this.host;
    if (this.host.quiet()) return;
    if (!this.tank.empty) {
      // chapter 1 is open and the run of three is over: the tank is empty
      if (this.host.chapterOne() && game.run.over && game.world) {
        this.keep({ ...this.tank, empty: true });
        this.sayIn = 0;
      }
      return;
    }
    // at a pump, stopped: filled up
    if (game.speed() < 1.5 && game.atStation('fuel')) {
      const pay = game.cash >= FILL_COST ? FILL_COST : 0;
      game.cash -= pay;
      game.onSave();
      this.keep({ empty: false, fills: this.tank.fills + 1 });
      this.sayIn = -1;
      this.host.toast(pay ? T.tankFull(money(pay)) : T.tankFullFree, 'good', 7000);
      return;
    }
    if (this.sayIn < 0 || this.host.blocked()) return;
    this.sayIn -= dt;
    if (this.sayIn > 0) return;
    this.sayIn = AGAIN_S;
    // the way to a pump asked for already: the arrow says the rest
    if (game.guide) return;
    this.host.toast(T.tankEmpty, 'info', 12000);
  }
}
