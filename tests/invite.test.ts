import { describe, expect, it } from 'vitest';
import { HAPPY_BIRTHDAY, HAPPY_BIRTHDAY_BEATS, HAPPY_BIRTHDAY_CHORDS, inviteLink, readInvite, wantsMaker } from '../src/game/invite';

describe('birthday invitations', () => {
  it('reads the name and who invites from a link', () => {
    expect(readInvite(new URLSearchParams('bday=Mia&from=Sam'))).toEqual({ name: 'Mia', from: 'Sam' });
    expect(readInvite(new URLSearchParams('bday'))).toEqual({ name: '', from: '' });
    expect(readInvite(new URLSearchParams('p=xyz'))).toBeNull();
  });

  it('keeps names short and plain', () => {
    const inv = readInvite(new URLSearchParams(`bday=${encodeURIComponent('  <b>Maximilian-Alexander von Hohenstein</b> ')}`));
    expect(inv?.name).toBe('bMaximilian-Alexande');
  });

  it('makes a link that reads back, with the place after #', () => {
    const url = inviteLink('https://mindmacher.com/3da/', { name: 'Zoë', from: 'Sam' }, { lat: 53.5503, lon: 9.9935 });
    expect(url).toBe('https://mindmacher.com/3da/?bday=Zo%C3%AB&from=Sam#53.55030,9.99350');
    const u = new URL(url);
    expect(readInvite(u.searchParams)).toEqual({ name: 'Zoë', from: 'Sam' });
    expect(inviteLink('https://x/', { name: '', from: '' }, { lat: 1, lon: 2 })).toBe('https://x/?bday=#1.00000,2.00000');
  });

  it('opens the card that makes one', () => {
    expect(wantsMaker(new URLSearchParams('einladen'))).toBe(true);
    expect(wantsMaker(new URLSearchParams('invite'))).toBe(true);
    expect(wantsMaker(new URLSearchParams('bday=x'))).toBe(false);
  });

  it('has the whole tune, bars of three beats after the pick-up', () => {
    expect(HAPPY_BIRTHDAY).toHaveLength(25);
    expect(HAPPY_BIRTHDAY_BEATS).toBe(26);
    for (let i = 1; i < HAPPY_BIRTHDAY_CHORDS.length; i++) expect(HAPPY_BIRTHDAY_CHORDS[i][1]).toBeGreaterThan(HAPPY_BIRTHDAY_CHORDS[i - 1][1]);
  });
});
