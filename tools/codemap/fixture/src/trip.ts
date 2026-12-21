import { first as start } from './index';
import { Counter } from './counter';
export function trip(counter: Counter) {
  [counter].forEach(c => c.run());
  return start();
}
export const car = new Counter();
