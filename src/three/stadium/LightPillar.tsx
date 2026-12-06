// The find-my-graduate light pillar: a soft gold beam rising from the graduate's chair with
// a pulsing ring at its foot, so family in the stands can spot them among 3,000 chairs.
// Feature 13. Owner: stream 5 (3D stadium and world).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, CanvasTexture, DoubleSide, type Group, type Mesh } from "three";

interface LightPillarProps {
  position: [number, number];
  color?: string;
  height?: number;
}

export function LightPillar({ position, color = "#f5c542", height = 60 }: LightPillarProps) {
  const fade = useMemo(() => makeFadeTexture(), []);
  const ring = useRef<Mesh>(null);
  const beam = useRef<Group>(null);

  useEffect(() => () => fade.dispose(), [fade]);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    const pulse = (time % 1.6) / 1.6;
    ring.current?.scale.setScalar(1 + pulse * 2.5);
    beam.current?.scale.set(1 + Math.sin(time * 3) * 0.08, 1, 1 + Math.sin(time * 3) * 0.08);
  });

  return (
    <group position={[position[0], 0, position[1]]}>
      <group ref={beam}>
        <mesh position={[0, height / 2, 0]}>
          <cylinderGeometry args={[0.9, 0.9, height, 24, 1, true]} />
          <meshBasicMaterial
            color={color}
            alphaMap={fade}
            transparent
            opacity={0.55}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, height / 2, 0]}>
          <cylinderGeometry args={[0.25, 0.25, height, 12, 1, true]} />
          <meshBasicMaterial
            color="#fff6d8"
            alphaMap={fade}
            transparent
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.7, 0.95, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Bright at the chair, fading out toward the sky (canvas top = top of the beam). */
function makeFadeTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#000000");
    gradient.addColorStop(1, "#ffffff");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return new CanvasTexture(canvas);
}
