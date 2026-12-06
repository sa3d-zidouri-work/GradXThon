// Station 6 (parking): a toy car in your college's color, parked in its bay beside a "P"
// sign, flashing its lights as it locks. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { MeshStandardMaterial } from "three";
import { ClayMaterial, GlowMaterial } from "../materials";
import { objectPalette } from "../palette";
import { loopProgress, type ModelProps } from "./model-props";

const wheelSpots = [-0.4, 0.4].flatMap((x) => [-0.3, 0.3].map((z) => [x, z] as const));
const lampSides = [-0.2, 0.2];

/** Two short flashes at the start of every 4-second loop, like a car locking. */
function isFlashing(progress: number): boolean {
  return progress < 0.06 || (progress > 0.12 && progress < 0.18);
}

export function ParkedCar({ accent }: ModelProps) {
  const lamps = useRef<MeshStandardMaterial[]>([]);
  useFrame(({ clock }) => {
    const brightness = isFlashing(loopProgress(clock.elapsedTime, 4)) ? 3.2 : 0.7;
    for (const lamp of lamps.current) lamp.emissiveIntensity = brightness;
  });
  const keepLamp = (lamp: MeshStandardMaterial | null) => {
    if (lamp && !lamps.current.includes(lamp)) lamps.current.push(lamp);
  };

  return (
    <group>
      {[-0.48, 0.48].map((z) => (
        <mesh key={z} position={[0.05, 0.004, z]}>
          <boxGeometry args={[1.45, 0.006, 0.035]} />
          <ClayMaterial color={objectPalette.white} />
        </mesh>
      ))}
      <group position={[0.1, 0, 0]}>
        <RoundedBox args={[1.25, 0.3, 0.62]} radius={0.1} position={[0, 0.3, 0]}>
          <ClayMaterial color={accent} />
        </RoundedBox>
        <RoundedBox args={[0.68, 0.26, 0.56]} radius={0.08} position={[-0.08, 0.55, 0]}>
          <ClayMaterial color={objectPalette.glass} />
        </RoundedBox>
        {wheelSpots.map(([x, z]) => (
          <mesh key={`${x}-${z}`} position={[x, 0.14, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 20]} />
            <ClayMaterial color={objectPalette.night} />
          </mesh>
        ))}
        {lampSides.map((z) => (
          <group key={z}>
            <mesh position={[0.625, 0.34, z]}>
              <boxGeometry args={[0.03, 0.06, 0.12]} />
              <GlowMaterial color={objectPalette.warmLight} ref={keepLamp} />
            </mesh>
            <mesh position={[-0.625, 0.34, z]}>
              <boxGeometry args={[0.03, 0.06, 0.12]} />
              <GlowMaterial color={objectPalette.brakeRed} ref={keepLamp} />
            </mesh>
          </group>
        ))}
      </group>
      <ParkingSign />
    </group>
  );
}

function ParkingSign() {
  return (
    <group position={[-0.62, 0, -0.68]}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.1, 8]} />
        <ClayMaterial color={objectPalette.metal} />
      </mesh>
      <RoundedBox args={[0.36, 0.36, 0.04]} radius={0.04} position={[0, 1.18, 0]}>
        <ClayMaterial color={objectPalette.signBlue} />
      </RoundedBox>
      <mesh position={[-0.05, 1.18, 0.03]}>
        <boxGeometry args={[0.05, 0.22, 0.02]} />
        <GlowMaterial color={objectPalette.white} intensity={1.2} />
      </mesh>
      <mesh position={[-0.03, 1.235, 0.03]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.055, 0.022, 8, 16, Math.PI]} />
        <GlowMaterial color={objectPalette.white} intensity={1.2} />
      </mesh>
    </group>
  );
}
