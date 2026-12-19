import type { Box } from './clearOf';

/** The route is projected in camera coordinates, with positive y up. The example
 * gesture points along the street, even with a rotating camera or in portrait. */
export function dragAngle(way: [number, number] | null, heading: number, width: number, height: number): number {
  return way && (way[0] || way[1]) ? Math.atan2(-way[1] * height, way[0] * width) : heading;
}

/** Find space under the left thumb inside the real steering pad, outside the
 * minimap (which can move), coach and buttons. A cramped screen can use text alone. */
export function dragSpot(width: number, height: number, boxes: readonly Box[]) {
  const size = width < 560 || height < 500 ? 78 : 108;
  const r = size / 2 + 9;
  for (const fx of [0.19, 0.31, 0.12]) {
    const x = Math.max(r + 8, Math.round(width * fx));
    if (x + r > width * 0.55) continue;
    for (const fy of [0.67, 0.59, 0.74, 0.48, 0.38]) {
      const y = Math.round(height * fy);
      if (y - r < 70 || y + r > height) continue;
      if (Math.hypot(width / 2 - x, height / 2 - y) < r + 55) continue;
      if (!boxes.some(b => x + r > b.left && x - r < b.right && y + r > b.top && y - r < b.bottom)) {
        return { x, y, size };
      }
    }
  }
  return null;
}
