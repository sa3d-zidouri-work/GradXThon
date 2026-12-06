// The ceremony stage at the west end: an eight-sided deck with a glowing lip, the backdrop
// with three LED screens, two lit pylons, the light truss and the lectern. It faces +x,
// toward the graduates. Position and size come from data/seating-layout.json.
// Features 11 and 17. Owner: stream 5 (3D stadium and world).
"use client";

import type { Texture } from "three";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { palette } from "./stadium-shape";

interface StageProps {
  stage: SeatingLayoutFile["stage"];
  screenTexture: Texture;
  /** 0 by day, 1 during the ceremony: how strongly the stage glows. */
  showLevel: number;
}

const deckHeight = 1.5;
const backdropHeight = 9;
const pylonHeight = 14;
const eighthTurn = Math.PI / 8;

export function Stage({ stage, screenTexture, showLevel }: StageProps) {
  const [centerX, centerZ] = stage.center;
  const backX = -stage.depth / 2 - 0.6;
  const halfWidth = stage.width / 2;

  return (
    <group position={[centerX, 0, centerZ]}>
      <group scale={[stage.depth / 2, 1, halfWidth]}>
        <mesh
          position={[0, deckHeight / 2, 0]}
          rotation={[0, eighthTurn, 0]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[1.08, 1.08, deckHeight, 8]} />
          <meshStandardMaterial color={palette.stageDeck} roughness={0.4} />
        </mesh>
        <mesh position={[0, deckHeight + 0.04, 0]} rotation={[0, eighthTurn, 0]}>
          <cylinderGeometry args={[1.1, 1.1, 0.08, 8]} />
          <meshStandardMaterial
            color={palette.stageGlow}
            emissive={palette.stageGlow}
            emissiveIntensity={0.2 + showLevel * 1.6}
          />
        </mesh>
      </group>

      <mesh position={[backX - 0.4, backdropHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.6, backdropHeight, stage.width * 0.9]} />
        <meshStandardMaterial color="#141a2c" roughness={0.6} />
      </mesh>
      <StageScreen
        x={backX}
        y={deckHeight + 4.2}
        z={0}
        width={12}
        texture={screenTexture}
        level={showLevel}
      />
      <StageScreen
        x={backX}
        y={deckHeight + 3.4}
        z={-11}
        width={7.5}
        texture={screenTexture}
        level={showLevel}
      />
      <StageScreen
        x={backX}
        y={deckHeight + 3.4}
        z={11}
        width={7.5}
        texture={screenTexture}
        level={showLevel}
      />

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[backX + 1, pylonHeight / 2, side * (halfWidth + 1.5)]}
          castShadow
        >
          <boxGeometry args={[2.4, pylonHeight, 2.4]} />
          <meshStandardMaterial
            color="#1f3c78"
            emissive="#2f7bff"
            emissiveIntensity={0.15 + showLevel * 1.4}
          />
        </mesh>
      ))}

      <mesh position={[backX + 2, pylonHeight - 1, 0]}>
        <boxGeometry args={[0.6, 0.6, stage.width + 3]} />
        <meshStandardMaterial color="#c9ccd6" metalness={0.7} roughness={0.3} />
      </mesh>

      <mesh position={[stage.depth / 2 - 3, deckHeight + 0.6, 0]} castShadow>
        <boxGeometry args={[0.8, 1.2, 1.4]} />
        <meshStandardMaterial color="#2a3a5e" roughness={0.5} />
      </mesh>
    </group>
  );
}

interface StageScreenProps {
  x: number;
  y: number;
  z: number;
  width: number;
  texture: Texture;
  level: number;
}

/** A 16:9 LED screen facing the field (+x). */
function StageScreen({ x, y, z, width, texture, level }: StageScreenProps) {
  return (
    <mesh position={[x, y, z]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[width, (width * 9) / 16]} />
      <meshBasicMaterial map={texture} toneMapped={false} color={screenTint(level)} />
    </mesh>
  );
}

/** Screens are dimmed by day and at full brightness during the show. */
function screenTint(level: number): string {
  const channel = Math.round(150 + level * 105)
    .toString(16)
    .padStart(2, "0");
  return `#${channel}${channel}${channel}`;
}
