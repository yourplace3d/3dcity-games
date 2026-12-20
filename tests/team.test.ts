import { describe, expect, it } from 'vitest';
import { TeamTrip } from '../src/game/team';

const away = { playerHere: false, driverHere: false, driverAtGuests: false, interrupted: false };
const car = { ...away, driverHere: true };
const player = { ...away, playerHere: true };
const both = { ...car, playerHere: true };
describe('A shared shift', () => {
  it('only boards beside a waiting driver and never charges or pays for a lift', () => {
    const ride = new TeamTrip('lift');
    expect(ride.board(true)).toBe(false);
    ride.step(car);
    expect(ride.board(false)).toBe(false);
    expect(ride.board(true)).toBe(true);
    expect(ride.step(away)).toBeUndefined();
    expect(ride.step(car)).toBe(0);
    expect(ride.step(car)).toBeUndefined();
  });

  it('requires both cars stopped at the same handoff before paying for the final leg', () => {
    const run = new TeamTrip('relay');
    run.step(player);
    run.step(car);
    expect(run.phase).toBe('meet');
    expect(run.step(both)).toBeUndefined();
    expect(run.phase).toBe('finish');
    expect(run.step(player)).toBe(120);
    expect(run.step(player)).toBeUndefined();
  });

  it.each([true, false])('both wedding groups must be collected and reach the venue, player first %s', first => {
    const run = new TeamTrip('wedding');
    if (first) run.step(player);
    if (first) {
      expect(run.step(player)).toBeUndefined(); // player's guests arrive first
      run.step({...away,driverAtGuests:true});
      expect(run.step(car)).toBe(180);
    } else {
      run.step({...away,driverAtGuests:true});
      expect(run.step(car)).toBeUndefined();
      expect(run.step(both)).toBeUndefined(); // player pickup
      expect(run.step(both)).toBe(180);
    }
    expect(run.step(both)).toBeUndefined();
  });

  it('remembers guests already dropped off even if traffic pushes the player away', () => {
    const run = new TeamTrip('wedding');
    run.step(player);
    run.step({...away, driverAtGuests:true});
    expect(run.step(player)).toBeUndefined();
    expect(run.step(away)).toBeUndefined();
    expect(run.step(car)).toBe(180);
    expect(run.step(car)).toBeUndefined();
  });

  it.each(['lift','relay','wedding'] as const)('losing a crew member cancels %s without pay', task => {
    const run = new TeamTrip(task);
    run.step(both);
    run.step({...both, interrupted: true});
    expect(run.phase).toBe('cancelled');
    expect(run.step(both)).toBeUndefined();
    expect(run.board(true)).toBe(false);
  });
});
