import type { Game } from './game/game';
import { T, money } from './i18n';

/** Only the deliberate tap expands a listing. Never carry that consent to a different door. */
export function streetUi(byId: (id: string) => HTMLElement, read: () => void) {
  const panel = byId('forsale');
  const street = byId('street');
  const nearby = byId('nearby');
  const lead = byId('home-lead');
  const taxi = byId('street-taxi');
  const retry = byId('fare-retry');
  const guide = byId('job-guide');
  const jobs = byId('openjobs');
  let lot: string | undefined;
  let car: Game['car'] = null;
  let still = 0;
  let helpUntil = 0;
  let current: Game | null = null;
  lead.lastElementChild!.textContent = T.arrival.flat;

  function expand(on: boolean) {
    panel.toggleAttribute('data-open', on);
    nearby.setAttribute('aria-expanded', String(on));
    if (on) panel.scrollTop = 0;
  }
  function showJobs(on: boolean) {
    jobs.hidden = !on;
    guide.setAttribute('aria-expanded', String(on));
  }
  nearby.onclick = () => {
    if (nearby.hidden || panel.hidden || lot === undefined || lot !== panel.dataset.lot) return;
    showJobs(false);
    expand(!panel.hasAttribute('data-open'));
  };
  guide.onclick = () => {
    expand(false);
    showJobs(jobs.hidden);
  };
  lead.onclick = () => {
    if (lead.hidden) return;
    expand(false);
    showJobs(false);
    read();
  };
  byId('btn-openjobs').onclick = () => {
    helpUntil = 0;
    showJobs(false);
  };
  byId('retry-yes').onclick = () => current?.answerFare(true);
  byId('retry-no').onclick = () => current?.answerFare(false);

  return {
    leaveSpot() {
      // The action button fires between simulation frames. Close immediately so
      // the previous car's controls cannot be tapped while the next frame loads.
      expand(false);
      showJobs(false);
      nearby.hidden = lead.hidden = taxi.hidden = guide.hidden = street.hidden = true;
      lot = undefined;
      still = 0;
    },
    suggestJobs(on: boolean) {
      helpUntil = on ? performance.now() + 16000 : 0;
      if (!on) showJobs(false);
    },

    paint(game: Game, dt: number, blocked: boolean, invite: boolean, practice: boolean) {
      current = game;
      const ride = game.retryFare;
      const offer = !blocked && game.canAnswerFare && ride?.fare;
      if (retry.hidden === !!offer) retry.hidden = !offer;
      if (offer && ride) {
        const route = byId('retry-route');
        const text = offer.passenger + ' → ' + offer.destination + ' · ' + money(ride.pay);
        if (route.textContent !== text) route.textContent = text;
      }

      const available = !blocked && game.landed && !game.held && !game.offersPaused && !game.bell && game.speed() < 1.2;
      const next = available && !game.atArrival && !panel.hidden ? panel.dataset.lot : undefined;
      if (!available || next !== lot || car !== game.car) {
        if (panel.hasAttribute('data-open')) expand(false);
        lot = next;
        car = game.car;
        still = 0;
      }
      if (available) still += Math.min(dt, 0.1);
      const ready = still >= 0.55;
      const open = panel.hasAttribute('data-open');
      const service = !panel.hidden && panel.dataset.lot === undefined;
      const home = ready && invite && !open && !service;
      const fare = practice && ready && game.run.over && !open && !service && jobs.hidden;
      const listing = ready && lot !== undefined && jobs.hidden;
      const help = ready && game.run.over && !home && !service && !open && (performance.now() < helpUntil || !jobs.hidden);
      if (!help && !jobs.hidden) showJobs(false);
      if (guide.hidden === help) guide.hidden = !help;
      if (lead.hidden === home) lead.hidden = !home;
      if (taxi.hidden === fare) taxi.hidden = !fare;
      if (nearby.hidden === listing) nearby.hidden = !listing;
      if (listing) {
        const label = open ? T.close : (panel.dataset.label ?? T.forSale);
        if (nearby.lastElementChild!.textContent !== label) {
          nearby.lastElementChild!.textContent = label;
          nearby.setAttribute('aria-label', open ? T.close : panel.querySelector('b')?.textContent + ' · ' + label);
        }
      }
      const show = listing || home || help || fare;
      if (street.hidden === show) street.hidden = !show;
    },
  };
}
