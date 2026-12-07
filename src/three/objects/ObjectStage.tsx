// The little stage every miniature stands on: a round plinth with a gold ring, a warm key
// light and a cool rim light, framed for a card or, larger, for a chapter. At night by
// default; in daylight, with a light stone plinth, when the page is in light mode.
// Features 33 and 40. Owner: stream 8 (chapters and card objects).
"use client";

import { Sparkles } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import type { DeviceTier, Vec3 } from "@/contracts/scene";
import { usePageTheme } from "@/three/world/use-page-theme";
import { ClayMaterial, GlowMaterial } from "./materials";
import { objectPalette } from "./palette";
import { CameraAim, CameraPushIn, Sway } from "./stage-motion";

/** card = the small object on a station card; hero = the stand-in for a missing chapter clip. */
export type StageVariant = "card" | "hero";

interface ObjectStageProps {
  variant: StageVariant;
  tier: Exclude<DeviceTier, "flat">;
  /** When false the stage draws one still frame and stops (off screen or reduced motion). */
  isAnimated: boolean;
  /** How long the hero camera takes to push in, in seconds. */
  heroSeconds?: number;
  children: ReactNode;
}

const modelCenter: Vec3 = [0, 0.75, 0];
const cardCamera: Vec3 = [0, 1.6, 4.6];
/** The hero frame aims below the model, so it sits high and leaves room for the caption. */
const heroTarget: Vec3 = [0, 0.35, 0];
const heroCameraFrom: Vec3 = [2.2, 0.6, 9];
const heroCameraTo: Vec3 = [0.5, 1.0, 4.3];

export function ObjectStage({
  variant,
  tier,
  isAnimated,
  heroSeconds = 5,
  children,
}: ObjectStageProps) {
  const isHero = variant === "hero";
  const pushesIn = isHero && isAnimated;
  const cameraStart = isHero ? (pushesIn ? heroCameraFrom : heroCameraTo) : cardCamera;
  const isDaylight = usePageTheme() === "light";

  return (
    <Canvas
      frameloop={isAnimated ? "always" : "demand"}
      dpr={tier === "full" ? [1, 2] : 1}
      gl={{ alpha: true, antialias: tier === "full", powerPreference: "low-power" }}
      camera={{ position: cameraStart, fov: isHero ? 34 : 30 }}
    >
      <StageLights isDaylight={isDaylight} />
      <Plinth isDaylight={isDaylight} />
      {isAnimated ? <Sway>{children}</Sway> : children}
      {pushesIn ? (
        <CameraPushIn
          from={heroCameraFrom}
          to={heroCameraTo}
          target={heroTarget}
          seconds={heroSeconds}
        />
      ) : (
        <CameraAim target={isHero ? heroTarget : modelCenter} />
      )}
      {isHero && tier === "full" && (
        <Sparkles
          count={40}
          scale={[6, 3, 3]}
          position={[0, 1.4, 0]}
          size={3}
          speed={0.3}
          color={objectPalette.gold}
        />
      )}
    </Canvas>
  );
}

function StageLights({ isDaylight }: { isDaylight: boolean }) {
  const [sky, ground, rim] = isDaylight
    ? [objectPalette.daySky, objectPalette.dayGround, objectPalette.dayRim]
    : [objectPalette.skyFill, objectPalette.night, objectPalette.coolRim];
  return (
    <>
      <hemisphereLight args={[sky, ground, isDaylight ? 1.9 : 1.5]} />
      <directionalLight position={[2.5, 4, 3]} intensity={2.2} color={objectPalette.keyLight} />
      <directionalLight position={[-3, 2.5, -3]} intensity={isDaylight ? 1.2 : 2} color={rim} />
    </>
  );
}

function Plinth({ isDaylight }: { isDaylight: boolean }) {
  return (
    <group>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[1.05, 1.12, 0.16, 48]} />
        <ClayMaterial color={isDaylight ? objectPalette.dayPlinth : objectPalette.nightRaised} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.99, 1.02, 64]} />
        <GlowMaterial color={objectPalette.gold} intensity={0.6} />
      </mesh>
    </group>
  );
}
