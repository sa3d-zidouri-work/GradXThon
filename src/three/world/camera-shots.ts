// Reads a named camera position from data/camera-shots.json.
// Owner: stream 5 (3D stadium and world).
import type { JourneyData } from "@/contracts/domain";
import type { CameraShot } from "@/contracts/scene";

export function getCameraShot(data: JourneyData, shotId: string): CameraShot {
  const shot =
    data.cameraShots.shots.find((candidate) => candidate.id === shotId) ??
    data.cameraShots.shots[0];
  return shot;
}
