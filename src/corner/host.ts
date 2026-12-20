/**
 * The corner trial: two phones as one corner, one lying flat and one standing behind it (`public/corner/`).
 * Switched on like the radio: `?try=corner` in the address, remembered by that browser until `?try=nocorner`.
 * Without it nothing here shows.
 *
 * On one of the phones the corner page shows the game's own page in a frame (turned a quarter when the
 * rotation lock keeps the page upright on a phone held sideways), and the game draws through the corner
 * instead of from above (`inGame.ts`, loaded only then). This file is the little the game's page needs to
 * know of that before any town is loaded: whether it is in such a frame, what the two pages say to each
 * other, and what only shows there (a handbrake to hold, the way out, how much town is seen).
 *
 * Which screen shows what is a setting of the corner page, since other pairs of screens may want another one.
 * For two phones it is an even split (`CornerHost.split`): this page is on the standing phone, with all that
 * is read and chosen (the little map, the money, the job, the menu), and its own stick and buttons are put
 * away: what drives the car is on the lying phone, under the thumbs, and comes from there (`CornerHost.pad`).
 * English only while it is a trial.
 */

import type { Controls } from '../game/input';
import type { Snap } from './snap';
import type { Frame } from './view';

/** The stick and buttons on the other phone: x right and y away from you, the brake and the handbrake held, and how often the button was pressed. */
export interface FarPad {
  x: number;
  y: number;
  brake: boolean;
  hand: boolean;
  n: number;
}

/** What the corner page offers the game's page in its frame (`window.cornerHost` there). */
export interface CornerHost {
  /** the corner page's version */
  version: number;
  /** the desk for the picture about to be drawn: this phone's glass as the frame lies on it, and the eye; null while there is none */
  frame(): Frame | null;
  /** metres of town across the lying phone; with a step (-1 closer, 1 farther) the next one is chosen first */
  area(step?: number): number;
  pitch?(degrees?: number): number | null;
  /** the time on the clock the two phones compare, ms */
  clock(): number;
  /**
   * This moment for the other phone (null: nothing to draw), the line at its top, and what is said under it.
   * While the game is played also what its button would do now ('' for nothing) and whether you sit in a car,
   * for the other phone's buttons.
   */
  tell(snap: Snap | null, top: string, text: string, button?: [string, boolean]): void;
  /** whether what drives the car is on the other phone (then `pad` gives it) and this page shows none of it */
  split?(): boolean;
  /** the other phone's stick and buttons; null while there are none or they have gone quiet */
  pad?(): FarPad | null;
  /** the phone this page is on: 'standing' or 'lying', '' when the two do not form such a corner */
  where?(): string;
  swapViews?(toggle?: boolean): string;
  /** how far the glass's rounded corners, its island and its bars reach in from the frame's top, right, bottom and left, px */
  safe(): [number, number, number, number];
  /** back to the corner page's own town */
  leave(): void;
}

const KEPT = '3da-corner';

/** Whether the trial is on in this browser. Reads the address once and remembers. */
export function cornerOn(): boolean {
  try {
    const tries = (new URLSearchParams(location.search).get('try') ?? '').split(',');
    if (tries.includes('corner')) localStorage.setItem(KEPT, '1');
    if (tries.includes('nocorner')) localStorage.removeItem(KEPT);
    return localStorage.getItem(KEPT) === '1';
  } catch {
    return false;
  }
}

/** The corner page around this one, when this page is shown in its frame. */
export function cornerHost(): CornerHost | null {
  try {
    if (window.parent === window) return null;
    const h = (window.parent as unknown as { cornerHost?: CornerHost }).cornerHost;
    return h && typeof h.frame === 'function' && typeof h.tell === 'function' ? h : null;
  } catch {
    // a frame on somebody else's page
    return null;
  }
}

const CSS = `
#btn-hand { right: calc(120px + var(--safe-right)); bottom: calc(132px + var(--safe-bottom)); width: 86px; height: 86px; padding: 0; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.4); background: radial-gradient(circle at 35% 30%, #ffe45c 0%, #ffd400 45%, #c79d00 100%); color: #1c1a10; box-shadow: 0 5px 0 #7a6100, 0 8px 18px rgba(0, 0, 0, 0.4); text-transform: uppercase; letter-spacing: 0.06em; font-size: 12px; }
#btn-hand:active, #btn-hand.held { transform: translateY(4px); box-shadow: 0 1px 0 #7a6100, 0 3px 8px rgba(0, 0, 0, 0.4); filter: brightness(0.9); }
#corner-leave { position: fixed; left: calc(10px + var(--safe-left)); top: calc(10px + var(--safe-top)); z-index: 30; font: inherit; font-size: 14px; font-weight: 700; padding: 9px 14px; border-radius: 999px; border: 2px solid var(--yellow); background: var(--panel); color: var(--ink); }
body[data-screen='play'] #corner-leave { display: none; }
#corner-menu { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0 2px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.16); }
#corner-menu b { margin-right: auto; font-weight: 600; }
#corner-menu .step { min-width: 46px; font-size: 20px; line-height: 1; }
body.corner.chase #minimap { width: 108px; height: 108px; }
body.corner.chase #minimap:not([data-corner]) { left: calc(12px + var(--safe-left)); right: auto; top: auto; bottom: calc(12px + var(--safe-bottom)); }
#corner-pitch { display: flex; align-items: center; gap: 8px; width: 100%; }
#corner-pitch input { flex: 1; min-width: 90px; min-height: 36px; accent-color: var(--yellow); }
#corner-pitch output { width: 3em; font-variant-numeric: tabular-nums; }
body.corner #btn-camera { display: none; }
body.corner-split #touch { display: none; }
`;

