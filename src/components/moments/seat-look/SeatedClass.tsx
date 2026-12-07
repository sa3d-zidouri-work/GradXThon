// The class seated around the graduate on ceremony night: every graduate in their own chair,
// in their gown with their college's stole, before the march begins. The graduate's own
// chair stays empty, because that is where the camera sits. Weak devices seat every third.
// Part of "look around from your seat"; built on the procession plan (feature 10).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useMemo } from "react";
import type { Vec3 } from "@/contracts/scene";
import { GownedCrowd } from "@/three/figures/GownedCrowd";
import type { FigurePose } from "@/three/figures/figure-pose";
import type { ProcessionPlan } from "@/three/procession/procession-plan";

/** A figure this close to the eye, in meters, is the graduate themself. */
const ownChairMeters = 0.45;
/** Before the first graduate leaves their chair. */
const beforeMarchMs = 60_000;

interface SeatedClassProps {
  plan: ProcessionPlan;
  stride: number;
  eye: Vec3;
}

export function SeatedClass({ plan, stride, eye }: SeatedClassProps) {
  const drawn = useMemo(
    () => plan.walkers.filter((_, index) => index % stride === 0),
    [plan, stride],
  );
  const stoleColors = useMemo(() => drawn.map((walker) => walker.color), [drawn]);
  const variants = useMemo(() => drawn.map((walker) => walker.variant), [drawn]);
  const seatedAt = plan.window.from - beforeMarchMs;

  const poseFigure = (index: number, pose: FigurePose) => {
    plan.timeline.poseAt(drawn[index], seatedAt, pose);
    if (Math.hypot(pose.x - eye[0], pose.z - eye[2]) < ownChairMeters) pose.visible = false;
  };

  return (
    <GownedCrowd
      count={drawn.length}
      stoleColors={stoleColors}
      variants={variants}
      poseFigure={poseFigure}
      animated={false}
    />
  );
}
