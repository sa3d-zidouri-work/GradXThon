// Station 11 (after the ceremony): fireworks in gold and green bursting over a little
// stadium. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, DoubleSide, Vector2, type Group, type PointsMaterial } from "three";
import { ClayMaterial, GlowMaterial } from "../materials";
import { objectPalette } from "../palette";
import { loopProgress, type ModelProps } from "./model-props";

const sparksPerBurst = 64;
const burstSeconds = 2.6;
/** The stands' cross-section, from the field's edge up to the top row, turned into a bowl. */
const standsOutline = [
  [0.5, 0.02],
  [0.56, 0.05],
  [0.78, 0.26],
  [0.82, 0.26],
  [0.82, 0],
].map(([radius, y]) => new Vector2(radius, y));
/** Four floodlights on the stadium's rim, one at each corner. */
const floodlightAngles = [1, 3, 5, 7].map((eighth) => (eighth * Math.PI) / 4);

/** Evenly spread directions on a sphere (a Fibonacci sphere), one spark each. */
function sparkDirections(count: number): Float32Array {
  const directions = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    directions.set(
      [Math.cos(goldenAngle * index) * ring, y, Math.sin(goldenAngle * index) * ring],
      index * 3,
    );
  }
  return directions;
}

export function Fireworks({ accent }: ModelProps) {
  return (
    <group>
      <mesh>
        <latheGeometry args={[standsOutline, 48]} />
        <meshStandardMaterial color={objectPalette.stone} roughness={0.8} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 32]} />
        <ClayMaterial color={objectPalette.turf} />
      </mesh>
      {floodlightAngles.map((angle) => (
        <mesh key={angle} position={[Math.cos(angle) * 0.8, 0.36, Math.sin(angle) * 0.8]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <GlowMaterial color={objectPalette.warmLight} />
        </mesh>
      ))}
      <Burst position={[-0.4, 1.3, 0]} color={objectPalette.gold} offset={0} />
      <Burst position={[0.45, 1.6, -0.2]} color={accent} offset={0.9} />
      <Burst position={[0.05, 1.15, 0.3]} color={objectPalette.green} offset={1.7} />
    </group>
  );
}

interface BurstProps {
  position: [number, number, number];
  color: string;
  /** Seconds this burst is shifted, so the three never bloom together. */
  offset: number;
}

function Burst({ position, color, offset }: BurstProps) {
  const sparksRef = useRef<Group>(null);
  const glowRef = useRef<PointsMaterial>(null);
  const directions = useMemo(() => sparkDirections(sparksPerBurst), []);

  useFrame(({ clock }) => {
    const progress = loopProgress(clock.elapsedTime, burstSeconds, offset);
    const spread = 1 - (1 - progress) ** 3;
    if (sparksRef.current) {
      sparksRef.current.scale.setScalar(0.05 + spread * 0.5);
      sparksRef.current.position.y = position[1] - progress * progress * 0.2;
    }
    if (glowRef.current) glowRef.current.opacity = 1 - progress ** 1.5;
  });

  return (
    <group ref={sparksRef} position={position}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[directions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={glowRef}
          color={color}
          size={0.09}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
