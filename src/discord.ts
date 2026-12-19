/**
 * The game's Discord: a small server for story help, bugs and feedback (the owner's plan, 27 November 2026).
 * Three places invite to it, and nothing more: one line over the game, once, after the first flat (chapter 3), that
 * goes by itself and blocks nothing, a link on the menu's first tab, and a line at the very bottom of the main
 * menu, under the credits (the owner, 27 November 2026: "add it to the very bottom of main menu as well").
 * Until 19 December 2026 the line was a card with a button after chapter 2, which with the new opening came in a
 * newcomer's first minutes (the owner, playing trial 118: "the discord hint is too prominent and maybe too early").
 *
 * Nothing shows until `INVITE` holds a real invite (an address on discord.gg or discord.com/invite).
 *
 * A click on any of them is counted (`count_play`, kind "discord"): the detail is the chapter the card follows
 * ("1" to "8"), "menu", or "start" for the main menu. The server knows no "start" yet and counts it as "other",
 * which nothing else sends; once it is added there, the same clicks land under "start".
 * Once for each browser and each place, kept in this browser as `3da-discord`; not
 * from a test browser, a page on this computer or a baked build. Nothing about the player is sent, and the
 * invite opens in a new tab that is not told where it came from.
 */

import { countDiscord } from './linkCount';
import { BAKED } from './geo/mapCache';
import { T } from './i18n';

/** The game's invite link, from the owner (27 November 2026). Empty: no card and no menu link. */
export const INVITE = 'https://discord.gg/7d5KXx856v';
/** The chapter after which the line shows: the owner's choice, 2 (more players) or 3 (the more invested). */
export const CARD_AFTER = 3;

const KEY = '3da-discord';

/** What this browser has done with the invite: whether the card has shown, and the places already counted. */
export interface DiscordSeen {
  card: boolean;
  counted: string[];
}

/** Whether an address is a Discord invite: only those are ever shown. */
export function isInvite(url: string): boolean {
  return /^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+\/?$/.test(url);
}

/** Whether the game invites to the Discord at all: a real invite, and not a baked build. */
export function inviting(invite = INVITE, baked = BAKED): boolean {
  return isInvite(invite) && !baked;
}

/** The card is due: the game invites, the chapter it follows is done, and this browser has not had it. */
export function cardDue(done: (n: number) => boolean, seen: DiscordSeen, invite = INVITE, after = CARD_AFTER): boolean {
  return inviting(invite) && done(after) && !seen.card;
}

/** A click on the invite from `where`: what is kept after it, and whether it is counted (once a place). */
export function click(seen: DiscordSeen, where: string): { seen: DiscordSeen; count: boolean } {
  if (seen.counted.includes(where)) return { seen, count: false };
  return { seen: { ...seen, counted: [...seen.counted, where] }, count: true };
}

export function loadSeen(): DiscordSeen {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<DiscordSeen>;
    return { card: !!s.card, counted: Array.isArray(s.counted) ? s.counted.filter((x) => typeof x === 'string') : [] };
  } catch {
    return { card: false, counted: [] };
  }
}

function storeSeen(s: DiscordSeen): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false; // no store in this browser
  }
}

/** A link to the invite, in a new tab; a click on it is counted under `where`. */
export function inviteLink(where: string, text: string): HTMLAnchorElement {
  const a = document.createElement('a');
  a.href = INVITE;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = text;
  a.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const r = click(loadSeen(), where);
    if (!r.count) return;
    // kept before it is sent: a browser with no store is not counted, as it could be counted again
    if (storeSeen(r.seen)) countDiscord(where);
  });
  return a;
}

/**
 * The line after a chapter: "Story help, bugs, ideas: 3DA on Discord", no heading and no buttons; it goes by
 * itself. Kept as had once it is made, so it comes once to each browser.
 */
export function inviteCard(): HTMLElement {
  storeSeen({ ...loadSeen(), card: true });
  const el = document.createElement('div');
  el.className = 'discord';
  el.append(T.discordLineBefore, inviteLink(String(CARD_AFTER), T.discordName));
  return el;
}

/** The line on the menu's first tab ("menu") or the main menu ("start"): shown only when the game invites. */
export function menuLine(box: HTMLElement, where: 'menu' | 'start' = 'menu'): void {
  if (!inviting()) return;
  box.replaceChildren(T.discordLineBefore, inviteLink(where, T.discordName), T.discordLineAfter);
  box.hidden = false;
}
