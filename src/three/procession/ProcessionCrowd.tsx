// Every graduate of the class as a gowned figure in their college color: seated in their
// block, rising in line order, walking the track past the stage, and out of the exit
// gate. Your own figure is drawn apart, highlighted. While the camera rides along low behind
// you, whoever walks right in front of its lens is hidden. Weak devices draw every third one.
// Feature 10. Owner: stream 6 (procession and figures).
"use client";

import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { GownedCrowd } from "@/three/figures/GownedCrowd";
import type { FigurePose } from "@/three/figures/figure-pose";
import { blocksTheLens } from "./chase-follow";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";

interface ProcessionCrowdProps {
  plan: ProcessionPlan;
  /** Draw every n-th graduate (1 = all). */
  stride: number;
}

export function ProcessionCrowd({ plan, stride }: ProcessionCrowdProps) {
  const drawn = useMemo(
    () => plan.walkers.filter((_, index) => index % stride === 0),
    [plan, stride],
  );
  const stoleColors = useMemo(() => drawn.map((walker) => walker.color), [drawn]);
  const variants = useMemo(() => drawn.map((walker) => walker.variant), [drawn]);
  const yourPosition = plan.yourPlace?.position ?? null;
  const camera = useThree((state) => state.camera);

  const poseFigure = (index: number, pose: FigurePose) => {
    const walker = drawn[index];
    const { time, riding } = useProcessionClock.getState();
    plan.timeline.poseAt(walker, time, pose);
    if (walker.position === yourPosition) pose.visible = false;
    if (riding && blocksTheLens(camera.matrixWorld.elements, pose.x, pose.z)) pose.visible = false;
  };

  return (
    <GownedCrowd
      count={drawn.length}
      stoleColors={stoleColors}
      variants={variants}
      poseFigure={poseFigure}
    />
  );
}
