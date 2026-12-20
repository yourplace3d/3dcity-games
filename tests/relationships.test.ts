import { describe, expect, it } from 'vitest';
import { Relationships, personId, sameLine } from '../src/game/relationships';
import { type Hire, readStaff } from '../src/game/staff';

const anna: Hire = {
  home: 'A', name: 'Anna', tenancy: '20003/0', car: 1, since: '2026-12-19',
  route: { fare: 'Market', kind: 'plain', from: {lat: 49, lon: 11}, to: {lat: 49.01, lon: 11}, at: 15, pay: 180 },
};
const restore = (history: Relationships) => new Relationships(JSON.stringify({ v: 1, ...history }));

describe('career history', () => {
  it('carries real net pay between days and shifts, and distinguishes replacement tenants and namesakes', () => {
    const history = new Relationships(null);
    history.lifted(anna, anna.route);
    history.hired(anna);
    history.paid(anna, 108);
    const later = { ...anna, since: '2026-12-21', car: 4 };
    history.hired(later);
    history.paid(later, 7);
    history.paid(later, 0);
    history.paid({ ...later, route: {...later.route, fare: undefined} }, 30);
    const back = restore(history);
    expect(back.find(later)).toMatchObject({lift: 'Market', taxi: 2, hired: 2, net: 145, deliveries: 1, receipt: 108});
    expect(back.find({...anna, home: 'B'})).toBeUndefined();
    expect(back.find({...anna, tenancy: '20003/1'})).toBeUndefined();
    expect(back.find({...anna, tenancy: '20005/0'})).toBeUndefined();
    expect(readStaff(JSON.stringify({hires: [anna]})).hires[0]).toEqual(anna);
  });

  it('remembers joint jobs separately from taxi salary and promotion progress', () => {
    const history = new Relationships(null);
    history.shared(anna,'lift');
    history.shared(anna,'relay');
    history.shared(anna,'wedding');
    expect(restore(history).find(anna)).toMatchObject({lifts:1,relays:1,weddings:1,taxi:0,net:0});
  });

  it('keeps a regional customer for that shop only, counting completed deliveries', () => {
    const history = new Relationships(null);
    const shop = { kind: 'bakery' as const, lat: 49.45, lon: 11.07 };
    const quote = history.customer(shop);
    expect(history.customers).toHaveLength(0);
    history.delivered(shop);
    const back = restore(history);
    back.delivered(shop);
    expect(back.customer(shop)).toMatchObject({name: quote.name, orders: 2});
    expect(back.customer({...shop, lat: 49.5}).orders).toBe(0);
    expect(back.customer({...shop, kind: 'florist'}).orders).toBe(0);
  });

  it('handles incomplete saves without granting a title or a fictional trip', () => {
    const id = personId(anna);
    const history = new Relationships(JSON.stringify({v:1, people:[null, {id,name:'Anna', taxi:-2,net:1.5}], manager:id}));
    expect(history.manager).toBe('');
    expect(history.find(anna)).toMatchObject({taxi:0, net:0});
    expect(new Relationships('bad').people).toEqual([]);
  });

  it('recognises redundant taxi routes by endpoints even across a reload or a translation', () => {
    const nearby = {...anna.route, fare:'Markt', to:{lat:49.01001,lon:11}};
    expect(sameLine(anna.route, nearby)).toBe(true);
    expect(sameLine(anna.route,{from:anna.route.to,to:anna.route.from})).toBe(false);
  });
});
