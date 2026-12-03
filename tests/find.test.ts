import { describe, expect, it } from 'vitest';
import { closeIn, describeCar, findPay, LOOKS, NEAR_M, SEE_M, seen, zoneAround, ZONE_MIN, ZONE_R } from '../src/game/find';
import { daysFrom, FIND_EVERY_DAYS, FIND_SCENE, findDue, findOpen, none, offer, playedOn, readStory, REGULARS, say, type Story } from '../src/game/story';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';

describe('the circle to search', () => {
  it('holds the car, never in its middle', () => {
    for (let k = 0; k < 200; k++) {
      const z = zoneAround([100, -50]);
      const d = Math.hypot(z.x - 100, z.y + 50);
      expect(z.r).toBe(ZONE_R);
      expect(d).toBeGreaterThanOrEqual(ZONE_R * 0.3 - 1e-9);
      expect(d).toBeLessThan(ZONE_R * 0.7);
    }
  });

  it('closes in on the car, the car always inside, down to its smallest', () => {
    let z = zoneAround([0, 0], ZONE_R, () => 0.99);
    for (let k = 0; k < 8; k++) {
      const next = closeIn(z, [0, 0]);
      expect(next.r).toBeLessThanOrEqual(z.r);
      expect(next.r).toBeGreaterThanOrEqual(ZONE_MIN);
      expect(Math.hypot(next.x, next.y)).toBeLessThanOrEqual(next.r * 0.7 + 1e-9);
      z = next;
    }
    expect(z.r).toBe(ZONE_MIN);
  });
});

describe('seeing the car', () => {
  it('near with a clear view, or very near whatever is between', () => {
    expect(seen(SEE_M - 1, true)).toBe(true);
    expect(seen(SEE_M - 1, false)).toBe(false);
    expect(seen(NEAR_M - 1, false)).toBe(true);
    expect(seen(SEE_M + 1, true)).toBe(false);
  });

  it('has a look the other cars never have, said in words', () => {
    expect(LOOKS.length).toBeGreaterThan(0);
    expect(describeCar('pink', 'van')).toBe('a pink van');
    expect(findPay(100)).toBe(150);
    expect(findPay(300)).toBe(230);
    // never more than a job's most
    expect(findPay(600)).toBe(300);
    expect(findPay(5000)).toBe(300);
  });
});

