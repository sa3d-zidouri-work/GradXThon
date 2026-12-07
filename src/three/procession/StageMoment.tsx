// Your moment at the stage: a column of light over the crossing point flares while you pass
// it in the procession (the organizers hand out no certificates at the ceremony).
// Features 10 and 14 (view). Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, type MeshBasicMaterial } from "three";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { figureLook } from "@/three/figures/figure-look";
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

export function StageMoment({ plan, stage, paceSeconds }: StageMomentProps) {
  const glow = useRef<MeshBasicMaterial>(null);
  const crossing = plan.route.pointAt(plan.route.stageDistance);
  const deckHeight = createStageDeck(stage)(crossing.x, crossing.z);

  useFrame(() => {
    if (!glow.current) return;
    const secondsAway = Math.abs(useProcessionClock.getState().time - yourCrossingAt(plan)) / 1000;
    const flare = Math.max(0, 1 - secondsAway / (paceSeconds * 3));
    glow.current.opacity = 0.12 + 0.5 * flare;
  });

  return (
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
  );
}
