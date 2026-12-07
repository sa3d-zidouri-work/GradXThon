// Turns a blueprint camera (ground point, meters across, tilt and turn) into a 3D camera pose
// over the miniature world, so the station map and the night film can fly the same tested
// paths in 3D that they flew on the flat blueprint. Plain TypeScript, unit tested.
// Every map in 3D (features 16, 28). Owner: landmark parts (src/three/parts, src/three/miniature).
import type { BlueprintCamera } from "@/components/blueprint/blueprint-camera";
import type { Vec3 } from "@/contracts/scene";

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

/** The 3D view leans further back than the flat drawing, so the buildings read as 3D. */
const extraLean = 14;
const minLean = 8;
const maxLean = 68;

/**
 * Places the camera so `span` meters of ground fill the view's shorter side. At turn 0 north
 * (-z) is up on the screen, and a positive turn moves north clockwise, as on the blueprint.
 */
export function poseFor(camera: BlueprintCamera, aspect: number, fovDegrees: number): CameraPose {
  const halfFov = (fovDegrees * Math.PI) / 360;
  const halfShortSide = aspect >= 1 ? halfFov : Math.atan(Math.tan(halfFov) * aspect);
  const distance = camera.span / 2 / Math.tan(halfShortSide);
  const lean = (Math.min(maxLean, Math.max(minLean, camera.tilt + extraLean)) * Math.PI) / 180;
  const turn = (camera.spin * Math.PI) / 180;
  const across = distance * Math.sin(lean);
  return {
    target: [camera.x, 0, camera.y],
    position: [
      camera.x + Math.sin(turn) * across,
      distance * Math.cos(lean),
      camera.y + Math.cos(turn) * across,
    ],
  };
}
