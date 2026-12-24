/**
 * The cards for players from before the haulage opening, and the light reminder: the screen of
 * `game/returning.ts`. A trial behind `?try=haulage`; look and words from the drawings the owner accepted on 24
 * December 2026 (the menus and HUD session's, in the private multiplayer repository).
 *
 * First card, once: "See the story" (yellow, first) or "Carry on as before". It wants an answer, and both are
 * harmless: no Escape, and a page closed without one asks again. Second card: how to start the story. "Not now"
 * and Escape leave everything as it is, and the reminder stays.
 *
 * Feedback, once the story is played: a box of 300 characters, and the Discord. While a phone's keyboard is up the
 * card shrinks to the question, the box, the count and Send, at the top of what is left of the screen.
 */
import { inviteLink, inviting } from './discord';
import { FEEDBACK_MAX, FEEDBACK_MIN, mailbox, staged, type Sent } from './feedback';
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
  document.documentElement.style.removeProperty('--rt-vis');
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

/** One sentence that has to be read, and the way on. */
export function noticeCard(text: string): Promise<void> {
  return new Promise((done) => {
    const ok = (): void => {
      closeCard();
      done();
    };
    showCard([header('yard', T.returning.back), el('section', '', el('p', '', text)), el('footer', '', button('gold', ok, T.gotIt))], ok);
  });
}

/** The reminder's row; made once for each of its two places. */
export function remindRow(tap: () => void): HTMLButtonElement {
  const b = button('rt-remind', tap, art('van', 'vehicle'), el('span', '', T.returning.remind));
  b.hidden = true;
  return b;
}

/** What was written and not sent, while the page is open: "Not now" and a later card do not lose it. */
let draft = '';

export interface FeedbackHost {
  /** what the server says to the text */
  send: (text: string) => Promise<Sent>;
  /** the Discord was opened from the card; the card stays */
  discord: () => void;
  /** the card is gone, however it went */
  closed: () => void;
}

/** How the new beginning was. "Not now" and Escape close it; a text that did not arrive stays in the box. */
export function feedbackCard(host: FeedbackHost): void {
  const t = T.returning;
  const close = (): void => {
    closeCard();
    host.closed();
  };
  const discord = (cls: string, text: string): HTMLElement[] => {
    if (!inviting()) return [];
    const a = inviteLink('back', text);
    a.className = cls;
    a.addEventListener('click', () => host.discord());
    return [a];
  };
  const shown = staged(location.search);
  const small = (text: string): HTMLElement => el('small', 'note', text);

  const box = el('textarea');
  box.id = 'rt-box';
  box.maxLength = FEEDBACK_MAX;
  box.rows = 3;
  box.value = draft;
  box.setAttribute('aria-labelledby', 'rt-ask');
  box.setAttribute('aria-describedby', 'rt-count rt-kept');
  const count = el('div', 'count');
  count.id = 'rt-count';
  // where nothing is sent the line that says how it is stored would be untrue
  const kept = small(shown || mailbox() ? t.kept : t.closed);
  kept.id = 'rt-kept';
  const preview = small(t.staged);
  const status = el('p', 'status');
  status.setAttribute('role', 'status');
  status.hidden = true;
  const question = el('p', '', t.ask, el('i', '', ` ${t.askHint}`));
  question.id = 'rt-ask';

  let sending = false;
  const send = button('gold', () => void go(), t.send);
  const foot = el('footer', '', send, el('div', 'pair', ...discord('second', t.discord), button('second', close, T.notNow)));
  const root = showCard([header('people', t.knew), el('section', '', question, box, count, status, kept, ...(shown ? [preview] : [])), foot], close);

  const grow = (): void => {
    draft = box.value;
    box.style.height = 'auto';
    box.style.height = `${Math.max(80, box.scrollHeight + 2)}px`;
    count.textContent = `${box.value.length} / ${FEEDBACK_MAX}`;
    count.classList.toggle('near', FEEDBACK_MAX - box.value.length <= 20);
    send.disabled = sending || box.value.trim().length < FEEDBACK_MIN;
  };
  const go = async (): Promise<void> => {
    if (sending || send.disabled) return;
    sending = true;
    grow();
    const said = await host.send(box.value.trim());
    sending = false;
    if (said === 'sent') draft = '';
    // closed meanwhile: what was written is kept for the next card, unless it arrived
    if (up?.root !== root) return;
    if (said === 'sent') return thanks();
    box.blur();
    status.textContent = said === 'full' ? t.full : said === 'failed' ? t.failed : t.notSent;
    status.hidden = false;
    kept.hidden = preview.hidden = true;
    if (said === 'full') {
      box.readOnly = true;
      count.hidden = true;
      foot.replaceChildren(...discord('gold', t.discord), button('second', close, T.notNow));
    }
    grow();
  };
  const thanks = (): void => {
    showCard([
      header('people', t.thanks, '', true),
      el('section', '', el('p', '', t.more), ...discord('second ask', t.direct), ...(shown ? [small(t.staged)] : [])),
      el('footer', '', button('gold', close, t.game)),
    ], close);
  };
  box.addEventListener('input', () => {
    status.hidden = true;
    kept.hidden = preview.hidden = false;
    grow();
  });
  // a phone's keyboard takes half the screen: the card goes to the top and keeps to what is needed for writing
  box.addEventListener('focus', () => {
    if (box.readOnly || !document.body.classList.contains('touch')) return;
    room();
    root.classList.add('typing');
  });
  box.addEventListener('blur', () => root.classList.remove('typing'));
  // Send leaves the box in focus while it is pressed: else the card grows back under the finger and the tap misses
  for (const kind of ['pointerdown', 'mousedown'] as const) send.addEventListener(kind, (e) => e.preventDefault());
  grow();
}

/** The room above a phone's keyboard: what the browser says, and 55% of the page where it does not say. */
function room(): void {
  const v = window.visualViewport;
  document.documentElement.style.setProperty('--rt-vis', `${Math.min(v?.height ?? Infinity, innerHeight * 0.55)}px`);
}
window.visualViewport?.addEventListener('resize', () => {
  if (up?.root.classList.contains('typing')) room();
});
