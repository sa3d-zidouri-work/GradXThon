// How far the camera is from what it looks at: the scene's camera controls' target when it
// has one, else the field center. The living night sizes its lights, ribbons and pillars by
// it, so they read from over the whole campus and down at the stage alike.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
import { type Camera, Vector3 } from "three";

const target = new Vector3();

export function cameraDistance(camera: Camera, controls: unknown): number {
  const getTarget = (controls as { getTarget?: (out: Vector3) => Vector3 } | null)?.getTarget;
  if (getTarget) getTarget.call(controls, target);
  else target.set(0, 0, 0);
  return camera.position.distanceTo(target);
}
