// Geometry of the running-track progress bar: a stadium-shaped lap (two straights joined by two
// half circles) drawn in a 400 x 210 box, run from the bottom right toward the left, the way
// Arabic reads. Pure math, so the track, the markers and the runner all agree.
// Feature 6. Owner: stream 3 (app shell and cards).

export const trackBox = { width: 400, height: 210 };
export const laneWidth = 28;

const center = { x: 200, y: 105 };
const halfStraight = 100;
const laneRadius = 78;

export interface TrackPoint {
  x: number;
  y: number;
}

/**
 * The point a fraction (0 to 1) of the way round the lap. laneOffset moves the point toward
 * the outside (positive) or the field (negative) of the lane's center line.
 */
export function pointOnTrack(fraction: number, laneOffset = 0): TrackPoint {
  const radius = laneRadius + laneOffset;
  const straight = 2 * halfStraight;
  const curve = Math.PI * radius;
  const rightX = center.x + halfStraight;
  const leftX = center.x - halfStraight;
  const wrapped = ((fraction % 1) + 1) % 1;
  let distance = wrapped * (2 * straight + 2 * curve);

  if (distance < straight) return { x: rightX - distance, y: center.y + radius };
  distance -= straight;
  if (distance < curve) {
    const angle = Math.PI / 2 + distance / radius; // bottom, round the left end, to the top
    return { x: leftX + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
  }
  distance -= curve;
  if (distance < straight) return { x: leftX + distance, y: center.y - radius };
  distance -= straight;
  const angle = -Math.PI / 2 + distance / radius; // top, round the right end, to the bottom
  return { x: rightX + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
}

/** The SVG path of the whole lap, starting where pointOnTrack(0) is and running the same way. */
export function lapPath(laneOffset = 0): string {
  const radius = laneRadius + laneOffset;
  const top = center.y - radius;
  const bottom = center.y + radius;
  const rightX = center.x + halfStraight;
  const leftX = center.x - halfStraight;
  return [
    `M ${rightX} ${bottom}`,
    `L ${leftX} ${bottom}`,
    `A ${radius} ${radius} 0 0 1 ${leftX} ${top}`,
    `L ${rightX} ${top}`,
    `A ${radius} ${radius} 0 0 1 ${rightX} ${bottom}`,
    "Z",
  ].join(" ");
}

/** Where station number index (0-based) of count sits on the lap: evenly spaced, off the line. */
export function stationFraction(index: number, count: number): number {
  return (index + 0.5) / count;
}

/**
 * How far round the lap the graduate is: at the start before anything opens, on today's
 * station while the journey runs, and the full lap once every station is done.
 */
export function lapProgress(stations: { status: string; isToday: boolean }[]): number {
  if (stations.every((station) => station.status === "done")) return 1;
  if (stations.every((station) => station.status === "upcoming")) return 0;
  const todayIndex = stations.findIndex((station) => station.isToday);
  return stationFraction(Math.max(todayIndex, 0), stations.length);
}

/** A point as percentages of the box, for placing HTML buttons over the drawing. */
export function toPercent(point: TrackPoint): { left: string; top: string } {
  return {
    left: `${(point.x / trackBox.width) * 100}%`,
    top: `${(point.y / trackBox.height) * 100}%`,
  };
}
