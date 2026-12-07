// The four floodlight masts at the corners, each one the detailed mast part (lattice, ladder,
// platform and a 24-lamp head aimed at the field). The lamps glow at night, and on the full
// tier each mast also casts a real spotlight onto the field. Feature 17 (ceremony-night
// lighting). Owner: stream 5 (3D stadium and world); the mast part: src/three/parts.
"use client";

import { useMemo } from "react";
import { Object3D } from "three";
import { FloodlightMast } from "@/three/parts/floodlight/FloodlightMast";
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
            <FloodlightMast position={[x, 0, z]} aimAt={[0, 0, 0]} brightness={brightness} />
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
