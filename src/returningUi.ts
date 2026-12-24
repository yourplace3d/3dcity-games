/**
 * The cards for players from before the haulage opening, and the light reminder: the screen of
 * `game/returning.ts`. A trial behind `?try=haulage`; look and words from the drawings the owner accepted on 24
 * December 2026 (the menus and HUD session's, in the private multiplayer repository).
 *
 * First card, once: "See the story" (yellow, first) or "Carry on as before". It wants an answer, and both are
 * harmless: no Escape, and a page closed without one asks again. Second card: how to start the story. "Not now"
 * and Escape leave everything as it is, and the reminder stays.
 */
import { T } from './i18n';
import './returning.css';

type Art = 'yard' | 'people' | 'van' | 'flat';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...inside: Array<Node | string>): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...inside);
  return e;
}
function art(what: Art, cls = ''): HTMLElement {
  const i = el('i', `rt-art ${what} ${cls}`.trim());
  i.setAttribute('aria-hidden', 'true');
  return i;
}
export function button(cls: string, click: () => void, ...inside: Array<Node | string>): HTMLButtonElement {
  const b = el('button', cls, ...inside);
  b.type = 'button';
  b.addEventListener('click', click);
  return b;
}
export function header(what: Art, title: string, label = '', tall = false): HTMLElement {
  const h = el('h1', '', title);
  h.id = 'rt-title';
  return el('header', tall ? 'tall' : '', art(what), el('div', '', ...(label ? [el('span', 'label', label)] : []), h));
}

/** The card that is up, over the start screen, the menu or the game. One at a time. */
let up: { root: HTMLElement; back: Element | null; escape?: () => void } | null = null;
export const cardUp = (): boolean => !!up;

export function closeCard(): void {
  if (!up) return;
  const { root, back } = up;
  up = null;
  root.remove();
  if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
}

/** Puts a card up in place of any other. `escape`: what Escape does; without it the card wants an answer. */
export function showCard(parts: HTMLElement[], escape?: () => void): HTMLElement {
  const back = up ? up.back : document.activeElement;
  up?.root.remove();
  const card = el('article', '', ...parts);
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'rt-title');
  const root = el('div', 'rt', card);
  root.id = 'returning';
  document.body.append(root);
  up = { root, back, escape };
  // the card itself, not its first button: a ring round "See the story" would be a third colour nobody asked for
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
  return root;
}

// While a card is up its keys are its own: the game's (menu, map, driving) and the menu's stay out of it
addEventListener('keydown', (e) => {
  if (!up) return;
  e.stopImmediatePropagation();
  if (e.key === 'Escape') {
    e.preventDefault();
    if (!e.repeat) up.escape?.();
  } else if (e.key === 'Tab') {
    const all = [...up.root.querySelectorAll<HTMLElement>('button:not([disabled]), a, textarea')];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = at < 0 ? 0 : (at + (e.shiftKey ? all.length - 1 : 1)) % all.length;
    e.preventDefault();
    all[to]?.focus();
  }
}, true);

/** The first card. `played`: there is a game to carry on with; who only looked around is not told it is still here. */
export function firstCard(played: boolean, answer: (see: boolean) => void): void {
  const t = T.returning;
  const say = (see: boolean) => () => {
    closeCard();
    answer(see);
  };
  showCard([
    header('yard', t.title, t.back, true),
    el('section', '', el('p', '', played ? `${t.text} ${t.still}` : t.text)),
    el('footer', '', button('gold', say(true), t.see), button('second', say(false), t.asBefore)),
  ]);
}

/** The second card. `fresh`: starting from zero is offered (it is not while an old game is already kept). */
export function secondCard(fresh: boolean, answer: (how: 'bring' | 'fresh' | null) => void): void {
  const t = T.returning;
  const say = (how: 'bring' | 'fresh' | null) => () => {
    closeCard();
    answer(how);
  };
  showCard([
    header('yard', t.how),
    el('section', '',
      ...(fresh ? [button('opt', say('fresh'), art('van'), el('span', '', el('b', '', t.fresh), el('small', '', t.freshText)))] : []),
      button('opt', say('bring'), art('flat'), el('span', '', el('b', '', t.bring)))),
    el('footer', '', button('second', say(null), T.notNow)),
  ], say(null));
}

/** The reminder's row; made once for each of its two places. */
export function remindRow(tap: () => void): HTMLButtonElement {
  const b = button('rt-remind', tap, art('van', 'vehicle'), el('span', '', T.returning.remind));
  b.hidden = true;
  return b;
}
