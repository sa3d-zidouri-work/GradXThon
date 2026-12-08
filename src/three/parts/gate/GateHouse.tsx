// One stadium gate built from its part (gate-house-shape): stone pillars and lintel, canopy,
// turnstiles, open gate leaves and fence, with the lit band in the gate's color and the round
// number sign on both faces of the lintel. Detailed 3D landmark parts (features 11, 18).
// Owner: landmark parts (src/three/parts).
"use client";

import { useEffect, useMemo } from "react";
import { gateHouseShape, gateSize } from "./gate-house-shape";
import { makeGateSign } from "./gate-sign";

interface GateHouseProps {
  /** The gate number, shown on a round sign on both faces of the lintel. */
  gateNumber: number;
  /** Color of the lit band (gold for the graduate's own gate). */
  bandColor: string;
  /** How strongly the band glows (night and highlight together). */
  bandGlow: number;
  /** 0 by day, 1 at night: the pillar lamps. */
  nightGlow: number;
}

export function GateHouse({ gateNumber, bandColor, bandGlow, nightGlow }: GateHouseProps) {
  const part = gateHouseShape();
  const sign = useMemo(() => makeGateSign(gateNumber), [gateNumber]);
  useEffect(() => () => sign.dispose(), [sign]);
  return (
    <group>
      <mesh geometry={part.stone} castShadow receiveShadow>
        <meshStandardMaterial
          color="#e9e3d5"
          roughness={0.85}
          emissive="#ffd9a0"
          emissiveIntensity={nightGlow * 0.12}
        />
      </mesh>
      <mesh geometry={part.roof} castShadow>
        <meshStandardMaterial color="#f4f2ec" roughness={0.6} />
      </mesh>
      <mesh geometry={part.paving} receiveShadow>
        <meshStandardMaterial color="#8e8778" roughness={1} />
      </mesh>
      <mesh geometry={part.steel} castShadow>
        <meshStandardMaterial color="#3b4150" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh geometry={part.band}>
        <meshStandardMaterial
          color={bandColor}
          emissive={bandColor}
          emissiveIntensity={bandGlow}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={part.lamp}>
        <meshStandardMaterial
          color="#fff1cf"
          emissive="#ffd890"
          emissiveIntensity={0.1 + nightGlow * 3}
          toneMapped={false}
        />
      </mesh>
      {[1, -1].map((face) => (
        <mesh
          key={face}
          position={[0, gateSize.lintelY, face * gateSize.signFaceZ]}
          rotation={[0, face > 0 ? 0 : Math.PI, 0]}
        >
          <planeGeometry args={[gateSize.signDiameter, gateSize.signDiameter]} />
          <meshBasicMaterial map={sign} transparent toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
