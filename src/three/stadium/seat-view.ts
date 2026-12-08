// Camera views from a seat: eye height above a field chair or a spot in the stands, looking
// at the stage screens; and the family's view from the main stand toward a graduate's chair.
// Plain math, so the 3D scene, the panel and the pre-render script share it.
// Features 12 and 13. Owner: stream 5 (3D stadium and world).
import type { SeatingLayoutFile } from "@/contracts/data-files";
import type { CameraShot, Vec3 } from "@/contracts/scene";
import { blockCorners, blockCenter, type SeatBlock, type SeatSpot } from "./seat-layout";
import { stands, standsTopHeight } from "./stadium-shape";

/** Eye height of someone sitting, above the seat's floor. */
const sittingEyeHeight = 1.15;
/** The target sits this far in front of the eye, so dragging turns the head in place. */
const lookDistance = 0.6;
/** Height of the middle of the stage's big screen. */
const stageScreenHeight = 5.6;
const seatViewFov = 62;

type Stage = SeatingLayoutFile["stage"];

/** Looking from an eye position toward the stage screen. Ids start with "seat", which
 * WorldCanvas reads as a life-size view (see camera-shots.ts). */
export function viewTowardStage(id: string, eye: Vec3, stage: Stage): CameraShot {
  const toward: Vec3 = [stage.center[0], stageScreenHeight, stage.center[1]];
  return { id, position: eye, target: stepToward(eye, toward, lookDistance), fov: seatViewFov };
}

/** The view from a graduate chair on the field. */
export function chairViewShot(seat: SeatSpot, stage: Stage): CameraShot {
  const eye: Vec3 = [seat.x, sittingEyeHeight, seat.z];
  return viewTowardStage(`seat:${seat.blockId}:${seat.row}:${seat.number}`, eye, stage);
}

/** Meters behind and above the far end of a block for its close-up (the first dive stop). */
const blockLookBack = 10;
const blockLookHeight = 9;

/**
 * A close look at a college block from behind and above its far end, along its chairs toward
 * the stage: where the dive from the overview pauses before it drops into one seat.
 */
export function blockViewShot(block: SeatBlock): CameraShot {
  const [x, z] = blockCenter(block);
  const farEnd = Math.max(...blockCorners(block, 0).map(([cornerX]) => cornerX));
  return {
    id: `block:${block.id}`,
    position: [farEnd + blockLookBack, blockLookHeight, z],
    target: [x, 0.6, z],
    fov: 45,
  };
}

/** The view from a tapped spot in the stands (where guests sit). */
export function standViewShot(point: Vec3, stage: Stage): CameraShot {
  const eye: Vec3 = [point[0], point[1] + sittingEyeHeight, point[2]];
  const id = `seat:stand:${point.map((value) => value.toFixed(1)).join(",")}`;
  return viewTowardStage(id, eye, stage);
}

/**
 * The family's view: from the middle of the main stand's upper rows, looking down at the
 * graduate's chair (where the light pillar rises).
 */
export function familyViewShot(seat: SeatSpot): CameraShot {
  const eye: Vec3 = [seat.x * 0.4, standsTopHeight + 1.2, stands.frontRadius + 7];
  const chair: Vec3 = [seat.x, 1, seat.z];
  return { id: "seat:family", position: eye, target: chair, fov: 40 };
}

function stepToward(from: Vec3, to: Vec3, distance: number): Vec3 {
  const delta = to.map((value, axis) => value - from[axis]);
  const length = Math.hypot(...delta) || 1;
  return from.map((value, axis) => value + (delta[axis] / length) * distance) as Vec3;
}
