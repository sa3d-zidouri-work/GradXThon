// Station 8 (path to the gate): an open stadium gate with a gold band; lights run along the
// path and through the gate, showing the way in. Feature 40.
// Owner: stream 8 (chapters and card objects).
"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { MeshStandardMaterial } from "three";
import { ClayMaterial, GlowMaterial } from "../materials";
import { objectPalette } from "../palette";
import type { ModelProps } from "./model-props";

/** Path lights from the front of the plinth, through the gate, to the back. */
const pathLights = Array.from({ length: 7 }, (_, index) => 0.9 - index * 0.27);
const runnerSpeed = 3;

export function StadiumGate({ accent }: ModelProps) {
  const lights = useRef<MeshStandardMaterial[]>([]);
  useFrame(({ clock }) => {
    const runner = (clock.elapsedTime * runnerSpeed) % (pathLights.length + 2);
    lights.current.forEach((light, index) => {
      light.emissiveIntensity = 0.3 + 2.6 * Math.max(0, 1 - Math.abs(runner - index));
    });
  });

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox args={[0.28, 1.3, 0.32]} radius={0.04} position={[side * 0.58, 0.65, 0]}>
            <ClayMaterial color={objectPalette.stone} />
          </RoundedBox>
          <group position={[side * 0.44, 0.52, 0.02]} rotation={[0, side * 1.2, 0]}>
            <mesh position={[-side * 0.21, 0, 0]}>
              <boxGeometry args={[0.42, 1.0, 0.035]} />
              <ClayMaterial color={accent} />
            </mesh>
          </group>
          <mesh position={[side * 0.58, 1.62, 0]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <GlowMaterial color={objectPalette.warmLight} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.43, 0]}>
        <boxGeometry args={[1.44, 0.26, 0.36]} />
        <ClayMaterial color={objectPalette.stone} />
      </mesh>
      <mesh position={[0, 1.43, 0.185]}>
        <boxGeometry args={[1.2, 0.06, 0.01]} />
        <GlowMaterial color={objectPalette.gold} />
      </mesh>
      {pathLights.map((z, index) => (
        <mesh key={z} position={[0, 0.008, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 16]} />
          <GlowMaterial
            color={objectPalette.gold}
            ref={(light) => {
              if (light) lights.current[index] = light;
            }}
          />
        </mesh>
      ))}
    </group>
  );
}
