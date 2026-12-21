import { trip, car } from '../src/trip';
trip(car);

void (async () => {
  const { same: second } = await import('../src/right');
  second();
})();
