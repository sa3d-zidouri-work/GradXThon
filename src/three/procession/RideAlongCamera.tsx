// Walk with me: the camera becomes your eyes. It rises from your seat, follows the line
// around the track and over the stage, and out of the exit gate; then the stadium's camera
// controls fly it back to the station's view. Feature 15. Owner: stream 6.
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3 } from "three";
import type { CameraShot } from "@/contracts/scene";
import { createFigurePose } from "@/three/figures/figure-pose";
import { figureEyeHeight, seatedDrop } from "@/three/figures/figure-shape";
import { stopWalkWithMe, yourWalker } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";

/** How far ahead the rider looks, in meters. */
const lookAhead = 10;
/** The eyes float a little above the line, so the graduate ahead does not fill the view. */
const eyeLift = 0.7;
/** How quickly the camera catches up with the eyes; higher is snappier. */
const followRate = 4;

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
  const camera = useThree((state) => state.camera);
  const ride = useRef({ wasRiding: false, position: new Vector3(), look: new Vector3() });

  useFrame((_, delta) => {
    const state = ride.current;
    const { riding, time } = useProcessionClock.getState();
    const walker = riding ? yourWalker(plan) : null;
    if (!controls) return;

    if (!walker) {
      if (state.wasRiding) controls.setLookAt(...shot.position, ...shot.target, true);
      state.wasRiding = false;
      return;
    }
    if (!state.wasRiding) {
      state.position.copy(camera.position);
      controls.getTarget(state.look);
      state.wasRiding = true;
    }
    plan.timeline.poseAt(walker, time, pose);
    const eyeHeight = pose.y + figureEyeHeight + eyeLift - (pose.seated ? seatedDrop : 0);
    eyes.set(pose.x, eyeHeight, pose.z);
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
