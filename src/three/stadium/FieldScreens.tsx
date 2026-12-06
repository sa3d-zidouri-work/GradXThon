// The twelve screens along the seating area (positions from data/seating-layout.json). Each
// shows the live screen feed on both faces, toward the field and toward the stands.
// Features 17 and 45. Owner: stream 5 (3D stadium and world).
"use client";

import type { Texture } from "three";
import type { SeatingLayoutFile } from "@/contracts/data-files";

interface FieldScreensProps {
  screens: SeatingLayoutFile["screens"];
  texture: Texture;
}

const frameDepth = 0.25;

export function FieldScreens({ screens, texture }: FieldScreensProps) {
  return (
    <group>
      {screens.map((screen) => {
        const [x, y, z] = screen.center;
        const bottom = y - screen.height / 2;
        const facesSouth = z < 0;
        return (
          <group key={screen.id} position={[x, 0, z]} rotation={[0, facesSouth ? 0 : Math.PI, 0]}>
            <mesh position={[0, bottom / 2, 0]} castShadow>
              <boxGeometry args={[0.25, bottom, 0.25]} />
              <meshStandardMaterial color="#3b4152" roughness={0.6} />
            </mesh>
            <mesh position={[0, y, 0]} castShadow>
              <boxGeometry args={[screen.width + 0.2, screen.height + 0.2, frameDepth]} />
              <meshStandardMaterial color="#151922" roughness={0.5} />
            </mesh>
            <mesh position={[0, y, frameDepth / 2 + 0.01]}>
              <planeGeometry args={[screen.width, screen.height]} />
              <meshBasicMaterial map={texture} toneMapped={false} />
            </mesh>
            <mesh position={[0, y, -frameDepth / 2 - 0.01]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[screen.width, screen.height]} />
              <meshBasicMaterial map={texture} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
