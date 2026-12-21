import { car } from './trip';
if (new URLSearchParams(location.search).get('try') === 'ride') {
  Object.assign(window, { game: car });
}
