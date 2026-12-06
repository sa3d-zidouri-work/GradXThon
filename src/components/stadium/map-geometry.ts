// The 2D stadium map's shapes as SVG geometry in meters (x right, z down = south), from the
// same oval math and seat layout as the 3D model, so the two always agree. Also the walking
// route from the gate to a seat. Feature 9. Owner: stream 5 (3D stadium and world).
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { ovalOutline } from "@/three/stadium/oval-path";
import { blockCorners, type SeatBlock } from "@/three/stadium/seat-layout";
import { halfStraight } from "@/three/stadium/stadium-shape";

type Point = [number, number];

/** A closed SVG path along the oval at `radius`. */
export function ovalPath(radius: number): string {
  const [first, ...rest] = ovalOutline(halfStraight, radius, 32).map(
    ([x, z]) => `${x.toFixed(2)} ${z.toFixed(2)}`,
  );
  return `M${first}${rest.map((point) => `L${point}`).join("")}Z`;
}

/** The band between two ovals, drawn with fill-rule evenodd. */
export function ringPath(innerRadius: number, outerRadius: number): string {
  return `${ovalPath(outerRadius)}${ovalPath(innerRadius)}`;
}

/** A block's outline as SVG polygon points. */
export function blockPoints(block: SeatBlock): string {
  return blockCorners(block)
    .map(([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`)
    .join(" ");
}

/** The eight-sided stage as SVG polygon points. */
export function stagePoints(stage: SeatingLayoutFile["stage"]): string {
  const [cx, cz] = stage.center;
  const halfDepth = stage.depth / 2;
  const halfWidth = stage.width / 2;
  const cut = Math.min(halfDepth, halfWidth) * 0.45;
  const corners: Point[] = [
    [cx - halfDepth + cut, cz - halfWidth],
    [cx + halfDepth - cut, cz - halfWidth],
    [cx + halfDepth, cz - halfWidth + cut],
    [cx + halfDepth, cz + halfWidth - cut],
    [cx + halfDepth - cut, cz + halfWidth],
    [cx - halfDepth + cut, cz + halfWidth],
    [cx - halfDepth, cz + halfWidth - cut],
    [cx - halfDepth, cz - halfWidth + cut],
  ];
  return corners.map(([x, z]) => `${x},${z}`).join(" ");
}

/**
 * How a graduate walks to their seat: in through the gate, to the start of the procession
 * route, along the field's edge to the seat's aisle, then along the aisle to the seat.
 */
export function gateToSeatRoute(gate: Point, processionStart: Point | undefined, seat: Point) {
  if (!processionStart) return [gate, seat];
  return [gate, processionStart, [processionStart[0], seat[1]] as Point, seat];
}
