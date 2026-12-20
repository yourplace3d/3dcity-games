/** A shift can be lent to a player for a ride or for one shared job.
 * Coordinates are local to the loaded road network. No wall clock or offline credits. */
export type Assignment = 'lift' | 'relay' | 'wedding';
export type Phase = 'approach' | 'board' | 'ride' | 'meet' | 'collect' | 'finish' | 'done' | 'cancelled';
export const TEAM_SHARE = { lift: 0, relay: 120, wedding: 180 };
export interface Stops {
  playerHere: boolean;
  driverHere: boolean;
  driverAtGuests: boolean;
  interrupted: boolean;
}

export class TeamTrip {
  phase: Phase;
  driverReady = false;
  guestsDelivered = false;
  constructor(readonly task: Assignment) {
    this.phase = task === 'lift' ? 'approach' : task === 'relay' ? 'meet' : 'collect';
  }

  get closed() { return this.phase === 'done' || this.phase === 'cancelled'; }

  board(near: boolean) {
    if (this.phase !== 'board' || !near) return false;
    this.phase = 'ride';
    return true;
  }

  /** Returning the payout only on the transition also protects against duplicate frame events. */
  step(s: Stops): number | undefined {
    if (this.closed) return;
    if (s.interrupted) {
      this.phase = 'cancelled';
      return;
    }
    switch (this.phase) {
      case 'approach':
        if (s.driverHere) this.phase = 'board';
        return;
      case 'board':
        return;
      case 'ride':
        if (!s.driverHere) return;
        break;
      case 'meet':
        if (s.playerHere && s.driverHere) this.phase = 'finish';
        return;
      case 'collect':
        if (s.driverAtGuests) this.driverReady = true;
        if (s.playerHere) {
          this.phase = 'finish';
        }
        return;
      case 'finish':
        if (this.task === 'wedding') {
          if (s.driverAtGuests) this.driverReady = true;
          // Once a group is at the venue they stay there, even when traffic
          // shunts the waiting car away from the stop.
          if (s.playerHere) this.guestsDelivered = true;
          if (!this.driverReady || !s.driverHere || !this.guestsDelivered) return;
        } else if (!s.playerHere) return;
        break;
    }
    this.phase = 'done';
    return TEAM_SHARE[this.task];
  }
}
