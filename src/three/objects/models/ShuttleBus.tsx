// Station 7 (buses): a lit shuttle bus idling at its stop, with a glowing gold line stripe.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { ClayMaterial, GlowMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import type { ModelProps } from "./model-props";

const wheelSpots = [-0.55, 0.55].flatMap((x) => [-0.31, 0.31].map((z) => [x, z] as const));
const windowPosts = [-0.6, -0.3, 0, 0.3, 0.6];

export function ShuttleBus({ accent }: ModelProps) {
  const bodyRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (bodyRef.current) bodyRef.current.position.y = Math.sin(clock.elapsedTime * 9) * 0.006;
  });

  return (
    <group position={[0, 0, 0.12]}>
      {wheelSpots.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.14, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 20]} />
          <ClayMaterial color={objectPalette.night} />
        </mesh>
      ))}
      <group ref={bodyRef}>
        <RoundedBox args={[1.7, 0.6, 0.62]} radius={0.1} position={[0, 0.45, 0]}>
          <ClayMaterial color={objectPalette.white} />
        </RoundedBox>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.66, 0.07, 0.635]} />
          <GlowMaterial color={objectPalette.gold} intensity={0.9} />
        </mesh>
        <mesh position={[-0.05, 0.58, 0]}>
          <boxGeometry args={[1.45, 0.2, 0.632]} />
          <GlowMaterial color={objectPalette.warmLight} intensity={0.55} />
        </mesh>
        {windowPosts.map((x) => (
          <mesh key={x} position={[x, 0.58, 0]}>
            <boxGeometry args={[0.03, 0.2, 0.636]} />
            <ClayMaterial color={objectPalette.ink} />
          </mesh>
        ))}
        <mesh position={[0.852, 0.56, 0]}>
          <boxGeometry args={[0.02, 0.28, 0.5]} />
          <ClayMaterial color={objectPalette.glass} />
        </mesh>
        <mesh position={[0, 0.77, 0]}>
          <boxGeometry args={[1.2, 0.03, 0.4]} />
          <ClayMaterial color={accent} />
        </mesh>
        {[-0.2, 0.2].map((z) => (
          <mesh key={z} position={[0.853, 0.3, z]}>
            <boxGeometry args={[0.02, 0.06, 0.1]} />
            <GlowMaterial color={objectPalette.warmLight} intensity={2.4} />
          </mesh>
        ))}
      </group>
      <group position={[-0.7, 0, -0.74]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.2, 8]} />
          <ClayMaterial color={objectPalette.metal} />
        </mesh>
        <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.03, 24]} />
          <GoldMaterial />
        </mesh>
      </group>
    </group>
  );
}
