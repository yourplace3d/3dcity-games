import type { Game, GameEvent } from './game/game';
import { fareAt, passengerCar, type Fare } from './game/taxi';
import { T, money } from './i18n';
import type { WorkOffer } from './workContacts';

/** Only the deliberate tap expands a listing. Never carry that consent to a different door. */
export function streetUi(byId: (id: string) => HTMLElement, read: () => void,
  drive: (ride?: Fare) => void, agent: () => string,
  suggest: () => WorkOffer | undefined, readWork: (offer: WorkOffer) => void) {
  const panel = byId('forsale');
  const street = byId('street');
  const nearby = byId('nearby');
  const lead = byId('home-lead');
  const taxi = byId('street-taxi');
  const call = byId('street-call');
  const peek = byId('work-peek');
  const shown = new Set<string>();
  let work: WorkOffer | undefined;
  let checkIn = 0;
  let showing = 0;
  const retry = byId('fare-retry');
  const guide = byId('job-guide');
  const jobs = byId('openjobs');
  let lot: string | undefined;
  let car: Game['car'] = null;
  let still = 0;
  let helpUntil = 0;
  let current: Game | null = null;
  // A suggestion lives only in this stretch of free driving. It never sets an
  // order, changes navigation or records a decision on the first flat.
  let lastTaxi: Game['run'] | undefined;
  let pending: {
    kind: 'taxi' | 'home'; run: Game['run']; world: Game['world']; car: Game['car'];
    age: number; ride?: Fare;
  } | null = null;
  lead.lastElementChild!.textContent = T.arrival.flat;
  let more: { act: () => void; left: number } | null = null;

  function dismiss() {
    pending = null;
    work = undefined;
    more = null;
    peek.hidden = true;
    call.hidden = true;
    delete street.dataset.call;
  }

  function openWork() {
    const offer = work;
    dismiss();
    checkIn = 0;
    if (offer?.valid()) readWork(offer);
  }
  peek.onclick = openWork;

  // An introduction gets the same single slot as the station follow-up. Once
  // read, dismissed or timed out it becomes a small, stopped-only contact.
  function introductions(dt: number, free: boolean, stopped: boolean) {
    if (!free || pending) {
      if (work) dismiss();
      checkIn = 0;
      return;
    }
    checkIn -= Math.min(dt, 0.1);
    if (checkIn <= 0) {
      checkIn = 1;
      if (work && !work.valid()) dismiss();
      if (!work) {
        work = suggest();
        if (work) {
          peek.textContent = work.sender + ' ›';
          if (!shown.has(work.key)) {
            shown.add(work.key);
            showing = 14;
            byId('call-title').textContent = work.sender;
            byId('call-line').textContent = work.summary;
            street.dataset.call = work.kind;
            call.hidden = false;
          }
        }
      }
    }
    if (!work) return;
    if (!call.hidden && (showing -= Math.min(dt, 0.1)) <= 0) {
      call.hidden = true;
      delete street.dataset.call;
    }
    peek.hidden = !call.hidden || !stopped;
  }
  function showCall(game: Game, dt: number, canDrive: boolean, invite: boolean) {
    if (!pending) return;
    const p = pending;
    if (p.run !== game.run || p.world !== game.world || p.car !== game.car || game.guide ||
        game.held || game.recovering || game.heat || game.bell || game.job || game.order ||
        game.retryFare || game.party || game.find) return dismiss();
    // Let the five quiet seconds after a fare finish before prompting the player.
    if (game.offersPaused) return;
    p.age += Math.min(dt, 0.1);
    if (p.age < 0) return;
    if (p.age >= 14 || (p.kind === 'home' ? !invite : !canDrive)) return dismiss();
    if (!call.hidden) return;
    const title = byId('call-title');
    const line = byId('call-line');
    if (p.kind === 'taxi') {
      // Quote once, keeping the actual stops even if the player drives on before accepting.
      const fare = fareAt(game.world, game.pos(), game.delivered);
      if (!fare) return dismiss();
      lastTaxi = game.run;
      p.ride = fare;
      title.textContent = T.taxi + ' · ' + money(fare.pay) + '+';
      line.textContent = fare.passenger + ' → ' + fare.destination;
    } else {
      title.textContent = agent();
      line.textContent = T.arrival.flat;
    }
    street.dataset.call = p.kind;
    call.hidden = false;
  }
  byId('call-dismiss').onclick = dismiss;
  byId('call-take').onclick = () => {
    if (more && !call.hidden) {
      const { act } = more;
      dismiss();
      return act();
    }
    if (work && !call.hidden) return openWork();
    const g = current, p = pending;
    if (!g || !p || call.hidden || g.held || g.bell || g.offersPaused || !g.run.over ||
        g.run !== p.run || g.world !== p.world || g.car !== p.car) return;
    dismiss();
    if (p.kind === 'home') read();
    else if (p.ride && passengerCar(g.car)) drive(p.ride);
  };
  taxi.onclick = () => {
    if (current && !taxi.hidden && passengerCar(current.car) && !current.offersPaused) drive();
  };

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
    delivered(game: Game, event: Extract<GameEvent, { kind: 'delivered' }>) {
      if (!game.run.over || event.special || !game.car) return;
      if (!event.fare && (event.order || event.job === 'plain')) return;
      dismiss();
      const kind = event.fare || lastTaxi === game.run ? 'home' : 'taxi';
      lastTaxi = undefined;
      // The housing system checks eligibility every quarter second once offers resume.
      pending = { kind, run: game.run, world: game.world, car: game.car, age: event.fare ? -0.5 : -1.5 };
    },
    leaveSpot() {
      // The action button fires between simulation frames. Close immediately so
      // the previous car's controls cannot be tapped while the next frame loads.
      expand(false);
      dismiss();
      checkIn = 0;
      showJobs(false);
      nearby.hidden = lead.hidden = taxi.hidden = guide.hidden = street.hidden = true;
      lot = undefined;
      still = 0;
    },
    tip(title: string, line: string, act: () => void) {
      dismiss();
      more = { act, left: 25 };
      byId('call-title').textContent = title;
      byId('call-line').textContent = line;
      street.dataset.call = 'more';
      call.hidden = false;
    },
    suggestJobs(on: boolean) {
      helpUntil = on ? performance.now() + 16000 : 0;
      if (!on) showJobs(false);
    },

    paint(game: Game, dt: number, blocked: boolean, invite: boolean, canDrive: boolean, local: boolean, steady = false) {
      current = game;
      const ride = game.retryFare;
      const offer = !blocked && game.canAnswerFare && ride?.fare;
      if (retry.hidden === !!offer) retry.hidden = !offer;
      if (offer && ride) {
        const route = byId('retry-route');
        const text = offer.passenger + ' → ' + offer.destination + ' · ' + money(ride.pay);
        if (route.textContent !== text) route.textContent = text;
      }

      const idle = !blocked && game.landed && !game.held && !game.offersPaused && !game.bell;
      const available = idle && game.speed() < 1.2;
      const next = available && !game.atArrival && !panel.hidden ? panel.dataset.lot : undefined;
      if (!available || next !== lot || car !== game.car) {
        if (panel.hasAttribute('data-open')) expand(false);
        lot = next;
        car = game.car;
        still = 0;
      }
      if (available) still += Math.min(dt, 0.1);
      const open = panel.hasAttribute('data-open');
      const service = !panel.hidden && panel.dataset.lot === undefined;
      if (pending) {
        if (blocked || !game.landed || open || service || !jobs.hidden) dismiss();
        else showCall(game, dt, canDrive, invite);
      }
      if (more && !blocked) {
        more.left -= Math.min(dt, 0.1);
        if (more.left <= 0 || game.job || game.order || game.guide) dismiss();
      }
      introductions(dt, local && idle && game.run.over && !invite &&
        !game.special && !open && !service && jobs.hidden, still >= 0.55);
      // Avoid swapping a stationary button for a different action under a finger.
      const ready = still >= 0.55 && !pending && call.hidden;
      const home = ready && invite && !open && !service;
      const fare = canDrive && (steady ? idle && !game.job && !game.order && !game.party && !game.find && !game.retryFare : ready) &&
        game.run.over && !open && !service && jobs.hidden;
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
      const show = !call.hidden || !peek.hidden || listing || home || help || fare;
      if (street.hidden === show) street.hidden = !show;
    },
  };
}
