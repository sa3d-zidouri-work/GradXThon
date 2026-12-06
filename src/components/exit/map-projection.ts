// Turns stadium-frame points ([x, z] in meters) into a flat map with north at the top, and
// finds the box a map should show. Used by the 2D campus map. Feature 16 (2D fallback).
// Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";

export interface MapBox {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

/** frameBearingDeg is the compass bearing of +x, so turning by (bearing - 90°) puts north up. */
export function northUpProjection(frameBearingDeg: number) {
  const angle = ((frameBearingDeg - 90) * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return ([x, z]: GroundPoint): GroundPoint => [x * cos - z * sin, x * sin + z * cos];
}

/** The box around the points, grown by a margin and never smaller than smallestSide. */
export function boxAround(points: GroundPoint[], smallestSide: number): MapBox {
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const side = Math.max(
    smallestSide,
    (Math.max(...xs) - Math.min(...xs)) * 1.3,
    (Math.max(...ys) - Math.min(...ys)) * 1.3,
  );
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
  return { minX: centerX - side / 2, minY: centerY - side / 2, width: side, height: side };
}

export function toSvgPoints(path: GroundPoint[], project: (point: GroundPoint) => GroundPoint) {
  return path
    .map(project)
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
}
