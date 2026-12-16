import { stations, type Station } from './music';

// Only keys matching 3da-* and drive-it-3d go into cloud saves.
export const dialKey = '3da.radio.v1';
export interface Dial {
  station: Station;
  volume: number;
  voice: boolean;
  numbers: number[];
}
export function readDial(): Dial {
  const dial: Dial = { station: 'Local FM', volume: 65, voice: false, numbers: stations.map(() => 1) };
  try {
    const saved = JSON.parse(localStorage.getItem(dialKey) ?? '{}');
    if (stations.includes(saved?.station)) dial.station = saved.station;
    if (Number.isInteger(saved?.volume) && saved.volume >= 0 && saved.volume <= 100) dial.volume = saved.volume;
    dial.voice = saved?.voice === true;
    dial.numbers = stations.map((_, i) => {
      const n = saved?.numbers?.[i];
      return Number.isInteger(n) && n > 0 && n <= 9999 ? n : 1;
    });
  } catch { /* private browsing or malformed settings */ }
  return dial;
}
export function saveDial(dial: Dial): void {
  try { localStorage.setItem(dialKey, JSON.stringify(dial)); } catch { /* memory only */ }
}
