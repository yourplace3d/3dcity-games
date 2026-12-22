import { describe, expect, it } from 'vitest';
import {
  arrive,
  askOf,
  choose,
  DRIVER_FEE,
  FRIEND_PAY,
  hear,
  inReach,
  LOAD_MAX_KM,
  LOAD_MIN_KM,
  LOADS,
  newCode,
  none,
  packAsk,
  packNote,
  payFriend,
  plan,
  readAsk,
  readNote,
  readWorks,
  setUp,
  shut,
  sourceFor,
  type Ask,
  type Works,
} from '../src/game/works';
import { JOB_MAX } from '../src/game/services';
import type { PlaceKind } from '../src/game/cargo';
import { worksOn } from '../src/worksTrial';

const AT = { lat: 49.45379, lon: 11.07449 };
/** a point so many metres east and north of AT */
/** five decimals, as a mission keeps its two ends */
const fine = (v: number) => Math.round(v * 1e5) / 1e5;
const off = (e: number, n: number) => ({ lat: fine(AT.lat + n / 111_320), lon: fine(AT.lon + e / (111_320 * Math.cos((AT.lat * Math.PI) / 180))) });
const place = (kind: PlaceKind, e: number, n: number) => ({ kind, ...off(e, n) });

const shop = (make: 'bakery' | 'roastery' = 'bakery'): Works => setUp(none(), 'home-1', AT, make, '2026-12-22')!;
const DOOR = off(30, 0);
const planned = (id = 'abc123'): Works => plan(shop(), id, place('supermarket', 400, 0), DOOR)!;

describe('a workshop', () => {
  it('is one of the homes, and there is one for a player', () => {
    const w = shop();
    expect(w.shop).toMatchObject({ home: 'home-1', make: 'bakery', since: '2026-12-22' });
    expect(setUp(w, 'home-2', off(50, 50), 'roastery', '2026-12-23')).toBeNull();
  });

  it('survives its own storage, and anything else reads as none', () => {
    const w = { ...planned(), loads: 1, made: 3, over: ['zzz111'], paid: ['yyy222'] };
    expect(readWorks(JSON.stringify(w))).toEqual(w);
    expect(readWorks(null)).toEqual(none());
    expect(readWorks('{"shop":{"home":"h","lat":999,"lon":0,"make":"bakery"}}')).toEqual(none());
    expect(readWorks('not json')).toEqual(none());
  });

  it('keeps what a friend was paid for where there is no workshop', () => {
    expect(readWorks(JSON.stringify({ shop: null, paid: ['abc123'] })).paid).toEqual(['abc123']);
  });

  it('drops a mission for a good the workshop does not take, and holds fewer loads than make a product', () => {
    const w = { ...planned(), loads: 7 };
    const read = readWorks(JSON.stringify({ ...w, mission: { ...w.mission, good: 'beans' } }));
    expect(read.mission).toBeNull();
    expect(read.loads).toBe(LOADS - 1);
  });
});

describe('a load', () => {
  it('is fetched within reach: a drive, and one inside the part of town loaded', () => {
    expect(inReach(AT, off(LOAD_MIN_KM * 1000 - 20, 0))).toBe(false);
    expect(inReach(AT, off(400, 0))).toBe(true);
    expect(inReach(AT, off(LOAD_MAX_KM * 1000 + 20, 0))).toBe(false);
    expect(plan(shop(), 'abc123', off(50, 0), DOOR)).toBeNull();
    expect(plan(shop(), 'abc123', off(5000, 0), DOOR)).toBeNull();
  });

  it('comes one at a time', () => {
    const w = planned();
    expect(w.mission).toMatchObject({ id: 'abc123', good: 'flour', how: 'open' });
    expect(plan(w, 'def456', place('supermarket', 400, 0), DOOR)).toBeNull();
  });

  it('makes the product when the last one arrives, and never on a clock', () => {
    let w = planned('aaa111');
    const first = arrive(w, 'aaa111')!;
    expect(first.made).toBe(false);
    expect(first.works).toMatchObject({ loads: 1, made: 0, mission: null });
    w = plan(first.works, 'bbb222', place('supermarket', 400, 0), DOOR)!;
    const second = arrive(w, 'bbb222')!;
    expect(second.made).toBe(true);
    expect(second.works).toMatchObject({ loads: 0, made: 1, mission: null });
  });

  it('arrives once: its code cannot be planned or brought again', () => {
    const { works } = arrive(planned('aaa111'), 'aaa111')!;
    expect(arrive(works, 'aaa111')).toBeNull();
    expect(plan(works, 'aaa111', place('supermarket', 400, 0), DOOR)).toBeNull();
  });

  it('is fetched at the nearest place of the likeliest kind in reach', () => {
    const places = [place('bakery', 200, 0), place('supermarket', 900, 0), place('supermarket', 500, 0), place('supermarket', 40, 0), place('cafe', 300, 0)];
    expect(sourceFor(AT, 'flour', places)).toEqual(place('supermarket', 500, 0));
    expect(sourceFor(AT, 'flour', [place('bakery', 200, 0), place('cafe', 300, 0)])).toEqual(place('bakery', 200, 0));
    expect(sourceFor(AT, 'beans', [place('bakery', 200, 0), place('post', 300, 0)])).toEqual(place('post', 300, 0));
    expect(sourceFor(AT, 'flour', [place('cafe', 300, 0)])).toBeNull();
  });
});

