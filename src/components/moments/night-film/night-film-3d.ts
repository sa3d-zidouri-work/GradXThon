// The night film in 3D, worked out frame by frame without React: the film's blueprint camera
// kept close enough that the miniature world stays inside its sky and haze, how many meters
// one screen pixel covers (so the route and marker keep one size on screen), how much of each
// shot's path is lit, and where the graduate stands. Plain TypeScript, unit tested.
// Part of "your night in a minute" in 3D. Owner: stream 4 (moments, sharing and offline).
import type { BlueprintCamera } from "@/components/blueprint/blueprint-camera";
import type { GroundPoint } from "@/contracts/data-files";
import { poseFor } from "@/three/miniature/miniature-camera";
import { walkedShare } from "./night-film-draw";
import { pathLength, pathUpTo } from "./night-path";
import type { NightShot } from "./night-script";
import type { NightFrame } from "./night-timeline";

/** What the 3D stage needs each frame: the film's frame and how the camera sees it. */
export interface StagePlay {
  frame: NightFrame;
  /** Meters from the camera to the ground point it looks at. */
  distance: number;
  /** Meters of ground one screen pixel covers at that point. */
  metersPerPixel: number;
}

/**
 * The camera pulled in, keeping its center, tilt and turn, so it is never further than
 * `farthest` meters from what it looks at. Wide views on a tall phone would otherwise fly
 * the camera out past the edge of the miniature world.
 */
export function cameraWithin(
  camera: BlueprintCamera,
  aspect: number,
  fovDegrees: number,
  farthest: number,
): { camera: BlueprintCamera; distance: number } {
  const { position, target } = poseFor(camera, aspect, fovDegrees);
  const distance = Math.hypot(
    position[0] - target[0],
    position[1] - target[1],
    position[2] - target[2],
  );
  if (distance <= farthest) return { camera, distance };
  return { camera: { ...camera, span: (camera.span * farthest) / distance }, distance: farthest };
}

/** Meters of ground that one pixel covers when `span` meters fill the view's shorter side. */
export function metersPerPixel(span: number, width: number, height: number): number {
  return span / Math.max(1, Math.min(width, height));
}

/** How many meters of each shot's path are lit at this frame. */
export function litMeters(shots: NightShot[], frame: NightFrame): number[] {
  return shots.map((shot, index) => walkedShare(index, frame) * pathLength(shot.path));
}

/** Where the graduate stands: the end of the walked route, or the start before they set off. */
export function walkerAt(shots: NightShot[], frame: NightFrame): GroundPoint | null {
  let at: GroundPoint | null = shots[0]?.path[0] ?? null;
  shots.forEach((shot, index) => {
    const share = walkedShare(index, frame);
    if (share > 0) at = pathUpTo(shot.path, share).at(-1) ?? at;
  });
  return at;
}
