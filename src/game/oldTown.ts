import { ringBounds, signedArea, type Polygon } from '../geo/polygon';
import { roofFamily } from './europeRoofs';

export function nearbyPlots(outlines: readonly Polygon[]) {
  const plots: Array<[number,number]> = [];
  for (const p of outlines) {
    const area = Math.abs(signedArea(p.outer));
    if (p.holes.length || area < 45 || area > 550) continue;
    const [l,b,r,t] = ringBounds(p.outer);
    plots.push([(l+r)/2,(b+t)/2]);
  }
  return (x: number,y: number) => {
    let count = 0;
    for (const [a,b] of plots) {
      const d2 = (a-x)**2 + (b-y)**2;
      if (d2 > 4 && d2 < 40**2 && ++count >= 6) break;
    }
    return count;
  };
}

export interface StreetEvidence {
  lat: number; lon: number; neighbours: number; row: boolean; width: number;
  area: number; height: number; red?: number;
  square?: {n:number; pitched:number} | null;
}

export function streetRoof(e: StreetEvidence) {
  const family = roofFamily(e.lat,e.lon);
  if (!family || e.width > 20 || e.area > 550 || e.height > 26) return;
  const sq = e.square;
  if (sq && sq.n >= 5 && sq.pitched / sq.n < .35) return;
  const narrow = e.width <= 13 && e.area <= 340;
  const mapped = !!sq && sq.n >= 3 && sq.pitched / sq.n >= .65;
  const red = (e.red ?? 0) >= .45;
  const dense = e.neighbours >= 4;
  if (!dense && !(e.row && e.neighbours >= 2)) return;
  const score = Number(e.row) * 2 + Number(narrow) + Number(dense) + Number(mapped) * 2 + Number(red);
  const strong = score >= 4;
  if (score < 3 || e.height > (strong && family !== 'south' ? 26 : 22)) return;
  const front = narrow && e.row && e.lat > 51 && e.lat < 55.5 && e.lon > 3 && e.lon < 14;
  return { probability: strong ? .91 : .74, front, south: family === 'south' };
}
