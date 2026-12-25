/**
 * Home, the screen of the haulage opening's trial (`openingUi.ts`, the plan `docs/opening-home.md`): two cards
 * only, Otto's and the list of the day's orders, and between them one plain row with the player's cash (since
 * 24 December 2026). Made in JavaScript the first time it is shown, and it is shown
 * only with the switch `?try=haulage` on: with the switch off the page holds nothing of it.
 *
 * It renders what it is given (`HomeShown`) and reports taps (`HomeAct`). It holds no rule and keeps nothing.
 *
 * THE MARKUP IS FIXED for the builder of the look (Part B of the plan); the approved look itself is not built
 * here, only what the screen needs to stand (`styles.css`, every rule under `#opening-home`):
 *
 *   section#opening-home.over  [data-first] [data-offer] [data-at="home|away"]
 *     article.oh  (role dialog)
 *       header.oh-head     h1.oh-title · small.oh-sub · button.oh-x
 *       div.oh-body        (the only part that scrolls)
 *         div.oh-otto      [data-line] [data-act="give|taxi|"]
 *                          i.oh-face · label.oh-name · p.oh-says · div.oh-bar > i · small.oh-today · button.oh-ask
 *                          (the bar and the button since 25 December 2026: his delivery's progress while he is
 *                          out, and the card's one button: "Give Otto one" on the first visit, "Drive a taxi")
 *         p.oh-cash        span (the label) · b (the player's cash now)
 *         h2.oh-h
 *         p.oh-own
 *         p.oh-step        [data-for="otto|you"]
 *         p.oh-none
 *         button.oh-row × n  [data-id] [data-mark="otto|you|out|"]   span.oh-what · b.oh-pay · em.oh-who
 *       footer.oh-foot     button.oh-go [data-kind="drive|send|way"] · button.oh-skip [data-kind="just|back|self"]
 *
 * A part with nothing to say is `hidden`, never left out, so that its place in the order is fixed.
 */
import type { HomeAct, HomeShown } from './openingUi';

export function homeScreen(): (shown: HomeShown | null, act?: (a: HomeAct) => void) => void {
  let root: HTMLElement | null = null;
  let report: ((a: HomeAct) => void) | null = null;
  const part = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, into: HTMLElement): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag);
    e.className = cls;
    into.append(e);
    return e;
  };
  const q = <E extends HTMLElement = HTMLElement>(sel: string): E => root!.querySelector<E>(sel)!;
  /** Escape and P answer as the second button, and reach nothing behind the screen (the pause menu's keys) */
  const key = (e: KeyboardEvent): void => {
    if (!root || root.hidden || (e.code !== 'Escape' && e.code !== 'KeyP')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) report?.({ kind: 'skip' });
  };
  const make = (): void => {
    root = document.createElement('section');
    root.id = 'opening-home';
    root.className = 'over';
    root.hidden = true;
    const card = part('article', 'oh', root);
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'opening-home-title');
    card.tabIndex = -1;
    const head = part('header', 'oh-head', card);
    part('h1', 'oh-title', head).id = 'opening-home-title';
    part('small', 'oh-sub', head);
    const x = part('button', 'oh-x', head);
    x.type = 'button';
    x.textContent = '×';
    x.addEventListener('click', () => report?.({ kind: 'skip' }));
    const body = part('div', 'oh-body', card);
    const otto = part('div', 'oh-otto', body);
    part('i', 'oh-face', otto).setAttribute('aria-hidden', 'true');
    part('label', 'oh-name', otto);
    part('p', 'oh-says', otto);
    const bar = part('div', 'oh-bar', otto);
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    part('i', '', bar);
    part('small', 'oh-today', otto);
    const ask = part('button', 'oh-ask', otto);
    ask.type = 'button';
    ask.addEventListener('click', () => report?.({ kind: 'otto' }));
    // the player's cash, a plain row as the approved study draws it: Home covers the money at the top of the screen
    const cash = part('p', 'oh-cash', body);
    part('span', '', cash);
    part('b', '', cash);
    part('h2', 'oh-h', body);
    part('p', 'oh-own', body);
    part('p', 'oh-step', body);
    part('p', 'oh-none', body);
    part('div', 'oh-rows', body);
    const foot = part('footer', 'oh-foot', card);
    const go = part('button', 'oh-go', foot);
    go.type = 'button';
    go.addEventListener('click', () => report?.({ kind: 'go' }));
    const skip = part('button', 'oh-skip', foot);
    skip.type = 'button';
    skip.addEventListener('click', () => report?.({ kind: 'skip' }));
    // a tap on a row (the rows are made anew at each change)
    body.addEventListener('click', (e) => {
      const row = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('button.oh-row');
      if (row && !row.disabled && row.dataset.id) report?.({ kind: 'tap', id: row.dataset.id });
    });
    document.body.append(root);
    addEventListener('keydown', key, true);
  };
  const put = (sel: string, text: string): HTMLElement => {
    const e = q(sel);
    e.textContent = text;
    e.hidden = !text;
    return e;
  };
  return (shown, act) => {
    if (!shown) {
      report = null;
      if (root) root.hidden = true;
      return;
    }
    if (!root) make();
    const was = root!.hidden;
    report = act ?? null;
    root!.dataset.first = String(shown.first);
    root!.dataset.offer = String(shown.offer);
    root!.dataset.at = shown.atHome ? 'home' : 'away';
    put('.oh-title', shown.title);
    put('.oh-sub', shown.sub);
    q('.oh-x').setAttribute('aria-label', shown.skip.label);
    q('.oh-otto').dataset.line = shown.otto.line;
    put('.oh-name', shown.otto.name);
    put('.oh-says', shown.otto.says);
    put('.oh-today', shown.otto.today);
    const bar = q('.oh-bar');
    const pc = Math.round(Math.max(0, Math.min(1, shown.otto.bar ?? 0)) * 100);
    bar.hidden = shown.otto.bar === null;
    bar.setAttribute('aria-valuenow', String(pc));
    q('.oh-bar i').style.width = `${pc}%`;
    q('.oh-otto').dataset.act = shown.otto.act?.kind ?? '';
    put('.oh-ask', shown.otto.act?.label ?? '');
    q('.oh-cash span').textContent = shown.cash.label;
    q('.oh-cash b').textContent = shown.cash.sum;
    put('.oh-h', shown.heading);
    put('.oh-own', shown.own);
    put('.oh-step', shown.step.text).dataset.for = shown.step.who;
    put('.oh-none', shown.none);
    const rows = q('.oh-rows');
    rows.replaceChildren(...shown.rows.map((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'oh-row';
      b.dataset.id = r.id;
      b.dataset.mark = r.mark;
      b.disabled = !r.can;
      b.setAttribute('aria-pressed', String(r.mark === 'otto' || r.mark === 'you'));
      part('span', 'oh-what', b).textContent = r.what;
      part('b', 'oh-pay', b).textContent = r.pay;
      const who = part('em', 'oh-who', b);
      who.textContent = r.who;
      who.hidden = !r.who;
      return b;
    }));
    rows.hidden = !shown.rows.length;
    const go = q<HTMLButtonElement>('.oh-go');
    go.hidden = !shown.go;
    go.textContent = shown.go?.label ?? '';
    go.dataset.kind = shown.go?.kind ?? '';
    go.disabled = !shown.go?.on;
    const skip = q<HTMLButtonElement>('.oh-skip');
    skip.textContent = shown.skip.label;
    skip.dataset.kind = shown.skip.kind;
    root!.hidden = false;
    if (was) {
      q('.oh-body').scrollTop = 0;
      q('.oh').focus({ preventScroll: true });
    }
  };
}