describe('the pump\'s scene', () => {
  const D0 = '2026-11-25';
  const D1 = '2026-11-26';
  const D2 = '2026-11-27';
  const after5 = (o: Partial<Story> = {}): Story => ({ ...none(), done: { 1: { day: D0 }, 2: { day: D0 }, 3: { day: D0 }, 4: { day: D0 }, 5: { day: D1 } }, open: 6, opened: D1, last: D1, said: [REGULARS], ...o });

  // chapter 9 open, and a story that is through (the owner, 3 December 2026: no day to wait for)
  const at9 = (o: Partial<Story> = {}): Story => after5({ open: 9, opened: D1, ...o });
  const through = (o: Partial<Story> = {}): Story => after5({ open: 11, opened: '', ...o });

  it('is chapter 9: asked as the chapter opens, the same day, and not before', () => {
    expect(findDue(none(), D2)).toBe(false);
    expect(findDue(after5(), D1)).toBe(false);
    expect(findDue(at9(), D1)).toBe(true);
    // not from a stranger: only once the people at the stations have said hello
    expect(findDue(at9({ said: [] }), D1)).toBe(false);
    // chapter 9 waiting to open is not yet asked
    expect(findDue(at9({ opened: '' }), D1)).toBe(false);
  });

  it('is offered once a day until it is played, and kept', () => {
    const s = offer(at9(), FIND_SCENE, D2);
    expect(findDue(s, D2)).toBe(false);
    expect(findDue(s, '2026-11-28')).toBe(true);
    expect(readStory(JSON.stringify(s)).offered).toEqual({ [FIND_SCENE]: D2 });
    expect(readStory('{"offered": {"x": "nope", "y": 3}}').offered).toEqual({});
  });

  it('comes round again five days after it was played, once the story is through (the owner: "once per 5 days")', () => {
    expect(FIND_EVERY_DAYS).toBe(5);
    const s = playedOn(offer(through(), FIND_SCENE, D2), FIND_SCENE, D2);
    expect(s.said).toContain(FIND_SCENE);
    expect(s.played).toEqual({ [FIND_SCENE]: D2 });
    for (const day of ['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01']) expect(findDue(s, day)).toBe(false);
    expect(findDue(s, '2026-12-02')).toBe(true);
    expect(findDue(s, '2026-12-20')).toBe(true);
    // put off that day, it is offered the next, as the first time
    const later = offer(s, FIND_SCENE, '2026-12-02');
    expect(findDue(later, '2026-12-02')).toBe(false);
    expect(findDue(later, '2026-12-03')).toBe(true);
    // played again: five days more
    const again = playedOn(later, FIND_SCENE, '2026-12-03');
    expect(findDue(again, '2026-12-07')).toBe(false);
    expect(findDue(again, '2026-12-08')).toBe(true);
    // the day it was played is kept in the browser; nonsense is not
    expect(readStory(JSON.stringify(again)).played).toEqual({ [FIND_SCENE]: '2026-12-03' });
    expect(readStory('{"played": {"x": "nope", "y": 3}}').played).toEqual({});
    // while a chapter before 9 is still on, it is not asked
    expect(findDue(after5(), '2026-12-20')).toBe(false);
  });

  it('a story that played it before it came round again holds no day for it: it is due at once', () => {
    expect(findDue(say(through(), FIND_SCENE), D2)).toBe(true);
  });

  it('can be begun at a garage too, by anyone: until it is played, and again five days after each time', () => {
    // no chapter is waited for, and the pump's card having been put off today does not close it
    expect(findOpen(none(), D2)).toBe(true);
    expect(findOpen(offer(after5(), FIND_SCENE, D2), D2)).toBe(true);
    const s = playedOn(none(), FIND_SCENE, D2);
    for (const day of [D2, '2026-11-28', '2026-12-01']) expect(findOpen(s, day)).toBe(false);
    expect(findOpen(s, '2026-12-02')).toBe(true);
    // played before it came round again: open
    expect(findOpen(say(none(), FIND_SCENE), D2)).toBe(true);
    expect(en.findAtGarage).toBe('Find a customer’s car');
    expect(en.findGarageGo('a pink van')).toMatch(/^Someone drove off in a customer’s car: a pink van\. .* bring it back here\.$/);
    expect(de.findGarageGo('ein pinker Lieferwagen')).toMatch(/hierher zurück\.$/);
    expect(en.findDropped(true)).toBe('The search is off. Start it again at a garage.');
    expect(en.findDropped(false)).toBe('The search is off. She’ll ask again another day.');
  });

  it('counts whole days, over a month and a year', () => {
    expect(daysFrom('2026-11-27', '2026-12-02')).toBe(5);
    expect(daysFrom('2026-12-30', '2027-01-04')).toBe(5);
    expect(daysFrom('2026-11-27', '2026-11-27')).toBe(0);
    expect(daysFrom('', '2026-11-27')).toBe(0);
  });

  it('says where the car goes: to the garage, or back to the pump where none stands near', () => {
    expect(en.findAsk('a pink van', true)).toMatch(/take it to the garage\?/);
    expect(en.findAsk('a pink van', false)).toMatch(/bring it back\?$/);
    expect(en.findIn(true)).toBe('Now to the garage: the yellow ring. Stop at it to hand it over.');
    expect(en.findIn(false)).toBe('Now back to the pump: the yellow ring. Stop at it to hand it over.');
    expect(en.findLine('back', () => 'it', '', true)).toBe('Drive it to the garage · <b>yellow ring</b>');
    expect(de.findIn(true)).toBe('Jetzt zur Garage: der gelbe Ring. Halt dort an, um es zu übergeben.');
    expect(de.findOut(false)).toBe('Steig wieder ein, um es zur Tankstelle zu bringen.');
    expect(de.findLine('back', () => 'es', '', true)).toBe('Fahr damit zur Garage · <b>gelber Ring</b>');
  });
});
