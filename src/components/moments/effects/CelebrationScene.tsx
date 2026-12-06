// The see-through 3D layer over the page where a celebration plays: confetti, the cap toss
// and the fireworks, sized by the effect budget. Features 8 and 19.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { Canvas } from "@react-three/fiber";
import type { DeviceTier } from "@/contracts/scene";
import type { EffectBudget } from "../celebration-plan";
import { CapToss } from "./CapToss";
import { Confetti } from "./Confetti";
import { Fireworks } from "./Fireworks";

interface CelebrationSceneProps {
  budget: EffectBudget;
  tier: DeviceTier;
  seed: number;
  colors: string[];
}

export function CelebrationScene({ budget, tier, seed, colors }: CelebrationSceneProps) {
  return (
    <Canvas
      dpr={tier === "full" ? [1, 2] : 1}
      gl={{ alpha: true, antialias: tier === "full" }}
      camera={{ position: [0, 0, 30], fov: 50 }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[6, 12, 14]} intensity={2.2} color="#fff3d6" />
      {budget.confetti > 0 && <Confetti count={budget.confetti} seed={seed} colors={colors} />}
      {budget.caps > 0 && <CapToss count={budget.caps} seed={seed} tasselColors={colors} />}
      {budget.fireworks > 0 && <Fireworks shells={budget.fireworks} seed={seed} colors={colors} />}
    </Canvas>
  );
}
