import { describe, expect, it } from 'vitest';
import sql from '../docs/supabase/play_counts_wish.sql?raw';
import { timeSpan, visitSource } from '../src/linkCount';

const q = (s: string) => new URLSearchParams(s);

describe('where a visit came from', () => {
  it('reads the video link and challenge links first', () => {
    expect(visitSource(q('?ref=youtube'), 'https://mindmacher.com/3da/', 'yourplace3d.github.io')).toBe('youtube');
    expect(visitSource(q('?c=abc'), 'https://web.whatsapp.com/', 'yourplace3d.github.io')).toBe('challenge');
  });
  it('sorts the sending site into one word', () => {
    expect(visitSource(q(''), '', 'x.io')).toBe('direct');
    expect(visitSource(q(''), 'https://x.io/other', 'x.io')).toBe('direct');
    expect(visitSource(q(''), 'https://www.google.de/', 'x.io')).toBe('search');
    expect(visitSource(q(''), 'https://duckduckgo.com/', 'x.io')).toBe('search');
    expect(visitSource(q(''), 'https://m.youtube.com/watch', 'x.io')).toBe('youtube');
    expect(visitSource(q(''), 'https://www.reddit.com/r/x', 'x.io')).toBe('link');
    expect(visitSource(q(''), 'not an address', 'x.io')).toBe('direct');
    expect(visitSource(q(''), 'https://yourplace3d.github.io/3dcity-games/', 'mindmacher.com')).toBe('direct');
  });
  it('counts the birthday wish link as its own source, wherever it was sent from', () => {
    for (const from of ['', 'https://web.whatsapp.com/', 'https://www.google.de/', 'https://m.youtube.com/watch', 'https://www.reddit.com/r/x'])
      expect(visitSource(q('?wish=birthday'), from, 'mindmacher.com')).toBe('wish');
    expect(visitSource(q('?wish'), '', 'mindmacher.com')).toBe('wish');
    expect(visitSource(q('?wish=Birthday&utm=x'), '', 'mindmacher.com')).toBe('wish');
  });
  it('lets the video link and a challenge link come before it, and leaves the other invitation links alone', () => {
    expect(visitSource(q('?ref=youtube&wish=birthday'), '', 'mindmacher.com')).toBe('youtube');
    expect(visitSource(q('?c=abc&wish=birthday'), '', 'mindmacher.com')).toBe('challenge');
    // not asked for: the party card's link, and the link a birthday person opens (its opens are counted as "invite")
    expect(visitSource(q('?invite=party'), '', 'mindmacher.com')).toBe('direct');
    expect(visitSource(q('?bday=Anna&from=Ben'), '', 'mindmacher.com')).toBe('direct');
  });
});

describe('the database knows each source the game sends', () => {
  it('lists every word visitSource can return in count_play (docs/supabase/play_counts_wish.sql)', () => {
    const line = sql.split('\n').find((l) => l.includes("count_play.kind in ('new', 'back')")) ?? '';
    const known = [...line.matchAll(/'([a-z]+)'/g)].map((m) => m[1]).filter((w) => !['new', 'back', 'other'].includes(w));
    const sent = new Set([
      visitSource(q('?ref=youtube'), '', 'x.io'),
      visitSource(q('?c=a'), '', 'x.io'),
      visitSource(q('?wish=birthday'), '', 'x.io'),
      visitSource(q(''), '', 'x.io'),
      visitSource(q(''), 'https://www.google.de/', 'x.io'),
      visitSource(q(''), 'https://www.reddit.com/r/x', 'x.io'),
    ]);
    // a new word in the code needs a migration with it: this list and the database's change together
    expect([...sent].sort()).toEqual(['challenge', 'direct', 'link', 'search', 'wish', 'youtube']);
    for (const w of sent) expect(known).toContain(w);
  });
});

describe('time played', () => {
  it('is sent as one of four spans', () => {
    expect([0, 59, 60, 299, 300, 1199, 1200, 9000].map(timeSpan)).toEqual(['under1', 'under1', '1to5', '1to5', '5to20', '5to20', 'over20', 'over20']);
  });
});
