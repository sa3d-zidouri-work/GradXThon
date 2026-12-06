// Walk with me: the camera becomes your eyes. It rises from your seat, follows the line
// around the track, through the procession gate and over the stage, and back to your seat;
// then it flies back to the station's view. Feature 15. Owner: stream 6.
"use client";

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
/** Seconds the flight back to the station's view takes. */
const flightBackSeconds = 1.5;

const pose = createFigurePose();
const eyes = new Vector3();
const ahead = new Vector3();

interface RideAlongCameraProps {
  plan: ProcessionPlan;
  shot: CameraShot;
}

export function RideAlongCamera({ plan, shot }: RideAlongCameraProps) {
  const camera = useThree((state) => state.camera);
  // The smoothed camera, kept here and copied onto the camera each frame, so the orbit
  // controls cannot pull it away during the ride.
  const ride = useRef({
    wasRiding: false,
    flyingBack: 0,
    position: new Vector3(),
    look: new Vector3(),
  });

  useFrame((_, delta) => {
    const state = ride.current;
    const { riding, time } = useProcessionClock.getState();
    const walker = riding ? yourWalker(plan) : null;
    const catchUp = 1 - Math.exp(-followRate * delta);

    if (walker) {
      if (!state.wasRiding) {
        state.position.copy(camera.position);
        state.look.set(...shot.target);
      }
      state.wasRiding = true;
      state.flyingBack = flightBackSeconds;
      plan.timeline.poseAt(walker, time, pose);
      const eyeHeight = pose.y + figureEyeHeight + eyeLift - (pose.seated ? seatedDrop : 0);
      eyes.set(pose.x, eyeHeight, pose.z);
      ahead.set(
        pose.x + Math.sin(pose.heading) * lookAhead,
        pose.y + 1,
        pose.z + Math.cos(pose.heading) * lookAhead,
      );
      state.position.lerp(eyes, catchUp);
      state.look.lerp(ahead, catchUp);
      if (time >= plan.timeline.backInSeatAt(walker)) stopWalkWithMe();
    } else if (state.flyingBack > 0) {
      state.wasRiding = false;
      state.flyingBack = Math.max(0, state.flyingBack - delta);
      const share = state.flyingBack === 0 ? 1 : catchUp * 2;
      state.position.lerp(eyes.set(...shot.position), share);
      state.look.lerp(ahead.set(...shot.target), share);
    } else {
      return;
    }
    camera.position.copy(state.position);
    camera.lookAt(state.look);
  });

  return null;
}
