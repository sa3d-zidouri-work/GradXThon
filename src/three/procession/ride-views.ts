// Ride the march: where the camera stands for each way of watching your own walk. Through
// your eyes; just behind you, so you see yourself pass the stage; from the family stands,
// like a parent filming with a zoom from a seat ahead of you; or from above, high over your
// line on the carpet. "auto" cuts between them like a broadcast: above while the line
// approaches, behind you across the stage, the stands after it, above again to the exit.
// Plain math, no 3D objects, so it can be tested. Feature 15. Owner: stream 6.
import type { Vec3 } from "@/contracts/scene";
import type { FigurePose } from "@/three/figures/figure-pose";
import { figureEyeHeight, seatedDrop } from "@/three/figures/figure-sizes";
import { halfStraight, stands } from "@/three/stadium/stadium-shape";

export type CameraView = "eyes" | "behind" | "stands" | "above";
export type RideView = "auto" | CameraView;
export const rideViews: RideView[] = ["auto", "eyes", "behind", "stands", "above"];

/** Where each view stands relative to you, on wide and narrow (portrait) screens. */
const chase = {
  eyes: { wide: { behind: 3, lift: 1.2 }, narrow: { behind: 4.5, lift: 1.8 } },
  behind: { wide: { behind: 6, lift: 3.2 }, narrow: { behind: 7.5, lift: 3.8 } },
  above: { wide: { behind: 14, lift: 20 }, narrow: { behind: 16, lift: 26 } },
};
/** The drone flies off to one side of the line, so it never hides you behind your head. */
const aboveSideways = 7;
/** How far ahead each view looks, in meters. */
const lookAhead = { eyes: 10, behind: 2, above: 8 };

/** The stands camera sits this many rows up, in a seat about this far ahead of you. */
const standsRow = 5;
const standsLead = 18;
/** The zoom keeps about this many meters of height around you in frame. */
const standsFraming = 10;
const zoomDegrees = { closest: 12, widest: 50 };
/** Past this distance from you the stands camera cuts to a new seat further along. */
export const standsReach = 45;

/** Which camera "auto" uses, from how long until (or since) your stage crossing. */
export function directedView(msToCrossing: number): CameraView {
  if (msToCrossing > 12_000) return "above";
  if (msToCrossing > -6_000) return "behind";
  if (msToCrossing > -30_000) return "stands";
  return "above";
}

const forward = (pose: FigurePose): [number, number] => [
  Math.sin(pose.heading),
  Math.cos(pose.heading),
];

/** A seat in the family stands ahead of you, at a parent's eye height. */
export function standsSeatAhead(pose: FigurePose): Vec3 {
  const [dirX, dirZ] = forward(pose);
  const aheadX = pose.x + dirX * standsLead;
  const aheadZ = pose.z + dirZ * standsLead;
  const centerX = Math.min(halfStraight, Math.max(-halfStraight, aheadX));
  const away = Math.hypot(aheadX - centerX, aheadZ);
  const [outX, outZ] =
    away > 1 ? [(aheadX - centerX) / away, aheadZ / away] : [0, aheadZ < 0 ? -1 : 1];
  const radius = stands.frontRadius + standsRow * stands.rowDepth;
  const seatHeight = stands.frontWallHeight + standsRow * stands.rowRise + 1.2;
  return [centerX + outX * radius, seatHeight, outZ * radius];
}

/** The zoom (vertical lens angle) that frames you from this far away. */
export function zoomFor(distance: number): number {
  const degrees = (2 * Math.atan(standsFraming / 2 / Math.max(distance, 1)) * 180) / Math.PI;
  return Math.min(zoomDegrees.widest, Math.max(zoomDegrees.closest, degrees));
}

export interface RideShot {
  position: Vec3;
  target: Vec3;
  /** The zoom this view needs, or null to keep the ride's wide lens. */
  zoom: number | null;
}

/** Where the camera stands and looks for one view; `seat` is the stands camera's seat. */
export function rideShot(
  view: CameraView,
  pose: FigurePose,
  narrow: boolean,
  seat: Vec3,
): RideShot {
  const [dirX, dirZ] = forward(pose);
  const ground = pose.y;
  if (view === "stands") {
    const distance = Math.hypot(seat[0] - pose.x, seat[1] - ground - 1, seat[2] - pose.z);
    return { position: seat, target: [pose.x, ground + 1, pose.z], zoom: zoomFor(distance) };
  }
  const { behind, lift } = chase[view][narrow ? "narrow" : "wide"];
  const sideways = view === "above" ? aboveSideways : 0;
  const eyes = ground + figureEyeHeight - (pose.seated ? seatedDrop : 0);
  const height = view === "eyes" ? eyes + lift : ground + lift;
  const ahead = lookAhead[view];
  return {
    position: [
      pose.x - dirX * behind + dirZ * sideways,
      height,
      pose.z - dirZ * behind - dirX * sideways,
    ],
    target: [pose.x + dirX * ahead, ground + (view === "above" ? 0 : 1), pose.z + dirZ * ahead],
    zoom: null,
  };
}
