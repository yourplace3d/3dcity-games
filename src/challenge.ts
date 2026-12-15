/**
 * A run to send to someone: the places of its deliveries, and the name, score and time to
 * beat. All of it travels in the link, so there is no server and nobody is asked who they are.
 * The score in a link is whatever the sender's browser wrote there.
 */
import type { Course } from './game/game';
import type { JobKind } from './game/services';
import type { Gift } from './game/christmas';

/** A Christmas run's legs in a link (`christmas.ts`): t the tree, g the presents, l the sled. A page from before reads them as plain deliveries. */
const GIFT_LETTER: Record<Gift, string> = { tree: 't', gifts: 'g', sled: 'l' };
const LETTER_GIFT: Record<string, Gift> = { t: 'tree', g: 'gifts', l: 'sled' };

export interface Challenge {
  name: string;
  score: number;
  seconds: number;
  place: string;
  course: Course;
}

const E5 = 1e5;

const milliseconds = (s: number) => Math.round(s * 1000);

export function beats(run: Pick<Challenge, 'score' | 'seconds'>, sent: Challenge): boolean {
  return run.score > sent.score || (run.score === sent.score && milliseconds(run.seconds) < milliseconds(sent.seconds));
}

/** Where the game lives on the web. */
export const WEB_HOME = 'https://mindmacher.com/3da/';

/**
 * The address a challenge link starts with. On the web that is the page itself, wherever it is
 * hosted. Inside the app the page has an address of its own (`capacitor://localhost/`) that no
 * friend can open and that a phone won't offer to share, so there the link points at the web game.
 */
export function linkHome(at: { protocol: string; origin: string; pathname: string }): string {
  return at.protocol === 'http:' || at.protocol === 'https:' ? `${at.origin}${at.pathname}` : WEB_HOME;
}

/** The text that stands for a challenge in a link: letters, digits, `-` and `_` only. */
export function packChallenge(c: Challenge): string {
  const { start, legs } = c.course;
  const lat0 = Math.round(start.lat * E5);
  const lon0 = Math.round(start.lon * E5);
  // every place as its distance from the start, which keeps the link short
  const pts = legs.flatMap((l) => [l.from, l.to]).flatMap((p) => [Math.round(p.lat * E5) - lat0, Math.round(p.lon * E5) - lon0]);
  // one letter per delivery for its kind of job: p plain, s supply, r rush, c clean; at Christmas what it is
  const kinds = legs.map((l) => (l.gift ? GIFT_LETTER[l.gift] : (l.kind ?? 'plain')[0])).join('');
  const json = JSON.stringify([2, c.name.slice(0, 16), Math.round(c.score), milliseconds(c.seconds) / 1000, c.place.slice(0, 40), lat0, lon0, ...pts, kinds]);
  let bin = '';
  for (const b of new TextEncoder().encode(json)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** A challenge from a link, or null when the text is not one. */
export function readChallenge(text: string): Challenge | null {
  try {
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)))) as unknown;
    if (!Array.isArray(a) || (a[0] !== 1 && a[0] !== 2)) return null;
    // since the kinds of job: a last entry with one letter per delivery
    const letters = a[0] === 2 ? String(a.pop()) : '';
    const KINDS: Record<string, JobKind> = { p: 'plain', s: 'supply', r: 'rush', c: 'clean' };
    // a run has had five deliveries, and three since: the link says how many by its length
    const legs = (a.length - 7) / 4;
    if (!Number.isInteger(legs) || legs < 1 || legs > 5) return null;
    const [, name, score, seconds, place, lat0, lon0, ...pts] = a as [number, unknown, unknown, unknown, unknown, ...unknown[]];
    const nums = [score, seconds, lat0, lon0, ...pts];
    if (typeof name !== 'string' || typeof place !== 'string' || !nums.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
    const [la, lo, ...d] = nums.slice(2) as number[];
    // a run stays within a few kilometres of where it began
    if (Math.abs(la) > 85 * E5 || Math.abs(lo) > 180 * E5 || d.some((v) => Math.abs(v) > 0.2 * E5)) return null;
    const at = (i: number) => ({ lat: (la + d[i * 2]) / E5, lon: (lo + d[i * 2 + 1]) / E5 });
    return {
      name: name.trim().slice(0, 16),
      score: Math.max(0, Math.min(1e7, Math.round(score as number))),
      seconds: Math.max(0, Math.min(86400, milliseconds(seconds as number) / 1000)),
      place: place.trim().slice(0, 40),
      course: {
        start: { lat: la / E5, lon: lo / E5 },
        legs: Array.from({ length: legs }, (_, i) => {
          const gift = LETTER_GIFT[letters[i]];
          return { from: at(i * 2), to: at(i * 2 + 1), kind: KINDS[letters[i]] ?? 'plain', ...(gift ? { gift } : {}) };
        }),
      },
    };
  } catch {
    return null;
  }
}
