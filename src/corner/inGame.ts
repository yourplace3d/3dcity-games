/**
 * The game's own page inside the corner page (`host.ts`): the game as it is, with its menu, its little map
 * and its saved game, drawn through this phone's glass instead of from above, and told on to the other phone.
 * Loaded by `main.ts` only when the page runs in the corner page's frame.
 */

import type { Game, Hud } from '../game/game';
import { money } from '../i18n';
import type { CornerHost } from './host';
import { CornerView, GAME_STEP } from './view';

export class InCorner {
  private readonly view: CornerView;
  private last = 0;
  private toldAt = 0;
  private presses = -1;

  constructor(private readonly game: Game, private readonly host: CornerHost) {
    const view = (this.view = new CornerView(game));
    // the corner page knows the desk: asked at every picture, so that the eye is where it is now
    view.source = () => {
      const across = host.area();
      const frame = host.frame();
      // Keep approaching traffic and the far side of the street loaded at close zoom.
      view.viewR = frame?.tilt !== undefined ? 130 : across * 1.3;
      view.reach = frame?.tilt !== undefined ? 160 : across * 1.6;
      return frame;
    };
  }

  /** The picture's own time on the clock the two phones compare: both count from the start of their picture. */
  private stamp(now: number): number {
    return Math.round(this.host.clock() - (performance.now() - now));
  }

  /** the line at the other phone's top: the money, and how far it is to where you are going */
  private top(h: Hud): string {
    const job = h.job ? `   ${h.job.care ? '' : Math.max(0, Math.ceil(h.job.left)) + ' s · '}${Math.round(h.job.metres)} m` : h.target ? `   ${Math.round(h.target.metres)} m` : '';
    return money(h.cash) + job;
  }

  /**
   * Whether the other phone's button was pressed since the last picture (the even split). Asked at every
   * picture, also while the game waits, so that a press made then is not kept for later.
   */
  pressed(): boolean {
    const p = this.host.pad?.() ?? null;
    if (!p) return false;
    const more = p.n - this.presses;
    const known = this.presses >= 0;
    this.presses = p.n;
    // a count from somewhere else altogether is a pad that began anew, not a press
    return known && more >= 1 && more <= 3;
  }

  /**
   * After a step of the game: this moment goes to the other phone, about thirty times a second. `now` is the
   * picture's time; `button` is what the game's button would do now and whether you sit in a car.
   */
  played(now: number, h: Hud, button: [string, boolean]): void {
    const real = this.last ? (now - this.last) / 1000 : 0;
    this.last = now;
    // the game takes no step longer than a twentieth of a second: on a phone that draws more slowly it runs slow,
    // and the other phone is told the speeds as they are by the clock
    this.view.rate = real > GAME_STEP ? GAME_STEP / real : 1;
    if (now - this.toldAt < 30) return;
    this.toldAt = now;
    this.host.tell(this.view.snapshot(this.stamp(now)), this.top(h), '', button);
  }

  /** While the game waits (the menu, a card, the map, the start screen): the other phone stands still, and says why. */
  waits(now: number, why: string): void {
    this.last = 0;
    if (now - this.toldAt < 250) return;
    this.toldAt = now;
    if (!this.game.world) return this.host.tell(null, '', why);
    this.view.rate = 0;
    const snap = this.view.snapshot(this.stamp(now));
    this.view.rate = 1;
    this.host.tell(snap, '', why);
  }
}
