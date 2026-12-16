/** The score is a recipe. A worker can render any section independently, including for export. */
export const stations = ['Local FM', '3DA Pulse', 'City Lights', 'Retro Drive', '3DA News'] as const;
export type Station = typeof stations[number];
export const rate = 24000;
export const sections = 4;
export interface Track {
  station: Station;
  number: number;
  region: string;
  city: string | null;
}

// Sixteenth-note positions within a bar. Different accents, bass movement and voicings
// give each format its own pulse. These are editorial starting points for local playtests.
const grooves = {
  club:  { bpm: 124, kick: [0,4,8,12], snare: [4,12], bass: [2,6,10,14], keys: [2,7,10,14], lead: [0,3,6,8,11,14], swing: 0 },
  coast: { bpm: 100, kick: [0,6,8,14], snare: [3,9,12], bass: [0,6,8,14], keys: [0,3,6,10,13], lead: [2,5,7,10,12,15], swing: .08 },
  pop:   { bpm: 110, kick: [0,6,9,11], snare: [4,12], bass: [0,3,6,8,10,13], keys: [0,6,11,14], lead: [0,2,5,7,10,12], swing: .04 },
  night: { bpm: 86, kick: [0,7,10], snare: [4,12], bass: [0,7,10], keys: [0,7,12], lead: [2,5,8,11], swing: .24 },
  neon:  { bpm: 114, kick: [0,4,8,12], snare: [4,12], bass: [0,2,4,6,8,10,12,14], keys: [0,8], lead: [0,2,4,6,8,10,12,14], swing: 0 },
  plaza: { bpm: 98, kick: [0,4,8,12], snare: [3,6,11,14], bass: [0,3,6,8,11,14], keys: [2,6,9,12], lead: [0,3,5,8,11,13], swing: .06 },
  sun:   { bpm: 112, kick: [0,4,8,12], snare: [4,10,12], bass: [0,5,7,10,15], keys: [2,5,8,11,14], lead: [0,3,6,9,12,14], swing: .15 },
  dusk:  { bpm: 96, kick: [0,6,10], snare: [4,9,12], bass: [0,4,7,10,14], keys: [0,6,12], lead: [0,3,5,6,9,12,14], swing: .02 },
  wire:  { bpm: 106, kick: [0,8], snare: [12], bass: [0,6,8,14], keys: [0,8], lead: [0,3,6,10], swing: 0 },
};
type Groove = keyof typeof grooves;
const formats: Record<Exclude<Station, 'Local FM'>, Groove> = {
  '3DA Pulse': 'club', 'City Lights': 'night', 'Retro Drive': 'neon', '3DA News': 'wire',
};

export function format(track: Track): Groove {
  if (track.station !== 'Local FM') return formats[track.station];
  switch (track.region) {
    case 'german': case 'dutch': case 'belgian': case 'polish': case 'czech-slovak': return 'club';
    case 'brazilian': case 'portuguese': return 'coast';
    case 'japanese': case 'korean': case 'chinese': case 'singapore': case 'thai':
    case 'malay': case 'vietnamese': case 'filipino': return 'pop';
    case 'latin-american': case 'spanish': case 'italian': return 'plaza';
    case 'kenyan': case 'south-african': return 'sun';
    case 'arabic': case 'persian': case 'turkish': case 'greek':
    case 'indian': case 'pakistani': case 'bangladeshi': return 'dusk';
    case 'scandinavian': case 'finnish': case 'east-slavic': case 'french': return 'neon';
    default: return 'night';
  }
}

function random(track: Track) {
  let seed = 2166136261;
  for (const c of [track.station, track.region, track.city ?? '', track.number].join('/')) {
    seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  }
  return (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(n * seed / 4294967296);
  };
}

export function title(track: Track): string {
  const rand = random(track);
  return ['Velvet', 'Paper', 'Electric', 'Silver', 'Midnight', 'Amber', 'Blue', 'Glass'][rand(8)] + ' ' +
    ['Arcade', 'Avenue', 'Mirage', 'Signal', 'Crossing', 'Tide', 'Orbit', 'Vista'][rand(8)];
}

const progressions = [
  [0,5,3,4], [5,3,0,4], [1,4,0,5], [3,2,5,0], [5,1,3,4], [0,2,3,1],
];
const major = [0,2,4,5,7,9,11];
const minor = [0,2,3,5,7,8,10];
const harmonic = [0,2,3,5,7,8,11];

export function score(track: Track) {
  const style = format(track);
  const groove = grooves[style];
  const rand = random(track);
  const bpm = groove.bpm + 2 * (rand(5) - 2);
  const root = 33 + rand(10);
  const scale = style === 'dusk' ? harmonic : ['club','neon','wire'].includes(style) ? minor : major;
  const chords = progressions[rand(progressions.length)];
  const motif = groove.lead.map((_, i) => style === 'neon' ? [0,4,7,9,7,4,2,4][i] : [0,2,4,6,7,9][rand(6)]);
  return { style, groove, bpm, root, scale, chords, motif, rand };
}
