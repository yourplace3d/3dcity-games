/**
 * 3DA in the corner page (`public/corner/index.html`): the real map and the real game, drawn through the
 * glasses of a corner. The page keeps everything about the phones (which glass this is, where the eye is, the
 * pairing, the pad); this file loads the town, plays it or follows the phone that plays, and draws.
 *
 * It is built as a file of its own, `corner/3da.js` beside the page (`vite.config.ts`), and the page loads it
 * only when 3DA is asked for. Nothing here is used by the game's own page; the drawing itself is `view.ts`,
 * which the game's own page uses too when the corner page shows it in a frame (`inGame.ts`).
 *
 * The desk, as the page measures it, in metres: x to the viewer's right, y up, z towards the viewer. North in
 * the town lies away from the viewer, as it lies up the screen in the game.
 */

import { setAssetBase } from '../base';
import { Game } from '../game/game';
import { BAKED, setBakedFolder } from '../geo/mapCache';
import type { LngLat } from '../geo/projection';
import { money } from '../i18n';
import { CITY_LIST, findPlace } from '../places';
import type { Snap } from './snap';
import { CornerView, GAME_STEP } from './view';

export { offAxis, type Frame, type Glass } from './view';

// the game's own files (roofs, land cover) lie one folder up from this one; a test build's map beside it
setAssetBase(new URL(/* @vite-ignore */ '../', import.meta.url).href);
setBakedFolder(new URL(/* @vite-ignore */ './map/', import.meta.url).href);

/** what the stick and the brake say: x to your right, y away from you, each -1…1 */
export interface Pad {
  x: number;
  y: number;
  brake: boolean;
  /** the handbrake, held: the back wheels lock and the car swings round the way the stick points */
  hand?: boolean;
}

export class Corner3da extends CornerView {
  /** 'idle', 'loading' the streets, 'ready', or 'failed' */
  state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
  private said = '';
  private saidUntil = 0;
  private loadingAt = '';
  private retryAt = 0;

  constructor(canvas: HTMLCanvasElement, small: boolean) {
    super(new Game(canvas, small));
    // there is no little map and no arrow here: the way lies on the road
    this.game.showRoute = true;
    const say = (t: string) => this.say(t);
    this.game.onToast = say;
    this.game.onFlash = say;
    this.game.onRide = say;
    // a station's job: there is no card to answer here, so it is taken
    this.game.onOffer = (_kind, _special, answer) => answer(true);
  }

  private say(t: string, ms = 3500): void {
    this.said = t;
    this.saidUntil = performance.now() + ms;
  }

  // ---------------------------------------------------------------- the phone that plays

  /** Load the streets around a place and sit in a car there. */
  async start(at: LngLat): Promise<void> {
    this.state = 'loading';
    try {
      await this.game.start(at);
    } catch (e) {
      this.state = 'failed';
      throw e;
    }
    this.game.openPlay();
    this.game.boardStart();
    this.told = false;
    this.state = 'ready';
  }

  /**
   * One picture of play. `real` is how long ago the last picture was, in seconds: the game takes no step
   * longer than a twentieth of a second, so on a phone that draws more slowly than that it runs slow, and
   * the other phone must be told the speeds as they are by the clock, or it would carry the moment too far.
   */
  play(dt: number, pad: Pad, real = dt): void {
    if (this.state !== 'ready') return;
    this.rate = real > 0 ? Math.min(1, Math.min(dt, GAME_STEP) / real) : 1;
    const m = Math.hypot(pad.x, pad.y);
    this.game.tune(dt);
    this.game.update(dt, { moveX: pad.x, moveY: pad.y, stick: m > 0.12, throttle: 0, steer: 0, brake: pad.brake, handbrake: !!pad.hand });
  }

  /** The button: get out, get in, take a car. */
  action(): void {
    if (this.state === 'ready') this.game.action();
  }

  /** The words over the picture: the money and the job at the top, and what was last said. */
  hud(): { top: string; text: string; button: string; inCar: boolean } {
    if (this.state !== 'ready') return { top: '', text: this.state === 'failed' ? 'These streets did not load' : 'Loading the streets…', button: '', inCar: false };
    const h = this.game.hud();
    const job = h.job ? `   ${h.job.care ? '' : Math.max(0, Math.ceil(h.job.left)) + ' s · '}${Math.round(h.job.metres)} m` : h.target ? `   ${Math.round(h.target.metres)} m` : '';
    return { top: money(h.cash) + job, text: performance.now() < this.saidUntil ? this.said : '', button: h.hint === 'wrecked' ? '' : h.hint, inCar: !!this.game.car };
  }

  // ---------------------------------------------------------------- the phone that only shows

  /**
   * Draw the moment `s` of the phone that plays, `age` seconds on. Loads the square it is in when that is
   * another one. What this phone is doing: 'ok', 'loading', or 'failed' (it tries again by itself).
   */
  show(s: Snap, dt: number, age: number): 'ok' | 'loading' | 'failed' {
    const g = this.game;
    const key = `${s.o[0]},${s.o[1]}`;
    if (s.nx) g.prefetchSquare({ lon: s.nx[0], lat: s.nx[1] });
    if (!g.world || !g.sameSquare(s)) {
      const now = performance.now();
      if (this.loadingAt !== key && now > this.retryAt) {
        this.loadingAt = key;
        this.state = 'loading';
        g.followSquare({ lon: s.o[0], lat: s.o[1] })
          .then(() => (this.state = 'ready'))
          .catch(() => {
            this.state = 'failed';
            this.retryAt = performance.now() + 5000;
          })
          .finally(() => (this.loadingAt = ''));
      }
      return this.state === 'failed' ? 'failed' : 'loading';
    }
    this.told = true;
    // the line the town is pressed down along goes with the car, which has moved on since
    this.pressNow = s.press ? [s.press[0] - s.pv[1] * age, s.press[1], s.press[2], s.press[3]] : null;
    g.follow(s, dt, age);
    return 'ok';
  }
}

/** A new one on a canvas of its own; `small` for a phone (coarser pictures, as in the game). */
export function open3da(canvas: HTMLCanvasElement, small = false): Corner3da {
  return new Corner3da(canvas, small);
}

/** A place by its name, as the game's search finds it; null when there is none. */
export async function placeNamed(q: string): Promise<{ name: string; at: LngLat } | null> {
  const f = await findPlace(q);
  return typeof f === 'string' ? null : { name: f.name ?? f.where ?? q, at: f.at };
}

/** the cities the game knows by heart */
export const CITIES = CITY_LIST;
/** a test build plays in one district only (`VITE_BAKED_AT`): "lat,lon", or '' */
export const BAKED_AT = BAKED;

// The page's way in. It is a plain page, not built with the game: it loads this file and finds 3DA here
// (the build keeps nothing that a file of its own only exports).
(globalThis as unknown as { corner3da: unknown }).corner3da = { open: open3da, placeNamed, CITIES, BAKED_AT };
