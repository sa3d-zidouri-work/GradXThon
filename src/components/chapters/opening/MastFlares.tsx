// A flare on each floodlight mast that flashes as its lights switch on, one mast after
// another, in the dark first seconds of the opening. Feature 34. Owner: stream 8.
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, type Sprite } from "three";
import { makeGlowTexture } from "@/components/moments/effects/glow-texture";
import { floodlightMasts, halfStraight } from "@/three/stadium/stadium-shape";
import { openingCues } from "./opening-script";

/** The far masts first, then the near ones, as seen from the opening's camera. */
const switchOnOrder: [number, number][] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

export function MastFlares({ secondsNow }: { secondsNow: () => number }) {
  const glow = useMemo(() => makeGlowTexture(), []);
  const flares = useRef<(Sprite | null)[]>([]);
  const { height, radius, angleDeg } = floodlightMasts;
  const angle = (angleDeg * Math.PI) / 180;
  const cornerX = halfStraight + radius * Math.cos(angle);
  const cornerZ = radius * Math.sin(angle);

  useEffect(() => () => glow.dispose(), [glow]);

  useFrame(() => {
    const seconds = secondsNow();
    openingCues.mastsOn.forEach((cue, index) => {
      const flare = flares.current[index];
      if (!flare) return;
      const since = seconds - cue;
      const flash = since < 0 ? 0 : Math.exp(-since * 3.5);
      flare.material.opacity = since < 0 ? 0 : Math.min(1, since * 14) * (0.5 + 0.5 * flash);
      flare.scale.setScalar(16 + 34 * flash);
    });
  });

  return (
    <group>
      {switchOnOrder.map(([signX, signZ], index) => (
        <sprite
          key={`${signX}${signZ}`}
          ref={(sprite) => {
            flares.current[index] = sprite;
          }}
          position={[signX * cornerX, height, signZ * cornerZ]}
        >
          <spriteMaterial
            map={glow}
            color="#fff4e0"
            transparent
            opacity={0}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  );
}
