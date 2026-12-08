// Ride the march: where the camera stands for each way of watching your own walk, and how
// softly it follows you. Through your eyes; behind you over your right shoulder, like a
// third-person game camera, so you see yourself stand up, walk the march and pass the stage;
// from the family stands, like a parent filming with a zoom from a seat ahead of you; or
// from above, high over your line on the carpet. "auto" follows you from behind all the way
// and cuts to the stands for the moments just after you pass the stage.
// Plain math, no 3D objects, so it can be tested. Feature 15. Owner: stream 6.
import type { Vec3 } from "@/contracts/scene";
import type { FigurePose } from "@/three/figures/figure-pose";
import { figureEyeHeight, seatedDrop } from "@/three/figures/figure-sizes";
import { halfStraight, stands } from "@/three/stadium/stadium-shape";

export type CameraView = "eyes" | "behind" | "stands" | "above";
export type RideView = "auto" | CameraView;
export const rideViews: RideView[] = ["auto", "eyes", "behind", "stands", "above"];

/**
 * Where each view stands relative to you, on wide and narrow (portrait) screens: meters
 * behind, height (above your eyes for "eyes", above the ground otherwise) and meters to your
 * right. The drone flies off to your left, so it never hides you behind your head.
 */
const chase = {
  eyes: { wide: { behind: 3, lift: 1.2, side: 0 }, narrow: { behind: 4.5, lift: 1.8, side: 0 } },
  behind: {
    wide: { behind: 3.4, lift: 2.2, side: 0.45 },
    narrow: { behind: 4.4, lift: 2.6, side: 0.3 },
  },
  above: { wide: { behind: 14, lift: 20, side: -7 }, narrow: { behind: 16, lift: 26, side: -7 } },
};
/** How far ahead each view looks, in meters, and at what height above the ground. */
const lookAhead = { eyes: 10, behind: 3.5, above: 8 };
const aimHeight = { eyes: 1, behind: 1.4, above: 0 };

/**
 * How softly each view follows you, in seconds a spring takes to settle (chase-follow.ts):
 * its heading turning after yours, where it stands, and where it aims. The stands camera
 * sits still in its seat and only pans after you.
 */
export const followTimes: Record<CameraView, { turn: number; move: number; aim: number }> = {
  eyes: { turn: 0.3, move: 0.1, aim: 0.12 },
  behind: { turn: 0.6, move: 0.22, aim: 0.2 },
  stands: { turn: 0, move: 0, aim: 0.35 },
  above: { turn: 1.2, move: 0.6, aim: 0.5 },
};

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
  return msToCrossing <= -6_000 && msToCrossing > -30_000 ? "stands" : "behind";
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
  const { behind, lift, side } = chase[view][narrow ? "narrow" : "wide"];
  const eyes = ground + figureEyeHeight - (pose.seated ? seatedDrop : 0);
  const height = view === "eyes" ? eyes + lift : ground + lift;
  const ahead = lookAhead[view];
  // Over the shoulder the camera looks straight ahead, so you stand a little off center.
  const aimSide = view === "behind" ? side : 0;
  return {
    position: [pose.x - dirX * behind - dirZ * side, height, pose.z - dirZ * behind + dirX * side],
    target: [
      pose.x + dirX * ahead - dirZ * aimSide,
      ground + aimHeight[view],
      pose.z + dirZ * ahead + dirX * aimSide,
    ],
    zoom: null,
  };
}
