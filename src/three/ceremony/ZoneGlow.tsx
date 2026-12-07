// The graduate's zone on the field as a breathing gold carpet with a bright outline, like the
// gold zone on the organizers' seating plan. Feature 9. Owner: stream 5 (3D stadium and world).
"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Shape, type MeshBasicMaterial } from "three";
import type { GroundPoint } from "@/contracts/data-files";

const gold = "#f2b93b";

export function ZoneGlow({ outlines }: { outlines: GroundPoint[][] }) {
  const material = useRef<MeshBasicMaterial>(null);
  const shapes = useMemo(
    () =>
      outlines.map((corners) => {
        // The ground plane is turned flat, so ground z becomes the shape's -y.
        const shape = new Shape();
        corners.forEach(([x, z], index) => (index ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
        return shape;
      }),
    [outlines],
  );
  useFrame(({ clock }) => {
    if (material.current)
      material.current.opacity = 0.32 + 0.14 * Math.sin(clock.elapsedTime * 2.2);
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.06} renderOrder={5}>
        <shapeGeometry args={[shapes]} />
        <meshBasicMaterial
          ref={material}
          color={gold}
          transparent
          opacity={0.4}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {outlines.map((corners, index) => (
        <Line
          key={index}
          points={[...corners, corners[0]].map(([x, z]) => [x, 0.12, z] as const)}
          color={gold}
          lineWidth={2}
        />
      ))}
    </group>
  );
}
