// The shared 3D canvas every station scene draws into: the camera rig (opening shot and
// smooth flights), the night sky and its lights, and quality set by the device tier.
// Features 17 and 28. Owner: stream 5 (3D stadium and world).
"use client";

import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import { CameraRig } from "./CameraRig";
import { MiniatureEffects } from "./MiniatureEffects";
import { SkyDome } from "./SkyDome";
import { ceremonyNight, WorldSettingsProvider, type WorldLighting } from "./world-settings";

interface WorldCanvasProps {
  /** The view the scene opens on. */
  shot: CameraShot;
  tier: DeviceTier;
  /** Optional: when set or changed, the camera flies to this view. */
  view?: CameraShot | null;
  /** Optional: how the moment looks; the ceremony night by default. */
  lighting?: WorldLighting;
  children: ReactNode;
}

const nightSky = { zenith: "#050a1c", horizon: "#1c2752", fog: "#121a38" };

export function WorldCanvas({
  shot,
  tier,
  view,
  lighting = ceremonyNight,
  children,
}: WorldCanvasProps) {
  const isFull = tier === "full";
  const isSeatView = Boolean(view?.id.startsWith("seat"));

  return (
    <Canvas
      dpr={isFull ? [1, 2] : [0.75, 1]}
      shadows={isFull}
      gl={{ antialias: !isFull, powerPreference: "high-performance" }}
      camera={{ position: shot.position, fov: shot.fov, near: 0.1, far: 6000 }}
    >
      <WorldSettingsProvider value={{ tier, lighting }}>
        <fog attach="fog" args={[nightSky.fog, 320, 1600]} />
        <SkyDome zenith={nightSky.zenith} horizon={nightSky.horizon} starLevel={lighting.night} />
        <hemisphereLight args={["#7d8fc9", "#1d1a2e", isFull ? 0.55 : 0.95]} />
        <directionalLight
          position={[90, 110, 70]}
          intensity={isFull ? 0.75 : 1.1}
          color="#ffe9c9"
          castShadow={isFull}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-130}
          shadow-camera-right={130}
          shadow-camera-top={130}
          shadow-camera-bottom={-130}
          shadow-camera-far={400}
          shadow-bias={-0.0004}
        />
        {children}
        <CameraRig shot={shot} view={view} />
        {isFull && <MiniatureEffects tiltShift={!isSeatView} />}
      </WorldSettingsProvider>
    </Canvas>
  );
}
