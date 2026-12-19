/**
 * How the small houses of a part of the world are roofed: a nudge for `roofShapes.ts` where nothing better is
 * known, not a rule. As `HABITS` in `windows.ts`: rough boxes on the earth, each a region's habit, faded into
 * its neighbours' over `FADE_DEG` so that nothing flips at a border; where no box reaches, `ELSEWHERE`.
 *
 * Every number is a share of houses (25 to 600 m², up to 15 m: what `roofShapes` asks about), and every row
 * has a line saying why. They are rough habits from what is generally known of each region's building, not
 * measured, and wrong for many a street: every town is mixed. Where the map records roof shapes (the roof
 * squares' shapes files) or a satellite picture was read (`roofSquares.ts`), those weigh in first.
 *
 * Written 10 December 2026, for the owner to read before it ships ("he may know places it gets wrong").
 */

/** A region's roofs. */
export interface RoofHabit {
  /** the region in a few words, for the docs and the tests */
  name: string;
  /** south, west, north, east (degrees) */
  box: [number, number, number, number];
  /** how much more it counts than an overlapping larger box, inside it (a region carved out of another) */
  weight?: number;
  /** the share of houses standing alone (or in pairs) that have a pitched roof, where nothing else is known */
  pitched: number;
  /** the share of houses in a row (terraced: walls shared on both sides) that have one */
  rows: number;
  /** where the satellite saw a house's roof red-brown (mostly clay tiles): the share of those that are pitched */
  red: number;
  /** where it saw it in another colour (grey, white, dark, concrete): the share of those that are pitched */
  grey: number;
  /** where no satellite picture was read: the share of pitched roofs that are red tiles (else slate, shingle, metal) */
  redRoofs: number;
  /** the share of pitched roofs that slope on all four sides (hipped; on a square house a pyramid), the rest gabled */
  hipped: number;
  /** why, in a line */
  why: string;
}

/** how far outside a region its habit still reaches, fading (degrees) */
export const ROOF_FADE_DEG = 1;

export const ROOF_HABITS: RoofHabit[] = [
  {
    name: 'Britain and Ireland',
    box: [49.9, -10.7, 59, 1.8],
    pitched: 0.95, rows: 0.95, red: 0.95, grey: 0.95, redRoofs: 0.35, hipped: 0.3,
    why: 'nearly every house and terrace is pitched, mostly grey slate or concrete tiles; flat only on extensions and garages',
  },
  {
    name: 'France north of the Massif Central, the Low Countries',
    box: [46, -5, 53.6, 7.5],
    pitched: 0.9, rows: 0.9, red: 0.95, grey: 0.85, redRoofs: 0.5, hipped: 0.25,
    why: 'tiled or slate pitched roofs on houses and terraces (every Dutch row is pitched); flat on new cubes and garages',
  },
  {
    name: 'Central and northern Europe',
    box: [46.5, 5.5, 71, 32],
    pitched: 0.9, rows: 0.9, red: 0.95, grey: 0.85, redRoofs: 0.7, hipped: 0.15,
    why: 'pitched tile roofs are the rule for houses, red in the south and east, anthracite in the west and north; flat ones are modern cubes and garages',
  },
  {
    name: 'Southern Europe',
    box: [35, -10, 46, 30],
    pitched: 0.6, rows: 0.6, red: 0.9, grey: 0.3, redRoofs: 0.9, hipped: 0.4,
    why: 'low clay-tile roofs, often hipped, beside flat roof terraces, which take over in the south (Andalusia, the islands, Greece)',
  },
  {
    name: 'Eastern Europe and Russia',
    box: [44, 22, 70, 180],
    pitched: 0.85, rows: 0.8, red: 0.9, grey: 0.8, redRoofs: 0.3, hipped: 0.4,
    why: 'village and suburban houses have pitched metal, slate or tile roofs; the towns are blocks of flats, taller and flat anyway',
  },
  {
    name: 'North Africa',
    box: [15, -18, 37.5, 34],
    pitched: 0.08, rows: 0.05, red: 0.3, grey: 0.05, redRoofs: 0.5, hipped: 0.3,
    why: 'flat concrete or mud roofs, used as terraces: it seldom rains; red-brown there is as often bare earth or brick as tiles',
  },
  {
    name: 'The Middle East',
    box: [12, 34, 38, 63],
    pitched: 0.08, rows: 0.05, red: 0.3, grey: 0.05, redRoofs: 0.5, hipped: 0.3,
    why: 'flat concrete roofs with a parapet and the water tank, used as terraces',
  },
  {
    name: 'South Asia',
    box: [5, 61, 37, 93],
    pitched: 0.15, rows: 0.1, red: 0.6, grey: 0.1, redRoofs: 0.6, hipped: 0.3,
    why: 'flat reinforced-concrete roofs in towns, built to take another floor; pitched mostly in Kerala, the hills and the north-east',
  },
  {
    name: 'China and Korea',
    box: [18, 97, 54, 128],
    pitched: 0.55, rows: 0.5, red: 0.5, grey: 0.5, redRoofs: 0.2, hipped: 0.4,
    why: 'village and old-town houses are pitched (grey tiles); in towns most small buildings are flat-roofed concrete',
  },
  {
    name: 'Japan',
    box: [30, 128, 46, 146],
    pitched: 0.7, rows: 0.6, red: 0.9, grey: 0.65, redRoofs: 0.1, hipped: 0.5,
    why: 'houses have pitched roofs of dark tiles, slate or metal, gabled or hipped, but many newer ones are boxes with flat roofs (Setagaya, Tokyo, in the aerial photo: 60 % of houses pitched; 11 December 2026)',
  },
  {
    name: 'South-East Asia',
    box: [-11, 92, 18, 141],
    pitched: 0.75, rows: 0.55, red: 0.9, grey: 0.7, redRoofs: 0.5, hipped: 0.5,
    why: 'heavy rain: pitched tile or metal roofs on houses; the rows of shophouses in towns are often flat',
  },
  {
    name: 'North America',
    box: [24, -170, 72, -52],
    pitched: 0.9, rows: 0.15, red: 0.6, grey: 0.9, redRoofs: 0.1, hipped: 0.4,
    why: 'houses have pitched asphalt-shingle roofs; the rowhouses of New York, Philadelphia and Baltimore and the shop strips are flat',
  },
  {
    name: 'The dry south-west of the United States',
    box: [31, -114.5, 37, -103],
    weight: 2,
    pitched: 0.55, rows: 0.2, red: 0.85, grey: 0.4, redRoofs: 0.6, hipped: 0.4,
    why: 'flat-roofed stucco and adobe-style houses beside pitched tile ones (Arizona, New Mexico, west Texas)',
  },
  {
    name: 'Mexico',
    box: [14.5, -118, 29, -86.7],
    weight: 2,
    pitched: 0.2, rows: 0.1, red: 0.8, grey: 0.1, redRoofs: 0.8, hipped: 0.3,
    why: 'flat concrete roofs (azoteas) on most houses in towns; clay-tile pitched roofs in old quarters and highland villages',
  },
  {
    name: 'Central America and the Caribbean',
    box: [7, -92, 23.3, -59],
    pitched: 0.35, rows: 0.15, red: 0.8, grey: 0.25, redRoofs: 0.6, hipped: 0.4,
    why: 'flat concrete roofs in towns (they stand the hurricanes), metal or tile pitched roofs in the countryside',
  },
  {
    name: 'Brazil',
    box: [-34, -58, 5.5, -34],
    pitched: 0.35, rows: 0.2, red: 0.85, grey: 0.1, redRoofs: 0.9, hipped: 0.5,
    why: 'red clay-tile roofs (often on four sides) on older and middle-class houses; flat concrete slabs (laje) on the self-built ones, which grow a floor at a time; grey roofs are mostly the slabs',
  },
  {
    name: 'The rest of South America',
    box: [-56, -82, 13, -58],
    pitched: 0.45, rows: 0.2, red: 0.8, grey: 0.35, redRoofs: 0.6, hipped: 0.4,
    why: 'mixed: flat roofs in Lima, Buenos Aires and the dry north, pitched metal or tile roofs in the south and the highlands',
  },
  {
    name: 'Africa south of the Sahara',
    box: [-35, -18, 15, 52],
    pitched: 0.7, rows: 0.4, red: 0.6, grey: 0.7, redRoofs: 0.3, hipped: 0.4,
    why: 'corrugated metal or tile pitched roofs on most houses; flat concrete in some city quarters and in the Sahel',
  },
  {
    name: 'Australia and New Zealand',
    box: [-48, 112, -10, 179],
    pitched: 0.95, rows: 0.8, red: 0.95, grey: 0.95, redRoofs: 0.4, hipped: 0.6,
    why: 'hipped tile or metal roofs on nearly every house',
  },
];

