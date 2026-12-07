// The guessed rates the living night runs on. None of these come from the organizers: they
// are our estimates, so the screen shows no number made from them alone, and changing one
// here changes the whole simulation. Everything else (times, counts, lots, lines, gates, the
// line-up) comes from /data through the engine.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
import { photoMinutes } from "@/components/exit/exit-waves";

export const nightRates = {
  /** Every rate below is a guess, so the screen says "estimate". */
  isEstimate: true,
  /** People drawn as one moving light (more on lighter devices). */
  peoplePerDot: { full: 16, lite: 32 },
  /** Walking pace on campus, meters per second (the exit simulation uses the same). */
  walkMetersPerSecond: 1.2,
  /** Campus bus speed, meters per second (about 25 km/h). */
  busMetersPerSecond: 7,
  /** Minutes a bus waits at each end of its line. */
  busLayoverMinutes: 3,
  /** Minutes from parking the car to setting out for the bus stop. */
  parkMinutes: 5,
  /** Minutes a rider waits at the stop before the bus comes. */
  busWaitMinutes: 4,
  /** The night starts this many minutes before the gates open, and ends after the last bus. */
  leadMinutes: 20,
  tailMinutes: 10,
  /** Graduates set out for their seats at least this many minutes before the start. */
  graduatesSeatedMinutesBefore: 15,
  /** Families come down from the stands this many minutes before their graduate's wave. */
  guestsLeaveEarlyMinutes: 3,
  /** Minutes from boarding the bus at the plaza to driving out of the lot. */
  homeboundMinutes: 12,
  /** The photo stop at the meeting plaza, from the exit model (stream 7). */
  photoMinutes,
  /** Cars on the campus roads: speed in meters per second, and the gap between them at
   *  the busiest moment of the night, in meters. */
  carMetersPerSecond: 11,
  carGapMeters: 30,
  /** Size of a painted parking space, meters across and along. */
  carSpace: { across: 3, along: 6 },
};

export const minute = 60_000;
