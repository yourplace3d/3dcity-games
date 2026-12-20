import { describe, expect, it } from 'vitest';
import { Guidance } from '../src/arrival';
import { dragAngle, dragSpot } from '../src/firstDrive';
import script from '../tools/preview-storage.js?raw';

describe('the first drive', () => {
  it('teaches before pickup and after a long stop, never during a normal turn', () => {
    const guide = new Guidance();
    expect(guide.teach).toBe(true);
    guide.tick(.1, 2, 45);
    expect(guide.teach).toBe(false);
    guide.reset(true);
    guide.tick(4, 0, 100);
    expect(guide.teach).toBe(false);
    guide.tick(0, 0, 100);
    expect(guide.teach).toBe(false);
    guide.tick(4, 0, 100);
    expect(guide.teach).toBe(true);
    guide.tick(.1, 4, 96);
    expect(guide.teach).toBe(false);
    guide.reset();
    expect(guide.teach).toBe(true);
  });

  it('points along the projected street and falls back to the car heading', () => {
    expect(dragAngle([.5, 1], 0, 1200, 600)).toBeCloseTo(-Math.PI / 4);
    expect(dragAngle([-1, -.5], 0, 600, 1200)).toBeCloseTo(3 * Math.PI / 4);
    expect(dragAngle(null, .9, 600, 1200)).toBe(.9);
    expect(dragAngle([0, 0], -.6, 600, 1200)).toBe(-.6);
  });

  it.each([[1180, 820], [820, 1180], [390, 844], [844, 390], [360, 740]])('shows the drag inside the pad at %i by %i', (w, h) => {
    const coach = { left: 12, right: 472, top: h - 172, bottom: h - 24 };
    const spot = dragSpot(w, h, [coach])!;
    expect(spot.x - spot.size / 2).toBeGreaterThan(0);
    expect(spot.x + spot.size / 2).toBeLessThan(w * .62);
    expect(spot.y - spot.size / 2).toBeGreaterThan(70);
    expect(spot.y + spot.size / 2).toBeLessThan(coach.top);
    expect(dragSpot(w, h, [{left: 0, right: w, top: 0, bottom: h}])).toBeNull();
  });
});

it('a first5 link always replays with a fresh store and leaves other saves intact', () => {
  const values = new Map([['3da-coached','1'], ['3da-preview/pr-12/3da-story','progress']]);
  const real = { getItem: (key: string) => values.get(key) ?? null };
  const tab = new Map<string,string>();
  const open = () => {
    const page = { localStorage: real as Storage };
    new Function('window','location','sessionStorage', script.replace('__PREVIEW__','"pr-12"'))(
      page, {search: '?first5&try=christmas'}, { getItem: (k: string) => tab.get(k), setItem: (k: string, v: string) => tab.set(k, v) },
    );
    return page.localStorage;
  };
  const one = open();
  expect(one.length).toBe(0);
  one.setItem('3da-coached','1');
  one.setItem('3da-story','test');
  one.setItem('3da-lang','de');
  expect(one.getItem('3da-story')).toBe('test');
  expect(one.key(0)).toBe('3da-coached');
  const two = open();
  expect(two.getItem('3da-lang')).toBe('de');
  expect(two.getItem('3da-coached')).toBeNull();
  expect(two.getItem('3da-story')).toBeNull();
  expect(real.getItem('3da-coached')).toBe('1');
  expect(real.getItem('3da-preview/pr-12/3da-story')).toBe('progress');
});

it('keeps the crew trial across sessions without importing or overwriting ordinary progress', () => {
  const values = new Map([['3da-story','live'], ['3da-preview/pr-12/3da-story','regular']]);
  const real = {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
    removeItem: (k: string) => values.delete(k),
    key: (i: number) => [...values.keys()][i] ?? null,
  };
  const open = (mode = 'crew') => {
    const page = { localStorage: real as Storage };
    new Function('window','location','document', script.replace('__PREVIEW__','"pr-12"'))(
      page, {search: '?try=' + mode + ',radio'}, {createElement: () => ({}), head: {appendChild() {}}},
    );
    return page.localStorage;
  };
  expect(open().getItem('3da-story')).toBeNull();
  open().setItem('3da-story', 'fleet');
  expect(open().getItem('3da-story')).toBe('fleet');
  expect(open('team').getItem('3da-story')).toBeNull();
  open('team').setItem('3da-story', 'joint');
  expect(open('team').getItem('3da-story')).toBe('joint');
  expect(open().getItem('3da-story')).toBe('fleet');
  open().clear();
  expect(values.get('3da-story')).toBe('live');
  expect(values.get('3da-preview/pr-12/3da-story')).toBe('regular');
});
