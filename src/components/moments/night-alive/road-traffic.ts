// Cars on the campus roads through the night: both directions of every road in campus.json
// carry a stream of cars that thickens with the crowd curve while families arrive and with
// the buses home while they leave, and thins out in between. Plain TypeScript, no React and
// no 3D code. Part of "the whole night, alive" (features 21, 49). Owner: stream 4 (moments).
import type { JourneyData } from "@/contracts/domain";
import { countBy, type NightAlive } from "./night-alive-sim";
import { minute, nightRates } from "./night-rates";
import {
  evenScatter,
  makeTrack,
  type PathTrack,
  placeOnTrack,
  stepAside,
  type TrackSpot,
} from "./path-track";

export interface TrafficCar {
  track: PathTrack;
  /** Where on its road the car starts, in meters. */
  offset: number;
  /** +1 drives the road's way, -1 the other way. */
  direction: 1 | -1;
  /** The car only drives when the traffic is at least this heavy (0 to 1). */
  showsFrom: number;
}

/** Every car that can be on the roads, spaced for the busiest moment of the night. */
export function buildTraffic(data: JourneyData): TrafficCar[] {
  const cars: TrafficCar[] = [];
  for (const road of data.campus.roads) {
    const track = makeTrack(road.path);
    const count = Math.floor(track.length / nightRates.carGapMeters);
    for (let index = 0; index < count; index++) {
      for (const direction of [1, -1] as const) {
        cars.push({
          track,
          offset: (index + (direction === 1 ? 0 : 0.5)) * nightRates.carGapMeters,
          direction,
          showsFrom: evenScatter(cars.length),
        });
      }
    }
  }
  return cars;
}

/** How heavy the traffic is at a moment (0 to 1): cars arriving plus cars driving home. */
export function trafficAt(night: NightAlive, moment: number): number {
  const span = 10 * minute;
  const arriving = night.curve.shareBy(moment + span) - night.curve.shareBy(moment - span);
  const { home } = night.moments;
  const leaving = home.length
    ? (countBy(home, moment + span) - countBy(home, moment - span)) / home.length
    : 0;
  // A quarter of the night's crowd in twenty minutes is as busy as the roads get.
  return Math.min((arriving + leaving) * 4, 1);
}

/** Writes where a car is into `spot`; false while the traffic is too light for it. */
export function placeCar(car: TrafficCar, moment: number, traffic: number, spot: TrackSpot) {
  if (car.showsFrom >= traffic || car.track.length === 0) return false;
  const driven = (moment / 1000) * nightRates.carMetersPerSecond * car.direction;
  const along = (((car.offset + driven) % car.track.length) + car.track.length) % car.track.length;
  placeOnTrack(car.track, along, spot);
  if (car.direction === -1) spot.heading += Math.PI;
  stepAside(spot, 2.5);
  return true;
}
