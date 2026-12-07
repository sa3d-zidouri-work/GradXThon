// One moving light of the living night: a group of people on a trip made of legs (walk to
// the bus, ride, walk to the gate...). Each leg moves evenly along its track between two
// moments; between legs the group waits where the last leg ended; while riding it is inside
// a bus and not drawn. Plain TypeScript, no React and no 3D code.
// Part of "the whole night, alive" (features 18, 22, 23). Owner: stream 4 (moments).
import type { GroundPoint } from "@/contracts/data-files";
import { makeTrack, type PathTrack, placeOnTrack, stepAside, type TrackSpot } from "./path-track";
import { minute, nightRates } from "./night-rates";

export interface TripLeg {
  track: PathTrack;
  startsAt: number;
  endsAt: number;
  /** false while the group rides inside a bus. */
  shown: boolean;
}

export interface Trip {
  /** The college of a group of graduates; null for families and guests. */
  collegeCode: string | null;
  /** The stadium gate the group walks through, when it uses one. */
  gateId: number | null;
  legs: TripLeg[];
  /** The group is gone (through the gate, or on a bus home) from this moment. */
  goneAt: number;
  /** Meters to the side of the path, so a stream of groups has some width. */
  lane: number;
}

const walkMsPerMeter = 1000 / nightRates.walkMetersPerSecond;
const rideMsPerMeter = 1000 / nightRates.busMetersPerSecond;

/** A walk along the points that starts at `startsAt`. */
export function walkLeg(points: GroundPoint[], startsAt: number): TripLeg {
  const track = makeTrack(points);
  return { track, startsAt, endsAt: startsAt + track.length * walkMsPerMeter, shown: true };
}

/** A walk along the points that ends at `endsAt`. */
export function walkLegEndingAt(points: GroundPoint[], endsAt: number): TripLeg {
  const track = makeTrack(points);
  return { track, startsAt: endsAt - track.length * walkMsPerMeter, endsAt, shown: true };
}

/** A bus ride along the points that starts at `startsAt`. */
export function rideLeg(points: GroundPoint[], startsAt: number): TripLeg {
  const track = makeTrack(points);
  return { track, startsAt, endsAt: startsAt + track.length * rideMsPerMeter, shown: false };
}

/** A bus ride along the points that ends at `endsAt`. */
export function rideLegEndingAt(points: GroundPoint[], endsAt: number): TripLeg {
  const track = makeTrack(points);
  return { track, startsAt: endsAt - track.length * rideMsPerMeter, endsAt, shown: false };
}

export function walkMinutes(meters: number): number {
  return (meters * walkMsPerMeter) / minute;
}

/** When the trip begins: before this the group has not set out. */
export function tripStartsAt(trip: Trip): number {
  return trip.legs[0]?.startsAt ?? trip.goneAt;
}

/**
 * Writes where the group is at `moment` into `spot`; returns false when it is not drawn
 * (not set out yet, riding a bus, or gone).
 */
export function placeTrip(trip: Trip, moment: number, spot: TrackSpot): boolean {
  if (moment < tripStartsAt(trip) || moment >= trip.goneAt) return false;
  for (let index = trip.legs.length - 1; index >= 0; index--) {
    const leg = trip.legs[index];
    if (moment < leg.startsAt) continue;
    if (!leg.shown && moment < leg.endsAt) return false;
    const span = leg.endsAt - leg.startsAt;
    const share = span <= 0 ? 1 : Math.min((moment - leg.startsAt) / span, 1);
    placeOnTrack(leg.track, share * leg.track.length, spot);
    stepAside(spot, trip.lane);
    return true;
  }
  return false;
}
