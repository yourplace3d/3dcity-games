import { describe, expect, it } from 'vitest';
import { HAPPY_BIRTHDAY, HAPPY_BIRTHDAY_BEATS, HAPPY_BIRTHDAY_CHORDS, inviteLink, readInvite, wantsMaker } from '../src/game/invite';

describe('invitations', () => {
  it('reads a birthday: the name and who invites', () => {
    expect(readInvite(new URLSearchParams('bday=Mia&from=Sam'))).toEqual({ kind: 'bday', name: 'Mia', from: 'Sam', plan: '' });
    expect(readInvite(new URLSearchParams('bday'))).toEqual({ kind: 'bday', name: '', from: '', plan: '' });
    expect(readInvite(new URLSearchParams('p=xyz'))).toBeNull();
  });

  it('reads a party: what is planned and who invites', () => {
    expect(readInvite(new URLSearchParams('party=Grillen%20im%20Garten%2C%20ab%2018%20Uhr&from=Sam'))).toEqual({ kind: 'party', name: '', from: 'Sam', plan: 'Grillen im Garten, ab 18 Uhr' });
    expect(readInvite(new URLSearchParams('party'))).toEqual({ kind: 'party', name: '', from: '', plan: '' });
    expect(readInvite(new URLSearchParams(`party=${'x'.repeat(200)}`))?.plan).toHaveLength(80);
    expect(readInvite(new URLSearchParams('party=Grillen&from=Sam&bring=Kartoffelsalat'))).toEqual({ kind: 'party', name: '', from: 'Sam', plan: 'Grillen', bring: 'Kartoffelsalat' });
    // a birthday brings nothing of its own
    expect(readInvite(new URLSearchParams('bday=Mia&bring=Salat'))?.bring).toBeUndefined();
  });

  it('keeps names short and plain', () => {
    const inv = readInvite(new URLSearchParams(`bday=${encodeURIComponent('  <b>Maximilian-Alexander von Hohenstein</b> ')}`));
    expect(inv?.name).toBe('b Maximilian-Alexand');
    expect(readInvite(new URLSearchParams('bday=Mia%0A%0ASam'))?.name).toBe('Mia Sam');
  });

  it('makes links that read back, with the place after #', () => {
    const bday = { kind: 'bday' as const, name: 'Zoë', from: 'Sam', plan: '' };
    const url = inviteLink('https://mindmacher.com/3da/', bday, { lat: 53.5503, lon: 9.9935 });
    expect(url).toBe('https://mindmacher.com/3da/?bday=Zo%C3%AB&from=Sam#53.55030,9.99350');
    expect(readInvite(new URL(url).searchParams)).toEqual(bday);
    expect(inviteLink('https://x/', { kind: 'bday', name: '', from: '', plan: '' }, { lat: 1, lon: 2 })).toBe('https://x/?bday=#1.00000,2.00000');
    const party = { kind: 'party' as const, name: '', from: 'Sam', plan: 'Grillen, ab 18 Uhr' };
    const link = inviteLink('https://x/', party, { lat: 1, lon: 2 });
    expect(link).toMatch(/^https:\/\/x\/\?party=Grillen%2C\+ab\+18\+Uhr&from=Sam#1\.00000,2\.00000$/);
    expect(readInvite(new URL(link).searchParams)).toEqual(party);
    const salad = { ...party, bring: 'Kartoffelsalat' };
    const link2 = inviteLink('https://x/', salad, { lat: 1, lon: 2 });
    expect(link2).toContain('&bring=Kartoffelsalat#');
    expect(readInvite(new URL(link2).searchParams)).toEqual(salad);
  });

  it('opens the card that makes one', () => {
    expect(wantsMaker(new URLSearchParams('einladen'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('einladen=geburtstag'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('invite'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('invite=birthday'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('invite=party'))).toBe('party');
    expect(wantsMaker(new URLSearchParams('wish=birthday'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('wish'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('wish=Birthday'))).toBe('bday');
    expect(wantsMaker(new URLSearchParams('einladen=party'))).toBe('party');
    expect(wantsMaker(new URLSearchParams('invite=Party'))).toBe('party');
    expect(wantsMaker(new URLSearchParams('bday=x'))).toBeNull();
  });

  it('has the whole tune, bars of three beats after the pick-up', () => {
    expect(HAPPY_BIRTHDAY).toHaveLength(25);
    expect(HAPPY_BIRTHDAY_BEATS).toBe(26);
    for (let i = 1; i < HAPPY_BIRTHDAY_CHORDS.length; i++) expect(HAPPY_BIRTHDAY_CHORDS[i][1]).toBeGreaterThan(HAPPY_BIRTHDAY_CHORDS[i - 1][1]);
  });
});
