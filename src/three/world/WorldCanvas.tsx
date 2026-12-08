// The shared 3D canvas every station scene draws into: the camera rig (opening shot and
// smooth flights), the living sky and its light (daylight when the page is in light mode,
// unless the scene asks for its own lighting), and quality set by the device tier. It stops
// animating while scrolled off screen, loads the full tier's effects only on that tier, and on
// the lite tier lowers the pixel ratio if the frame rate still drops.
// Features 17, 28 and 44. Owner: stream 5 (3D stadium and world).
"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import { isLifeSizeShot } from "./camera-shots";
import { CameraRig } from "./CameraRig";
import { stepDownTier } from "./device-tier";
import { KeyLight } from "./KeyLight";
import { SkyDome } from "./SkyDome";
import { useLivingLook } from "./use-living-look";
import { useOnScreen } from "./use-on-screen";
import { usePageTheme } from "./use-page-theme";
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

// The effects library is only needed on the full tier, so lite phones never download it.
const MiniatureEffects = lazy(() =>
  import("./MiniatureEffects").then((module) => ({ default: module.MiniatureEffects })),
);

/**
 * The lite tier draws at up to 1.5 pixels per screen point, so phone screens stay sharp, and
 * at 1 when that runs slow. It never drops below 1: fewer pixels than the screen look blocky.
 */
const litePixelRatio: Record<"normal" | "struggling", [number, number] | number> = {
  normal: [1, 1.5],
  struggling: 1,
};

export function WorldCanvas(props: WorldCanvasProps) {
  const { shot, tier, view, lighting, isPaused = false, children } = props;
  const isLightPage = usePageTheme() === "light";
  const look = useLivingLook(isLightPage && !lighting);
  const levels = lighting ?? look.lighting;
  const isFull = tier === "full";
  const isLifeSize = isLifeSizeShot(view);
  const canvas = useRef<HTMLCanvasElement>(null);
  const isOnScreen = useOnScreen(canvas);
  const [isLiteStruggling, setIsLiteStruggling] = useState(false);
  const litePixelRatioNow = isLiteStruggling ? litePixelRatio.struggling : litePixelRatio.normal;

  return (
    <Canvas
      ref={canvas}
      // Off screen it draws only when something changes (so the first frame, and its shader
      // compiling, happens before the graduate scrolls here), then idles.
      frameloop={isPaused ? "never" : isOnScreen ? "always" : "demand"}
      dpr={isFull ? [1, 2] : litePixelRatioNow}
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
        {isFull && (
          <Suspense fallback={null}>
            <MiniatureEffects tiltShift={!isLifeSize} night={levels.night} />
          </Suspense>
        )}
        <PerformanceMonitor onDecline={isFull ? stepDownTier : () => setIsLiteStruggling(true)} />
      </WorldSettingsProvider>
    </Canvas>
  );
}
