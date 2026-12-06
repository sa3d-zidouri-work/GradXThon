// The covered main stand on the south straight: the building behind the bowl, its lit
// windows, the VIP box and the long roof on slim columns. Feature 11 (and 17, night look).
// Owner: stream 5 (3D stadium and world).
"use client";

import { mainStand, palette, standsBackRadius, standsTopHeight } from "./stadium-shape";

const buildingFront = standsBackRadius;
const buildingCenterZ = buildingFront + mainStand.buildingDepth / 2;
const roofFront = buildingFront - mainStand.roofOverhang;
const roofDepth = mainStand.roofOverhang + mainStand.buildingDepth;
const length = mainStand.halfLength * 2;
const columnHeight = mainStand.roofHeight - mainStand.buildingHeight;
const columnCenterY = mainStand.buildingHeight + columnHeight / 2;
const columnXs = Array.from(
  { length: 9 },
  (_, index) => -mainStand.halfLength + index * (length / 8),
);

interface MainStandProps {
  /** 0 by day, 1 at night: how bright the windows and roof lamps glow. */
  nightGlow: number;
}

export function MainStand({ nightGlow }: MainStandProps) {
  return (
    <group>
      <mesh position={[0, mainStand.buildingHeight / 2, buildingCenterZ]} castShadow receiveShadow>
        <boxGeometry args={[length + 6, mainStand.buildingHeight, mainStand.buildingDepth]} />
        <meshStandardMaterial color={palette.concrete} roughness={0.9} />
      </mesh>

      <mesh position={[0, standsTopHeight + 2.2, buildingFront - 0.05]}>
        <boxGeometry args={[length, 1.4, 0.1]} />
        <meshStandardMaterial
          color="#30384f"
          emissive={palette.glassWarm}
          emissiveIntensity={0.15 + nightGlow * 1.2}
        />
      </mesh>

      <mesh position={[0, standsTopHeight + 1.8, buildingFront - 2.2]} castShadow>
        <boxGeometry args={[mainStand.vipBoxHalfLength * 2, 3.6, 4.4]} />
        <meshStandardMaterial
          color="#3a4766"
          emissive={palette.glassWarm}
          emissiveIntensity={0.1 + nightGlow * 0.9}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      <mesh
        position={[0, mainStand.roofHeight, roofFront + roofDepth / 2]}
        rotation={[0.05, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[length + 8, 0.6, roofDepth]} />
        <meshStandardMaterial color={palette.roof} roughness={0.7} />
      </mesh>

      <mesh position={[0, mainStand.roofHeight - 0.45, roofFront + 0.6]}>
        <boxGeometry args={[length + 6, 0.2, 0.3]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fff3d6"
          emissiveIntensity={nightGlow * 2.5}
        />
      </mesh>

      {columnXs.map((x) => (
        <mesh key={x} position={[x, columnCenterY, buildingFront + 1]} castShadow>
          <cylinderGeometry args={[0.35, 0.45, columnHeight, 10]} />
          <meshStandardMaterial color={palette.roof} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
