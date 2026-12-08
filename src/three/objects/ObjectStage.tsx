// The little stage every miniature stands on: a round plinth with a gold ring, a warm key light
// and a cool rim light, framed for a card or, larger, for a chapter. On a card in the light look
// the plinth is KFUPM beige stone; at night, and behind a chapter, it is night blue.
// Features 33 and 40. Owner: stream 8 (chapters and card objects).
"use client";

import { Sparkles } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import type { DeviceTier, Vec3 } from "@/contracts/scene";
import { useJourneyStore } from "@/state/journey-store";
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

/**
 * Every card miniature stands within the plinth's radius (1.12) and below the highest firework
 * (2.1). Aimed at this point from this spot, the camera keeps that whole space, sway included,
 * inside the square box with about 8% to spare, so all eleven models are framed alike and none
 * touches the box's edge.
 */
const cardTarget: Vec3 = [0, 0.82, 0];
const cardCamera: Vec3 = [0, 1.86, 5.6];
/** The hero frame aims below the model, so it sits high and leaves room for the caption. */
const heroTarget: Vec3 = [0, 0.35, 0];
const heroCameraFrom: Vec3 = [2.2, 0.6, 9];
const heroCameraTo: Vec3 = [0.5, 1.0, 4.3];
/** Size the drawing from the box's own layout size, so a moving or tilted box never crops it. */
const layoutSize = { offsetSize: true };
/**
 * A card box is small, so even a lite phone draws it at the screen's full sharpness with smooth
 * edges; only the large chapter stand-in is held to 1.5 pixels per point there.
 */
const sharpPixelRatio: [number, number] = [1, 2];
const liteHeroPixelRatio: [number, number] = [1, 1.5];

export function ObjectStage({
  variant,
  tier,
  isAnimated,
  heroSeconds = 5,
  children,
}: ObjectStageProps) {
  const isHero = variant === "hero";
  const isLight = useJourneyStore((state) => state.theme) === "light" && !isHero;
  const base = isLight ? objectPalette.stone : objectPalette.nightRaised;
  const pushesIn = isHero && isAnimated;
  const cameraStart = isHero ? (pushesIn ? heroCameraFrom : heroCameraTo) : cardCamera;

  return (
    <Canvas
      frameloop={isAnimated ? "always" : "demand"}
      dpr={isHero && tier === "lite" ? liteHeroPixelRatio : sharpPixelRatio}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      camera={{ position: cameraStart, fov: isHero ? 34 : 30 }}
      resize={layoutSize}
    >
      <StageLights ground={isLight ? objectPalette.paperShade : objectPalette.night} />
      <Plinth color={base} />
      {isAnimated ? <Sway>{children}</Sway> : children}
      {pushesIn ? (
        <CameraPushIn
          from={heroCameraFrom}
          to={heroCameraTo}
          target={heroTarget}
          seconds={heroSeconds}
        />
      ) : (
        <CameraAim target={isHero ? heroTarget : cardTarget} />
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

/** Sky fill from above, light bounced from the ground the plinth stands on, key and rim. */
function StageLights({ ground }: { ground: string }) {
  return (
    <>
      <hemisphereLight args={[objectPalette.skyFill, ground, 1.5]} />
      <directionalLight position={[2.5, 4, 3]} intensity={2.2} color={objectPalette.keyLight} />
      <directionalLight position={[-3, 2.5, -3]} intensity={2} color={objectPalette.coolRim} />
    </>
  );
}

function Plinth({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[1.05, 1.12, 0.16, 48]} />
        <ClayMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.99, 1.02, 64]} />
        <GlowMaterial color={objectPalette.gold} intensity={0.6} />
      </mesh>
    </group>
  );
}
