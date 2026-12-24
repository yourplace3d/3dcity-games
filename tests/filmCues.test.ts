import { describe, expect, it } from 'vitest';
import { FilmCues, groups } from '../src/filmCues';
import { T } from '../src/i18n';
import type { Game } from '../src/game/game';

const empty = { car: null, order: null, find: null, job: null };
const city = { home: false, hire: false, garage: false, depot: false, branch: false };

describe('short films', () => {
  it('lists every localized scene once', () => {
    expect(groups.map(g => g.length)).toEqual([5, 6]);
    expect(groups.flat().sort()).toEqual(Object.keys(T.films).sort());
    for (const film of Object.values(T.films)) expect(film).toHaveLength(3);
  });

  it.each(['plain', 'rush', 'supply', 'clean'])('keeps %s pickups free of films', kind => {
    const cues = new FilmCues();
    const job = { kind } as Game['job'];
    expect(cues.drive({ ...empty, job })).toBeUndefined();
    expect(cues.drive({ ...empty, job })).toBeUndefined();
  });

  it('does not present unrelated parcel or vehicle advice on special jobs', () => {
    const cues = new FilmCues();
    for (const special of [{ gift: 'tree' }, { party: true }, { care: {} }, { order: 'stock-in' }]) {
      const job = { kind: 'plain', ...special } as Game['job'];
      expect(cues.drive({ ...empty, job })).toBeUndefined();
    }
    const job = { kind: 'plain', gem: { what: 'stops' } } as Game['job'];
    expect(cues.drive({ ...empty, job })).toBe('truck');
    const find = {} as Game['find'];
    expect(cues.drive({ ...empty, find })).toBeUndefined();
    expect(cues.drive({ ...empty, find, car: { kind: 'sport' } as Game['car'] })).toBeUndefined();
  });

  it.each([['sedan', 'cab', 'taxi'], ['sedan', 'taxi2', 'taxi'], ['van', 'truck', 'truck'],
    ['sport', '', 'sport'], ['bus', '', 'bus'], ['van', '', undefined]])('entering %s %s', (kind, look, film) => {
    const cues = new FilmCues();
    const car = { kind, look } as Game['car'];
    expect(cues.drive({ ...empty, car })).toBe(film);
    expect(cues.drive({ ...empty, car })).toBeUndefined();
  });

  it('waits for a taxi even after a fare is accepted and introduces freight at acceptance', () => {
    const cues = new FilmCues();
    const car = { kind: 'sport' } as Game['car'];
    const order = { id: 'ride', fare: {} } as Game['order'];
    expect(cues.drive({ ...empty, order, car })).toBeUndefined();
    const taxi = { kind: 'sedan', look: 'taxi' } as Game['car'];
    expect(cues.drive({ ...empty, order, car: taxi })).toBe('taxi');
    expect(cues.drive({ ...empty, order, car })).toBeUndefined();
    expect(cues.drive({ ...empty, order: { id: 'freight' } as Game['order'] })).toBe('freight');
  });

  it('keeps The Keys available for replay without introducing it on a garage purchase', () => {
    const cues = new FilmCues();
    cues.business(city);
    expect(cues.business({ ...city, garage: true })).toBe('garage');
    const withVan = { ...city, garage: true, keys: true };
    expect(cues.business(withVan)).toBeUndefined();
    expect(groups[0]).toContain('keys');
  });

  it('ignores existing assets on load and responds to new acquisitions', () => {
    for (const id of Object.keys(city)) {
      const cues = new FilmCues();
      const bought = { ...city, [id]: true };
      expect(cues.business(bought)).toBeUndefined();
      expect(cues.business(city)).toBeUndefined();
      expect(cues.business(bought)).toBe(id);
      expect(cues.business(bought)).toBeUndefined();
    }
  });
});
