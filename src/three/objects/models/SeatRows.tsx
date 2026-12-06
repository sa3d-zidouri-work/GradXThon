// Station 9 (seating): three rows of chairs on tiers; your seat glows in your college's
// color under a bobbing gold pin. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh, MeshStandardMaterial } from "three";
import { ClayMaterial, GlowMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import { loopProgress, type ModelProps } from "./model-props";

const tierHeight = 0.12;
const rows = [0, 1, 2].map((row) => ({ row, top: tierHeight * (row + 1), z: 0.45 - row * 0.36 }));
const columns = [-0.64, -0.32, 0, 0.32, 0.64];
const yourSeat = { row: 1, x: 0 };

export function SeatRows({ accent }: ModelProps) {
  const pinRef = useRef<Group>(null);
  const pulseRef = useRef<Mesh>(null);
  const pulseGlowRef = useRef<MeshStandardMaterial>(null);
  const yourRow = rows[yourSeat.row];

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pinRef.current) pinRef.current.position.y = yourRow.top + 0.62 + Math.sin(time * 3) * 0.05;
    const pulse = loopProgress(time, 1.6);
    pulseRef.current?.scale.setScalar(1 + pulse * 1.4);
    if (pulseGlowRef.current) pulseGlowRef.current.opacity = 1 - pulse;
  });

  return (
    <group>
      {rows.map(({ row, top, z }) => (
        <group key={row}>
          <mesh position={[0, top / 2, z]}>
            <boxGeometry args={[1.7, top, 0.34]} />
            <ClayMaterial color={objectPalette.ink} />
          </mesh>
          {columns.map((x) => (
            <Chair
              key={x}
              position={[x, top, z]}
              color={row === yourSeat.row && x === yourSeat.x ? accent : objectPalette.white}
              isYours={row === yourSeat.row && x === yourSeat.x}
            />
          ))}
        </group>
      ))}
      <mesh
        ref={pulseRef}
        position={[yourSeat.x, yourRow.top + 0.01, yourRow.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.15, 0.18, 32]} />
        <meshStandardMaterial
          ref={pulseGlowRef}
          color={objectPalette.gold}
          emissive={objectPalette.gold}
          emissiveIntensity={2}
          toneMapped={false}
          transparent
          depthWrite={false}
        />
      </mesh>
      <group ref={pinRef} position={[yourSeat.x, yourRow.top + 0.62, yourRow.z]}>
        <mesh>
          <sphereGeometry args={[0.11, 24, 24]} />
          <GoldMaterial />
        </mesh>
        <mesh position={[0, -0.14, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.08, 0.2, 24]} />
          <GoldMaterial />
        </mesh>
      </group>
    </group>
  );
}

interface ChairProps {
  position: [number, number, number];
  color: string;
  isYours: boolean;
}

function Chair({ position, color, isYours }: ChairProps) {
  const surface = isYours ? (
    <GlowMaterial color={color} intensity={0.9} />
  ) : (
    <ClayMaterial color={color} />
  );
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.04, 0.08, 0.04]} />
        <ClayMaterial color={objectPalette.metal} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.22, 0.04, 0.2]} />
        {surface}
      </mesh>
      <mesh position={[0, 0.21, -0.09]}>
        <boxGeometry args={[0.22, 0.2, 0.035]} />
        {surface}
      </mesh>
    </group>
  );
}
