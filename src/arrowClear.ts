/**
 * The yellow arrow and the pay over the rings keep clear of the game's boxes and buttons (the owner, 6 December
 * 2026: "Do 2. Now", on a picture of the arrow half under the house button). Both are laid over the 3D picture
 * each frame, where the ring or the goal is, and nothing kept them from the cash box, the buttons and the
 * little map: over a ring near the top edge the arrow went under the house button, and the pay of a ring
 * there lay over the cash box and the little map.
 *
 * - Over a ring in the picture the arrow sits above it, pointing down, as before. Where that spot is under a
 *   box or a button, or off the screen, it sits below the ring pointing up, else beside it pointing at it. It
 *   goes back to a side it left only with room to spare, so it does not flicker at the edge of a box.
 * - At the edge of the screen, pointing to a goal out of the picture, it comes in along its own line toward
 *   the middle of the screen until it and its distance are clear. It still points the same way.
 * - A ring's pay is not shown where it would lie over a box or a button.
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

/** Whether a ring's pay, `tw` × `th` px with the middle of its bottom edge at (x, y), lies clear of the boxes. */
export function payClear(x: number, y: number, tw: number, th: number, boxes: readonly Box[]): boolean {
  const a = { left: x - tw / 2, top: y - th, right: x + tw / 2, bottom: y };
  return boxes.every((b) => overlap(a, b) === 0);
}
