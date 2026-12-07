// One campus building raised from its footprint in data/campus.json and dressed in the shared
// KFUPM facade (facade-texture): window bays on every wall, lit windows at night, and a pale
// roof. The footprint arrives as a ground shape; walls rise `height` meters.
// Detailed 3D landmark parts (feature 16). Owner: landmark parts (src/three/parts).
"use client";

import type { Shape } from "three";
import { facadeTextures } from "./facade-texture";

interface CampusBuildingProps {
  shape: Shape;
  height: number;
  /** 0 by day, 1 at night: how much the windows glow. */
  nightGlow: number;
}

const layFlat: [number, number, number] = [-Math.PI / 2, 0, 0];

export function CampusBuilding({ shape, height, nightGlow }: CampusBuildingProps) {
  const { wall, glow, roof } = facadeTextures();
  return (
    <mesh rotation={layFlat} castShadow receiveShadow>
      <extrudeGeometry args={[shape, { depth: height, bevelEnabled: false }]} />
      <meshStandardMaterial attach="material-0" map={roof} roughness={0.9} />
      <meshStandardMaterial
        attach="material-1"
        map={wall}
        roughness={0.85}
        emissive="#ffffff"
        emissiveMap={glow}
        emissiveIntensity={0.05 + nightGlow * 0.9}
      />
    </mesh>
  );
}