describe("a friend's word", () => {
  const asked = (): Works => choose(planned('aaa111'), 'friend')!;

  it('"accepted" writes the name and brings nothing', () => {
    const h = hear(asked(), { id: 'aaa111', state: 'a', name: 'Anna' });
    expect(h.kind).toBe('accepted');
    if (h.kind !== 'accepted') return;
    expect(h.works.mission).toMatchObject({ how: 'friend', by: 'Anna' });
    expect(h.works.loads).toBe(0);
  });

  it('"done" brings the load, with or without "accepted" before it', () => {
    const h = hear(asked(), { id: 'aaa111', state: 'd', name: 'Anna' });
    expect(h.kind).toBe('done');
    if (h.kind !== 'done') return;
    expect(h.works).toMatchObject({ loads: 1, mission: null });
    expect(h.made).toBe(false);
  });

  it('counts once: the same link opened again is late, and brings nothing', () => {
    const first = hear(asked(), { id: 'aaa111', state: 'd', name: 'Anna' });
    if (first.kind !== 'done') throw new Error('not done');
    expect(hear(first.works, { id: 'aaa111', state: 'd', name: 'Anna' })).toEqual({ kind: 'late', name: 'Anna' });
    expect(hear(first.works, { id: 'aaa111', state: 'a', name: 'Anna' })).toEqual({ kind: 'late', name: 'Anna' });
  });

  it('is late when a driver or the player brought the load meanwhile', () => {
    const { works } = arrive(asked(), 'aaa111')!;
    expect(hear(works, { id: 'aaa111', state: 'd', name: 'Anna' }).kind).toBe('late');
  });

  it('for a code this game never gave out changes nothing', () => {
    expect(hear(asked(), { id: 'zzz999', state: 'd', name: 'Anna' })).toEqual({ kind: 'unknown' });
    expect(hear(none(), { id: 'zzz999', state: 'd', name: 'Anna' })).toEqual({ kind: 'unknown' });
  });

  it('taking a mission back from a friend forgets who had it', () => {
    const h = hear(asked(), { id: 'aaa111', state: 'a', name: 'Anna' });
    if (h.kind !== 'accepted') throw new Error('not accepted');
    expect(choose(h.works, 'self')!.mission).toEqual({ id: 'aaa111', good: 'flour', from: place('supermarket', 400, 0), to: DOOR, how: 'self' });
  });
});

describe('a friend', () => {
  it('is paid once for a mission, and never above a job', () => {
    expect(FRIEND_PAY).toBeLessThanOrEqual(JOB_MAX);
    expect(DRIVER_FEE).toBeLessThan(FRIEND_PAY);
    const first = payFriend(none(), 'aaa111');
    expect(first.pay).toBe(FRIEND_PAY);
    expect(payFriend(first.works, 'aaa111').pay).toBe(0);
    expect(payFriend(first.works, 'bbb222').pay).toBe(FRIEND_PAY);
  });
});

