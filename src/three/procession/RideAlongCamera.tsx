// Walk with me, ride the march: the camera follows you in from your arrival gate to your
// chair, then from the moment you stand up, along the aisle, round the march past the stage
// and out until you reach the stands on your way to the exit gate,
// watching from the view picked in the controls (ride-views.ts): your eyes, behind you, the
// family stands or above. A change of view is a cut, like a broadcast; within a view the
// camera rides on springs like a third-person game camera (chase-follow.ts): its heading
// trails yours, so corners swing it round behind you, and it never jerks or overshoots.
// After the ride the stadium's camera controls fly back to the station's view. On a narrow
// (portrait) screen the close views step back and widen the lens, so you and the path ahead
// stay in the frame. Feature 15. Owner: stream 6.
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type { PerspectiveCamera } from "three";
import type { CameraShot, Vec3 } from "@/contracts/scene";
import { createFigurePose } from "@/three/figures/figure-pose";
import { createSpring, dampAngle, dampSpring, snapSpring, type Spring } from "./chase-follow";
import { stands } from "@/three/stadium/stadium-shape";
import { moveOnAfterWalkIn, rideCameraView, stopWalkWithMe, yourCrossingAt, yourWalker } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";
import {
  type CameraView,
  followTimes,
  rideShot,
  standsReach,
  standsSeatAhead,
} from "./ride-views";
import { ovalRadius } from "./walk-in";
import { poseYou } from "./your-pose";

/** The lens is widened until the view spans at least this many degrees side to side. */
const minSideViewDegrees = 70;
const maxLensDegrees = 85;
/** How quickly the lens zooms to a new view's angle; higher is snappier. */
const zoomRate = 4;

/** The vertical lens angle that keeps at least minSideViewDegrees across at this aspect. */
function lensFor(aspect: number, baseFov: number): number {
  const half = (minSideViewDegrees * Math.PI) / 360;
  const needed = (Math.atan(Math.tan(half) / aspect) * 360) / Math.PI;
  return Math.min(maxLensDegrees, Math.max(baseFov, needed));
}

const pose = createFigurePose();
const chasePose = createFigurePose();
const springs = () => [createSpring(), createSpring(), createSpring()];

/** Moves three springs toward a point; a cut puts them there at once. */
function follow(axes: Spring[], goal: Vec3, smoothTime: number, delta: number, isCut: boolean) {
  axes.forEach((axis, index) => {
    if (isCut || smoothTime === 0) snapSpring(axis, goal[index]);
    else dampSpring(axis, goal[index], smoothTime, delta);
  });
  return axes.map((axis) => axis.value) as Vec3;
}

interface RideAlongCameraProps {
  plan: ProcessionPlan;
  shot: CameraShot;
}

export function RideAlongCamera({ plan, shot }: RideAlongCameraProps) {
  // The world's camera controls: the stadium's CameraRig makes them the default.
  const controls = useThree((state) => state.controls) as CameraControls | null;
  const ride = useRef({
    view: null as CameraView | null,
    baseFov: 0,
    seat: [0, 0, 0] as Vec3,
    heading: createSpring(),
    position: springs(),
    look: springs(),
  });

  useFrame((frame, delta) => {
    const state = ride.current;
    const walker = yourWalker(plan);
    const view = walker ? rideCameraView(plan) : null;
    const lens = frame.camera as PerspectiveCamera;
    if (!controls) return;

    if (!walker || !view) {
      if (state.view) {
        controls.setLookAt(...shot.position, ...shot.target, true);
        lens.fov = state.baseFov;
        lens.updateProjectionMatrix();
      }
      state.view = null;
      return;
    }
    moveOnAfterWalkIn(plan);
    poseYou(plan, walker, pose);
    if (!state.view) state.baseFov = lens.fov;
    const isCut = view !== state.view;
    const timing = followTimes[view];
    // Long frames (a hidden tab coming back) would make the springs leap; cap them.
    const step = Math.min(delta, 0.1);
    if (isCut) snapSpring(state.heading, pose.heading);
    else dampAngle(state.heading, pose.heading, timing.turn, step);
    Object.assign(chasePose, pose, { heading: state.heading.value });
    const seatDistance = Math.hypot(state.seat[0] - pose.x, state.seat[2] - pose.z);
    const isNewSeat = view === "stands" && (isCut || seatDistance > standsReach);
    if (isNewSeat) state.seat = standsSeatAhead(pose);
    const next = rideShot(view, chasePose, lens.aspect < 1, state.seat);
    const [x, y, z] = follow(state.position, next.position, timing.move, step, isCut || isNewSeat);
    const [lookX, lookY, lookZ] = follow(state.look, next.target, timing.aim, step, isCut);
    state.view = view;

    const fov = next.zoom ?? lensFor(lens.aspect, state.baseFov);
    if (Math.abs(lens.fov - fov) > 0.1) {
      lens.fov = isCut ? fov : lens.fov + (fov - lens.fov) * (1 - Math.exp(-zoomRate * step));
      lens.updateProjectionMatrix();
    }
    controls.setLookAt(x, y, z, lookX, lookY, lookZ, false);
    // The tunnels through the stands are not drawn: the ride ends as you reach them.
    const { time } = useProcessionClock.getState();
    const isLeaving = time > yourCrossingAt(plan) && !pose.seated;
    const atStands = ovalRadius([pose.x, pose.z]) > stands.frontRadius - 1;
    if ((isLeaving && atStands) || time >= plan.timeline.throughExitGateAt(walker)) stopWalkWithMe();
  });

  return null;
}