/** What the game's page asks of its corner dress. */
export interface CornerDress {
  /** the handbrake is only there in a car */
  inCar(on: boolean): void;
  /** this phone, in words: where the menu, a card or the map is to be found */
  here: string;
}

/**
 * Dress the game's page for the frame: the glass's edges, a handbrake to hold, the way out on the start screen
 * and in the menu's first tab, and how much town is seen. Done once, before any town is loaded.
 */
export function enterCorner(host: CornerHost, controls: Controls): CornerDress {
  const root = document.documentElement;
  document.body.classList.add('corner');
  const where = host.where?.() ?? '';
  // the even split: what drives the car is on the other phone, and comes from there
  if (host.split?.()) {
    document.body.classList.add('corner-split');
    controls.far = () => host.pad?.() ?? null;
  }
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  // The glass's rounded corners, the island and the bars: a frame cannot know them (and turned a quarter they
  // lie at other edges), so the corner page says where they are as the frame lies on the glass.
  const fit = () => {
    let s: number[];
    try {
      s = host.safe();
    } catch {
      return;
    }
    (['top', 'right', 'bottom', 'left'] as const).forEach((side, i) => root.style.setProperty(`--safe-${side}`, `${Math.max(0, Math.round(s[i]) || 0)}px`));
  };
  fit();
  addEventListener('resize', fit);

  const button = (id: string, text: string, label = text): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.textContent = text;
    b.setAttribute('aria-label', label);
    return b;
  };

  // the handbrake, held: Space on a keyboard
  const hand = button('btn-hand', 'Hand brake');
  hand.classList.add('off');
  document.getElementById('touch')?.appendChild(hand);
  controls.addHandbrake(hand);

  // the way out while no town is loaded: the menu's first tab is not there on the start screen
  const out = button('corner-leave', '‹ Leave the corner');
  out.addEventListener('click', () => host.leave());
  document.body.appendChild(out);

  // in the menu: how much town is seen, and the way out
  const menu = document.createElement('div');
  menu.id = 'corner-menu';
  const said = document.createElement('b');
  const say = (m: number) => (said.textContent = `${m} m of town across ${where === 'standing' ? 'the lying' : 'this'} phone`);
  say(host.area());
  const farther = button('corner-farther', '−', 'Farther: more town');
  const closer = button('corner-closer', '+', 'Closer: less town');
  farther.className = closer.className = 'step';
  farther.addEventListener('click', () => say(host.area(1)));
  closer.addEventListener('click', () => say(host.area(-1)));
  const leave = button('corner-leave-menu', 'Leave the corner');
  leave.addEventListener('click', () => host.leave());
  const down = host.pitch?.();
  if (down != null) {
    document.body.classList.add('chase');
    const row = document.createElement('label');
    row.id = 'corner-pitch';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '8';
    slider.max = '20';
    slider.value = String(down);
    const value = document.createElement('output');
    value.value = down + '°';
    slider.oninput = () => { value.value = host.pitch!(slider.valueAsNumber) + '°'; };
    row.append('Chase angle', slider, value);
    menu.append(row);
  }
  const swap = host.swapViews;
  if (swap) {
    const views = button('corner-views', swap());
    views.addEventListener('click', () => { views.textContent = swap(true); });
    menu.append(views);
  }
  menu.append(said, farther, closer, leave);
  document.getElementById('btn-camera')?.before(menu);

  return {
    here: where ? `the ${where} phone` : 'the other phone',
    inCar(on) {
      if (!on && !hand.classList.contains('off')) controls.releaseHand();
      hand.classList.toggle('off', !on);
    },
  };
}

/**
 * With the trial switched on, outside the frame: the way to the corner page, on the start screen and in the
 * menu's first tab. `leaving` is called first (the game is saved).
 */
export function cornerWay(leaving: () => void): void {
  const make = (id: string): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.textContent = 'Two phones (corner)';
    b.title = 'A trial: two phones as one corner, this game on the one that lies flat';
    b.addEventListener('click', () => {
      leaving();
      location.href = new URL('corner/#phones', document.baseURI).href;
    });
    return b;
  };
  document.getElementById('btn-scores')?.after(make('btn-corner'));
  document.getElementById('btn-camera')?.after(make('btn-corner-menu'));
}
