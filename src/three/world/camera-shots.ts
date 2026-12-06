// Reads a named camera position from data/camera-shots.json, and tells life-size seat
// views apart from the miniature overviews. Features 12 and 17.
// Owner: stream 5 (3D stadium and world).
import type { JourneyData } from "@/contracts/domain";
import type { CameraShot } from "@/contracts/scene";

export function getCameraShot(data: JourneyData, shotId: string): CameraShot {
  const shot =
    data.cameraShots.shots.find((candidate) => candidate.id === shotId) ??
    data.cameraShots.shots[0];
  return shot;
}

/** Views whose id starts with "seat" are life size, seen from a seat: no miniature blur. */
export function isLifeSizeShot(shot: CameraShot | null | undefined): boolean {
  return Boolean(shot?.id.startsWith("seat"));
}
