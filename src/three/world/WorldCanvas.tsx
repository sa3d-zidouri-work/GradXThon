// The shared 3D canvas every station scene draws into: the camera rig (opening shot and
// smooth flights), the living sky and its light (daylight when the page is in light mode,
// unless the scene asks for its own lighting), and quality set by the device tier. It stops
// animating while scrolled off screen or covered by a full-screen show, and loads the full tier's effects only on that tier. To
// stay smooth it never draws more than 1.5 pixels per screen point, and when the frame rate
// drops it lowers the pixel ratio step by step before the full tier gives up its effects.
// Features 17, 28 and 44. Owner: stream 5 (3D stadium and world).
"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import { isLifeSizeShot } from "./camera-shots";
import { CameraRig } from "./CameraRig";
import { stepDownTier } from "./device-tier";
import { KeyLight } from "./KeyLight";
import { usePageCover } from "./page-cover-store";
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
  /** Optional: the camera drifts slowly around the overview while nobody touches it. */
  idleOrbit?: boolean;
  /**
   * Optional: a timed show (the opening). It stays sharp edge to edge (no tilt-shift), and if
   * the frame rate drops it only lowers the pixel ratio: changing tier mid-show recompiles
   * every shader and freezes the picture.
   */
  isShow?: boolean;
  /** Optional: this canvas fills the screen over the page; canvases under it stop drawing. */
  coversPage?: boolean;
  children: ReactNode;
}

// The effects library is only needed on the full tier, so lite phones never download it.
const MiniatureEffects = lazy(() =>
  import("./MiniatureEffects").then((module) => ({ default: module.MiniatureEffects })),
);

/**
 * Highest pixels per screen point, step by step as the frame rate drops: the full tier goes
 * 1.5, 1.25, 1, then hands over to the lite tier, which goes 1.5, then 1, so phone screens
 * stay sharp. It never drops below 1: fewer pixels than the screen look blocky.
 */
const pixelSteps = { full: [1.5, 1.25, 1], lite: [1.5, 1] };

export function WorldCanvas(props: WorldCanvasProps) {
  const {
    shot,
    tier,
    view,
    lighting,
    isPaused = false,
    idleOrbit,
    isShow = false,
    coversPage = false,
    children,
  } = props;
  const isLightPage = usePageTheme() === "light";
  const look = useLivingLook(isLightPage && !lighting);
  const levels = lighting ?? look.lighting;
  const isFull = tier === "full";
  const isLifeSize = isLifeSizeShot(view);
  const canvas = useRef<HTMLCanvasElement>(null);
  const isOnScreen = useOnScreen(canvas);
  const isCovered = usePageCover((state) => state.covers > 0) && !coversPage;

  useEffect(() => {
    if (!coversPage) return;
    const { cover, uncover } = usePageCover.getState();
    cover();
    return uncover;
  }, [coversPage]);
  const steps = isFull ? pixelSteps.full : pixelSteps.lite;
  const [step, setStep] = useState(0);
  const pixelRatio = steps[Math.min(step, steps.length - 1)];
  const slowDown = () => {
    if (step < steps.length - 1) setStep(step + 1);
    else if (isFull && !isShow) {
      setStep(0);
      stepDownTier();
    }
  };

  return (
    <Canvas
      ref={canvas}
      // Off screen it draws only when something changes (so the first frame, and its shader
      // compiling, happens before the graduate scrolls here), then idles.
      frameloop={isPaused || isCovered ? "never" : isOnScreen ? "always" : "demand"}
      dpr={[Math.min(1, pixelRatio), pixelRatio]}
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
        <CameraRig shot={shot} view={view} idleOrbit={idleOrbit} />
        {isFull && (
          <Suspense fallback={null}>
            <MiniatureEffects tiltShift={!isLifeSize && !isShow} night={levels.night} />
          </Suspense>
        )}
        <PerformanceMonitor onDecline={slowDown} />
      </WorldSettingsProvider>
    </Canvas>
  );
}
