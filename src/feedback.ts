/**
 * A few words from a player to the owner, typed in the game after the haulage opening (`returningUi.ts`). The table
 * and its function are proposed only (`docs/supabase/feedback.sql` on the plan's branch): nothing of them is on the
 * server, so nothing is sent, and the card says so. `FEEDBACK_LIVE` turns true once the owner had them applied; a
 * preview still sends nothing then (`cloud.ts`, `WRITES`).
 *
 * To look at the answers a server would give, on a preview or the dev server: a further word in the address,
 * `?try=haulage,fbsent`, `fbfull` or `fbfailed`. Nothing is sent then either, and the cards say that too.
 */
import { call } from './cloud';
import type { Choice } from './game/returning';
import { lang } from './i18n';
import { OPENING_TRIAL } from './openingTrial';
import { isPreview } from './preview';

export const FEEDBACK_LIVE = false;
/** the owner, 24 December 2026: "300 else discord can be added at the end something more to say?" */
export const FEEDBACK_MAX = 300;
/** the least the server takes */
export const FEEDBACK_MIN = 3;

/** `sent`: the server has it. `full`: enough for today. `failed`: refused or not reached. `closed`: no mailbox here. */
export type Sent = 'sent' | 'full' | 'failed' | 'closed';

/** The answer the address asks to be shown, or null. */
export function staged(search: string, trial = OPENING_TRIAL.on): Sent | null {
  if (!trial) return null;
  const words = (new URLSearchParams(search).get('try') ?? '').split(',');
  return words.includes('fbsent') ? 'sent' : words.includes('fbfull') ? 'full' : words.includes('fbfailed') ? 'failed' : null;
}

/** Whether what is written here reaches anyone. */
export const mailbox = (): boolean => FEEDBACK_LIVE && !isPreview();

/** The server's choice word: who brought their game kept their riches. */
const WORD: Partial<Record<Choice, string>> = { fresh: 'fresh', bring: 'riches' };

export async function sendFeedback(body: string, choice: Choice | undefined): Promise<Sent> {
  const shown = staged(location.search);
  if (shown) return shown;
  if (!mailbox()) return 'closed';
  try {
    const said = await call<string>('feedback_put', { topic: 'opening-back', choice: WORD[choice!] ?? '', lang, body });
    return said === 'ok' ? 'sent' : said === 'full' ? 'full' : 'failed';
  } catch {
    return 'failed';
  }
}
