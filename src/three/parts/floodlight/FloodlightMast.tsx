// One floodlight mast built from its part (floodlight-mast-shape): steel lattice, ladder and
// platform, with a lamp head aimed at a point on the field. The 24 lenses glow by `brightness`.
// Detailed 3D landmark parts (feature 17). Owner: landmark parts (src/three/parts).
"use client";

import type { Triple } from "../part-kit";
import { floodlightMastShape, mastSize } from "./floodlight-mast-shape";

interface FloodlightMastProps {
  position: Triple;
  /** The point the lamp head looks at. */
  aimAt: Triple;
  /** 0 = off (daytime), 1 = full ceremony-night brightness. */
  brightness: number;
}

export function FloodlightMast({ position, aimAt, brightness }: FloodlightMastProps) {
  const { mast, head } = floodlightMastShape();
  const headPosition: Triple = [position[0], mastSize.height, position[2]];
  return (
    <group>
      <group position={position}>
        <mesh geometry={mast.concrete} receiveShadow>
          <meshStandardMaterial color="#b9b2a4" roughness={0.95} />
        </mesh>
        <mesh geometry={mast.steel} castShadow>
          <meshStandardMaterial color="#aab1bd" roughness={0.45} metalness={0.6} />
        </mesh>
      </group>
      <group position={headPosition} ref={(group) => group?.lookAt(...aimAt)}>
        <mesh geometry={head.steel} castShadow>
          <meshStandardMaterial color="#596171" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh geometry={head.housing}>
          <meshStandardMaterial color="#2a2f3a" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh geometry={head.lens}>
          <meshStandardMaterial
            color="#fffaf0"
            emissive="#fff3d6"
            emissiveIntensity={0.05 + brightness * 5}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