describe('the links', () => {
  it('send the open mission as it stands: what the friend reads is what the player planned', () => {
    const a = askOf(planned('aaa111'), 'Adam', 'Nürnberg')!;
    expect(a).toMatchObject({ id: 'aaa111', make: 'bakery', to: DOOR });
    expect(readAsk(packAsk(a))).toMatchObject({ id: 'aaa111', name: 'Adam', make: 'bakery' });
    expect(askOf(shop(), 'Adam', 'Nürnberg')).toBeNull();
  });

  const ask: Ask = { id: 'aaa111', name: 'Adam', place: 'Nürnberg', make: 'roastery', from: place('cafe', 400, 100), to: AT };

  it('carry a mission there and back, to the metre', () => {
    const text = packAsk(ask);
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(text.length).toBeLessThan(140);
    const read = readAsk(text)!;
    expect(read).toMatchObject({ id: 'aaa111', name: 'Adam', place: 'Nürnberg', make: 'roastery' });
    expect(read.from.kind).toBe('cafe');
    expect(Math.abs(read.from.lat - ask.from.lat)).toBeLessThan(1e-5);
    expect(Math.abs(read.to.lon - ask.to.lon)).toBeLessThan(1e-5);
  });

  it('carry a stop in the street as a place of no kind', () => {
    const { kind: _kind, ...from } = ask.from;
    expect(readAsk(packAsk({ ...ask, from }))!.from.kind).toBeUndefined();
  });

  it('cut a long name and town, and refuse what is not a mission', () => {
    const read = readAsk(packAsk({ ...ask, name: 'A'.repeat(40), place: 'B'.repeat(90) }))!;
    expect(read.name).toHaveLength(16);
    expect(read.place).toHaveLength(40);
    expect(readAsk('')).toBeNull();
    expect(readAsk('not-a-link')).toBeNull();
    expect(readAsk('x'.repeat(500))).toBeNull();
    expect(readAsk(packNote({ id: 'aaa111', state: 'd', name: 'Anna' }))).toBeNull();
  });

  it('refuse a mission whose two ends are not a drive apart or lie across the country', () => {
    expect(readAsk(packAsk({ ...ask, from: off(10, 0) }))).toBeNull();
    expect(readAsk(packAsk({ ...ask, from: off(9000, 0) }))).toBeNull();
    expect(readAsk(packAsk({ ...ask, from: { lat: 52.52, lon: 13.4 } }))).toBeNull();
  });

  it("carry a friend's word", () => {
    const text = packNote({ id: 'aaa111', state: 'a', name: 'Anna'.repeat(10) });
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(readNote(text)).toEqual({ id: 'aaa111', state: 'a', name: 'AnnaAnnaAnnaAnna' });
    expect(readNote(packAsk(ask))).toBeNull();
    expect(readNote('')).toBeNull();
  });

  it('give codes of six letters and digits', () => {
    expect(newCode(() => 0)).toBe('000000');
    expect(newCode(() => 0.999999)).toBe('zzzzzz');
    expect(newCode()).toMatch(/^[a-z0-9]{6}$/);
  });
});

describe('the switch', () => {
  it('is on only on a preview, and only when asked for', () => {
    expect(worksOn('works', true)).toBe(true);
    expect(worksOn('nochristmas,works', true)).toBe(true);
    expect(worksOn('works', false)).toBe(false);
    expect(worksOn('workshop', true)).toBe(false);
    expect(worksOn(null, true)).toBe(false);
  });
});

