/**
 * The Developer console's states and reports (`devEarly.ts`): since 25 December 2026 they carry the game's story
 * (the haulage opening's record and the first card's answer), and a state loaded puts it back or clears it.
 */
import { describe, expect, it } from 'vitest';
import { applyState, STORY_KEYS, STORY_MARK, stateKeys, TRIAL_KEYS } from '../src/devEarly';
import { STORY } from '../src/gameSlots';

function storage(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    all: () => Object.fromEntries(m),
  };
}

const GAME = {
  'drive-it-3d': '{"cash":408}', '3da-lang': 'de', '3da-save-code': 'secret', 'haulage-opening': '{"v":1,"stage":"done"}', 'haulage-returning': '{"v":1,"kind":"played"}',
  'haulage-slot': '{"slot":"new"}', 'haulage-game-old': '{"drive-it-3d":"{}"}', 'dev-console': '1', other: 'x',
};

describe('the Developer console’s states and reports carry the game’s story', () => {
  it('the story’s keys are the ones a game’s story is kept under', () => {
    expect(STORY_KEYS).toEqual(STORY);
  });

  it('a report and a saved state: the game and its story, without the keys of saving online and without a game put aside', () => {
    expect(stateKeys(storage(GAME), false)).toEqual({
      'drive-it-3d': '{"cash":408}', '3da-lang': 'de', 'haulage-opening': '{"v":1,"stage":"done"}', 'haulage-returning': '{"v":1,"kind":"played"}', [STORY_MARK]: '1',
    });
  });

  it('one’s own game is kept whole, as before', () => {
    const { other: _o, 'dev-console': _d, ...own } = GAME;
    expect(stateKeys(storage(GAME), true)).toEqual({ ...own, [TRIAL_KEYS]: '1' });
  });

  it('a state loaded puts its story back, and leaves a game put aside where it is', () => {
    const s = storage({ ...GAME, 'haulage-opening': '{"v":1,"stage":"lawyer"}' });
    applyState(s, stateKeys(storage(GAME), false));
    // (the key of saving online is no state's: it goes, as before)
    const { '3da-save-code': _c, ...rest } = GAME;
    expect(s.all()).toEqual(rest);
  });

  it('a state without a story (one saved before) clears the story: it does not keep another game’s', () => {
    const s = storage(GAME);
    applyState(s, { 'drive-it-3d': '{"cash":9}', [STORY_MARK]: '1' });
    expect(s.all()).toEqual({ 'drive-it-3d': '{"cash":9}', 'haulage-slot': GAME['haulage-slot'], 'haulage-game-old': GAME['haulage-game-old'], 'dev-console': '1', other: 'x' });
  });

  it('a state that says nothing of the story leaves it (a ready-made scenario), and one’s own game replaces all the trial keeps', () => {
    const s = storage(GAME);
    applyState(s, { 'drive-it-3d': '{"cash":9}' });
    expect(s.getItem('haulage-opening')).toBe(GAME['haulage-opening']);
    applyState(s, { 'drive-it-3d': '{"cash":1}', [TRIAL_KEYS]: '1' });
    expect(s.all()).toEqual({ 'drive-it-3d': '{"cash":1}', 'dev-console': '1', other: 'x' });
  });
});
