// Station 1 (graduation status): the graduates' list on a stand, one line glowing (yours),
// with a gold seal and a check mark. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { MeshStandardMaterial } from "three";
import { ClayMaterial, GlowMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import type { ModelProps } from "./model-props";

const lineWidths = [0.8, 0.65, 0.75, 0.85, 0.6, 0.7];
const yourLine = 3;

export function GraduateList({ accent }: ModelProps) {
  const glowRef = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (glowRef.current) {
      glowRef.current.emissiveIntensity = 1.6 + Math.sin(clock.elapsedTime * 2.4) * 0.9;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.06, -0.12]}>
        <boxGeometry args={[1.1, 0.12, 0.4]} />
        <ClayMaterial color={objectPalette.ink} />
      </mesh>
      <group position={[0, 0.85, -0.05]} rotation={[-0.16, 0, 0]}>
        <RoundedBox args={[1.15, 1.5, 0.05]} radius={0.02}>
          <ClayMaterial color={objectPalette.paper} />
        </RoundedBox>
        <mesh position={[0, 0.55, 0.03]}>
          <boxGeometry args={[0.6, 0.08, 0.01]} />
          <ClayMaterial color={accent} />
        </mesh>
        {lineWidths.map((width, index) => (
          <mesh key={index} position={[(0.85 - width) / 2, 0.35 - index * 0.15, 0.03]}>
            <boxGeometry args={[width, index === yourLine ? 0.07 : 0.04, 0.01]} />
            {index === yourLine ? (
              <GlowMaterial ref={glowRef} color={objectPalette.gold} />
            ) : (
              <ClayMaterial color={objectPalette.ink} />
            )}
          </mesh>
        ))}
        <group position={[0.36, -0.55, 0.06]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 32]} />
            <GoldMaterial />
          </mesh>
          <CheckMark />
        </group>
      </group>
    </group>
  );
}

function CheckMark() {
  return (
    <group position={[0, 0, 0.035]}>
      <mesh position={[-0.05, -0.03, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.09, 0.03, 0.02]} />
        <ClayMaterial color={objectPalette.night} />
      </mesh>
      <mesh position={[0.035, 0.005, 0]} rotation={[0, 0, 0.87]}>
        <boxGeometry args={[0.18, 0.03, 0.02]} />
        <ClayMaterial color={objectPalette.night} />
      </mesh>
    </group>
  );
}
