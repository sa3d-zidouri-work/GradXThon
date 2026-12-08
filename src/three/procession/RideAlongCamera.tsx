// Walk with me, ride the march: the camera follows your walk from just before the stage,
// past it with the line and out of the exit gate, watching from the view picked in the
// controls (ride-views.ts): your eyes, behind you, the family stands or above. A change of
// view is a cut, like a broadcast; within a view the camera glides after you. After the
// ride the stadium's camera controls fly back to the station's view. On a narrow (portrait)
// screen the close views step back and widen the lens, so you and the path ahead stay in
// the frame. Feature 15. Owner: stream 6.
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { type PerspectiveCamera, Vector3 } from "three";
import type { CameraShot, Vec3 } from "@/contracts/scene";
import { createFigurePose } from "@/three/figures/figure-pose";
import { rideCameraView, stopWalkWithMe, yourWalker } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";
import { type CameraView, rideShot, standsReach, standsSeatAhead } from "./ride-views";

/** The lens is widened until the view spans at least this many degrees side to side. */
const minSideViewDegrees = 70;
const maxLensDegrees = 85;
/** How quickly the camera catches up with you; higher is snappier. */
const followRate = 4;

/** The vertical lens angle that keeps at least minSideViewDegrees across at this aspect. */
function lensFor(aspect: number, baseFov: number): number {
  const half = (minSideViewDegrees * Math.PI) / 360;
  const needed = (Math.atan(Math.tan(half) / aspect) * 360) / Math.PI;
  return Math.min(maxLensDegrees, Math.max(baseFov, needed));
}

const pose = createFigurePose();
const wanted = new Vector3();
const aim = new Vector3();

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
    position: new Vector3(),
    look: new Vector3(),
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
    const { time } = useProcessionClock.getState();
    plan.timeline.poseAt(walker, time, pose);
    if (!state.view) state.baseFov = lens.fov;
    const isCut = view !== state.view;
    const seatDistance = Math.hypot(state.seat[0] - pose.x, state.seat[2] - pose.z);
    if (view === "stands" && (isCut || seatDistance > standsReach)) state.seat = standsSeatAhead(pose);
    const next = rideShot(view, pose, lens.aspect < 1, state.seat);
    wanted.set(...next.position);
    aim.set(...next.target);
    const catchUp = isCut || view === "stands" ? 1 : 1 - Math.exp(-followRate * delta);
    state.position.lerp(wanted, catchUp);
    state.look.lerp(aim, isCut ? 1 : 1 - Math.exp(-followRate * delta));
    state.view = view;

    const fov = next.zoom ?? lensFor(lens.aspect, state.baseFov);
    if (Math.abs(lens.fov - fov) > 0.1) {
      lens.fov = isCut ? fov : lens.fov + (fov - lens.fov) * (1 - Math.exp(-followRate * delta));
      lens.updateProjectionMatrix();
    }
    const [x, y, z] = state.position.toArray();
    const [lookX, lookY, lookZ] = state.look.toArray();
    controls.setLookAt(x, y, z, lookX, lookY, lookZ, false);
    if (time >= plan.timeline.throughExitGateAt(walker)) stopWalkWithMe();
  });

  return null;
}
