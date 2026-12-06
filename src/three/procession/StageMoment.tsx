// Your moment on the stage: the presenter waits at the crossing point under a column of
// light that flares while you cross, and you walk on holding your certificate.
// Features 10 and 14 (view). Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, type MeshBasicMaterial } from "three";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { figureLook } from "@/three/figures/figure-look";
import { headingToward } from "@/three/figures/figure-pose";
import { GownedFigure } from "@/three/figures/GownedFigure";
import { yourCrossingAt } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan } from "./procession-plan";
import { createStageDeck } from "./stage-deck";

interface StageMomentProps {
  plan: ProcessionPlan;
  stage: SeatingLayoutFile["stage"];
  /** Seconds of stage pace; the light flares for a few graduates around yours. */
  paceSeconds: number;
}

/** How far the presenter stands from the crossing point, toward the stage center. */
const presenterSetBack = 1.2;

export function StageMoment({ plan, stage, paceSeconds }: StageMomentProps) {
  const glow = useRef<MeshBasicMaterial>(null);
  const crossing = plan.route.pointAt(plan.route.stageDistance);
  const toCenter = Math.hypot(stage.center[0] - crossing.x, stage.center[1] - crossing.z) || 1;
  const presenterX = crossing.x + ((stage.center[0] - crossing.x) / toCenter) * presenterSetBack;
  const presenterZ = crossing.z + ((stage.center[1] - crossing.z) / toCenter) * presenterSetBack;
  const deckHeight = createStageDeck(stage)(crossing.x, crossing.z);

  useFrame(() => {
    if (!glow.current) return;
    const secondsAway = Math.abs(useProcessionClock.getState().time - yourCrossingAt(plan)) / 1000;
    const flare = Math.max(0, 1 - secondsAway / (paceSeconds * 3));
    glow.current.opacity = 0.12 + 0.5 * flare;
  });

  return (
    <group>
      <GownedFigure
        position={[presenterX, createStageDeck(stage)(presenterX, presenterZ), presenterZ]}
        heading={headingToward(presenterX, presenterZ, crossing.x, crossing.z)}
        gownColor={figureLook.presenterGown}
        color={figureLook.highlight}
      />
      <mesh position={[crossing.x, deckHeight + 6, crossing.z]}>
        <cylinderGeometry args={[0.4, 1.4, 12, 24, 1, true]} />
        <meshBasicMaterial
          ref={glow}
          color={figureLook.highlight}
          transparent
          opacity={0.12}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
