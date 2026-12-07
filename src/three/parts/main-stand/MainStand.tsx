// The main stand on the south straight, built from its part (main-stand-shape): the open upper
// tier of seat rows with its aisles painted in concrete, the dark entry slots, the walls and
// the middle box, whose glass front glows at night.
// Feature 11 (and 17, night look). Owner: landmark parts (src/three/parts).
"use client";

import { useEffect, useMemo } from "react";
import { CanvasTexture, DoubleSide, SRGBColorSpace } from "three";
import { palette } from "@/three/stadium/stadium-shape";
import { aisleXs, mainStandShape, upperTier } from "./main-stand-shape";

interface MainStandProps {
  /** 0 by day, 1 at night: how bright the middle box's glass glows. */
  nightGlow: number;
}

export function MainStand({ nightGlow }: MainStandProps) {
  const part = mainStandShape();
  const rowsTexture = useMemo(() => makeAislesTexture(), []);
  useEffect(() => () => rowsTexture.dispose(), [rowsTexture]);
  return (
    <group>
      <mesh geometry={part.rows} receiveShadow>
        <meshStandardMaterial map={rowsTexture} roughness={0.85} flatShading side={DoubleSide} />
      </mesh>
      <mesh geometry={part.concrete} castShadow receiveShadow>
        <meshStandardMaterial color={palette.concrete} roughness={0.9} side={DoubleSide} />
      </mesh>
      <mesh geometry={part.opening}>
        <meshStandardMaterial color="#15171c" roughness={1} />
      </mesh>
      <mesh geometry={part.glass}>
        <meshStandardMaterial
          color="#30384f"
          emissive={palette.glassWarm}
          emissiveIntensity={0.1 + nightGlow * 0.5}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
    </group>
  );
}

/** Seat color along the rows, with a concrete stripe at every aisle (u runs east to west). */
function makeAislesTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 4;
  const context = canvas.getContext("2d");
  if (context) {
    const length = upperTier.halfLength * 2;
    context.fillStyle = palette.seat;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = palette.concrete;
    const aislePixels = (upperTier.aisleWidth / length) * canvas.width;
    for (const x of aisleXs()) {
      const u = (upperTier.halfLength - x) / length;
      context.fillRect(u * canvas.width - aislePixels / 2, 0, aislePixels, canvas.height);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