/** Anywhere no region reaches (and the rest where one reaches only partly): half and half. */
export const ELSEWHERE: RoofHabit = {
  name: 'elsewhere',
  box: [-90, -180, 90, 180],
  pitched: 0.6, rows: 0.4, red: 0.9, grey: 0.5, redRoofs: 0.5, hipped: 0.35,
  why: 'nothing known: about as many pitched as flat',
};

/** the numbers of a habit, in one order, to blend them */
const KEYS = ['pitched', 'rows', 'red', 'grey', 'redRoofs', 'hipped'] as const;
export type RoofShares = Pick<RoofHabit, (typeof KEYS)[number]>;

/**
 * The habits at a place, blended: each region by how far inside its box the place is (1 inside, fading to 0
 * `ROOF_FADE_DEG` outside), times its weight; where they add up to less than 1, `ELSEWHERE` makes up the
 * rest, and where to more, they are scaled to 1. So the shares change smoothly across the earth.
 */
export function roofHabitsAt(lat: number, lon: number): RoofShares {
  const out: RoofShares = { pitched: 0, rows: 0, red: 0, grey: 0, redRoofs: 0, hipped: 0 };
  const parts: Array<{ habit: RoofHabit; w: number }> = [];
  let inside = 0;
  let sum = 0;
  for (const habit of ROOF_HABITS) {
    const [s, w, n, e] = habit.box;
    const into = Math.min(lat - s, n - lat, lon - w, e - lon);
    const share = Math.max(0, Math.min(1, (into + ROOF_FADE_DEG) / (2 * ROOF_FADE_DEG)));
    if (share <= 0) continue;
    parts.push({ habit, w: share * (habit.weight ?? 1) });
    inside = Math.max(inside, share);
    sum += share * (habit.weight ?? 1);
  }
  // the regions' own share of the blend: as much as the place is inside the one it is most inside
  const rest = 1 - inside;
  for (const { habit, w } of parts) for (const k of KEYS) out[k] += (habit[k] * w * inside) / sum;
  for (const k of KEYS) out[k] += ELSEWHERE[k] * rest;
  return out;
}
