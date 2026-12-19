import { lang, T } from './i18n';
import { MAX_HEAT, type Pursuit } from './game/pursuit';
import type { Game } from './game/game';

/** One stable place to look throughout a chase. Announce phase changes, never every timer tick. */
export function pursuitUi(panel: HTMLElement) {
  const title = panel.querySelector('strong')!;
  const tip = panel.querySelector('small')!;
  const stars = panel.querySelector<HTMLElement>('.stars')!;
  const meter = panel.querySelector<HTMLElement>('.pursuit-meter i')!;
  const time = panel.querySelector('time')!;
  const words = T.pursuit;
  let result: 'clear' | 'escaped' = 'clear';
  let until = 0;
  let bonus = 0;
  let previous = '';
  let lastTime = '';
  let lastFill = -1;
  const notice: Game['onPolice'] = (what) => {
    if (what === 'wrongWay') return;
    result = what === 'lostThem' ? 'escaped' : 'clear';
    until = performance.now() + 2600;
  };
  function paint(p: Pursuit | null) {
    if (p) until = 0;
    const phase = p?.phase ?? (performance.now() < until ? result : null);
    if (!phase) {
      if (!panel.hidden) panel.hidden = true;
      previous = '';
      return;
    }
    const level = p?.level ?? 0;
    const key = phase + level + ':' + bonus;
    if (key !== previous) {
      panel.dataset.phase = phase;
      const [heading, hint] = phase === 'escaped' ? [words.escaped, words.bonus(bonus)] : words[phase];
      title.textContent = heading;
      tip.textContent = hint;
      stars.hidden = level === 0;
      for (let i = 0; i < stars.children.length; i++) stars.children[i].classList.toggle('on', i < level);
      panel.setAttribute('aria-label', [heading, level ? T.heatLabel + ' ' + level + '/' + MAX_HEAT : '', hint].filter(Boolean).join('. '));
      panel.hidden = false;
      previous = key;
    }
    let clock = '';
    if (p?.phase === 'hidden') clock = Math.ceil(p.seconds) + 's';
    if (p?.phase === 'stopping') {
      const seconds = (Math.ceil(p.seconds * 10) / 10).toFixed(1);
      clock = (lang === 'en' ? seconds : seconds.replace('.', ',')) + 's';
    }
    if (clock !== lastTime) time.textContent = lastTime = clock;
    const fill = Math.round((p?.fraction ?? 1) * 100);
    if (fill !== lastFill) {
      meter.style.transform = 'scaleX(' + fill / 100 + ')';
      lastFill = fill;
    }
  }
  return { notice, paint, reset: () => { until = 0; }, earned: (points: number) => { bonus = points; } };
}
