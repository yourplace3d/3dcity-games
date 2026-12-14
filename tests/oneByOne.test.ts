import { describe, expect, it } from 'vitest';
import { OneByOne } from '../src/oneByOne';

/** Lines on a screen where each stays up `up` seconds: what was shown, and at what second. */
function screen(up: number) {
  const shown: Array<{ text: string; at: number; more: boolean }> = [];
  let now = 0;
  let until = -1;
  const q = new OneByOne<string>((text, more) => {
    shown.push({ text, at: Math.round(now * 10) / 10, more });
    until = now + up;
  });
  return {
    q,
    shown,
    /** another line, not one of the waiting ones, goes up now (a delivery's own) */
    say: (s: number) => (until = Math.max(until, now + s)),
    run: (seconds: number, covered = false) => {
      for (let i = 0; i < Math.round(seconds * 20); i++) {
        q.step(0.05, now < until, covered);
        now += 0.05;
      }
    },
  };
}

describe('lines that wait their turn', () => {
  it('after a delivery: its own line first, then the trophy, then the word on the flat, never two at once', () => {
    const s = screen(4);
    // the delivery's line is up for 3.3 s; the trophy and the word on the flat come in the same moment
    s.say(3.3);
    s.q.add('Trophy: First delivery');
    s.q.add('One more delivery, and you can buy yourself some property');
    s.run(3.2);
    expect(s.shown).toEqual([]);
    s.run(20);
    expect(s.shown.map((l) => l.text)).toEqual(['Trophy: First delivery', 'One more delivery, and you can buy yourself some property']);
    // half a second after the line before it has gone
    expect(s.shown[0].at).toBeGreaterThanOrEqual(3.3 + 0.4);
    expect(s.shown[0].at).toBeLessThanOrEqual(3.3 + 0.7);
    expect(s.shown[1].at - s.shown[0].at).toBeGreaterThanOrEqual(4 + 0.4);
    expect(s.shown[1].at - s.shown[0].at).toBeLessThanOrEqual(4 + 0.7);
    // the first is told that another waits behind it (it then makes room sooner), the last is not
    expect(s.shown.map((l) => l.more)).toEqual([true, false]);
  });

  it('with nothing else on the screen a line is shown at once', () => {
    const s = screen(4);
    s.run(5);
    s.q.add('Trophy: First car');
    s.run(0.1);
    expect(s.shown.map((l) => l.text)).toEqual(['Trophy: First car']);
  });

  it('while a card is over the game nothing is shown, and it comes once the card has gone', () => {
    const s = screen(4);
    s.q.add('Trophy: First run');
    s.run(30, true);
    expect(s.shown).toEqual([]);
    s.run(1);
    expect(s.shown.map((l) => l.text)).toEqual(['Trophy: First run']);
    expect(s.q.length).toBe(0);
  });

  it('where the lines never stop, a line still comes after twelve seconds: none is lost', () => {
    const s = screen(4);
    s.say(1000);
    s.q.add('Trophy: Ten deliveries');
    s.run(11.5);
    expect(s.shown).toEqual([]);
    s.run(1);
    expect(s.shown.map((l) => l.text)).toEqual(['Trophy: Ten deliveries']);
  });
});
