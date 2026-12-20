import type { Game } from './game/game';
import type { CrewUi } from './crewUi';
import type { GarageUi } from './garageUi';
import type { Hire } from './game/staff';
import { TeamDrive } from './game/teamDrive';
import { TEAM_SHARE } from './game/team';
import { passengerCar } from './game/taxi';
import { regionAt } from './game/names';
import { type Relationships, personId } from './game/relationships';
import { T, metres, money } from './i18n';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const b = document.createElement(tag);
  b.className = cls;
  b.textContent = text;
  return b;
};
const btn = (label: string, fn: () => void, cls = '') => {
  const b = el('button', label, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
};

/** A bundled sheet of 16 portraits. Names stay tied to the same artwork across languages and jobs. */
export function crewFace(name: string, lat: number, lon: number) {
  const region = regionAt(lat,lon);
  const index = region.women.indexOf(name), male = region.men.indexOf(name);
  const slot = name === 'Anna' ? 0 : name === 'Julia' ? 1 :
    index >= 0 ? 2 + index % 6 : 8 + Math.max(0, male) % 8;
  const badge = el('span','','crew-face');
  badge.setAttribute('aria-hidden','true');
  badge.style.backgroundPosition = (slot%4 * 100/3) + '% ' + (Math.floor(slot/4) * 100/3) + '%';
  return badge;
}
export function face(h: Hire) {
  return crewFace(h.name,h.route.from.lat,h.route.from.lon);
}

interface Host {
  game: Game;
  garage: GarageUi;
  crew: CrewUi;
  history: Relationships;
  record: (text: string) => void;
  toast: (t: string, k?: 'info' | 'good' | 'bad') => void;
  available: () => boolean;
}

export class TeamUi {
  readonly drive: TeamDrive;
  private hud = document.getElementById('team-hud')!;
  private tags = document.getElementById('team-tags')!;
  private labels = new Map<Hire,HTMLElement>();
  private names = true;
  private open = false;
  private selected?: Hire;
  private tracked?: Hire;
  private layout = '';
  private status = el('span','','team-line');
  private chosen = el('strong');
  private lastTime = 0;

  constructor(private host: Host) {
    this.drive = new TeamDrive(host);
    try { this.names = localStorage.getItem('3da-name-tags') !== 'off'; } catch { /* browser storage disabled */ }
  }

  locate(h: Hire) {
    this.selected = this.tracked = h;
    this.open = false;
    this.layout = '';
  }

  private tag(h: Hire) {
    const tag = el('div','','team-tag');
    tag.append(face(h), el('strong',h.name),el('small','#' + h.car));
    this.tags.append(tag);
    this.labels.set(h,tag);
    return tag;
  }

  private drawTags(active?: Hire) {
    const {crew,game,garage} = this.host;
    const hires = garage.drivers().hires;
    for (const [h,tag] of this.labels) {
      if (!hires.includes(h) || !crew.vehicle(h) || !(this.names || this.tracked === h || active === h)) {
        this.labels.delete(h);
        tag.remove();
      }
    }
    const used: number[][] = [];
    for (const h of hires) {
      const c = crew.vehicle(h);
      const marked = active === h || (!active && this.tracked === h);
      if (!c || (!this.names && !marked)) continue;
      const tag = this.labels.get(h) ?? this.tag(h);
      const [x,y] = game.onScreen(c.x,c.y,2);
      let px = (x+1)*innerWidth/2, py = (1-y)*innerHeight/2 - 20;
      const outside = Math.abs(x) > 1 || Math.abs(y) > 1 || c.under;
      tag.hidden = outside && !marked;
      if (tag.hidden) continue;
      if (outside) {
        const scale = Math.max(Math.abs(x)/(1-130/innerWidth),Math.abs(y)/(1-142/innerHeight),1);
        px = (1+x/scale)*innerWidth/2;
        py = (1-y/scale)*innerHeight/2;
      }
      px = Math.max(61,Math.min(innerWidth-61,px));
      py = Math.max(61,Math.min(innerHeight-48,py));
      for (const [a,b] of used) if (Math.abs(px-a)<104 && Math.abs(py-b)<34) py += 35;
      used.push([px,py]);
      tag.classList.toggle('marked',marked);
      tag.classList.toggle('far',outside);
      tag.style.transform = 'translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translate(-50%,-100%)';
    }
  }

  private panel(h: Hire, staff: Hire[]) {
    const { game, crew, history } = this.host;
    const panel = el('div','','team-sheet');
    const card = el('header');
    card.append(face(h));
    const who = el('div');
    who.append(el('strong',h.name),el('small', (history.manager === personId(h) && h.route.fare ? T.managerTitle :
      h.route.fare ? T.taxi : T.jobSupply) + ' · #' + h.car));
    const close = btn('×',()=>{ this.open = false; });
    close.setAttribute('aria-label',T.close);
    card.append(who,close);
    panel.append(card);
    if (staff.length > 1) {
      const drivers = el('div','','team-switch');
      for (const driver of staff) {
        const pick = btn('',()=>{this.selected = driver; this.tracked = undefined;});
        pick.append(face(driver),el('span',driver.name));
        pick.setAttribute('aria-pressed',String(driver === h));
        drivers.append(pick);
      }
      panel.append(drivers);
    }
    if (!crew.vehicle(h)) panel.append(el('p',T.crewFar));
    else if (!h.route.fare) panel.append(el('p',T.teamNoTaxi));
    else if (!game.car) {
      const stops = this.drive.destinations(h);
      panel.append(el('small',stops.length ? T.teamTip : T.teamNoRoad));
      for (const stop of stops) {
        const b = btn(T.teamLift + ' → ' + stop.name, () => {
          if (this.drive.start(h,'lift',stop)) this.open = false;
        }, 'team-lift');
        panel.append(b);
      }
      panel.append(el('small',T.teamNeedCar));
    } else {
      if (passengerCar(game.car)) {
        for (const task of ['relay','wedding'] as const) {
          const b = btn('',()=>{ if (this.drive.start(h,task)) this.open = false; },'team-'+task);
          b.append(el('strong',(task === 'relay' ? T.teamRelay : T.teamWedding)+' · +'+money(TEAM_SHARE[task])),
            el('small',task === 'relay' ? T.teamRelayHint : T.teamWeddingHint));
          panel.append(b);
        }
      } else panel.append(el('small',T.teamNeedCar));
      panel.append(el('small',T.teamOnFoot));
    }
    const footer = el('footer');
    if (crew.vehicle(h)) footer.append(btn(T.teamLocate,()=>this.locate(h),'team-locate'));
    const toggle = btn(T.teamLabels,()=>{
      this.names = !this.names;
      try { localStorage.setItem('3da-name-tags',this.names?'on':'off'); } catch { /* in memory */ }
      this.layout = '';
    });
    toggle.setAttribute('aria-pressed',String(this.names));
    footer.append(toggle);
    panel.append(footer);
    return panel;
  }

  paint(blocked: boolean) {
    const {game,crew,garage} = this.host;
    const active = this.drive.active;
    const hires = garage.drivers().hires;
    if (blocked || !game.landed || !hires.length) {
      this.hud.hidden = this.tags.hidden = true;
      this.open = false;
      this.layout = '';
      return;
    }
    this.tags.hidden = false;
    this.drawTags(active?.driver);
    if (this.tracked && !hires.includes(this.tracked)) this.tracked = undefined;
    if (!this.selected || !hires.includes(this.selected)) this.selected = hires.find(h=>h.route.fare) ?? hires[0];
    const h = active?.driver ?? this.selected;
    const visible = !!active || this.drive.free();
    this.hud.hidden = !visible;
    if (!visible) { this.open = false; this.layout = ''; return; }
    const board = this.drive.canBoard();
    const layout = [h.car,h.name,!!game.car,!!passengerCar(game.car),board,active?.trip.phase,active?.trip.task,
      this.open,this.tracked?.car,hires.length,!!crew.vehicle(h),T.teamLocate].join('|');
    if (this.layout !== layout) {
      this.layout = layout;
      this.lastTime = -1;
      this.hud.replaceChildren();
      if (this.open && !active) this.hud.append(this.panel(h,hires));
      else {
        const chip = btn('',()=>{
          if (active) { if (board) this.drive.board(); }
          else this.open = true;
        },'team-chip');
        chip.id = board ? 'team-board' : 'team-call';
        chip.classList.toggle('board',board);
        chip.disabled = !!active && !board;
        const copy = el('span');
        copy.append(this.chosen, this.status);
        chip.append(face(h),copy);
        this.hud.append(chip);
        if (active || this.tracked) {
          const cancel = btn('×',()=>{
            if (active) this.drive.cancel();
            this.tracked = undefined;
          },'team-end');
          cancel.setAttribute('aria-label', active ? T.teamStop : T.close);
          this.hud.append(cancel);
        }
      }
    }
    if (this.open || (performance.now() - this.lastTime < 180 && this.lastTime >= 0)) return;
    this.lastTime = performance.now();
    const vehicle = crew.vehicle(h);
    const [x,y] = game.pos();
    const d = vehicle && metres(Math.round(Math.hypot(x-vehicle.x,y-vehicle.y)));
    let title = game.car ? T.teamWork + ' · ' + h.name : T.teamCall(h.name);
    let status = d ? (h.route.fare ? T.taxi : T.jobSupply) + ' #' + h.car + ' · ' + d : T.crewFar;
    if (active) {
      const { phase, task, driverReady } = active.trip;
      const waiting = crew.waiting(h);
      const there = !!game.teamTarget && Math.hypot(x-game.teamTarget.x,y-game.teamTarget.y)<8 && game.speed()<2;
      title = task === 'lift' ? h.name : task === 'relay' ? T.teamRelay : T.teamWedding;
      status = T.teamCome;
      if (phase === 'approach' || phase === 'board') {
        title = board ? T.teamJoin(h.name) : waiting ? h.name : T.teamComing(h.name);
        status = board ? '→ ' + active.drop.name : T.teamCome + ' · ' + d;
      } else if (phase === 'ride') {
        title = T.teamPassenger(h.name);
        status = '→ ' + active.drop.name;
      } else if (phase === 'meet') {
        title = h.name + ' · ' + d;
        status = there ? T.teamWait(h.name) : T.teamMeet;
      } else {
        if (task === 'wedding') title = driverReady ? waiting ? T.teamAtVenue(h.name) : T.teamPicked(h.name) : T.teamComing(h.name);
        status = phase === 'collect' ? T.teamGuests : task === 'relay' ? T.teamLast(active.drop.name) :
          active.trip.guestsDelivered || there ? T.teamWait(h.name) : T.teamVenue(active.drop.name);
      }
    }
    if (this.chosen.textContent !== title) this.chosen.textContent = title;
    if (this.status.textContent !== status) this.status.textContent = status;
  }
}
