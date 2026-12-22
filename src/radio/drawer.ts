/** how long the tuner stays open after FM or one of its own controls was last touched (ms) */
export const OPEN_MS = 4500;

/**
 * The tuner's panel. In the game (`minimal`) it is shut while the radio plays, so that the lit FM button is
 * all the radio shows: a tap on FM opens it, a touch on it keeps it open, and it shuts by itself after
 * `OPEN_MS` or at once when the player touches anything else. Elsewhere (the listening room) it stays open
 * for as long as the radio plays.
 */
export function drawer(power: HTMLElement, bar: HTMLElement, minimal: boolean) {
  let timer: number | undefined;
  let held = false;
  const show = (open: boolean) => {
    window.clearTimeout(timer);
    timer = undefined;
    bar.hidden = !open;
    if (minimal) power.setAttribute('aria-expanded', String(open));
  };
  const shut = () => show(false);
  const open = () => {
    show(true);
    if (minimal && !held) timer = window.setTimeout(shut, OPEN_MS);
  };
  if (minimal) {
    // a finger on the volume keeps the panel for as long as it is down
    bar.addEventListener('pointerdown', () => {
      held = true;
      if (!bar.hidden) show(true);
    });
    for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => {
      if (!held) return;
      held = false;
      if (!bar.hidden) open();
    });
    for (const type of ['input', 'click', 'keydown']) bar.addEventListener(type, () => { if (!bar.hidden) open(); });
    // the steering, the brake, another button: out of the way at once
    document.addEventListener('pointerdown', (e) => {
      const at = e.target as Node | null;
      if (bar.hidden || !at || bar.contains(at) || power.contains(at)) return;
      held = false;
      shut();
    }, true);
  }
  return { open, shut, shown: () => !bar.hidden };
}
