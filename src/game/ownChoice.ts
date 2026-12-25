
export const WELL_S = 2.5;
export const CALM_S = 20;

export interface Calm {
  on: boolean;
  well: boolean;
  t: number;
}
export const noCalm = (): Calm => ({ on: false, well: false, t: 0 });
export const calmBegins = (): Calm => ({ on: true, well: false, t: 0 });
export const calmAgain = (): Calm => ({ on: true, well: true, t: 0 });

export function calmStep(c: Calm, dt: number, at: { free: boolean; shown: boolean }): { calm: Calm; well: boolean; hint: boolean } {
  const still = { calm: c, well: false, hint: false };
  if (!c.on || !at.shown) return still;
  if (!at.free) return c.well ? { calm: noCalm(), well: false, hint: false } : { ...still, calm: c.t ? { ...c, t: 0 } : c };
  const t = c.t + Math.max(0, dt);
  if (!c.well) return t >= WELL_S ? { calm: { on: true, well: true, t: 0 }, well: true, hint: false } : { ...still, calm: { ...c, t } };
  return t >= CALM_S ? { calm: noCalm(), well: false, hint: true } : { ...still, calm: { ...c, t } };
}

export const HORN_AGAIN_S = 30;
export const hornDue = (seen: number | undefined, now: number): boolean => seen === undefined || now - seen > HORN_AGAIN_S;
