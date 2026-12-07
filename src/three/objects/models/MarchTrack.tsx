// Station 10 (procession): a strip of running track with a lane in your college's color,
// and a graduation cap turning in the air above it. The organizers hand out no certificates
// at the ceremony; the march is the moment. Feature 40.
// Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { ClayMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import type { ModelProps } from "./model-props";

const capHeight = 0.9;

export function MarchTrack({ accent }: ModelProps) {
  const capRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    const cap = capRef.current;
    if (!cap) return;
    cap.rotation.y = clock.elapsedTime * 0.7;
    cap.position.y = capHeight + Math.sin(clock.elapsedTime * 1.6) * 0.08;
  });

  return (
    <group>
      <group position={[0, 0.04, 0.2]} rotation={[0, 0.35, 0]}>
        <mesh>
          <boxGeometry args={[1.5, 0.08, 0.5]} />
          <ClayMaterial color={objectPalette.track} />
        </mesh>
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[1.5, 0.01, 0.12]} />
          <ClayMaterial color={accent} />
        </mesh>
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
