// Your own figure in the procession: gold stole and a beacon overhead, so you can follow
// yourself from your seat, around the track, over the stage and out of the exit gate,
// holding your certificate once you have crossed. Hidden during the walk-with-me ride, when the camera
// is your eyes.
// Feature 10 (yours highlighted). Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { stepMotion } from "@/three/figures/figure-look";
import { Certificate } from "@/three/figures/Certificate";
import { createFigurePose } from "@/three/figures/figure-pose";
import { seatedDrop } from "@/three/figures/figure-shape";
import { GownedFigure } from "@/three/figures/GownedFigure";
import { yourCrossingAt, yourWalker } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";

const pose = createFigurePose();

export function YouInProcession({ plan }: { plan: ProcessionPlan }) {
  const figure = useRef<Group>(null);
  const certificate = useRef<Group>(null);
  const walker = yourWalker(plan);

  useFrame(() => {
    if (!figure.current || !walker) return;
    const { time, riding } = useProcessionClock.getState();
    plan.timeline.poseAt(walker, time, pose);
    const { lift, rock } = stepMotion(pose.walked, pose.seated);
    figure.current.visible = !riding && pose.visible;
    figure.current.position.set(pose.x, pose.y + lift - (pose.seated ? seatedDrop : 0), pose.z);
    figure.current.rotation.set(0, pose.heading, rock);
    if (certificate.current) certificate.current.visible = time >= yourCrossingAt(plan);
  });

  if (!walker) return null;
  return (
    <group ref={figure}>
      <GownedFigure highlighted color={walker.color} variant={walker.variant} />
      <Certificate ref={certificate} ribbonColor={walker.color} />
    </group>
  );
}
