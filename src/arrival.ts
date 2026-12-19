import { T } from './i18n';

import type { Contacts } from './game/names';
export type Contact = keyof Contacts;

/** Small, locally drawn portraits. Only fixed contact artwork enters this markup. */
const portraits = new Map<Contact,string>();
export function portrait(who: Contact): string {
  const cached = portraits.get(who);
  if (cached) return cached;
  const [bg, skin, hair, shirt] = {
    recipient: ['#ffda83','#a95633','#301f36','#17897c'],
    courier: ['#91d5f7','#ffc495','#743724','#ca503c'],
    agent: ['#c5bafa','#72402e','#29253e','#e7b247'],
  }[who];
  const svg = `<svg class="contact" aria-hidden="true" viewBox="0 0 48 48">
  <rect width="48" height="48" fill="${bg}"/>
  <path fill="${hair}" d="M9 35Q6 5 24 5T39 35Z"/>
  <path fill="${shirt}" d="M3 52Q4 35 24 35T45 52Z"/>
  <rect x="20" y="29" width="8" height="11" rx="4" fill="${skin}"/>
  <rect x="12" y="10" width="24" height="25" rx="12" fill="${skin}"/>
  ${who==='recipient' ? '<path fill="#301f36" d="M10 22Q9 4 25 6Q38 6 38 22L29 13Q21 20 10 22"/><circle cx="32" cy="7" r="6" fill="#301f36"/>' :
    who==='courier' ? '<path fill="#de5630" d="M8 16Q10 1 25 4Q38 4 39 16Z"/><rect x="7" y="14" width="34" height="5" rx="2" fill="#ff8758"/>' :
    '<path fill="#29253e" d="M9 17Q9 2 24 4T39 17L26 12Z"/><path stroke="#ffe8b1" fill="none" d="M13 21h9v5h-9zM26 21h9v5h-9zM22 22h4"/>'}
  <g fill="#211929"><circle cx="18" cy="23" r="1.5"/><circle cx="30" cy="23" r="1.5"/></g>
  <path stroke="white" stroke-width="1.6" fill="none" stroke-linecap="round" d="M21 29q3 3 6 0"/></svg>`;
  portraits.set(who, svg);
  return svg;
}

export function message(who: Contact, name: string, body: string): HTMLElement {
  const line = document.createElement('div');
  line.className = 'arrival-message';
  line.innerHTML = portrait(who);
  const sender = document.createElement('strong');
  sender.textContent = name;
  line.append(sender);
  const content = document.createElement('span');
  content.textContent = body;
  line.append(content);
  return line;
}

/** Reconstruct the conversation from progress in the current language. */
export function conversation(chapter: number, bought: boolean, cast: Contacts): [Contact,string][] {
  const lines: [Contact,string][] = [['recipient',T.arrival.ask]];
  if (chapter >= 2) lines.push(['recipient',T.arrival.thanks(cast.courier)],['courier',T.arrival.work(cast.agent)]);
  if (chapter >= 3) lines.push(['courier',T.arrival.lead(cast.agent)],['agent',bought ? T.arrival.keys : T.arrival.offer]);
  return lines;
}

export class Guidance {
  private moved = false;
  /** A long stop brings back the gesture. Collecting a parcel mid-drive keeps it hidden. */
  get teach(): boolean { return !this.moved || this.still >= 8; }

  private still = 0;
  private away = 0;
  private distance = Infinity;
  reset(keepDriving = false): void {
    if (!keepDriving) this.moved = false;
    this.still = this.away = 0;
    this.distance = Infinity;
  }
  tick(dt: number, speed: number, distance: number): 'steer' | 'map' | null {
    if (speed > 1) this.moved = true;
    this.still = speed < 0.6 ? this.still + dt : 0;
    if (distance < this.distance) this.distance = distance;
    this.away = Number.isFinite(distance) && distance > this.distance + 25 && speed >= 0.6 ? this.away + dt : 0;
    return this.still >= 8 ? 'steer' : this.away >= 10 ? 'map' : null;
  }
}