describe('what the review of 22 December found', () => {
  const at = (lat: number, lon: number) => ({ lat, lon });

  it('keeps the missions that are over where there is no workshop, and a closed workshop\'s open mission is over', () => {
    expect(readWorks(JSON.stringify({ shop: null, over: ['abc123'], paid: ['def456'] }))).toMatchObject({ over: ['abc123'], paid: ['def456'] });
    const w = { ...planned(), over: ['zzz111'], paid: ['yyy222'] };
    const closed = shut(w);
    expect(closed).toEqual({ ...none(), over: ['zzz111', w.mission!.id], paid: ['yyy222'] });
    expect(readWorks(JSON.stringify(closed))).toEqual(closed);
    // its link, opened by the player after closing, is known as their own
    expect(hear(closed, { id: w.mission!.id, state: 'd', name: 'Anna' }).kind).toBe('late');
  });

  it('plans a mission as its link will carry it: a load just over the shortest drive still reads back', () => {
    // 150.075 m apart as planned; rounded to the link's five decimals it was under 150 m, and the link read as nothing
    const from = at(49.45440271349243, 11.072679674337117);
    const to = at(49.4537453461635, 11.074492970019334);
    const w = plan(shop(), 'aaa111', from, to);
    if (w) {
      const a = askOf(w, 'Adam', 'Here')!;
      expect(readAsk(packAsk(a))).toMatchObject({ from: w.mission!.from, to: w.mission!.to });
    }
    // and any mission planned near either limit
    let n = 0;
    for (let i = 0; i < 4000; i++) {
      const f = at(49.45 + i * 1e-7, 11.07 + i * 3e-7);
      for (const km of [LOAD_MIN_KM + 0.0005 + (i % 7) * 0.0003, LOAD_MAX_KM - 0.0005 - (i % 7) * 0.0003]) {
        const t = at(f.lat + (km / 111.19) * Math.cos(i), f.lon + ((km / 111.19) * Math.sin(i)) / Math.cos((f.lat * Math.PI) / 180));
        const p = plan(shop(), 'aaa111', f, t);
        if (!p) continue;
        n++;
        expect(readAsk(packAsk(askOf(p, '', '')!))).not.toBeNull();
      }
    }
    expect(n).toBeGreaterThan(1000);
  });

  it('carries a mission far in the north, where a degree of longitude is short', () => {
    const f = at(71.0, 28.0);
    const t = at(71.0, 28.0 + 1.1 / (111.19 * Math.cos((71 * Math.PI) / 180)));
    const p = plan(shop(), 'aaa111', f, t);
    expect(p).not.toBeNull();
    expect(readAsk(packAsk(askOf(p!, '', '')!))).not.toBeNull();
  });

  it('shows the latest word: an "accepted" with no name takes the earlier name away', () => {
    const named = hear(planned('aaa111'), { id: 'aaa111', state: 'a', name: 'Anna' });
    if (named.kind !== 'accepted') throw new Error(named.kind);
    const nameless = hear(named.works, { id: 'aaa111', state: 'a', name: '' });
    if (nameless.kind !== 'accepted') throw new Error(nameless.kind);
    expect(nameless.works.mission).not.toHaveProperty('by');
  });

  it('remembers 60 codes and no more (known and open: a link cannot be held to one pay without a server)', () => {
    let w = none();
    for (let i = 0; i < 61; i++) w = payFriend(w, `code${String(i).padStart(2, '0')}`).works;
    expect(w.paid).toHaveLength(60);
    expect(payFriend(w, 'code60').pay).toBe(0);
    expect(payFriend(w, 'code00').pay).toBe(FRIEND_PAY);
  });
});

describe('what the second review found', () => {
  it('judges a mission kept with finer ends as its link will carry it', () => {
    // kept before the ends were stored to five decimals: 150.07 m as kept, under 150 m in a link
    const old = { ...shop(), mission: { id: 'aaa111', good: 'flour', from: { lat: 49.45440271349243, lon: 11.072679674337117 }, to: { lat: 49.4537453461635, lon: 11.074492970019334 }, how: 'open' } };
    const read = readWorks(JSON.stringify(old));
    const a = read.mission && askOf(read, 'Adam', 'Here');
    // either dropped, to be planned anew, or one a friend's game reads
    if (a) expect(readAsk(packAsk(a))).not.toBeNull();
    else expect(read.mission).toBeNull();
    // and one well inside the limits comes back with the ends a link carries
    const kept = readWorks(JSON.stringify({ ...shop(), mission: { id: 'bbb222', good: 'flour', from: { lat: 49.4567891234, lon: 11.0712345678 }, to: { lat: 49.4537912345, lon: 11.0744987654 }, how: 'open' } }));
    expect(kept.mission).toMatchObject({ from: { lat: 49.45679, lon: 11.07123 }, to: { lat: 49.45379, lon: 11.0745 } });
    expect(readAsk(packAsk(askOf(kept, '', '')!))).toMatchObject({ from: kept.mission!.from, to: kept.mission!.to });
  });
});
