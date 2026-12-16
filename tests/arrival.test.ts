import { describe, expect, it } from 'vitest';
import { conversation, Guidance } from '../src/arrival';
import { newJourney } from '../src/linkCount';
import { T } from '../src/i18n';

describe('the first home', () => {
  it('reveals contacts progressively and does not offer a bought home again', () => {
    expect(conversation(1,false).map(x => x[0])).toEqual(['Mia']);
    expect(conversation(2,false).at(-1)?.[0]).toBe('Leo');
    expect(conversation(3,false).at(-1)).toEqual(['Jo',T.arrival.offer]);
    expect(conversation(3,true).at(-1)).toEqual(['Jo',T.arrival.keys]);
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
