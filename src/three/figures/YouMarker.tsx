// The gold beacon over the graduate's own figure: a slowly turning arrow, a pulsing ring on
// the ground and a thin beam of light, so "you" can be found from far away.
// Feature 10 (yours highlighted). Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, type Group, type Mesh } from "three";
import { figureLook } from "./figure-look";

export function YouMarker() {
  const arrow = useRef<Group>(null);
  const ring = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const seconds = clock.getElapsedTime();
    if (arrow.current) {
      arrow.current.position.y = 2.6 + 0.15 * Math.sin(seconds * 2.5);
      arrow.current.rotation.y = seconds * 1.5;
    }
    if (ring.current) ring.current.scale.setScalar(1 + 0.25 * Math.sin(seconds * 3));
  });

  return (
    <group>
      <group ref={arrow}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.28, 0.5, 4]} />
          <meshStandardMaterial
            color={figureLook.highlight}
            emissive={figureLook.highlight}
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.45, 0.6, 32]} />
        <meshBasicMaterial color={figureLook.highlight} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 8, 0]}>
        <cylinderGeometry args={[0.08, 0.3, 16, 12, 1, true]} />
        <meshBasicMaterial
          color={figureLook.highlight}
          transparent
          opacity={0.25}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
