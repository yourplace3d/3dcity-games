import type { Pt } from '../geo/polygon';

interface Vehicle { x:number; y:number; th:number; vx:number; vy:number }

/** Follow the road by distance. The regular traffic pilot can spend a whole shift
 * reversing when a passenger boards facing away from the destination in a narrow lane. */
export class CrewPath {
  private points: Pt[] = [];
  private lengths: number[] = [];
  private at = 0;
  private length = 0;
  private index = 1;
  private speed: number;

  constructor(car: Vehicle, line: Pt[], leaveRoom = false) {
    this.speed = Math.min(11,Math.hypot(car.vx,car.vy));
    for (const p of [[car.x,car.y] as Pt, ...line]) {
      const prev = this.points.at(-1);
      const m = prev ? Math.hypot(p[0]-prev[0],p[1]-prev[1]) : 0;
      if (prev && m < .01) continue;
      this.points.push(p);
      this.length += m;
      this.lengths.push(this.length);
    }
    // Stop one car length before a shared ring so the player's car can pull up beside us.
    if (leaveRoom && this.length > 5) {
      const stop = this.length - 5;
      const end = this.sample(stop);
      this.length = stop;
      while (this.lengths.at(-1)! >= stop) {
        this.points.pop();
        this.lengths.pop();
      }
      this.points.push(end);
      this.lengths.push(stop);
    }
  }

  private sample(m: number): Pt {
    if (m >= this.length) return this.points.at(-1)!;
    if (m <= 0) return this.points[0];
    let i = this.index;
    while (this.lengths[i-1] > m) i--;
    while (this.lengths[i] < m) i++;
    const [x,y] = this.points[i-1], [a,b] = this.points[i];
    const t = (m-this.lengths[i-1]) / (this.lengths[i]-this.lengths[i-1]);
    return [x+t*(a-x),y+t*(b-y)];
  }

  /** Ease around intersections over two metres while keeping the exact curb at each end. */
  private centre(at: number): Pt {
    const span = Math.min(2,at,this.length-at);
    const [x,y] = this.sample(at);
    if (span <= 0) return [x,y];
    const [a,b] = this.sample(at-span), [u,v] = this.sample(at+span);
    return [(x*2+a+u)/4,(y*2+b+v)/4];
  }

  step(car: Vehicle, dt: number) {
    const left = this.length-this.at;
    if (left < .001 || dt <= 0) {
      car.vx = car.vy = 0;
      return left < .001;
    }
    const [x,y] = this.centre(this.at+Math.min(3,left));
    const err = Math.atan2(y-car.y,x-car.x)-car.th;
    const turn = Math.atan2(Math.sin(err),Math.cos(err));
    const rate = dt * 2.6;
    car.th += Math.max(-rate,Math.min(rate,turn));
    const [a,b] = this.sample(this.at+9);
    const bend = Math.max(0,Math.min(9,left)-Math.hypot(a-car.x,b-car.y));
    const want = Math.min(Math.sqrt(8*left),11/(1+bend),Math.abs(turn)>1.2 ? 0 : 11/(1+Math.abs(turn)*2));
    this.speed += Math.min(3.4*dt,Math.max(-7*dt,want-this.speed));
    this.at = Math.min(this.length,this.at+this.speed*dt);
    while (this.index < this.points.length-1 && this.at > this.lengths[this.index]) this.index++;
    const [px,py] = this.centre(this.at);
    const done = this.at === this.length;
    car.vx = done ? 0 : (px-car.x)/dt;
    car.vy = done ? 0 : (py-car.y)/dt;
    car.x = px;
    car.y = py;
    return done;
  }
}
