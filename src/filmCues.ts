import type { Game } from './game/game';
import type { Texts } from './lang/en';

export type Film = keyof Texts['films'];
export const groups: Film[][] = [
  ['keys', 'truck', 'taxi', 'bus', 'sport'],
  ['plain', 'supply', 'rush', 'clean', 'find'],
  ['home', 'garage', 'hire', 'depot', 'branch', 'freight'],
];

type Drive = Pick<Game, 'car' | 'order' | 'find' | 'job'>;
export type Holdings = Record<'home' | 'garage' | 'hire' | 'depot' | 'branch' | 'keys', boolean>;

/** Compare references at the end of a game tick. Remaining in the same car or changing
 * a job's destination never reopens a film. Don't follow one event with two films. */
export class FilmCues {
  private car: Drive['car'] = null;
  private order: Drive['order'] = null;
  private job: Drive['job'] = null;
  private find: Drive['find'] = null;
  private owned?: Holdings;

  drive(g: Drive): Film | undefined {
    const { car, order, job, find } = g;
    const seated = car && car !== this.car;
    const accepted = order && order !== this.order;
    const started = job && job !== this.job;
    const searching = find && find !== this.find;
    this.car = car;
    this.order = order;
    this.job = job;
    this.find = find;
    if (searching) return 'find';
    if (find || job?.gift || job?.party) return;
    if (accepted && order.fare) return 'taxi';
    if (accepted && order.id === 'freight') return 'freight';
    if (started && job.gem?.what === 'stops') return 'truck';
    if (started && !job.care && !job.order && !order) return job.kind;
    if (!seated || order || job) return;
    if (car.look === 'truck') return 'truck';
    if (car.look === 'taxi' || car.look === 'taxi2' || car.look === 'cab') return 'taxi';
    if (car.kind === 'bus' || car.kind === 'sport') return car.kind;
  }

  /** The initial snapshot includes purchases from a restored save. */
  business(now: Holdings): Film | undefined {
    const previous = this.owned;
    this.owned = now;
    if (!previous) return;
    for (const key of Object.keys(now) as (keyof Holdings)[]) {
      if (now[key] && !previous[key]) return key;
    }
  }
}
