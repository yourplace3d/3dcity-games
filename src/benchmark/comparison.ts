// One source of truth for the two preview pages, the replay frames and drive links.
export const comparisons = [
  { modes: ['Original','Optimized'], explanation: 'Compare classic graphics with the adaptive trees, roofs and monuments released in PR 119.' },
  { modes: ['Current','Compact'], explanation: 'Compare the released renderer with grouped building draws and smaller window buffers. Look for the same view at lower cost.' },
  { modes: ['Compact','Detail'], explanation: 'Both use compact buildings. Detail adds regional façade trim, more varied foliage and textured ground and streets.' },
  { modes: ['Detail','Roofs'], explanation: 'Follow the same streets with and without parapets, weathering and rooftop vents. Start in Berlin Mitte to see the courtyards.' },
] as const;
export type Mode = typeof comparisons[number]['modes'][number];

export function pair(query: string) {
  const value = new URLSearchParams(query).get('lab');
  return value === '3' ? 3 : value === '2' ? 2 : value === '1' ? 1 : 0;
}
export const lab = pair(typeof location === 'undefined' ? '' : location.search);
export const modes = comparisons[lab].modes;
export const flags: Record<Mode, string> = {
  Original: 'classic', Optimized: '', Current: '', Compact: 'batchtrial', Detail: 'citytrial', Roofs: 'rooftrial',
};
export function graphicsFlags(mode: Mode | 'prepare', snow = false) {
  return [mode === 'prepare' ? '' : flags[mode], snow ? 'snow' : 'nosnow'].filter(Boolean).join(',');
}
