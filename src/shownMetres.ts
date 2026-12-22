/**
 * How far a goal is, as the screen says it: on the arrow at the edge of the screen and in the line of the task.
 *
 * A trial, 22 December 2026 (#142). The owner, about an arrow that said "760 m" with nothing else on the screen
 * to explain it: "maybe it's better the arrow shows direct distance instead of gps way m". So: the straight
 * line, in a car as on foot. From 13 December until this trial a car was told the way by road where one was
 * known (`Hud.target.road`, `Hud.job.road`), because a straight line across a river or a railway reads far too
 * short: 100 m to a door that is 1,300 m of road away (`tests/arrowByRoad.test.ts`). The way is still drawn on
 * the street and the little map. To go back, return `road ?? air` here.
 */
export function shownMetres(air: number, road: number | null): number {
  void road;
  return air;
}

/**
 * Which way the arrow at the edge of the screen points, as a direction on the screen (x to the right, y up):
 * `goal` is where the goal lies from the middle of the picture, `way` where the road goes next (null on foot and
 * where no way is known).
 *
 * The same trial. The owner, 22 December 2026: "The arrow does not need to show the road it should point
 * directly that helps find the spawned target which may sometimes be in unfamiliar places". So: straight at the
 * goal, in a car as on foot. From 5 December until this trial a car's arrow pointed where the road goes next
 * (a player on r/WebGames; `game/wayAhead.ts`). The way by road is still drawn on the street and on the little
 * map. To go back, return `way ?? goal` here.
 */
export function arrowPoints(goal: readonly [number, number], way: readonly [number, number] | null): readonly [number, number] {
  void way;
  return goal;
}
