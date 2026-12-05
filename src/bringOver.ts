/**
 * The way back to a game from before the move (29 November 2026).
 *
 * The game used to live at yourplace3d.github.io/3dcity-games and lives at mindmacher.com/3da now. A
 * browser keeps each address's store apart, so a game played at the old address stays there. The old
 * address forwards here and hands the game over in the link (`tools/site/forwarder.html`, taken in by
 * `tools/carry-in.js` before the game runs), but someone who comes back by a mindmacher.com link, from a
 * post or a video, never passes it: they find a start screen with nothing of theirs on it.
 *
 * So the start screen says where the game is, to a browser with no home here and no game saved online:
 * one small line, whose link goes to the old address with `?bringover=1` and comes back with the game. It
 * asks first where deliveries were made here, as the earlier game takes their place, and leaves a note in
 * the tab that it was asked for here: a link alone replaces no game that was played. What came of it is
 * said once in the same place; a browser that has been through it is not offered it again (`3da-bring`,
 * written by `carry-in.js`). The line goes at the end of January 2027: whoever comes back has by then.
 */

import { T } from './i18n';

/** the game's old address */
export const OLD_HOME = 'https://yourplace3d.github.io/3dcity-games/';
/** the line is shown until then */
const UNTIL = Date.UTC(2027, 1, 1);
/** kept by `tools/carry-in.js` once a game was brought over, or looked for and not found */
const TRIED = '3da-bring';
/** what `tools/carry-in.js` leaves for this tab to say about a game that was asked for */
const SAID = '3da-brought';
/** left in this tab when the link is taken: `tools/carry-in.js` replaces a game with deliveries only with it */
const ASK = '3da-bring-ask';

export interface Here {
  /** homes owned in this browser */
  homes: number;
  /** whether the game here is saved online: such a game has a home of its own on the server */
  saved: boolean;
  /** whether this browser has been through it already */
  tried: boolean;
  /** a build that carries its map along has no saved games */
  baked: boolean;
  now: number;
}

/** Whether the start screen offers to bring an earlier game over. */
export const offers = (h: Here): boolean => !h.baked && !h.tried && !h.saved && h.homes === 0 && h.now < UNTIL;

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The line on the start screen. `here` gives the homes and deliveries of the game in this browser.
 * Returns what draws it again, for when a home is bought.
 */
export function wireBring(box: HTMLElement, here: () => { homes: number; delivered: number }, baked: boolean): () => void {
  let said: string | null = null;
  try {
    said = sessionStorage.getItem(SAID);
    sessionStorage.removeItem(SAID);
  } catch {
    /* nothing to say */
  }
  const has = (k: string): boolean => {
    try {
      return localStorage.getItem(k) !== null;
    } catch {
      // no store: there is nothing here that a game could be brought into
      return true;
    }
  };
  const draw = (): void => {
    if (said === 'yes' || said === 'none') {
      box.textContent = said === 'yes' ? T.bringDone : T.bringNone;
      box.hidden = false;
      return;
    }
    const now = here();
    box.hidden = !offers({ homes: now.homes, saved: has('3da-save-code'), tried: has(TRIED), baked, now: Date.now() });
    if (box.hidden) return;
    box.innerHTML = `${esc(T.bringLine)} <a href="${OLD_HOME}?bringover=1">${esc(T.bringLink)}</a>`;
    box.querySelector('a')!.addEventListener('click', (e) => {
      // the earlier game takes the place of the one here: asked where there is something to lose
      if (here().delivered > 0 && !confirm(T.bringAsk)) {
        e.preventDefault();
        return;
      }
      // the proof, for `carry-in.js` on the way back, that it was asked for here and not by a link
      try {
        sessionStorage.setItem(ASK, '1');
      } catch {
        /* without it a game with deliveries stays as it is */
      }
    });
  };
  draw();
  if (said === 'yes' || said === 'none') {
    // the answer to what was asked for a moment ago: where it is seen, and read out
    box.setAttribute('role', 'status');
    requestAnimationFrame(() => box.scrollIntoView({ block: 'center' }));
  }
  return draw;
}
