// The shared 3D canvas every station scene draws into: the camera rig (opening shot and
// smooth flights), the living sky and its light, and quality set by the device tier.
// Features 17, 28 and 44. Owner: stream 5 (3D stadium and world).
"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import { isLifeSizeShot } from "./camera-shots";
import { CameraRig } from "./CameraRig";
import { stepDownTier } from "./device-tier";
import { KeyLight } from "./KeyLight";
import { MiniatureEffects } from "./MiniatureEffects";
import { SkyDome } from "./SkyDome";
import { useLivingLook } from "./use-living-look";
import { WorldSettingsProvider, type WorldLighting } from "./world-settings";

interface WorldCanvasProps {
  /** The view the scene opens on. */
  shot: CameraShot;
  tier: DeviceTier;
  /** Optional: when set or changed, the camera flies to this view. */
  view?: CameraShot | null;
  /** Optional: overrides the living clock's light levels (night, show, crowd). */
  lighting?: WorldLighting;
  /** Optional: holds the last frame, for example while the canvas fades away. */
  isPaused?: boolean;
  children: ReactNode;
}

export function WorldCanvas(props: WorldCanvasProps) {
  const { shot, tier, view, lighting, isPaused = false, children } = props;
  const look = useLivingLook();
  const levels = lighting ?? look.lighting;
  const isFull = tier === "full";
  const isLifeSize = isLifeSizeShot(view);

  return (
    <Canvas
      frameloop={isPaused ? "never" : "always"}
      dpr={isFull ? [1, 2] : [0.75, 1]}
      shadows={isFull}
      gl={{ antialias: !isFull, powerPreference: "high-performance" }}
      camera={{ position: shot.position, fov: shot.fov, near: 0.1, far: 6000 }}
    >
      <WorldSettingsProvider value={{ tier, lighting: levels }}>
        <fog attach="fog" args={[look.sky.fog, 320, 1600]} />
        <SkyDome zenith={look.sky.zenith} horizon={look.sky.horizon} starLevel={levels.night} />
        <hemisphereLight
          args={[look.sky.zenith, look.groundBounce, look.ambient * (isFull ? 1 : 1.5)]}
        />
        <hemisphereLight args={["#7d8fc9", "#1d1a2e", isFull ? 0.35 : 0.6]} />
        <KeyLight {...look.keyLight} castShadow={isFull} boost={isFull ? 1 : 1.3} />
        {children}
        <CameraRig shot={shot} view={view} />
        {isFull && <MiniatureEffects tiltShift={!isLifeSize} />}
        {isFull && <PerformanceMonitor onDecline={stepDownTier} />}
      </WorldSettingsProvider>
    </Canvas>
  );
}
