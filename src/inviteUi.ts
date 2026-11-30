/**
 * The card that makes a birthday invitation (`game/invite.ts`), for someone who writes no code: the game's
 * address with `?einladen` (or `?invite`) shows it. Whose birthday, who invites, and the address of the
 * party; the address is looked up as the search box does, and the link carries where it was found, so the
 * friend starts exactly there. "Try it yourself" opens the link here.
 */

import { linkHome } from './challenge';
import { inviteLink } from './game/invite';
import { findPlace } from './places';
import { T } from './i18n';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;

/** Show the card. `close`: back to the game's start screen. */
export function openMaker(close: () => void): void {
  const box = $('maker');
  const form = $<HTMLFormElement>('maker-form');
  const status = $('maker-status');
  const done = $('maker-done');
  const link = $<HTMLInputElement>('maker-link');
  let url = '';
  let busy = false;
  box.hidden = false;
  // a birthday (start at the party, fetch the pizza) or a party (come from further off, bring drinks)
  const kind = (): 'bday' | 'party' => (form.dataset.kind === 'party' ? 'party' : 'bday');
  const pick = (k: 'bday' | 'party') => {
    form.dataset.kind = k;
    for (const [id, on] of [['btn-maker-bday', k === 'bday'], ['btn-maker-party', k === 'party']] as const) {
      $(id).classList.toggle('on', on);
      $(id).setAttribute('aria-pressed', String(on));
    }
    done.hidden = true;
    say('');
  };
  $('btn-maker-bday').addEventListener('click', () => pick('bday'));
  $('btn-maker-party').addEventListener('click', () => pick('party'));
  const say = (text: string, bad = false) => {
    status.textContent = text;
    status.classList.toggle('error', bad);
  };
  // a change after a link was made: the link no longer says what the card does
  for (const id of ['maker-name', 'maker-from', 'maker-plan', 'maker-address']) $(id).addEventListener('input', () => (done.hidden = true));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void make();
  });
  async function make(): Promise<void> {
    if (busy) return;
    const address = $<HTMLInputElement>('maker-address').value.trim();
    if (!address) {
      say(T.makerEmpty, true);
      $('maker-address').focus();
      return;
    }
    busy = true;
    done.hidden = true;
    say(T.makerLooking);
    const found = await findPlace(address);
    busy = false;
    if (found === 'none' || found === 'silent') {
      say(found === 'none' ? T.makerNone : T.makerSilent, true);
      return;
    }
    (document.activeElement as HTMLElement | null)?.blur();
    const party = kind() === 'party';
    url = inviteLink(
      linkHome(location),
      { kind: kind(), name: party ? '' : $<HTMLInputElement>('maker-name').value, from: $<HTMLInputElement>('maker-from').value, plan: party ? $<HTMLInputElement>('maker-plan').value : '' },
      found.at,
    );
    say(T.makerFound(found.where ?? found.name ?? `${found.at.lat.toFixed(5)}, ${found.at.lon.toFixed(5)}`));
    link.value = url;
    $<HTMLAnchorElement>('maker-try').href = url;
    done.hidden = false;
  }
  link.addEventListener('focus', () => link.select());
  $('btn-maker-share').addEventListener('click', async () => {
    if (!url) return;
    const text = kind() === 'party' ? T.makerShareTextParty($<HTMLInputElement>('maker-from').value.trim()) : T.makerShareText($<HTMLInputElement>('maker-name').value.trim());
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
    box.hidden = true;
    close();
  });
  setTimeout(() => $(kind() === 'party' ? 'maker-from' : 'maker-name').focus(), 50);
}
