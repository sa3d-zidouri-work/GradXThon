// Walking along a path of ground points: its length, the part walked so far, and the slice
// of a long bus line between two stops. Plain TypeScript, so the night film's route drawing
// is unit tested. Part of "your night in a minute", a wow moment built on features 10, 14
// and 18 to 24. Owner: stream 4 (moments, sharing and offline).
import type { GroundPoint } from "@/contracts/data-files";

const gap = (a: GroundPoint, b: GroundPoint) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function pathLength(points: GroundPoint[]): number {
  let total = 0;
  for (let index = 1; index < points.length; index++) {
    total += gap(points[index - 1], points[index]);
  }
  return total;
}

/** The start of the path up to `share` of its length (0 to 1), ending on the exact point. */
export function pathUpTo(points: GroundPoint[], share: number): GroundPoint[] {
  if (points.length < 2 || share >= 1) return points;
  let left = Math.max(0, share) * pathLength(points);
  const walked: GroundPoint[] = [points[0]];
  for (let index = 1; index < points.length; index++) {
    const [from, to] = [points[index - 1], points[index]];
    const length = gap(from, to);
    if (left <= length) {
      const t = length === 0 ? 0 : left / length;
      walked.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
      return walked;
    }
    walked.push(to);
    left -= length;
  }
  return walked;
}

/** Where on the line a point falls, as a vertex index with a fraction (2.5 = mid-way 2 to 3). */
function placeOnLine(points: GroundPoint[], target: GroundPoint): number {
  let best = { gap: Infinity, place: 0 };
  for (let index = 1; index < points.length; index++) {
    const [from, to] = [points[index - 1], points[index]];
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const lengthSquared = dx * dx + dy * dy;
    const raw =
      lengthSquared === 0
        ? 0
        : ((target[0] - from[0]) * dx + (target[1] - from[1]) * dy) / lengthSquared;
    const t = Math.min(1, Math.max(0, raw));
    const distance = gap([from[0] + dx * t, from[1] + dy * t], target);
    if (distance < best.gap) best = { gap: distance, place: index - 1 + t };
  }
  return best.place;
}

/** The stretch of a line between two stops, in the direction of travel. */
export function pathBetween(points: GroundPoint[], from: GroundPoint, to: GroundPoint) {
  const [start, end] = [placeOnLine(points, from), placeOnLine(points, to)];
  const between = points
    .map((point, index) => ({ point, index }))
    .filter(({ index }) => index > Math.min(start, end) && index < Math.max(start, end));
  if (start > end) between.reverse();
  return [from, ...between.map(({ point }) => point), to];
}

/** Drops repeated points, so a path never has a zero-length step. */
export function tidyPath(points: GroundPoint[]): GroundPoint[] {
  return points.filter((point, index) => index === 0 || gap(points[index - 1], point) > 0.01);
}
