// Your own figure in the procession: gold stole and a beacon overhead, so you can follow
// yourself from your seat, around the track, past the stage and out of the exit gate.
// Hidden while the ride watches through your eyes.
// Feature 10 (yours highlighted). Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { stepMotion } from "@/three/figures/figure-look";
import { createFigurePose } from "@/three/figures/figure-pose";
import { seatedDrop } from "@/three/figures/figure-shape";
import { GownedFigure } from "@/three/figures/GownedFigure";
import { rideCameraView, yourWalker } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";

const pose = createFigurePose();

export function YouInProcession({ plan }: { plan: ProcessionPlan }) {
  const figure = useRef<Group>(null);
  const walker = yourWalker(plan);

  useFrame(() => {
    if (!figure.current || !walker) return;
    const { time } = useProcessionClock.getState();
    plan.timeline.poseAt(walker, time, pose);
    const { lift, rock } = stepMotion(pose.walked, pose.seated);
    figure.current.visible = pose.visible && rideCameraView(plan) !== "eyes";
    figure.current.position.set(pose.x, pose.y + lift - (pose.seated ? seatedDrop : 0), pose.z);
    figure.current.rotation.set(0, pose.heading, rock);
  });

  if (!walker) return null;
  return (
    <group ref={figure}>
      <GownedFigure highlighted color={walker.color} variant={walker.variant} />
    </group>
  );
}
