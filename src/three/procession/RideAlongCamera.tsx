// Walk with me: the camera walks just behind you. It joins your walk just before the stage,
// passes it with the line and follows the track out of the exit gate; then the stadium's camera
// controls fly it back to the station's view. On a narrow (portrait) screen it steps further
// back and widens its lens, so you and the path ahead stay in the frame. Feature 15.
// Owner: stream 6.
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { type PerspectiveCamera, Vector3 } from "three";
import type { CameraShot } from "@/contracts/scene";
import { createFigurePose } from "@/three/figures/figure-pose";
import { figureEyeHeight, seatedDrop } from "@/three/figures/figure-shape";
import { stopWalkWithMe, yourWalker } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";

/** How far ahead the rider looks, in meters. */
const lookAhead = 10;
/** How far behind you and above your eyes the camera walks, on wide and narrow screens. */
const wideChase = { behind: 3, lift: 1.2 };
const narrowChase = { behind: 4.5, lift: 1.8 };
/** The lens is widened until the view spans at least this many degrees side to side. */
const minSideViewDegrees = 70;
const maxLensDegrees = 85;
/** How quickly the camera catches up with the eyes; higher is snappier. */
const followRate = 4;

/** The vertical lens angle that keeps at least minSideViewDegrees across at this aspect. */
function lensFor(aspect: number, baseFov: number): number {
  const half = (minSideViewDegrees * Math.PI) / 360;
  const needed = (Math.atan(Math.tan(half) / aspect) * 360) / Math.PI;
  return Math.min(maxLensDegrees, Math.max(baseFov, needed));
}

const pose = createFigurePose();
const eyes = new Vector3();
const ahead = new Vector3();

interface RideAlongCameraProps {
  plan: ProcessionPlan;
  shot: CameraShot;
}

export function RideAlongCamera({ plan, shot }: RideAlongCameraProps) {
  // The world's camera controls: the stadium's CameraRig makes them the default.
  const controls = useThree((state) => state.controls) as CameraControls | null;
  const ride = useRef({
    wasRiding: false,
    baseFov: 0,
    position: new Vector3(),
    look: new Vector3(),
  });

  useFrame((frame, delta) => {
    const state = ride.current;
    const { riding, time } = useProcessionClock.getState();
    const walker = riding ? yourWalker(plan) : null;
    const lens = frame.camera as PerspectiveCamera;
    if (!controls) return;

    if (!walker) {
      if (state.wasRiding) {
        controls.setLookAt(...shot.position, ...shot.target, true);
        lens.fov = state.baseFov;
        lens.updateProjectionMatrix();
      }
      state.wasRiding = false;
      return;
    }
    if (!state.wasRiding) {
      state.position.copy(lens.position);
      controls.getTarget(state.look);
      state.baseFov = lens.fov;
      state.wasRiding = true;
    }
    const fov = lensFor(lens.aspect, state.baseFov);
    if (Math.abs(lens.fov - fov) > 0.1) {
      lens.fov += (fov - lens.fov) * (1 - Math.exp(-followRate * delta));
      lens.updateProjectionMatrix();
    }
    const chase = lens.aspect < 1 ? narrowChase : wideChase;
    plan.timeline.poseAt(walker, time, pose);
    const eyeHeight = pose.y + figureEyeHeight + chase.lift - (pose.seated ? seatedDrop : 0);
    eyes.set(
      pose.x - Math.sin(pose.heading) * chase.behind,
      eyeHeight,
      pose.z - Math.cos(pose.heading) * chase.behind,
    );
    ahead.set(
      pose.x + Math.sin(pose.heading) * lookAhead,
      pose.y + 1,
      pose.z + Math.cos(pose.heading) * lookAhead,
    );
    const catchUp = 1 - Math.exp(-followRate * delta);
    state.position.lerp(eyes, catchUp);
    state.look.lerp(ahead, catchUp);
    const [x, y, z] = state.position.toArray();
    const [lookX, lookY, lookZ] = state.look.toArray();
    controls.setLookAt(x, y, z, lookX, lookY, lookZ, false);
    if (time >= plan.timeline.throughExitGateAt(walker)) stopWalkWithMe();
  });

  return null;
}
