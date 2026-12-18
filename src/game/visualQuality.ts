/** A second, slower control loop for optional scenery. Count frames in 3 s
 * windows so a single long frame (for instance shader compilation) cannot
 * change the level. Give resolution time to recover before restoring detail. */
export class VisualQuality {
  level = 0;
  private seconds = 0;
  private slow = 0;
  private fast = 0;
  private frames = 0;
  private recovery = 0;

  resetWindow() {
    this.seconds = this.frames = this.slow = this.fast = this.recovery = 0;
  }

  sample(dt: number) {
    if (dt <= 0 || dt > 0.25) {
      this.resetWindow();
      return;
    }
    this.seconds += dt;
    this.frames++;
    if (dt > 1 / 40) this.slow++;
    if (dt < 1 / 53) this.fast++;
    if (this.seconds < 3) return;
    if (this.slow * 2 >= this.frames) this.level = Math.min(2, this.level + 1);
    if (this.level && this.fast >= this.frames * 0.85) {
      if (++this.recovery >= 4) {
        this.level--;
        this.recovery = 0;
      }
    } else this.recovery = 0;
    this.seconds = this.frames = this.slow = this.fast = 0;
  }
}
