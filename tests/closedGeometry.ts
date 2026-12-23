import type { BufferGeometry } from 'three';

/** Each edge as often one way round as the other: every part closed, every face turned out. */
export function closed(g: BufferGeometry): { open: number; volume: number } {
  const p = g.getAttribute('position');
  const key = (i: number): string => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  const count = new Map<string, number>();
  let volume = 0;
  for (let t = 0; t < p.count; t += 3) {
    const k = [key(t), key(t + 1), key(t + 2)];
    if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue;
    for (let e = 0; e < 3; e++) {
      const a = k[e];
      const b = k[(e + 1) % 3];
      count.set(`${a}>${b}`, (count.get(`${a}>${b}`) ?? 0) + 1);
    }
    const [ax, ay, az] = [p.getX(t), p.getY(t), p.getZ(t)];
    const [bx, by, bz] = [p.getX(t + 1), p.getY(t + 1), p.getZ(t + 1)];
    const [cx, cy, cz] = [p.getX(t + 2), p.getY(t + 2), p.getZ(t + 2)];
    volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  let open = 0;
  for (const [e, n] of count) {
    const [a, b] = e.split('>');
    if ((count.get(`${b}>${a}`) ?? 0) !== n) open++;
  }
  return { open, volume };
}
