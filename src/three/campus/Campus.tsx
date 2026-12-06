// The small campus model around the stadium. PLACEHOLDER: buildings from data/campus.json
// as plain boxes on a ground plane. Owner: stream 7 (campus, buses and exit).
"use client";

import type { JourneyData } from "@/contracts/domain";

export function Campus({ data }: { data: JourneyData }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color="#d8cdb4" />
      </mesh>
      {data.campus.buildings.map((building) => {
        const xs = building.footprint.map((point) => point[0]);
        const zs = building.footprint.map((point) => point[1]);
        const width = Math.max(...xs) - Math.min(...xs);
        const depth = Math.max(...zs) - Math.min(...zs);
        const center: [number, number, number] = [
          Math.min(...xs) + width / 2,
          building.height / 2,
          Math.min(...zs) + depth / 2,
        ];
        return (
          <mesh key={building.id} position={center} castShadow>
            <boxGeometry args={[width, building.height, depth]} />
            <meshStandardMaterial color="#f1ede4" transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}
