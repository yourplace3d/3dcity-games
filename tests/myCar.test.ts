import { describe, expect, it } from 'vitest';
import type { Make } from '../src/game/garage';
import { myCarNow, readMyCar, sameMake, standAs, type Driven } from '../src/game/myCar';

const van: Make = { kind: 'van', colour: '#336699' };
const round: Make = { kind: 'sedan', colour: '#9cc3d5', special: 'round' };
const drove = (d: Partial<Driven>): Driven => ({ lost: false, kept: false, customers: false, make: van, ...d });

describe("the player's own car", () => {
  it('is the car they last drove, got or stolen', () => {
    expect(myCarNow(null, drove({}))).toEqual(van);
    expect(myCarNow(round, drove({}))).toEqual(van);
  });

  it('stays the one they came with until they drive another', () => {
    expect(myCarNow(round, null)).toEqual(round);
    expect(myCarNow(null, null)).toBeNull();
  });

  it('is gone once wrecked or sunk', () => {
    expect(myCarNow(round, drove({ lost: true, make: round }))).toBeNull();
  });

  it('is not a car taken out of a garage: that one is in the garage again', () => {
    expect(myCarNow(round, drove({ kept: true }))).toBeNull();
  });

  it("is not a customer's car, which leaves their own as it was", () => {
    expect(myCarNow(round, drove({ customers: true, make: null }))).toEqual(round);
    // also when that car is wrecked
    expect(myCarNow(round, drove({ customers: true, lost: true, make: null }))).toEqual(round);
  });

  it('is none after a tram, which cannot be kept', () => {
    expect(myCarNow(round, drove({ make: null }))).toBeNull();
  });
});

describe('written down and read back', () => {
  it('reads what was written', () => {
    expect(readMyCar(JSON.stringify({ v: 1, ...van }))).toEqual(van);
    expect(readMyCar(JSON.stringify({ v: 1, ...round }))).toEqual(round);
    expect(readMyCar(JSON.stringify({ kind: 'sport', colour: '#AA0000', top: 40, acc: 12, dent: 2.5 }))).toEqual({ kind: 'sport', colour: '#aa0000', top: 40, acc: 12, dent: 2.5 });
  });

  it('reads nothing from what is no car', () => {
    for (const raw of [null, '', 'x', '{}', '[]', JSON.stringify({ kind: 'tram', colour: '#ffffff' }), JSON.stringify({ kind: 'van', colour: 'red' })]) expect(readMyCar(raw)).toBeNull();
  });

  it('drops numbers that are none, and a special car of another kind', () => {
    expect(readMyCar(JSON.stringify({ kind: 'van', colour: '#336699', top: -1, acc: 'fast', dent: 99, painted: true, special: 'round' }))).toEqual(van);
  });

  it('tells two cars apart', () => {
    expect(sameMake(van, { ...van })).toBe(true);
    expect(sameMake(van, round)).toBe(false);
    expect(sameMake(null, null)).toBe(true);
    expect(sameMake(van, null)).toBe(false);
  });
});

describe('stood in the world', () => {
  it('a special car is the car it is, whatever else was written', () => {
    const s = standAs({ ...round, colour: '#000000', top: 99 });
    expect(s.look).toBe('round');
    expect(s.colour).toBe('#9cc3d5');
    expect(s.top).toBe(21);
  });

  it('an ordinary car keeps its paint and its numbers', () => {
    expect(standAs({ kind: 'sport', colour: '#aa0000', top: 40 })).toMatchObject({ kind: 'sport', colour: '#aa0000', top: 40, look: '' });
    expect(standAs({ kind: 'bus', colour: '#00aa00', painted: true }).look).toBe('painted');
  });
});
