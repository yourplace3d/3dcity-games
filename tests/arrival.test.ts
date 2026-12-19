import { describe, expect, it } from 'vitest';
import { conversation, Guidance } from '../src/arrival';
import { newJourney } from '../src/linkCount';
import { contactsFor, namesFor, regionAt } from '../src/game/names';
import { readStory } from '../src/game/story';
import { CITY_LIST } from '../src/places';
import { T } from '../src/i18n';

describe('the first home', () => {
  const cast = contactsFor({ lat: 52.52, lon: 13.405 });
  it('uses the regional lists without duplicating old or new characters', () => {
    for (const {at} of CITY_LIST) {
      const r = regionAt(at.lat,at.lon);
      const local = contactsFor(at);
      expect(r.women).toContain(local.recipient);
      expect(r.men).toContain(local.courier);
      expect(r.women).toContain(local.agent);
      const saved = readStory(JSON.stringify({v:2, open:2, contacts:local}));
      expect(saved.contacts).toEqual(local);
      const home = namesFor(at.lat,at.lon,Object.values(local));
      const known = namesFor(at.lat,at.lon);
      for (const [a,b] of [[local,home],[contactsFor(at,known),known]] as const) {
        expect(new Set([...Object.values(a),b.pump,b.flame,b.shield,b.neighbour,...b.friends]).size).toBe(10);
      }
    }
  });
  it('rejects unrecognised stored contacts and preserves existing names', () => {
    const names = namesFor(35.68,139.76);
    const saved = readStory(JSON.stringify({v:2,open:3,names,contacts:{...cast,recipient:'<invalid>'}}));
    expect(saved.contacts).toBeUndefined();
    expect(saved.names).toEqual(names);
  });
  it('reveals contacts progressively and does not offer a bought home again', () => {
    expect(conversation(2,false,cast)[1][1]).toContain(cast.courier);
    expect(conversation(2,false,cast)[2][1]).toContain(cast.agent);
    expect(conversation(1,false,cast).map(x => x[0])).toEqual(['recipient']);
    expect(conversation(2,false,cast).at(-1)?.[0]).toBe('courier');
    expect(conversation(3,false,cast).at(-1)).toEqual(['agent',T.arrival.offer]);
    expect(conversation(3,true,cast).at(-1)).toEqual(['agent',T.arrival.keys]);
  });
  it('waits for eight seconds stationary, clears on movement and resets between jobs', () => {
    const hints = new Guidance();
    expect(hints.tick(7,0,200)).toBeNull();
    expect(hints.tick(1,0,200)).toBe('steer');
    expect(hints.tick(1,2,197)).toBeNull();
    expect(hints.tick(9,4,235)).toBeNull();
    expect(hints.tick(1,5,241)).toBe('map');
    hints.reset();
    expect(hints.tick(10,4,500)).toBeNull();
  });
  it('counts genuine local tutorial milestones once per page', () => {
    const events:string[] = [];
    const j = newJourney(word => events.push(word));
    j.delivery();
    j.start(); j.start();
    j.mark('repair');
    j.mark('timeout'); j.mark('retry');
    j.delivery(); j.mark('steer'); j.delivery(); j.delivery();
    j.mark('keys'); j.mark('repair'); j.mark('repair');
    expect(events).toEqual(['begin','timeout','retry','first','second','keys','repair']);
  });
});
