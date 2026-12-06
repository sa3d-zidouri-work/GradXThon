// Racetrack math: the stadium-shaped oval of the running track and the stands, two straights
// joined by two half circles. Plain math, no 3D objects, so it is easy to test and the 2D map
// can draw the same shapes. Feature 11 (and 9). Owner: stream 5 (3D stadium and world).

/** A ground point on the oval, plus the unit direction pointing away from the field. */
export interface OvalPoint {
  x: number;
  z: number;
  outX: number;
  outZ: number;
}

/** The four parts of the oval, in the order they are walked: clockwise seen from above. */
export type OvalPart = "north" | "east" | "south" | "west";
export const ovalParts: OvalPart[] = ["north", "east", "south", "west"];

/**
 * Points along one part of the oval, at `radius` from the curve centers (which sit at
 * x = ±halfStraight). Straights run north west→east and south east→west; curves get
 * `curveSteps` intervals.
 */
export function ovalPartPoints(
  part: OvalPart,
  halfStraight: number,
  radius: number,
  curveSteps = 24,
): OvalPoint[] {
  if (part === "north") {
    return [
      { x: -halfStraight, z: -radius, outX: 0, outZ: -1 },
      { x: halfStraight, z: -radius, outX: 0, outZ: -1 },
    ];
  }
  if (part === "south") {
    return [
      { x: halfStraight, z: radius, outX: 0, outZ: 1 },
      { x: -halfStraight, z: radius, outX: 0, outZ: 1 },
    ];
  }
  const centerX = part === "east" ? halfStraight : -halfStraight;
  const startAngle = part === "east" ? -Math.PI / 2 : Math.PI / 2;
  const points: OvalPoint[] = [];
  for (let step = 0; step <= curveSteps; step += 1) {
    const angle = startAngle + (Math.PI * step) / curveSteps;
    const outX = Math.cos(angle);
    const outZ = Math.sin(angle);
    points.push({ x: centerX + radius * outX, z: radius * outZ, outX, outZ });
  }
  return points;
}

/** The whole closed oval as [x, z] ground points (the last point is not repeated). */
export function ovalOutline(
  halfStraight: number,
  radius: number,
  curveSteps = 24,
): [number, number][] {
  const outline: [number, number][] = [];
  for (const part of ovalParts) {
    const points = ovalPartPoints(part, halfStraight, radius, curveSteps);
    for (const point of points.slice(0, -1)) outline.push([point.x, point.z]);
  }
  return outline;
}

/** Length of the oval at `radius`: two straights plus one full circle. */
export function ovalLength(halfStraight: number, radius: number): number {
  return 4 * halfStraight + 2 * Math.PI * radius;
}

/** Spreads points evenly along the whole oval, `spacing` meters apart. */
export function pointsAlongOval(
  halfStraight: number,
  radius: number,
  spacing: number,
): OvalPoint[] {
  const straight = 2 * halfStraight;
  const curve = Math.PI * radius;
  const total = ovalLength(halfStraight, radius);
  const points: OvalPoint[] = [];
  for (let distance = spacing / 2; distance < total; distance += spacing) {
    points.push(pointAtDistance(distance, straight, curve, halfStraight, radius));
  }
  return points;
}

function pointAtDistance(
  distance: number,
  straight: number,
  curve: number,
  halfStraight: number,
  radius: number,
): OvalPoint {
  if (distance < straight) {
    return { x: -halfStraight + distance, z: -radius, outX: 0, outZ: -1 };
  }
  if (distance < straight + curve) {
    const angle = -Math.PI / 2 + (distance - straight) / radius;
    return curvePoint(halfStraight, radius, angle);
  }
  if (distance < 2 * straight + curve) {
    return { x: halfStraight - (distance - straight - curve), z: radius, outX: 0, outZ: 1 };
  }
  const angle = Math.PI / 2 + (distance - 2 * straight - curve) / radius;
  return curvePoint(-halfStraight, radius, angle);
}

function curvePoint(centerX: number, radius: number, angle: number): OvalPoint {
  const outX = Math.cos(angle);
  const outZ = Math.sin(angle);
  return { x: centerX + radius * outX, z: radius * outZ, outX, outZ };
}
