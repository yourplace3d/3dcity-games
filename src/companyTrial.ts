import { dayOf, packHomes, type Home } from './game/homes';
import { none as emptyStory } from './game/story';
import type { At } from './game/staff';

/** Production uses actual hires. The crew-only preview still tests the fleet in isolation.
 * Never use this for sample progress, temporary cash or the welcome cab. */
export function teamEnabled(): boolean {
  return !import.meta.env.VITE_PREVIEW || teamTrial();
}

// The persistent crew trial has a dedicated namespace, separate from ordinary preview progress.
export function teamTrial(): boolean {
  return !!import.meta.env.VITE_PREVIEW && !!(window.localStorage as Storage & { teamTrial?: boolean }).teamTrial;
}

export function crewTrial(): boolean {
  return !!import.meta.env.VITE_PREVIEW && !!(window.localStorage as Storage & { crewTrial?: boolean }).crewTrial;
}

// Only isolated, memory-backed previews can receive disposable sample progress.
function trial(name: string): boolean {
  const params = new URLSearchParams(location.search);
  return !!(
    import.meta.env.VITE_PREVIEW &&
    params.has('first5') &&
    params.get('try')?.split(',').includes(name) &&
    (window.localStorage as Storage & { temporaryTrial?: boolean }).temporaryTrial
  );
}

export function seedAfterRun(): boolean {
  if (!trial('afterrun')) return false;
  localStorage.setItem('3da-coached', '1');
  localStorage.setItem('3da-route', '1');
  localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 810, delivered: 3 }));
  return true;
}

export function seedCompany(at: At, place: string): boolean {
  if (crewTrial()) {
    if (localStorage.getItem('3da-homes') !== null) return true;
  } else if (!trial('company')) return false;
  const now = Date.now(),
    today = dayOf(now);
  const put = (key: string, value: unknown) => localStorage.setItem('3da-' + key, JSON.stringify(value));
  const homes: Home[] = Array.from({ length: 5 }, (_, i) => ({
    id: 'trial-' + i,
    lat: at.lat + i * 0.0008,
    lon: at.lon + i * 0.0012,
    kind: 'flat',
    paid: 1800,
    rent: 180,
    street: '',
    place,
    at: now - 86400000 * (10 - i),
  }));
  localStorage.setItem('3da-homes', packHomes({ v: 1, homes, paidDay: today }));
  localStorage.setItem('3da-mode', 'jobs');
  localStorage.setItem('3da-coached', '1');
  localStorage.setItem('3da-route', '1');
  localStorage.setItem('drive-it-3d', JSON.stringify({ cash: 12500, delivered: 64 }));
  put('pointsnote', 1);
  put('rentnotes', 9);
  put('reno', { stage: 'done' });
  put('banklesson', { v: 1, stage: 'done', rent: true });
  put('events', {
    v: 1,
    open: [],
    last: today,
    first: 'before',
    renovated: {},
    disputed: {},
    settled: 1,
    lower: {},
    moved: {},
    glad: [],
  });
  put('garage', {
    v: 2,
    next: 4,
    owned: [{ ...at, at: now, paid: today }],
    cars: ['sedan', 'van', 'van'].map((kind, i) => ({
      id: i + 1,
      kind,
      colour: ['#fcc41b', '#449bda', '#d45243'][i],
      ...at,
      at: now,
    })),
    done: 0,
    shown: [],
  });
  put('story', {
    ...emptyStory(),
    v: 2,
    open: 11,
    opened: '',
    last: today,
    first: today,
    said: ['regulars', 'find-car'],
    done: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, { day: today }])),
  });
  return true;
}
