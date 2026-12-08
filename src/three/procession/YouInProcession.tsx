// Your own figure in the procession: gold stole and a beacon overhead, so you can follow
// yourself from your seat (or in from your arrival gate, on the walk-with-me ride), around
// the track, past the stage and out of the exit gate. It
// stands up from the chair and sits down with a short lean forward, as the crowd does, so the
// camera behind you never sees it pop up. Hidden while the ride watches through your eyes;
// while the camera follows close behind you it drops the gold glow and beacon, which only
// help you find yourself from afar, and shows you as you are dressed.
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
import { poseYou } from "./your-pose";

const pose = createFigurePose();
/** How long standing up or sitting down takes, in real seconds (as in crowd-motion.ts). */
const sitSeconds = 0.7;
const ease = (t: number) => t * t * (3 - 2 * t);
/** A move longer than this in one frame is a jump in time, shown at once, not a stand-up. */
const longestStride = 2;

export function YouInProcession({ plan }: { plan: ProcessionPlan }) {
  const figure = useRef<Group>(null);
  const sitting = useRef({ seated: null as boolean | null, changedAt: -Infinity, x: 0, z: 0 });
  const walker = yourWalker(plan);
  const isFollowedClose = useProcessionClock(() => rideCameraView(plan) === "behind");

  useFrame(({ clock }) => {
    if (!figure.current || !walker) return;
    poseYou(plan, walker, pose);
    const now = clock.elapsedTime;
    // The first frame and jumps in time show you as you are; other changes stand you up or
    // sit you down.
    const last = sitting.current;
    if (last.seated !== pose.seated) {
      const isJump = last.seated === null || Math.hypot(pose.x - last.x, pose.z - last.z) > longestStride;
      last.changedAt = isJump ? -Infinity : now;
      last.seated = pose.seated;
    }
    [last.x, last.z] = [pose.x, pose.z];
    const settling = ease(Math.min(1, (now - sitting.current.changedAt) / sitSeconds));
    const drop = seatedDrop * (pose.seated ? settling : 1 - settling);
    const lean = Math.sin(settling * Math.PI) * 0.22;
    const { lift, rock } = stepMotion(pose.walked, pose.seated);
    figure.current.visible = pose.visible && rideCameraView(plan) !== "eyes";
    figure.current.position.set(pose.x, pose.y + lift - drop, pose.z);
    figure.current.rotation.set(lean, pose.heading, rock, "YXZ");
  });

  if (!walker) return null;
  return (
    <group ref={figure}>
      <GownedFigure highlighted={!isFollowedClose} color={walker.color} variant={walker.variant} />
    </group>
  );
}
