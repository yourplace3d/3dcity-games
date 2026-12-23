export const zoomChoices = ['auto', '1', '1.5', '2'] as const;
export type DriveZoom = typeof zoomChoices[number];

export function zoomChoice(value: string | null): DriveZoom {
  return zoomChoices.find(v => v === value) ?? 'auto';
}

/** Follow CSS size rather than changing the camera every time WebGL lowers its resolution.
 * At speed give the driver more road. Use the same rule for all touch and keyboard devices. */
export function driveZoom(choice: DriveZoom, shortSide: number, speed: number): number {
  if (choice !== 'auto') return Number(choice);
  const extra = Math.min(0.65, Math.max(0.2, 0.6 - (shortSide - 540) / 1400));
  return 1 + extra * (1 - 0.8 * Math.min(1, speed / 35));
}

/** Keep the player and a little braking distance inside the narrow dimension.
 * Original framing wins if any safety limit would zoom out further than 1x. */
export function zoomHeight(base: number, gain: number, roof: number, speed: number, aspect: number) {
  const minimum = Math.max(roof + 16, (18 + 1.65 * speed) / Math.min(1,aspect));
  return Math.min(base, Math.max(base / gain, minimum));
}
