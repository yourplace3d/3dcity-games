/**
 * A few words from a player to the owner, typed in the game after the haulage opening (`returningUi.ts`). The table
 * and its function are on the server since 24 December 2026 (`docs/supabase/feedback.sql`, applied on the owner's word:
 * "1-3 yes"). A preview and the dev server send nothing, and the card says so there (also `cloud.ts`, `WRITES`).
 *
 * To look at the answers a server would give, on a preview or the dev server: a word in the address, `?try=fbsent`,
 * `fbfull` or `fbfailed`. Nothing is sent then either, and the cards say that too. The live game does not read these
 * words (`testWords`): there an answer shown is the server's own.
 */
import { call } from './cloud';
import type { Choice } from './game/returning';
import { lang } from './i18n';
import { OPENING_TRIAL, testWords, tries } from './openingTrial';
import { isPreview } from './preview';

/** the owner, 24 December 2026: "300 else discord can be added at the end something more to say?" */
export const FEEDBACK_MAX = 300;
/** the least the server takes */
export const FEEDBACK_MIN = 3;

/** `sent`: the server has it. `full`: enough for today. `failed`: refused or not reached. `closed`: no mailbox here. */
export type Sent = 'sent' | 'full' | 'failed' | 'closed';

/** The answer the address asks to be shown, or null. `read`: the opening is on, in a build that reads test words. */
export function staged(search: string, read = OPENING_TRIAL.on && testWords()): Sent | null {
  if (!read) return null;
  const words = tries(search);
  return words.includes('fbsent') ? 'sent' : words.includes('fbfull') ? 'full' : words.includes('fbfailed') ? 'failed' : null;
}

/** Whether what is written here reaches anyone. */
export const mailbox = (): boolean => !isPreview() && !import.meta.env.DEV;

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
