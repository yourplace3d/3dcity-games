/**
 * How far a goal is, as the screen says it: on the arrow at the edge of the screen and in the line of the task.
 *
 * A trial, 22 December 2026 (#142). The owner, about an arrow that said "760 m" with nothing else on the screen
 * to explain it: "maybe it's better the arrow shows direct distance instead of gps way m". So: the straight
 * line, in a car as on foot. From 13 December until this trial a car was told the way by road where one was
 * known (`Hud.target.road`, `Hud.job.road`), because a straight line across a river or a railway reads far too
 * short: 100 m to a door that is 1,300 m of road away (`tests/arrowByRoad.test.ts`). The arrow itself still
 * points where the road goes next (`game/wayAhead.ts`), and the way is still drawn on the street and the little
 * map. To go back, return `road ?? air` here.
 */
export function shownMetres(air: number, road: number | null): number {
  void road;
  return air;
}
