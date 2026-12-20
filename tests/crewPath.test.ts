import { describe, it, expect } from 'vitest';
import { CrewPath } from '../src/game/crewPath';

describe('A taxi leaving the curb', () => {
  it('can reverse direction in a narrow lane without circling or jumping past a corner', () => {
    const cab = {x: 2, y: 0, th:0, vx:0, vy:0};
    const path = new CrewPath(cab,[[2,0],[2,0],[-60,0],[-60,30],[-60,30]]);
    let done = false;
    for (let i=0;i<500 && !done;i++) {
      const {x,y,th} = cab;
      done = path.step(cab,.05);
      expect(Math.hypot(cab.x-x,cab.y-y)).toBeLessThan(.56);
      expect(Math.abs(cab.th-th)).toBeLessThan(.15);
      expect(Math.min(Math.abs(cab.x+60),Math.abs(cab.y))).toBeLessThan(1.5);
    }
    expect(done).toBe(true);
    expect(cab).toMatchObject({x:-60,y:30,vx:0,vy:0});
  });
  it('leaves room for the second car along a curved approach', () => {
    const cab = {x:0, y:0, th:0, vx:0, vy:0};
    const path = new CrewPath(cab,[[12,0],[12,3]], true);
    for(let i=0;i<200 && !path.step(cab,.05);i++) { /* drive to the ring */ }
    expect(cab).toMatchObject({x:10,y:0,vx:0,vy:0});
  });
  it('stops at a curb where it is already waiting', () => {
    const cab = {x:0, y:0, th:1, vx:0, vy:0};
    const path = new CrewPath(cab,[[0,0],[0,0]]);
    expect(path.step(cab,0.016)).toBe(true);
  });
});
