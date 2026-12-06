// The three materials every miniature is made of: matte clay, soft gold, and a glow that
// stays bright at night. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import type { Ref } from "react";
import type { MeshStandardMaterial } from "three";
import { glowIntensity, objectPalette } from "./palette";

export function ClayMaterial({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.8} metalness={0} />;
}

export function GoldMaterial() {
  return (
    <meshStandardMaterial
      color={objectPalette.gold}
      roughness={0.35}
      metalness={0.25}
      emissive={objectPalette.gold}
      emissiveIntensity={0.18}
    />
  );
}

interface GlowMaterialProps {
  color: string;
  intensity?: number;
  ref?: Ref<MeshStandardMaterial>;
}

export function GlowMaterial({ color, intensity = glowIntensity, ref }: GlowMaterialProps) {
  return (
    <meshStandardMaterial
      ref={ref}
      color={color}
      emissive={color}
      emissiveIntensity={intensity}
      toneMapped={false}
    />
  );
}
