// Station 10 (certificate): a rolled diploma tied with a ribbon in your college's color, and
// a graduation cap turning in the air above it. Feature 40.
// Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { ClayMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import type { ModelProps } from "./model-props";

const capHeight = 0.9;

export function Diploma({ accent }: ModelProps) {
  const capRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    const cap = capRef.current;
    if (!cap) return;
    cap.rotation.y = clock.elapsedTime * 0.7;
    cap.position.y = capHeight + Math.sin(clock.elapsedTime * 1.6) * 0.08;
  });

  return (
    <group>
      <group position={[0.05, 0.14, 0.3]} rotation={[0, 0.35, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 1.15, 24]} />
          <ClayMaterial color={objectPalette.paper} />
        </mesh>
        {[-0.575, 0.575].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.135, 0.135, 0.02, 24]} />
            <ClayMaterial color={objectPalette.paperShade} />
          </mesh>
        ))}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.135, 0.03, 12, 32]} />
          <ClayMaterial color={accent} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.05, -0.16, 0.12]} rotation={[0.3, 0, side * 0.35]}>
            <boxGeometry args={[0.06, 0.22, 0.012]} />
            <ClayMaterial color={accent} />
          </mesh>
        ))}
      </group>
      <group ref={capRef} position={[-0.05, capHeight, 0]} scale={1.3}>
        <GraduationCap />
      </group>
    </group>
  );
}

function GraduationCap() {
  return (
    <group rotation={[0.15, 0, 0.08]}>
      <mesh>
        <boxGeometry args={[0.8, 0.035, 0.8]} />
        <ClayMaterial color={objectPalette.gown} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.27, 0.29, 0.2, 24]} />
        <ClayMaterial color={objectPalette.gown} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <GoldMaterial />
      </mesh>
      <mesh position={[0.2, 0.025, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
        <GoldMaterial />
      </mesh>
      <mesh position={[0.4, -0.1, 0]}>
        <cylinderGeometry args={[0.012, 0.04, 0.24, 8]} />
        <GoldMaterial />
      </mesh>
    </group>
  );
}
