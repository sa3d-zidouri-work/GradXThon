// The math behind the phone compass: turns a place in the stadium frame into a place on
// Earth, and finds the direction and distance from the phone to it. Feature 32.
// Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";

export interface LatLon {
  latitude: number;
  longitude: number;
}

const metersPerDegree = 111_320;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** +x points to frameBearingDeg and +z a quarter turn clockwise from it (see contracts/scene). */
export function frameToLatLon(point: GroundPoint, origin: LatLon, frameBearingDeg: number): LatLon {
  const xBearing = toRadians(frameBearingDeg);
  const zBearing = toRadians(frameBearingDeg + 90);
  const north = point[0] * Math.cos(xBearing) + point[1] * Math.cos(zBearing);
  const east = point[0] * Math.sin(xBearing) + point[1] * Math.sin(zBearing);
  return {
    latitude: origin.latitude + north / metersPerDegree,
    longitude: origin.longitude + east / (metersPerDegree * Math.cos(toRadians(origin.latitude))),
  };
}

/** Compass bearing from one place to another, in degrees clockwise from north. */
export function bearingBetween(from: LatLon, to: LatLon): number {
  const north = (to.latitude - from.latitude) * metersPerDegree;
  const east =
    (to.longitude - from.longitude) * metersPerDegree * Math.cos(toRadians(from.latitude));
  return ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360;
}

/** Straight-line distance in meters (flat Earth is plenty for a campus). */
export function metersBetween(from: LatLon, to: LatLon): number {
  const north = (to.latitude - from.latitude) * metersPerDegree;
  const east =
    (to.longitude - from.longitude) * metersPerDegree * Math.cos(toRadians(from.latitude));
  return Math.hypot(north, east);
}
