// The four floodlight masts at the corners. Their lamp panels glow at night, and on the full
// tier each mast also casts a real spotlight onto the field. Feature 17 (ceremony-night
// lighting). Owner: stream 5 (3D stadium and world).
"use client";

import { useMemo } from "react";
import { Object3D } from "three";
import { floodlightMasts, halfStraight } from "./stadium-shape";

interface FloodlightsProps {
  /** 0 = off (daytime), 1 = full ceremony-night brightness. */
  brightness: number;
  /** Real spotlights cost GPU time, so only the full tier asks for them. */
  castLight: boolean;
}

const corners: [number, number][] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

export function Floodlights({ brightness, castLight }: FloodlightsProps) {
  const fieldCenter = useMemo(() => new Object3D(), []);
  const { height, radius, angleDeg } = floodlightMasts;
  const angle = (angleDeg * Math.PI) / 180;
  const cornerX = halfStraight + radius * Math.cos(angle);
  const cornerZ = radius * Math.sin(angle);

  return (
    <group>
      <primitive object={fieldCenter} />
      {corners.map(([signX, signZ]) => {
        const x = signX * cornerX;
        const z = signZ * cornerZ;
        return (
          <group key={`${signX}${signZ}`}>
            <mesh position={[x, height / 2, z]} castShadow>
              <cylinderGeometry args={[0.35, 0.8, height, 8]} />
              <meshStandardMaterial color="#9ea4b0" roughness={0.6} metalness={0.4} />
            </mesh>
            <group position={[x, height, z]} ref={(head) => head?.lookAt(0, 0, 0)}>
              <mesh>
                <boxGeometry args={[6, 3.6, 0.5]} />
                <meshStandardMaterial color="#5b6170" roughness={0.5} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.3]}>
                <planeGeometry args={[5.4, 3]} />
                <meshStandardMaterial
                  color="#fffaf0"
                  emissive="#fff6e0"
                  emissiveIntensity={0.05 + brightness * 4}
                />
              </mesh>
            </group>
            {castLight && brightness > 0 && (
              <spotLight
                position={[x, height, z]}
                target={fieldCenter}
                intensity={brightness * 1.3}
                decay={0}
                angle={0.55}
                penumbra={0.7}
                color="#fff4e0"
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
