import { Base, Runner } from './base';
/** Counts trips. Starts at zero. */
export class Counter extends Base implements Runner {
  total = 0;
  run() {
    this.total = 1;
    this.total++;
    this.total--;
    this.total += 2;
  }
  read() { return this.total; }
  dynamic(name: 'total') { return this[name]; }
}
