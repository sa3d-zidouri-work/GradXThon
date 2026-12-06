// The stadium model. PLACEHOLDER: true-size boxes for the field, track, stage, stands and
// college seat blocks, read from data/seating-layout.json, so other streams can place
// things now. Owner: stream 5 (3D stadium and world) replaces it with the real model.
"use client";

import type { JourneyData } from "@/contracts/domain";

interface StadiumProps {
  data: JourneyData;
  /** College whose blocks glow (the graduate's own). */
  highlightCollegeCode?: string;
}

export function Stadium({ data, highlightCollegeCode }: StadiumProps) {
  const { field, stage, blocks } = data.seating;
  const colorOf = (code: string) =>
    data.colleges.find((college) => college.code === code)?.color ?? "#888888";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[field.length + 80, field.width + 50]} />
        <meshStandardMaterial color="#a3483a" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[field.length, field.width]} />
        <meshStandardMaterial color="#2f7d3b" />
      </mesh>
      <mesh position={[stage.center[0], 0.75, stage.center[1]]} castShadow>
        <boxGeometry args={[stage.depth, 1.5, stage.width]} />
        <meshStandardMaterial color="#e8e2d0" />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 6, side * (field.width / 2 + 34)]} castShadow>
          <boxGeometry args={[field.length + 60, 12, 14]} />
          <meshStandardMaterial color="#9aa3b5" />
        </mesh>
      ))}
      {blocks.map((block) => {
        const width = block.seatsPerRow * block.seatSpacing;
        const depth = block.rows * block.rowSpacing;
        const glow = block.collegeCode === highlightCollegeCode;
        return (
          <mesh
            key={block.id}
            position={[block.origin[0] + width / 2, 0.4, block.origin[1] + depth / 2]}
          >
            <boxGeometry args={[width, 0.8, depth]} />
            <meshStandardMaterial
              color={colorOf(block.collegeCode)}
              emissive={glow ? colorOf(block.collegeCode) : "#000000"}
              emissiveIntensity={glow ? 0.8 : 0}
            />
          </mesh>
        );
      })}
    </group>
  );
}
