/**
 * Lines that can wait their turn: a trophy, a word on what comes next. They are shown one at a time, and never
 * while another line is up. Until 13 December 2026 each was shown the moment it came: a first delivery put five
 * texts on the screen within a second (its own line, the money over the ring, the trophy, the word about the first
 * flat and the tour's last card), with the car still moving.
 */
export class OneByOne<T> {
  private readonly waiting: Array<{ item: T; s: number }> = [];
  /** seconds since a line was last on the screen */
  private quiet = 0;

  /**
   * `show(item, more)` puts a line on the screen now; `more`: others still wait behind it. `gap`: the pause
   * between one line going and the next coming (s). `most`: no line waits longer than this behind other lines (s),
   * so that none is lost where the lines never stop.
   */
  constructor(
    private readonly show: (item: T, more: boolean) => void,
    private readonly gap = 0.5,
    private readonly most = 12,
  ) {}

  /** how many wait */
  get length(): number {
    return this.waiting.length;
  }

  add(item: T): void {
    this.waiting.push({ item, s: 0 });
  }

  /**
   * Once a frame of play. `saying`: a line is on the screen now. `covered`: a card lies over the game, or one is
   * about to (the result of a run): nothing is shown, and the time waited does not count.
   */
  step(dt: number, saying: boolean, covered: boolean): void {
    if (covered) {
      this.quiet = 0;
      return;
    }
    this.quiet = saying ? 0 : this.quiet + dt;
    const first = this.waiting[0];
    if (!first) return;
    first.s += dt;
    if (this.quiet < this.gap && first.s < this.most) return;
    this.waiting.shift();
    this.quiet = 0;
    this.show(first.item, this.waiting.length > 0);
  }
}
