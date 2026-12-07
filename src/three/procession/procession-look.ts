// How the procession is drawn: spacing between walkers, the stage deck, flag bearers and
// the walk-with-me ride. Visual tuning only; order, pace and route come from /data.
// Features 10 and 15. Owner: stream 6 (procession and figures).
import { lineSpacingMeters } from "@/engine";

export const processionLook = {
  /** Meters between two graduates in the moving line, the engine's spacing, so the exit
   *  times on the cards match the walk. With the stage pace it sets the walking speed. */
  walkerSpacing: lineSpacingMeters,
  /** Height of the stage deck the line walks over, matching the stadium model. */
  stageDeckHeight: 1.5,
  /** Length of the steps up to the deck, in meters. */
  stageStepsLength: 1,
  /** How far a flag bearer walks ahead of the first graduate of its section. */
  flagLead: 2.5,
  /** On weak devices only every third graduate is drawn. */
  liteStride: 3,
  /** The walk-with-me ride lasts about this long, in real seconds, whatever the pace. */
  rideSeconds: 45,
  /** Simulated seconds shown before your moment when the scene opens. */
  previewLeadSeconds: 60,
};

/** Playback speeds offered by the controls: simulated seconds per real second. */
export const playbackSpeeds = [1, 10, 60, 300];
