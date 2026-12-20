import { T } from './i18n';

import type { Contacts } from './game/names';
export type Contact = keyof Contacts;

/** One bundled triptych. Characters keep their local names and spoken lines. */
export function portrait(who: Contact): string {
  return `<span aria-hidden="true" class="contact contact-${who}"></span>`;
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
