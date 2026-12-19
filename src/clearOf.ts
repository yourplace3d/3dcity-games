/**
 * The layout helper can place both on the same side. The current HUD keeps listings
 * at the opposite edge, so only the radio needs to move with the little map.
 */

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** room left between them (px) */
const GAP = 8;
/** nothing goes nearer the edge of the screen than this (px) */
const EDGE = 12;

const meet = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const across = (a: Box, b: Box) => a.left < b.right && b.left < a.right;
const moved = (b: Box, top: number, right = b.right): Box => ({ left: right - (b.right - b.left), top, right, bottom: top + (b.bottom - b.top) });

/**
 * Where the bar and the panel go, from where the style sheet puts them (`bar`, `panel`; null when not
 * shown) and where the little map is (null when hidden): the bar's top, and the panel's top and right
 * edge, all in px from the top left of the screen.
 */
export function clearOf(map: Box | null, bar: Box | null, panel: Box | null): { bar: Box | null; panel: Box | null } {
  let b = bar;
  if (b && map && meet(b, map)) b = moved(b, map.bottom + GAP);
  let p = panel;
  if (p) {
    // under the bar, where the bar is above it
    if (b && across(p, b) && b.top < p.bottom && p.top < b.bottom + GAP) p = moved(p, b.bottom + GAP);
    if (map && meet(p, map)) {
      // beside the little map, where there is room left of it; under the bar still, if the bar reaches there
      const right = map.left - GAP;
      if (right - (p.right - p.left) >= EDGE) {
        p = moved(p, panel!.top, right);
        if (b && across(p, b) && b.top < p.bottom && p.top < b.bottom + GAP) p = moved(p, b.bottom + GAP, right);
      } else p = moved(p, Math.max(p.top, map.bottom + GAP));
    }
  }
  return { bar: b, panel: p };
}

/** The street drawer has its own edge and scroll budget. Move only the active
 * radio bar when it would cover the map, including after a minimap drag. */
export function keepClear(bars: HTMLElement[], map: HTMLElement): void {
  const box = (el: HTMLElement): Box | null => {
    if (el.hidden || !el.offsetParent) return null;
    const r = el.getBoundingClientRect();
    return r.width && r.height ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null;
  };
  const place = (): void => {
    const bar = bars.find((el) => !el.hidden);
    if (!bar) return;
    bar.style.top = '';
    const before = box(bar);
    const after = clearOf(box(map), before, null).bar;
    if (after && after.top !== before?.top) bar.style.top = `${Math.round(after.top)}px`;
  };
  // once a frame at most, when the bar, the panel, the little map or the screen changes
  let asked = 0;
  const soon = (): void => {
    if (!asked) asked = requestAnimationFrame(() => {
      asked = 0;
      place();
    });
  };
  const watch = new MutationObserver(soon);
  for (const el of bars) watch.observe(el, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true, characterData: true });
  watch.observe(map, { attributes: true, attributeFilter: ['data-corner', 'style', 'hidden'] });
  // the body's class (the radio on, a touch screen) and its screen (back to play from a menu)
  watch.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-screen'] });
  addEventListener('resize', soon);
  // and now and then, for what moves the little map otherwise (the screen turned, the toolbar of a phone's browser)
  setInterval(soon, 1000);
}
