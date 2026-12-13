/**
 * The yellow arrow keeps clear of the game's boxes and buttons (the owner, 6 December 2026: "Do 2. Now", on a
 * picture of the arrow half under the house button). It is laid over the 3D picture each frame, where the ring
 * or the goal is, and nothing kept it from the cash box, the buttons and the little map: over a ring near the
 * top edge it went under the house button, and at the top edge of a phone it lay over the cash box.
 *
 * - Over a ring in the picture the arrow sits above it, pointing down, as before. Where that spot is under a
 *   box or a button, or off the screen, it sits below the ring pointing up, else beside it pointing at it. It
 *   goes back to a side it left only with room to spare, so it does not flicker at the edge of a box.
 * - At the edge of the screen, pointing to a goal out of the picture, it comes in along its own line toward
 *   the middle of the screen until it and its distance are clear. It still points the same way.
 *
 * The pay over the rings is left as it is (the owner, the same night: "Leave the mission price labels out").
 */

import type { Box } from './clearOf';

/** how far the arrow sits from the middle of the ring it points at (px), as before */
export const OVER = 46;
/** half the arrow's drawing each way (px): 32 by 36 px with its outline, turned any way its corners reach 24 px */
export const ARROW_R = 24;
const R = ARROW_R;
/** room a side needs to spare before the arrow goes back to it (px) */
const SPARE = 10;
/** the arrow at the edge comes in this far at most, of the way to the middle of the screen */
const MOST = 0.6;
/** and in steps of this (px) */
const STEP = 4;

const area = (a: Box): number => Math.max(0, a.right - a.left) * Math.max(0, a.bottom - a.top);
const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const grow = (a: Box, by: number): Box => ({ left: a.left - by, top: a.top - by, right: a.right + by, bottom: a.bottom + by });

/** How much of `a` lies under the boxes or off a screen `w` × `h` (px²): 0 where it is clear. */
export function hidden(a: Box, boxes: readonly Box[], w: number, h: number): number {
  let n = area(a) - overlap(a, { left: 0, top: 0, right: w, bottom: h });
  for (const b of boxes) n += overlap(a, b);
  return n;
}

/** The arrow drawn with its middle at (x, y). */
export const arrowBox = (x: number, y: number): Box => ({ left: x - R, top: y - R, right: x + R, bottom: y + R });

/** The arrow at the edge with its distance: under it in the top half of a screen `h` high, over it in the bottom half. */
export const edgeBox = (x: number, y: number, h: number): Box =>
  y > h / 2 ? { left: x - 30, top: y - 30, right: x + 30, bottom: y + R } : { left: x - 30, top: y - R, right: x + 30, bottom: y + 36 };

export interface Spot {
  x: number;
  y: number;
  /** which way it points, in degrees: 0 up, 90 right, 180 down */
  rot: number;
  /** 0 above the ring, 1 below it, 2 left of it, 3 right of it */
  side: number;
}

/**
 * Where the arrow goes over a ring at (x, y) on a screen `w` × `h`: above it pointing down; where that spot is
 * hidden, below it pointing up, else left or right of it pointing at it; the least hidden of them where none is
 * clear. `last` is the side it had the frame before, which it keeps while that side is clear.
 */
export function overRing(x: number, y: number, boxes: readonly Box[], w: number, h: number, last = 0): Spot {
  const spots: Spot[] = [
    { x, y: y - OVER, rot: 180, side: 0 },
    { x, y: y + OVER, rot: 0, side: 1 },
    { x: x - OVER, y, rot: 90, side: 2 },
    { x: x + OVER, y, rot: -90, side: 3 },
  ];
  let best = spots[0];
  let least = Infinity;
  for (const s of spots) {
    const a = arrowBox(s.x, s.y);
    if (hidden(s.side === last ? a : grow(a, SPARE), boxes, w, h) === 0) return s;
    const n = hidden(a, boxes, w, h);
    if (n < least) {
      least = n;
      best = s;
    }
  }
  return best;
}

/**
 * Where the arrow at the edge of a screen `w` × `h` goes, from (x, y) where the edge puts it: in along its own
 * line toward the middle of the screen until it and its distance are clear of the boxes, at most `MOST` of the
 * way; the least hidden spot on the way where none is clear.
 */
export function inFromEdge(x: number, y: number, boxes: readonly Box[], w: number, h: number): { x: number; y: number } {
  const d = Math.hypot(w / 2 - x, h / 2 - y);
  let best = { x, y };
  let least = Infinity;
  for (let i = 0; i * STEP <= d * MOST; i++) {
    const t = d > 0 ? (i * STEP) / d : 0;
    const p = { x: x + (w / 2 - x) * t, y: y + (h / 2 - y) * t };
    const n = hidden(edgeBox(p.x, p.y, h), boxes, w, h);
    if (n === 0) return p;
    if (n < least) {
      least = n;
      best = p;
    }
  }
  return best;
}

// ------------------------------------------------------------------ the names of the sights

/** a name over a sight keeps this far from the edge of the screen (px) */
const NAME_EDGE = 6;
/** a name put under its sight starts this far below the spot it was over (px) */
const NAME_UNDER = 26;
/** room a name keeps to a box, and one at the edge to the side of the screen (px) */
const NAME_GAP = 4;

/** How much of `a` lies under the boxes (px²), whatever the screen. */
const under = (a: Box, boxes: readonly Box[]): number => boxes.reduce((n, b) => n + overlap(a, b), 0);

/**
 * Where the name of a sight in the picture goes (the owner's phone, 13 December 2026: "★ Reichstag · 240 m" lay
 * across the line of the job). The name is `lw` × `lh` px and sits over the sight, its bottom middle at (x, y),
 * pushed sideways to stay on a screen `w` wide. Where that lies on one of the game's boxes it goes under the sight
 * instead, and where that does too it is not shown (null): a name is an extra, the job's line is not.
 * `last` is the side it had the frame before (0 over, 1 under, -1 not shown), kept while it is clear; another side
 * is taken only with room to spare, so the name does not flicker at the edge of a box.
 */
export function nameOver(x: number, y: number, lw: number, lh: number, boxes: readonly Box[], w: number, last = 0): { left: number; top: number; side: number } | null {
  const left = Math.max(NAME_EDGE, Math.min(w - lw - NAME_EDGE, x - lw / 2));
  for (const [side, top] of [[0, y - lh], [1, y + NAME_UNDER]] as const) {
    const a: Box = { left, top, right: left + lw, bottom: top + lh };
    if (under(grow(a, side === last ? NAME_GAP : SPARE), boxes) === 0) return { left, top, side };
  }
  return null;
}

/**
 * Where the name of a sight out of the picture goes: at the edge on the side it lies, its middle at (x, y), and
 * from there in along its line toward the middle of a screen `w` × `h` until it is clear of the boxes and all on
 * the screen, at most `MOST` of the way. Null where no spot on the way is clear: it is then not shown.
 */
export function nameAtEdge(x: number, y: number, lw: number, lh: number, boxes: readonly Box[], w: number, h: number): { left: number; top: number } | null {
  const d = Math.hypot(w / 2 - x, h / 2 - y);
  for (let i = 0; i * STEP <= d * MOST; i++) {
    const t = d > 0 ? (i * STEP) / d : 0;
    const cx = x + (w / 2 - x) * t;
    const cy = y + (h / 2 - y) * t;
    const a: Box = { left: cx - lw / 2, top: cy - lh / 2, right: cx + lw / 2, bottom: cy + lh / 2 };
    if (hidden(grow(a, NAME_GAP), boxes, w, h) === 0) return { left: a.left, top: a.top };
  }
  return null;
}
