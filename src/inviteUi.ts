/**
 * The card that makes an invitation link (`game/invite.ts`), for someone who writes no code: the game's address
 * with `?wish=birthday` (or `?invite=birthday`, `?einladen`) shows the birthday wish's, `?invite=party` the party
 * invitation's, `?wish=christmas` the Christmas wish's; the end of a Christmas run offers the Christmas one too
 * (the owner, 8 December: "On the end of the run the player gets a send merry Christmas to... as an invite link").
 * Whose birthday (or whom the wish is for), who invites, and an address; the address is looked up as the search
 * box does, and the link carries where it was found, so the friend starts exactly there. A Christmas wish may go
 * without one: the friend then starts where the sender is. "Try it yourself" opens the link here.
 */

import { linkHome } from './challenge';
import { inviteLink } from './game/invite';
import { findPlace } from './places';
import { countPlay } from './linkCount';
import { T } from './i18n';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;

type Kind = 'bday' | 'party' | 'xmas';

type Here = { lat: number; lon: number };

/**
 * the card as it is open now: which kind, what closing it does, where a wish with no address starts: a point, or
 * asked when the link is made (the card opened from the game's address comes up before a place is played)
 */
let open: { which: Kind; close: () => void; here?: Here | (() => Here | undefined) } | null = null;
const hereOf = (h: Here | (() => Here | undefined) | undefined): Here | undefined => (typeof h === 'function' ? h() : h);
let url = '';
let busy = false;
let wired = false;

const say = (text: string, bad = false) => {
  const status = $('maker-status');
  status.textContent = text;
  status.classList.toggle('error', bad);
};
const field = (id: string) => $<HTMLInputElement>(id).value;

/** The link made: shown, and ready to send. */
function made(link: string, line: string): void {
  url = link;
  say(line);
  $<HTMLInputElement>('maker-link').value = link;
  $<HTMLAnchorElement>('maker-try').href = link;
  $('maker-done').hidden = false;
}

async function make(): Promise<void> {
  if (busy || !open) return;
  const { which } = open;
  const here = hereOf(open.here);
  const address = field('maker-address').trim();
  const name = which === 'party' ? '' : field('maker-name');
  // a Christmas wish without an address starts where the sender is, and the tree goes to a home there
  if (!address && which === 'xmas' && here) {
    (document.activeElement as HTMLElement | null)?.blur();
    made(inviteLink(linkHome(location), { kind: 'xmas', name, from: field('maker-from'), plan: '' }, here), T.makerHere);
    // counted as a wish with an address is (below): most are made this way, from the run's result
    countPlay('invite', 'xmas-made');
    return;
  }
  if (!address) {
    // a Christmas wish from the game's address, before any place is played: nowhere to start them yet
    say(which === 'xmas' ? T.makerXmasNowhere : T.makerEmpty, true);
    $('maker-address').focus();
    return;
  }
  busy = true;
  $('maker-done').hidden = true;
  say(T.makerLooking);
  const found = await findPlace(address);
  busy = false;
  if (!open) return;
  if (found === 'none' || found === 'silent') {
    say(found === 'none' ? T.makerNone : T.makerSilent, true);
    return;
  }
  (document.activeElement as HTMLElement | null)?.blur();
  const party = which === 'party';
  made(
    inviteLink(
      linkHome(location),
      { kind: which, name, from: field('maker-from'), plan: party ? field('maker-plan') : '', bring: party ? field('maker-bring') : '', ...(which === 'xmas' ? { home: true } : {}) },
      found.at,
    ),
    T.makerFound(found.where ?? found.name ?? `${found.at.lat.toFixed(5)}, ${found.at.lon.toFixed(5)}`),
  );
  // counted: that a link was made, and of which kind; nothing in it. A Christmas wish's (xmas-made) only once the
  // server lists the word (docs/supabase/play_counts_xmas.sql, the owner's to paste): until then it drops it
  countPlay('invite', `${which}-made`);
}

/** The card's buttons and fields, once for the page, whichever kind it is opened for. */
function wire(): void {
  if (wired) return;
  wired = true;
  // a change after a link was made: the link no longer says what the card does
  for (const id of ['maker-name', 'maker-from', 'maker-plan', 'maker-bring', 'maker-address']) $(id).addEventListener('input', () => ($('maker-done').hidden = true));
  $<HTMLFormElement>('maker-form').addEventListener('submit', (e) => {
    e.preventDefault();
    void make();
  });
  const link = $<HTMLInputElement>('maker-link');
  link.addEventListener('focus', () => link.select());
  $('btn-maker-share').addEventListener('click', async () => {
    if (!url || !open) return;
    const which = open.which;
    const text = which === 'party' ? T.makerShareTextParty(field('maker-from').trim()) : which === 'xmas' ? T.makerShareTextXmas(field('maker-name').trim(), field('maker-from').trim()) : T.makerShareText(field('maker-name').trim());
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      say(T.makerCopied);
    } catch (err) {
      // the share sheet closed without sending: nothing to say
      if ((err as { name?: string })?.name === 'AbortError') return;
      link.focus();
      link.select();
    }
  });
  // "try it yourself" is a link to the same page with another query: the page must load again
  $<HTMLAnchorElement>('maker-try').addEventListener('click', (e) => {
    e.preventDefault();
    if (url) location.href = url;
  });
  $('btn-maker-back').addEventListener('click', () => {
    $('maker').hidden = true;
    const was = open;
    open = null;
    was?.close();
  });
}

/**
 * Show the card for a birthday wish, a party invitation or a Christmas wish. `close`: what "To the game" goes back
 * to. For a Christmas wish: `here`, where the friend starts when no address is given, and `from`, the sender's name
 * as last written.
 */
export function openMaker(which: Kind, close: () => void, o: { here?: Here | (() => Here | undefined); from?: string } = {}): void {
  wire();
  open = { which, close, here: o.here };
  url = '';
  busy = false;
  // each its own card: a birthday (start at the party, fetch the pizza), a party (come from further off, bring
  // drinks), a Christmas wish (a tree on the car, brought home)
  $('maker-form').dataset.kind = which;
  $('maker-done').hidden = true;
  say(which === 'xmas' && hereOf(o.here) ? T.makerHere : '');
  if (which === 'xmas') {
    $<HTMLInputElement>('maker-name').value = '';
    $<HTMLInputElement>('maker-address').value = '';
  }
  if (o.from && !field('maker-from')) $<HTMLInputElement>('maker-from').value = o.from;
  $('maker').hidden = false;
  setTimeout(() => $(which === 'party' ? 'maker-from' : 'maker-name').focus(), 50);
}
