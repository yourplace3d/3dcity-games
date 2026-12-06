import { describe, expect, it } from 'vitest';
import { addNote, addPending, advance, baseOf, begin, BUILT, current, settle, finished, pick, pickable, playedIt, goal, hellosDue, keep, met, none, noteJob, readStory, record, REGULARS, SAID_MAX, say, SCENES, shown, type Snapshot, type Story } from '../src/game/story';
import { namesFor } from '../src/game/names';

const snap = (o: Partial<Snapshot> = {}): Snapshot => ({ delivered: 0, homes: 0, reno: null, saved: 0, partied: false, building: false, settled: 0, dispute: null, ...o });
const D1 = '2026-11-26';
const D2 = '2026-11-27';
const D3 = '2026-11-28';

/** Move on with what the player has, and say which chapters finished and which opened. */
function play(s: Story, sn: Snapshot, day: string) {
  return advance(s, sn, day);
}

describe('the story', () => {
  it('starts a new player at chapter 1, open today', () => {
    const s = begin(snap(), D1);
    expect(s.open).toBe(1);
    expect(s.opened).toBe(D1);
    expect(s.done).toEqual({});
  });

  it('plays straight through the chapters on the first visit, with no day to wait for', () => {
    let s = begin(snap(), D1);
    let r = play(s, snap({ delivered: 1 }), D1);
    expect(r.finished).toEqual([1]);
    expect(r.opened).toBe(2);
    s = r.story;
    r = play(s, snap({ delivered: 2 }), D1);
    expect(r.finished).toEqual([2]);
    expect(r.opened).toBe(3);
    s = r.story;
    // bought, not yet repaired: chapter 3 goes on
    r = play(s, snap({ delivered: 2, homes: 1, reno: 'flat' }), D1);
    expect(r.finished).toEqual([]);
    s = r.story;
    // repaired: chapter 3 is done, and chapter 4 opens at once, the same day (the owner, 3 December 2026)
    r = play(s, snap({ delivered: 3, homes: 1, reno: 'buy' }), D1);
    expect(r.finished).toEqual([3]);
    expect(r.opened).toBe(4);
    expect(r.story.open).toBe(4);
    expect(r.story.opened).toBe(D1);
  });

  it('opens the next chapter as soon as one is done, on the same day', () => {
    const s: Story = { ...none(), open: 4, opened: D2, last: D2, first: D1, base: { delivered: 5, homes: 1, buildings: 0, settled: 0, paidIn: 0, parties: 0, reno: 'buy' }, done: { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 } } };
    const r = play(s, snap({ delivered: 5, homes: 1, reno: 'buy', saved: 500, paidIn: 1 }), D2);
    expect(r.finished).toEqual([4]);
    expect(r.opened).toBe(5);
    expect(r.story.opened).toBe(D2);
  });

  it('opens a waiting chapter on the day the one before is done, if that one opened on an earlier day', () => {
    const s: Story = { ...none(), open: 4, opened: D1, last: D1, first: D1, done: { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 } } };
    const r = play(s, snap({ delivered: 5, homes: 1, reno: 'buy', saved: 500 }), D3);
    expect(r.finished).toEqual([4]);
    expect(r.opened).toBe(5);
  });

  it('counts a chapter done before it opened, and moves on', () => {
    // chapter 4 waits for its day, but the player has paid in already
    const s: Story = { ...none(), open: 4, opened: '', last: D1, first: D1, done: { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 } } };
    const r = play(s, snap({ delivered: 5, homes: 1, reno: 'buy', saved: 100 }), D1);
    expect(r.finished).toEqual([4]);
    // and chapter 5 opens at once
    expect(r.opened).toBe(5);
    expect(r.story.open).toBe(5);
  });

  it('ticks what a player who is further on has, silently and as not played, and starts them at chapter 1', () => {
    const rich = snap({ delivered: 300, homes: 12, reno: 'done', saved: 5000, partied: true, building: true, buildings: 1, parties: 0 });
    const s = begin(rich, D1);
    expect(Object.keys(s.done).map(Number)).toEqual([1, 2, 3, 4, 6, 7]);
    expect(Object.values(s.done).every((d) => d.silent)).toBe(true);
    expect([1, 2, 3, 4, 6, 7].some((n) => playedIt(s, n))).toBe(false);
    // what they hold plays nothing: chapter 1 is open, and stays so until a delivery is made
    expect(s.open).toBe(1);
    expect(s.opened).toBe(D1);
    expect(play(s, rich, D1).finished).toEqual([]);
    const r = play(s, { ...rich, delivered: 301 }, D1);
    expect(r.finished).toEqual([1]);
    expect(playedIt(r.story, 1)).toBe(true);
    expect(r.opened).toBe(2);
  });

  it('counts each chapter only from when it came: money in the bank, a party, a building and a dispute held before play nothing', () => {
    const had = snap({ delivered: 300, homes: 12, reno: 'done', saved: 5000, partied: true, building: true, buildings: 1, settled: 2, paidIn: 0, parties: 0 });
    const at = (n: number): Story => ({ ...none(), open: n, opened: D1, last: D1, first: D1, base: { delivered: 300, homes: 12, buildings: 1, settled: 2, paidIn: 0, parties: 0, reno: 'done' } });
    for (const n of [3, 4, 6, 7, 8]) expect(finished(n, had, at(n))).toBe(false);
    expect(finished(3, { ...had, homes: 13 }, at(3))).toBe(true);
    expect(finished(4, { ...had, paidIn: 1 }, at(4))).toBe(true);
    expect(finished(6, { ...had, parties: 1 }, at(6))).toBe(true);
    expect(finished(7, { ...had, buildings: 2 }, at(7))).toBe(true);
    expect(finished(8, { ...had, settled: 3 }, at(8))).toBe(true);
  });

  it('has ten chapters: 9 is a customer\'s car found, 10 a car kept in a garage of your own, each counted from when it came', () => {
    expect(BUILT).toBe(10);
    const base = { delivered: 50, homes: 7, buildings: 1, settled: 1, paidIn: 1, parties: 1, reno: 'done' as const, finds: 0, garages: 0, kept: 0 };
    const at = (n: number): Story => ({ ...none(), open: n, opened: D1, last: D1, first: D1, base });
    const had = snap({ delivered: 50, homes: 7, finds: 0, garages: 0, kept: 0 });
    expect(finished(9, had, at(9))).toBe(false);
    expect(finished(9, { ...had, finds: 1 }, at(9))).toBe(true);
    expect(finished(10, had, at(10))).toBe(false);
    // a garage bought, nothing parked yet
    expect(finished(10, { ...had, garages: 1 }, at(10))).toBe(false);
    expect(finished(10, { ...had, garages: 1, kept: 1 }, at(10))).toBe(true);
    expect(goal(9, { ...had, town: 'Nuremberg', buildingsAfter: 6 }, at(9)).way).toBe('find');
    expect(goal(10, { ...had, town: 'Nuremberg', buildingsAfter: 6 }, at(10)).way).toBe('garage');
  });

  it('plays a played chapter again when picked, and brings back the current one once it is done', () => {
    const had = snap({ delivered: 300, homes: 12, reno: 'done', saved: 5000, partied: true, building: true, buildings: 1, parties: 0 });
    let s: Story = { ...begin(had, D1), done: { 6: { day: D1 } } };
    s = settle(s);
    // chapter 1 is current; chapter 6 was played: picked, it opens today
    expect(s.open).toBe(1);
    expect(pickable(s, 6)).toBe(true);
    s = pick(s, 6, had, D1);
    expect(s.open).toBe(6);
    expect(s.opened).toBe(D1);
    expect(s.resume?.n).toBe(1);
    expect(play(s, had, D1).finished).toEqual([]);
    const r = play(s, { ...had, parties: 1 }, D1);
    expect(r.finished).toEqual([6]);
    // chapter 1 is back, open as it was
    expect(r.story.open).toBe(1);
    expect(r.story.opened).toBe(D1);
    expect(r.story.resume).toBeUndefined();
    // a played chapter can be played again: done once more when it is
    const again = pick(r.story, 6, { ...had, parties: 1 }, D2);
    expect(play(again, { ...had, parties: 1 }, D2).finished).toEqual([]);
    expect(play(again, { ...had, parties: 2 }, D2).story.done[6]).toEqual({ day: D2 });
    // a chapter ahead of the current one can't be picked, even one ticked from what the player held
    const ticked = begin(had, D1);
    expect(ticked.done[6]?.silent).toBe(true);
    expect(pickable(ticked, 6)).toBe(false);
    expect(pickable(ticked, 2)).toBe(false);
    expect(pickable(ticked, 1)).toBe(true);
    expect(pickable(none(), 3)).toBe(false);
    expect(pickable(none(), 1)).toBe(true);
  });

  it('plays in order from chapter 1: a story kept as through when more chapters came goes back to the first not played', () => {
    // the owner's save (3 December 2026): 1 to 4, 6 and 7 ticked, 5 and 8 played, kept as through when 8
    // chapters were built; with 10 built it read as chapter 9 open, with 1 to 4 not played
    const kept = {
      v: 2,
      ...none(),
      open: 9,
      opened: D2,
      last: D2,
      first: D1,
      base: { delivered: 300, homes: 12, buildings: 1, settled: 1, paidIn: 1, parties: 1, reno: 'done' },
      done: { 1: { day: D1, silent: true }, 2: { day: D1, silent: true }, 3: { day: D1, silent: true }, 4: { day: D1, silent: true }, 5: { day: D2 }, 6: { day: D1, silent: true }, 7: { day: D1, silent: true }, 8: { day: D3 } },
    };
    const s = readStory(JSON.stringify(kept));
    expect(current(s)).toBe(1);
    expect(s.open).toBe(1);
    // it opens afresh, counting from now
    expect(s.opened).toBe('');
    expect(s.base).toBeUndefined();
    const had = snap({ delivered: 300, homes: 12, reno: 'done', saved: 5000, partied: true, building: true, buildings: 1, settled: 1, paidIn: 1, parties: 1 });
    let st: Story = { ...s, base: baseOf(had) };
    let r = play(st, had, D3);
    expect(r.opened).toBe(1);
    // then one after another: 1, 2, 3 ... each once played
    r = play(r.story, { ...had, delivered: 301 }, D3);
    expect(r.finished).toEqual([1]);
    expect(r.story.open).toBe(2);
    r = play(r.story, { ...had, delivered: 302 }, D3);
    expect(r.finished).toEqual([2]);
    expect(r.story.open).toBe(3);
    // chapter 9 is not reachable from here
    expect(pickable(r.story, 9)).toBe(false);
    st = r.story;
    expect(st.resume).toBeUndefined();
  });

  it('settles a story whose open chapter and played chapters disagree', () => {
    // a chapter ahead open, not played: back to the current one
    expect(settle({ ...none(), open: 7, opened: D1, done: { 1: { day: D1 } } })).toMatchObject({ open: 2, opened: '' });
    // a played chapter open again with no current to come back to: it gets one
    expect(settle({ ...none(), open: 1, opened: D1, done: { 1: { day: D1 } } }).resume).toEqual({ n: 2, opened: '' });
    // every chapter played: through
    const all: Story['done'] = {};
    for (let n = 1; n <= BUILT; n++) all[n] = { day: D1 };
    expect(settle({ ...none(), open: 3, opened: D1, done: all, resume: { n: 2, opened: D1 } })).toMatchObject({ open: 3, resume: { n: BUILT + 1 } });
    expect(settle({ ...none(), open: 5, opened: D1, done: all }).resume?.n).toBe(BUILT + 1);
    expect(settle({ ...none(), open: BUILT + 1, done: all }).open).toBe(BUILT + 1);
    // not begun: left alone
    expect(settle(none())).toEqual(none());
  });

  it('asks a job of each kind from now when chapter 5 is played again', () => {
    const s: Story = { ...none(), open: 4, opened: D1, last: D1, first: D1, kinds: ['supply', 'rush', 'clean'], done: { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 }, 4: { day: D1 }, 5: { day: D1 } } };
    const p = pick(s, 5, snap(), D2);
    expect(p.kinds).toEqual([]);
    expect(play(p, snap(), D2).finished).toEqual([]);
  });

  it('shows chapters a story kept before ticked as they came up as not played, and starts a story that was through again', () => {
    const v1 = {
      v: 1,
      ...none(),
      open: BUILT + 1,
      opened: '',
      last: D2,
      first: D1,
      done: { 1: { day: D1, silent: true }, 2: { day: D1, silent: true }, 3: { day: D1, silent: true }, 4: { day: D1, silent: true }, 5: { day: D2 }, 6: { day: D2 }, 7: { day: D2 }, 8: { day: D3 } },
    };
    const s = readStory(JSON.stringify(v1));
    expect([1, 2, 3, 4, 5, 6, 7, 8].filter((n) => playedIt(s, n))).toEqual([5, 8]);
    expect(s.open).toBe(1);
    expect(s.opened).toBe('');
    // stored again, it is read as it is
    expect(readStory(JSON.stringify({ ...s, v: 2 }))).toEqual(s);
  });

  it('says what chapter 8 asks, as the dispute stands', () => {
    const st = { ...snap({ homes: 7, building: true }), town: 'Nuremberg', buildingsAfter: 6, disputeAt: () => 'your building on Königstraße' };
    expect(goal(8, st, none())).toEqual({ text: 'Your tenants have something to say: drive to one of your homes in Nuremberg.', way: 'home' });
    expect(goal(8, { ...st, dispute: 'talk' }, none()).text).toBe('The tenants in your building on Königstraße have stopped paying: park near it, get out and walk to their door, the small green ring, to talk to them.');
    expect(goal(8, { ...st, dispute: 'insist' }, none()).way).toBe('station');
    expect(goal(8, { ...st, dispute: 'court' }, none()).text).toContain('by the book');
    expect(goal(8, { ...st, dispute: 'moving' }, none()).way).toBeNull();
  });

  it('keeps the tenants\' notes, where they may show, and the story so far', () => {
    let s = addNote(none(), { who: 'tenants', text: 'Can we talk?', from: 'Lena and Max · your flat', anywhere: true });
    s = record(s, 'Königstraße: you met them halfway.', D1);
    const back = readStory(JSON.stringify(s));
    expect(back.pending).toEqual([{ who: 'tenants', text: 'Can we talk?', from: 'Lena and Max · your flat', anywhere: true }]);
    expect(back.sofar).toEqual([{ day: D1, text: 'Königstraße: you met them halfway.' }]);
    expect(readStory('{"sofar": [{"day": "x", "text": 1}], "pending": [{"who": "game", "text": "no"}]}').sofar).toEqual([]);
  });

  it('asks for a repaired first flat in chapter 3, and a whole building with nothing left to repair in chapter 7', () => {
    const s = none();
    expect(finished(3, snap({ homes: 1, reno: 'flat' }), s)).toBe(false);
    expect(finished(3, snap({ homes: 1, reno: 'buy' }), s)).toBe(true);
    expect(finished(3, snap({ homes: 3, reno: null }), s)).toBe(true);
    expect(finished(7, snap({ homes: 1, building: true, reno: 'rest' }), s)).toBe(false);
    expect(finished(7, snap({ homes: 1, building: true, reno: 'done' }), s)).toBe(true);
    expect(finished(8, snap({ building: true, partied: true }), s)).toBe(false);
  });

  it('names the people at the stations still to meet in chapter 5', () => {
    const names = namesFor(49.4521, 11.0767);
    const s: Story = { ...none(), names, kinds: ['supply'] };
    const g = goal(5, { ...snap(), town: 'Nuremberg', buildingsAfter: 6 }, s);
    expect(g.text).toBe(`Do a job for ${names.flame} at the fire station and ${names.shield} at the police station.`);
    expect(g.way).toBe('station');
  });

  it('lets chapter 5’s people write only if they have not yet', () => {
    let s = none();
    s = keep(s, { who: 'pump', from: 'Mira · the pump', text: 'Hi', day: D1 });
    expect(met(s)).toEqual(['pump']);
    expect(SCENES.regulars(s).map(([w]) => w)).toEqual(['flame', 'shield']);
  });

  it('says which chapters were done before they opened', () => {
    // chapter 5 opened today, chapter 6 waits: a party thrown today ticks it, early
    const s: Story = { ...none(), open: 6, opened: '', last: D1, first: D1, done: { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 }, 4: { day: D1 }, 5: { day: D1 } } };
    const r = play(s, snap({ delivered: 9, homes: 1, reno: 'buy', saved: 10, partied: true }), D1);
    expect(r.finished).toEqual([6]);
    expect(r.early).toEqual([6]);
    // an open chapter is not early
    const t: Story = { ...s, opened: D1 };
    expect(play(t, snap({ delivered: 9, homes: 1, reno: 'buy', saved: 10, partied: true }), D1).early).toEqual([]);
  });

  it('in chapter 5, says that a job at any station counts away from home', () => {
    const s: Story = { ...none(), names: namesFor(49.4521, 11.0767), kinds: ['rush'] };
    const g = (away: boolean, kinds: Story['kinds']) => goal(5, { ...snap(), town: 'Nuremberg', buildingsAfter: 6, away }, { ...s, kinds }).text;
    expect(g(true, ['rush'])).toBe('Do a job at a fuel station and a police station: they count wherever you are.');
    expect(g(false, ['supply', 'rush', 'clean'])).toBe('Done: they all know you now.');
  });

  it('counts someone whose message still waits as met', () => {
    const s = addPending(none(), [['pump', 'Plaster for you']]);
    expect(SCENES.regulars(s).map(([w]) => w)).toEqual(['flame', 'shield']);
  });

  it('hands back the same story when nothing moved, so nothing is written again', () => {
    const s = begin(snap({ delivered: 1 }), D1);
    const r = play(s, snap({ delivered: 1 }), D1);
    expect(r.story).toBe(s);
    expect(play(s, snap({ delivered: 2 }), D1).story).not.toBe(s);
    expect(noteJob(noteJob(s, 'rush'), 'rush').kinds).toEqual(['rush']);
    const once = noteJob(s, 'rush');
    expect(noteJob(once, 'rush')).toBe(once);
  });

  it('keeps people’s messages until they are shown, never the game’s lines', () => {
    let s = addPending(none(), [['game', 'A line'], ['friends', 'Hey'], ['pump', 'Oil']]);
    expect(s.pending).toEqual([{ who: 'friends', text: 'Hey' }, { who: 'pump', text: 'Oil' }]);
    expect(readStory(JSON.stringify(s)).pending).toEqual(s.pending);
    s = shown(s, 'friends', 'Hey');
    expect(s.pending).toEqual([{ who: 'pump', text: 'Oil' }]);
    expect(shown(s, 'flame', 'nothing')).toBe(s);
  });

  it('says whole buildings are for sale only from the number of homes the game asks', () => {
    const at = (homes: number) => goal(7, { ...snap({ homes }), town: 'Nuremberg', buildingsAfter: 6 }, none()).text;
    expect(at(5)).toBe('Own a whole building. They are for sale once you have 6 homes.');
    expect(at(6)).toBe('Own a whole building: stop beside one to see its price.');
  });

  it('never finishes chapter 5 before it opens: a new player who did every kind of station job on day 1 still meets the people', () => {
    let s = begin(snap(), D1);
    s = play(s, snap({ delivered: 1 }), D1).story;
    s = play(s, snap({ delivered: 2 }), D1).story;
    s = play(s, snap({ delivered: 2, homes: 1, reno: 'flat' }), D1).story;
    // the flat's repair came from the pump, who wrote; then open jobs at the fire station and the police
    s = keep(s, { who: 'pump', from: 'Mira · the pump', text: 'Here is your plaster', day: D1 });
    s = noteJob(noteJob(noteJob(s, 'supply'), 'rush'), 'clean');
    const repaired = snap({ delivered: 5, homes: 1, reno: 'buy' });
    s = play(s, repaired, D1).story;
    expect(s.open).toBe(4);
    s = play(s, repaired, D2).story;
    // the bank: chapter 4 is done, and chapter 5 opens at once, though a job of each kind is done: it is not
    // done with them; the two who have not written do now, and the chapter asks for a job for each of them
    const banked = { ...repaired, saved: 100, paidIn: 1 };
    const r = play(s, banked, D2);
    expect(r.finished).toEqual([4]);
    expect(r.early).toEqual([]);
    expect(r.opened).toBe(5);
    expect(r.story.open).toBe(5);
    expect(r.story.kinds).toEqual(['supply']);
    expect(SCENES.regulars(r.story).map(([w]) => w)).toEqual(['flame', 'shield']);
    expect(goal(5, { ...banked, town: 'Nuremberg', buildingsAfter: 6 }, r.story).text).toBe('Do a job for the fire station and the police station.');
    // one job for each, and it is done
    s = noteJob(noteJob(r.story, 'rush'), 'clean');
    expect(play(s, banked, D2).finished).toEqual([5]);
  });

  it('counts a job for someone who has not written only from the day they write', () => {
    // nobody met (the first home was not a worn-down flat), and a job of each kind done before chapter 5
    const s: Story = { ...none(), open: 5, opened: '', last: D1, first: D1, kinds: ['supply', 'rush', 'clean'], done: { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 }, 4: { day: D1 } } };
    const r = play(s, snap({ delivered: 9, homes: 1, reno: 'done', saved: 10 }), D2);
    expect(r.opened).toBe(5);
    expect(r.story.kinds).toEqual([]);
    expect(SCENES.regulars(r.story).map(([w]) => w)).toEqual(['pump', 'flame', 'shield']);
    // someone whose message still waits to be shown has written
    const waiting = addPending(s, [['flame', 'A part for your boiler']]);
    expect(play(waiting, snap({ delivered: 9, homes: 1, reno: 'done', saved: 10 }), D2).story.kinds).toEqual(['rush']);
  });

  it('owes a hello to a player whose chapter 5 was ticked before its people wrote, once', () => {
    const done = { 1: { day: D1 }, 2: { day: D1 }, 3: { day: D1 }, 4: { day: D2 }, 5: { day: D2 } };
    // as the story first went live: chapter 5 ticked unseen, only the pump met at the flat's repair
    let s: Story = { ...none(), open: 6, opened: '', last: D2, first: D1, kinds: ['supply', 'rush', 'clean'], done };
    s = keep(s, { who: 'pump', from: 'Mira · the pump', text: 'Here is your plaster', day: D1 });
    expect(hellosDue(s)).toBe(true);
    expect(SCENES.regulars(s).map(([w]) => w)).toEqual(['flame', 'shield']);
    expect(hellosDue(say(s, REGULARS))).toBe(false);
    // due as chapter 5 opens, and not before
    expect(hellosDue({ ...s, done: { 1: { day: D1 } }, open: 5, opened: '' })).toBe(false);
    expect(hellosDue({ ...s, done: { 1: { day: D1 } }, open: 5, opened: D2 })).toBe(true);
    expect(hellosDue(none())).toBe(false);
  });

  it('thanks for a supply run as it arrived: in one piece, or with a new dent', () => {
    expect(SCENES.thanks('supply')[0][1]).toContain('in one piece');
    expect(SCENES.thanks('supply', true)[0][1]).not.toContain('in one piece');
    expect(SCENES.thanks('supply', true)[0][1]).toContain('dent');
    expect(SCENES.thanks('rush', true)).toEqual(SCENES.thanks('rush'));
  });

  it('says the next step of the first building in chapter 7, and where its way leads', () => {
    const st = { ...snap({ homes: 1, building: true }), town: 'Nuremberg', buildingsAfter: 6 };
    // the rest of the building is bought at the building; its repair and its paint come from the stations
    expect(goal(7, { ...st, building: false, reno: 'buy' }, none())).toMatchObject({ way: 'home' });
    expect(goal(7, { ...st, reno: 'rest' }, none())).toMatchObject({ way: 'station' });
    expect(goal(7, { ...st, reno: 'rest' }, none()).text).toContain('flat by flat');
    expect(goal(7, { ...st, reno: 'paint' }, none())).toMatchObject({ way: 'station' });
    expect(goal(7, { ...st, reno: 'paint' }, none()).text).toContain('paint');
  });

  it('says in chapter 3 what the first flat waits for, and leads to the flats once they are shown', () => {
    const st = { ...snap({ delivered: 2 }), town: '', buildingsAfter: 6 };
    expect(goal(3, st, none())).toEqual({ text: 'Buy a worn-down flat. After your next delivery, the game shows you where.', way: null });
    expect(goal(3, { ...st, flatWaits: 'cash' }, none()).text).toContain('$200');
    expect(goal(3, { ...st, flatWaits: 'run' }, none()).text).toContain('Finish your run');
    // shown where: no promise left to keep, the arrow leads there
    expect(goal(3, { ...st, reno: 'find', flatWaits: 'cash' }, none())).toEqual({ text: 'Buy a worn-down flat: stop beside a building with a green $ sign.', way: 'flats' });
    expect(goal(3, { ...st, homes: 1, reno: 'flat' }, none()).way).toBe('station');
  });

  it('names no flat where the home may be a house or a building: the party of chapter 6', () => {
    const at = (homes: number) => goal(6, { ...snap({ homes }), town: 'Nuremberg', buildingsAfter: 6 }, none()).text;
    expect(at(1)).toBe('Throw a party at your home: stop beside it.');
    expect(at(4)).toBe('Throw a party at one of your homes: stop beside it.');
  });

  it('says in chapter 8 that a home being renovated here comes first', () => {
    const st = { ...snap({ homes: 7, building: true }), town: 'Nuremberg', buildingsAfter: 6, renovateFirst: 'your flat on Lindenstraße' };
    expect(goal(8, st, none())).toEqual({ text: 'Your tenants have something to say. First your flat on Lindenstraße needs renovating: a package from any station brings what it needs.', way: 'station' });
    // once they have written, the dispute's own lines
    expect(goal(8, { ...st, dispute: 'talk', disputeAt: () => 'your building on Königstraße' }, none()).way).toBe('home');
  });

  it('thanks for the neighbour\'s own house, or for a building bought elsewhere', () => {
    expect(SCENES.buildingThanks(true)[0][1]).toBe('The whole house looks new. Thank you.');
    expect(SCENES.buildingThanks(false)[0][1]).not.toContain('house');
  });

  it('keeps the newest scenes shown, so one just played is not played again', () => {
    const said = Array.from({ length: SAID_MAX + 50 }, (_, i) => `scene-${i}`);
    const back = readStory(JSON.stringify({ ...none(), said })).said;
    expect(back).toHaveLength(SAID_MAX);
    expect(back.at(-1)).toBe(`scene-${SAID_MAX + 49}`);
  });

  it('reads back what it stored, and nothing broken', () => {
    const s = begin(snap({ delivered: 2 }), D1);
    const t = keep({ ...s, names: namesFor(52.52, 13.405), kinds: ['rush'], said: ['x'] }, { who: 'friends', from: 'Jo', text: 'Hey', day: D1 });
    expect(readStory(JSON.stringify({ v: 2, ...t }))).toEqual(t);
    expect(readStory('{"v": 2, "open": 99, "done": {"1": {"day": "nope"}}, "kinds": ["fly"], "inbox": [{"who": "x"}]}')).toEqual({ ...none(), open: 1 });
    expect(readStory('not json')).toEqual(none());
  });
});
