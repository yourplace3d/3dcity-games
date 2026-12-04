import { describe, expect, it } from 'vitest';
import { advance, BUILT, findDue, goal, inRound, MISSIONS, newCity, none, pick, pickable, readStory, roundPay, runSum, sawCity, settle, stepOf, STEP_TOP, type Snapshot, type Story } from '../src/game/story';

const snap = (o: Partial<Snapshot> = {}): Snapshot => ({ delivered: 10, homes: 1, reno: 'done', saved: 0, partied: true, building: true, settled: 1, dispute: null, ...o });
const D1 = '2026-12-04';
const D2 = '2026-12-05';
/** a story with every chapter built played, as it stands the moment the last one was done */
function through(): Story {
  const done: Story['done'] = {};
  for (let n = 1; n <= BUILT; n++) done[n] = { day: D1 };
  return { ...none(), open: BUILT + 1, done, first: D1, cities: ['Berlin'] };
}
/** always the first card: the deck comes out in `MISSIONS` order, rotated so it doesn't begin with the last played */
const first = () => 0.999;

describe('the rounds of missions that come round again', () => {
  it('begins round 2 at once once the story is played through, with every mission dealt', () => {
    const r = advance(through(), snap(), D1, first);
    expect(r.story.round?.n).toBe(2);
    expect([...r.story.round!.deck].sort()).toEqual([...MISSIONS].sort());
    expect(r.story.open).toBe(r.story.round!.deck[0]);
    expect(r.story.opened).toBe(D1);
    expect(r.opened).toBe(r.story.open);
    expect(inRound(r.story)).toBe(true);
    expect(stepOf(r.story)).toBe(1);
  });

  it('opens the next mission as soon as one is done, with no day limit, and pays for it by the round', () => {
    let s = advance(through(), snap(), D1, first).story;
    // put mission 9 (find a car) first, as if drawn
    s = pick(s, 9, snap(), D1);
    expect(s.open).toBe(9);
    const r = advance(s, snap({ finds: 1 }), D1, first);
    expect(r.finished).toEqual([9]);
    expect(r.rounds).toEqual([2]);
    expect(r.story.round!.done).toEqual([9]);
    expect(r.story.round!.deck).not.toContain(9);
    expect(r.story.opened).toBe(D1);
    expect(roundPay(2)).toBe(170);
    expect(roundPay(STEP_TOP + 3)).toBe(roundPay(STEP_TOP));
  });

  it('counts a mission only when it is played in this round, from when it opened', () => {
    let s = advance(through(), snap({ settled: 4 }), D1, first).story;
    s = pick(s, 8, snap({ settled: 4 }), D1);
    // what was settled before the mission opened does not count
    expect(advance(s, snap({ settled: 4 }), D1).finished).toEqual([]);
    expect(advance(s, snap({ settled: 5 }), D1).finished).toEqual([8]);
  });

  it('lets any mission still to play this round be picked instead, the drawn one going back among them', () => {
    const s = advance(through(), snap(), D1, first).story;
    const drawn = s.open;
    const other = s.round!.deck.find((m) => m !== drawn)!;
    expect(pickable(s, other)).toBe(true);
    const p = pick(s, other, snap(), D2);
    expect(p.open).toBe(other);
    expect(p.round!.deck[0]).toBe(other);
    expect(p.round!.deck).toContain(drawn);
    // a mission played this round can't be picked again until the next round
    const played = { ...p, round: { ...p.round!, deck: p.round!.deck.filter((m) => m !== drawn), done: [drawn] } };
    expect(pickable(played, drawn)).toBe(false);
  });

  it('deals a new round, one step harder, when the last mission of a round is done, never starting with that one', () => {
    let s = advance(through(), snap(), D1, first).story;
    // only mission 6 is left in round 2
    s = settle({ ...s, open: 6, opened: D1, base: undefined, round: { n: 2, deck: [6], done: MISSIONS.filter((m) => m !== 6), seen: [] } });
    s = { ...s, base: { delivered: 10, homes: 1, buildings: 1, settled: 1, paidIn: 0, parties: 3, reno: 'done' } };
    const r = advance(s, snap({ parties: 4 }), D1, () => 0);
    expect(r.finished).toEqual([6]);
    expect(r.story.round!.n).toBe(3);
    expect(r.story.round!.deck).toHaveLength(MISSIONS.length);
    expect(r.story.open).not.toBe(6);
    expect(stepOf(r.story)).toBe(2);
  });

  it('asks a run of three in a city new to the player for mission 1, and a growing sum for mission 2', () => {
    let s = advance(through(), snap(), D1, first).story;
    s = pick(s, 1, snap(), D1);
    expect(newCity(s, 'Berlin')).toBe(false);
    expect(newCity(sawCity(s, 'Tokyo'), 'Tokyo')).toBe(true);
    expect(goal(1, { ...snap(), town: 'Berlin', newCity: 'Tokyo', buildingsAfter: 3 }, s).text).toContain('Tokyo');
    expect(advance(s, snap({ newRuns: 1 }), D1).finished).toEqual([1]);
    expect(runSum(2)).toBeGreaterThan(runSum(1));
    s = pick(s, 2, snap(), D1);
    expect(goal(2, { ...snap(), town: 'Berlin', buildingsAfter: 3 }, s).text).toContain(String(runSum(1)).slice(0, 1));
  });

  it('needs one job for each of the three again for mission 5, counted from when it opened', () => {
    let s = advance(through(), snap(), D1, first).story;
    s = { ...pick(s, 5, snap(), D1) };
    expect(s.kinds).toEqual([]);
    expect(advance({ ...s, kinds: ['supply', 'rush'] }, snap(), D1).finished).toEqual([]);
    expect(advance({ ...s, kinds: ['supply', 'rush', 'clean'] }, snap(), D1).finished).toEqual([5]);
  });

  it('asks for the car to find only as mission 9 of a round: the five-day return is folded in', () => {
    let s = advance(through(), snap(), D1, first).story;
    s = { ...s, said: ['regulars', 'find-car'], played: { 'find-car': '2026-11-01' } };
    s = pick(s, 1, snap(), D1);
    expect(findDue(s, D2)).toBe(false);
    s = pick(s, 9, snap(), D1);
    expect(findDue(s, D2)).toBe(true);
  });

  it('puts a chapter built later first, then goes on with the round where it was', () => {
    const s = advance(through(), snap(), D1, first).story;
    const missing = { ...s, done: { ...s.done } };
    delete missing.done[BUILT];
    const settled = settle(missing);
    expect(settled.open).toBe(BUILT);
    expect(inRound(settled)).toBe(false);
    expect(settled.round?.n).toBe(2);
  });

  it('keeps a round through saving and loading', () => {
    const s = advance(through(), snap(), D1, first).story;
    const back = readStory(JSON.stringify({ v: 2, ...s }));
    expect(back.round).toEqual(s.round);
    expect(back.open).toBe(s.open);
    expect(back.cities).toEqual(['Berlin']);
  });
});
