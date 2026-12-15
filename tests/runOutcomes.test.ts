import { afterEach, describe, expect, it, vi } from 'vitest';
import { beats, packChallenge, readChallenge } from '../src/challenge';
import { countTime } from '../src/linkCount';
import { ResultDelay } from '../src/resultDelay';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('shared finishes', () => {
  const start = { lat: 52, lon: 13 };
  const course = { start, legs: [{ from: start, to: start, kind: 'plain' as const }] };
  it.each([[60.6, 60.9, false], [60.4, 60.1, true], [60, 60, false], [60.1002, 60.1001, false]] as const)(
    'compares a sent %s with %s at the same precision',
    (seconds, attempt, won) => {
      const sent = readChallenge(packChallenge({ name: 'A', place: 'Berlin', course, score: 100, seconds }))!;
      expect(beats({ score: 100, seconds: attempt }, sent)).toBe(won);
      expect(beats({ score: 101, seconds: 500 }, sent)).toBe(true);
    },
  );

  it('resumes pending results after a pause and never shows a stale result', () => {
    vi.useFakeTimers();
    const missed = vi.fn(), show = vi.fn();
    const delay = new ResultDelay(missed);
    let paused = true;
    delay.schedule(() => true, () => paused, show);
    vi.advanceTimersByTime(1700);
    expect(show).not.toHaveBeenCalled();
    paused = false;
    vi.advanceTimersByTime(100);
    expect(show).toHaveBeenCalledTimes(1);
    expect(delay.pending).toBe(false);
    delay.schedule(() => false, () => false, show);
    vi.advanceTimersByTime(1400);
    delay.schedule(() => true, () => false, show);
    delay.cancel('closed');
    vi.advanceTimersByTime(2000);
    expect(missed.mock.calls).toEqual([['interrupted'], ['closed']]);
    expect(show).toHaveBeenCalledTimes(1);
  });

  it('counts thresholds after app switches without duplicating a visit or counting background time', async () => {
    const doc = Object.assign(new EventTarget(), { visibilityState: 'hidden' });
    vi.stubGlobal('document', doc);
    const win = new EventTarget();
    vi.stubGlobal('addEventListener', win.addEventListener.bind(win));
    const record = vi.fn();
    const tick = countTime(Promise.resolve(), record);
    await Promise.resolve();
    tick(59);
    doc.dispatchEvent(new Event('visibilitychange'));
    doc.dispatchEvent(new Event('visibilitychange'));
    doc.visibilityState = 'visible';
    tick(1);
    tick(240);
    tick(900);
    win.dispatchEvent(new Event('pagehide'));
    expect(record.mock.calls).toEqual([['duration', 'touched'], ['time', 'under1'], ['duration', '1m'], ['duration', '5m'], ['duration', '20m']]);
  });
});
