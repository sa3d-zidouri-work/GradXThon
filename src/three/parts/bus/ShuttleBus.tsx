// One campus shuttle built from its part (shuttle-bus-shape), painted in its bus line's color:
// the livery stripe, the roof band and the lit destination sign. Windows and lights glow at
// night. Detailed 3D landmark parts (feature 24). Owner: landmark parts (src/three/parts).
"use client";

import { shuttleBusShape } from "./shuttle-bus-shape";

interface ShuttleBusProps {
  /** The bus line's color. */
  lineColor: string;
  /** 0 by day, 1 at night. */
  nightGlow?: number;
}

export function ShuttleBus({ lineColor, nightGlow = 1 }: ShuttleBusProps) {
  const part = shuttleBusShape();
  return (
    <group>
      <mesh geometry={part.body} castShadow>
        <meshStandardMaterial color="#f3f1ec" roughness={0.35} metalness={0.15} />
      </mesh>
      <mesh geometry={part.glass}>
        <meshStandardMaterial
          color="#16202e"
          roughness={0.15}
          metalness={0.4}
          emissive="#ffcf86"
          emissiveIntensity={nightGlow * 0.3}
        />
      </mesh>
      <mesh geometry={part.door}>
        <meshStandardMaterial
          color="#3a4656"
          roughness={0.25}
          metalness={0.5}
          emissive="#ffcf86"
          emissiveIntensity={nightGlow * 0.12}
        />
      </mesh>
      <mesh geometry={part.livery}>
        <meshStandardMaterial color={lineColor} roughness={0.4} />
      </mesh>
      <mesh geometry={part.sign}>
        <meshStandardMaterial
          color={lineColor}
          emissive={lineColor}
          emissiveIntensity={0.4 + nightGlow * 1.6}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={part.tyre}>
        <meshStandardMaterial color="#1a1c20" roughness={0.9} />
      </mesh>
      <mesh geometry={part.rim}>
        <meshStandardMaterial color="#c9ced6" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh geometry={part.headlight}>
        <meshStandardMaterial
          color="#fff8e5"
          emissive="#fff6d5"
          emissiveIntensity={0.3 + nightGlow * 3}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={part.taillight}>
        <meshStandardMaterial
          color="#ff3b30"
          emissive="#ff2a1f"
          emissiveIntensity={0.3 + nightGlow * 2}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
