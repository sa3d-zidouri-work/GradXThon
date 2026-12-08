// How the procession is drawn: spacing between walkers, flag bearers, the walk-with-me ride
// and the playback speeds. Visual tuning only; order, pace and route come from /data.
// Walkers move at a real walking pace on screen: real time by default, at most twice as fast.
// Features 10 and 15. Owner: stream 6 (procession and figures).
import { lineSpacingMeters } from "@/engine";

export const processionLook = {
  /** Meters between two graduates in the moving line, the engine's spacing, so the exit
   *  times on the cards match the walk. With the stage pace it sets the walking speed. */
  walkerSpacing: lineSpacingMeters,
  /** The carpet laid along the route: width in meters and its color, sampled from the
   *  organizers' photos of the real march. */
  carpetWidth: 3,
  carpetColor: "#8c265f",
  /** How far a flag bearer walks ahead of the first graduate of its section. */
  flagLead: 2.5,
  /** On weak devices only every third graduate is drawn. */
  liteStride: 3,
  /** After walking in, the ride shows you seated for this many simulated seconds... */
  rideSeatedSeconds: 4,
  /** ...then moves on to this many simulated seconds before you stand up. */
  rideStandUpLeadSeconds: 3,
  /** The ride plays the line's slow march pace at twice its speed: an everyday human walk. */
  rideSpeed: 2,
  /** Simulated seconds shown before your moment when the scene opens, in real time. */
  previewLeadSeconds: 20,
};

/** Playback speeds offered by the controls: simulated seconds per real second. Anything
 *  faster makes the walkers rush unnaturally; the scrubber jumps through the night instead. */
export const playbackSpeeds = [1, 2];
