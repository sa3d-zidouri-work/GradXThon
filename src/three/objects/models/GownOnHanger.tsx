// Station 3 (gown pickup): a graduation gown on a gold hanger, its stole in your college's
// color, swinging softly. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Vector2, type Group } from "three";
import { ClayMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import type { ModelProps } from "./model-props";

const hookHeight = 1.72;

/** The gown's outline from the shoulders down to the hem, turned around its middle. */
const gownOutline: [number, number][] = [
  [0.1, 1.42],
  [0.28, 1.36],
  [0.34, 1.12],
  [0.42, 0.62],
  [0.55, 0.12],
  [0.57, 0.06],
];

export function GownOnHanger({ accent }: ModelProps) {
  const swingRef = useRef<Group>(null);
  const outline = useMemo(() => gownOutline.map(([radius, y]) => new Vector2(radius, y)), []);
  useFrame(({ clock }) => {
    if (swingRef.current) swingRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.1) * 0.06;
  });

  return (
    <group ref={swingRef} position={[0, hookHeight, 0]}>
      <group position={[0, -hookHeight, 0]}>
        <mesh position={[0, hookHeight - 0.08, 0]} rotation={[0, 0, Math.PI * 0.3]}>
          <torusGeometry args={[0.09, 0.018, 8, 24, Math.PI * 1.4]} />
          <GoldMaterial />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.25, 1.52, 0]} rotation={[0, 0, side * 1.16]}>
            <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
            <GoldMaterial />
          </mesh>
        ))}
        <mesh>
          <latheGeometry args={[outline, 40]} />
          <ClayMaterial color={objectPalette.gown} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.42, 1.05, 0]} rotation={[0, 0, side * 0.45]}>
            <cylinderGeometry args={[0.08, 0.17, 0.72, 16]} />
            <ClayMaterial color={objectPalette.gown} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.12, 0.98, 0.36]} rotation={[-0.16, 0, 0]}>
            <boxGeometry args={[0.1, 0.84, 0.02]} />
            <ClayMaterial color={accent} />
          </mesh>
        ))}
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.565, 0.015, 8, 48]} />
          <GoldMaterial />
        </mesh>
      </group>
    </group>
  );
}
