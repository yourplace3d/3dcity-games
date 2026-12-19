/** Leave time to read the last delivery message. A stale timer must never
 * show a previous score or unblock cards over a newer result. */
export class ResultDelay {
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly missed: (reason: 'interrupted' | 'closed') => void) {}

  get pending(): boolean { return this.timer !== null; }

  cancel(reason: 'interrupted' | 'closed'): void {
    if (this.timer === null) return;
    clearTimeout(this.timer);
    this.timer = null;
    this.missed(reason);
  }

  schedule(current: () => boolean, blocked: () => boolean, show: () => void): void {
    this.cancel('interrupted');
    const check = () => {
      if (!current()) return this.cancel('interrupted');
      if (blocked()) {
        this.timer = setTimeout(check, 100);
        return;
      }
      this.timer = null;
      show();
    };
    this.timer = setTimeout(check, 1400);
  }
}
