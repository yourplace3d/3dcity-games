import { describe, expect, it } from 'vitest';
import { MOVE_IN_S, moveInLeft, readMoveIn, stepMoveIn } from '../src/game/moveIn';

describe('the first flat against the clock', () => {
  it('runs while no home is owned, and says how long is left', () => {
    const [m, step] = stepMoveIn({ s: 0 }, 30, 0);
    expect(step).toBe('on');
    expect(moveInLeft(m)).toBe(MOVE_IN_S - 30);
  });

  it('is made once a home is owned in time, once', () => {
    const [m, step] = stepMoveIn({ s: 420 }, 0.1, 1);
    expect(step).toBe('made');
    expect(m.end).toBe('made');
    expect(stepMoveIn(m, 1, 1)[1]).toBeNull();
  });

  it('is missed when the time is up, and nothing more happens', () => {
    const [m, step] = stepMoveIn({ s: MOVE_IN_S - 0.5 }, 1, 0);
    expect(step).toBe('missed');
    expect(m.end).toBe('missed');
    // a home bought later earns nothing
    expect(stepMoveIn(m, 1, 1)[1]).toBeNull();
  });

  it('is never on for a player who owned a home before it came', () => {
    const [m, step] = stepMoveIn({ s: 0 }, 0.1, 3);
    expect(step).toBeNull();
    expect(m.end).toBe('before');
  });

  it('reads what the browser kept, and anything else as a fresh start', () => {
    expect(readMoveIn('{"s":123.4}')).toEqual({ s: 123.4 });
    expect(readMoveIn('{"s":50,"end":"made"}')).toEqual({ s: 50, end: 'made' });
    expect(readMoveIn('{"s":-4,"end":"soon"}')).toEqual({ s: 0 });
    expect(readMoveIn('nonsense')).toEqual({ s: 0 });
    expect(readMoveIn(null)).toEqual({ s: 0 });
  });
});
