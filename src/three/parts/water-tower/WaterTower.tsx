// The KFUPM water tower, the campus landmark behind the stage, built from its lathe part
// (water-tower-shape) at its site (water-tower-site). The light rings glow at night and the
// aviation lamp stays red. Detailed 3D landmark parts (feature 16).
// Owner: landmark parts (src/three/parts).
"use client";

import { useWorldSettings } from "@/three/world/world-settings";
import type { Triple } from "../part-kit";
import { waterTowerShape } from "./water-tower-shape";
import { waterTowerSite } from "./water-tower-site";

/** Stands at its campus site unless another spot is given (the showroom uses the origin). */
export function WaterTower({ position = waterTowerSite.position }: { position?: Triple }) {
  const { lighting } = useWorldSettings();
  const part = waterTowerShape();
  return (
    <group position={position} rotation={[0, waterTowerSite.turn, 0]}>
      <mesh geometry={part.concrete} castShadow receiveShadow>
        <meshStandardMaterial
          color="#f2efe8"
          roughness={0.8}
          emissive="#9fc7ff"
          emissiveIntensity={lighting.night * 0.18}
        />
      </mesh>
      <mesh geometry={part.light}>
        <meshStandardMaterial
          color="#e8f4ff"
          emissive="#bfe1ff"
          emissiveIntensity={0.1 + lighting.night * 3}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={part.beacon}>
        <meshStandardMaterial
          color="#ff4a3d"
          emissive="#ff2a1f"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
