/**
 * The pure parts of the developer console's "Send to Claude" report (`devConsole.ts`): no screen, no game,
 * so the tests can reach them. What the picture shows, and how a report read back in becomes a state.
 */

/** A camera point of Record (`Game.shot`), as the report keeps it. */
export interface CameraPoint {
  x: number;
  y: number;
  h: number;
  yaw: number;
  tilt: number;
}

/** How the picture came out: `ok`, `black` (taken, but nothing in it), or `none` (no place loaded, or the browser gave nothing). */
export type PictureState = 'ok' | 'black' | 'none';

/**
 * Whether a picture is all black: RGBA pixels sampled on a grid. A few dark pixels in a night scene
 * are not black; nothing above `limit` in any channel is.
 */
export function isBlack(data: ArrayLike<number>, width: number, height: number, grid = 9, limit = 8): boolean {
  if (width < 1 || height < 1 || data.length < width * height * 4) return true;
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const x = Math.min(width - 1, Math.floor(((gx + 0.5) / grid) * width));
      const y = Math.min(height - 1, Math.floor(((gy + 0.5) / grid) * height));
      const i = (y * width + x) * 4;
      if (data[i] > limit || data[i + 1] > limit || data[i + 2] > limit) return false;
    }
  }
  return true;
}

/** Record's camera points for the report: left out when neither is set. */
export function cameraOf(start: CameraPoint | null, end: CameraPoint | null): { start: CameraPoint | null; end: CameraPoint | null } | undefined {
  return start || end ? { start, end } : undefined;
}

/** The camera points of a report read back in: `camera` now, `shots.a` / `shots.b` in reports before 4 December 2026. */
export function cameraIn(r: { camera?: { start?: CameraPoint | null; end?: CameraPoint | null }; shots?: { a?: CameraPoint | null; b?: CameraPoint | null } }): { start: CameraPoint | null; end: CameraPoint | null } {
  if (r.camera) return { start: r.camera.start ?? null, end: r.camera.end ?? null };
  return { start: r.shots?.a ?? null, end: r.shots?.b ?? null };
}

/** The words of an element on screen, as lines that fit a box `width` wide, at most `max` of them. */
export function wrapLines(text: string, width: number, measure: (s: string) => number, max = 12): string[] {
  const out: string[] = [];
  for (const para of text.split(/\n+/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean)) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > width) {
        out.push(line);
        line = word;
      } else line = next;
      if (out.length >= max) return out;
    }
    if (line) out.push(line);
    if (out.length >= max) return out.slice(0, max);
  }
  return out;
}
