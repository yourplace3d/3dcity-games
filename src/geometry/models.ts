import { Body, box, buildBody, carBody, GLASS, prism, surf, wheel } from '../game/carBody';
import { SPECS } from '../game/cars';
export const paint = { sport: '#ffad0a', police: '#f2f2ee' };
export type Kind = keyof typeof paint;
export function models(kind: Kind) {
  const m = SPECS[kind],
    colour = paint[kind],
    original = carBody(kind, '', colour, m);
  const medium = buildBody(kind, '', colour, m, 5);
  const police = kind === 'police',
    h = m.len / 2,
    z = m.wid / 2,
    belt = m.body + (police ? 0.26 : 0.2);
  const top = original.roof - (police ? 0.15 : 0),
    coat = surf(colour, 0.45);
  function distant(simple: boolean) {
    const b = new Body();
    prism(
      b,
      [
        [-h, 0.2],
        [h, 0.2],
        [h, belt - 0.12],
        [h - 0.5, belt],
        [-h, belt],
      ],
      coat,
      coat,
      z,
      simple ? 0 : 0.05,
    );
    const x = police ? 1.08 : 0.704,
      rear = police ? -1.35 : -1.88;
    prism(
      b,
      [
        [rear, belt],
        [x, belt],
        [x - 0.72, top],
        [x - 1.48, top],
      ],
      [GLASS, GLASS, coat, GLASS],
      GLASS,
      [z * 0.96, z * 0.96, z * 0.78, z * 0.78],
    );
    if (!police) {
      const stripe = surf('#f5f5f0', 0.45);
      for (const [a, d, y] of [
        [-h, rear, belt],
        [x, h - 0.5, belt],
        [x - 1.48, x - 0.72, top],
      ])
        box(b, a, d, y, y + 0.005, -0.16, 0.16, stripe);
    }
    if (police) {
      box(b, -0.75, 0.85, 0.42, belt - 0.13, -z - 0.002, z + 0.002, surf('#1d3f8f'));
      const mid = original.bar![0];
      box(b, mid - 0.2, mid + 0.2, top - 0.02, top + 0.04, -0.7, 0.7, surf('#262830'));
    }
    for (const sign of [-1, 1]) {
      const side = sign * z;
      if (!simple)
        for (const axle of [h - (police ? 0.84 : 0.92), -h + 0.87])
          wheel(b, axle, 0.31, 0.31, side * 0.8, side * 1.012, 5);
      const a = sign * 0.63;
      box(b, h - 0.02, h + 0.01, belt - 0.29, belt - 0.17, a - 0.15, a + 0.15, surf('#fff8d8', 0.5, 0.85));
      box(b, -h - 0.01, -h + 0.02, belt - 0.25, belt - 0.12, a - 0.18, a + 0.18, surf('#db2127', 0.5, 0.65));
    }
    return b.geometry();
  }
  return [original.geometry, medium.geometry, distant(false), distant(true)];
}
