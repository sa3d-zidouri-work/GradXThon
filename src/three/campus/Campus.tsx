// The miniature campus around the stadium: the ground, the roads with their street lamps and
// the buildings from data/campus.json (in the KFUPM facade part), and the water tower part. The
// stadium's own building is left to the Stadium model.
// Feature 16. Owner: stream 7 (campus, buses and exit); the building and tower parts: src/three/parts.
"use client";

import { useMemo } from "react";
import type { CampusFile } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { CampusBuilding } from "@/three/parts/building/CampusBuilding";
import { WaterTower } from "@/three/parts/water-tower/WaterTower";
import { useWorldSettings } from "@/three/world/world-settings";
import { groundShape, isInside, ribbonGeometry } from "./ground-geometry";
import { StreetLamps } from "./StreetLamps";

type Building = CampusFile["buildings"][number];
type Road = CampusFile["roads"][number];

const groundRotation: [number, number, number] = [-Math.PI / 2, 0, 0];

function RoadStrip({ road }: { road: Road }) {
  const geometry = useMemo(() => ribbonGeometry(road.path, road.width), [road]);
  return (
    <mesh geometry={geometry} position={[0, 0.03, 0]} receiveShadow>
      <meshStandardMaterial color="#3b404c" roughness={0.9} />
    </mesh>
  );
}

function BuildingBlock({ building, nightGlow }: { building: Building; nightGlow: number }) {
  const shape = useMemo(() => groundShape(building.footprint), [building]);
  return <CampusBuilding shape={shape} height={building.height} nightGlow={nightGlow} />;
}

export function Campus({ data }: { data: JourneyData }) {
  const { lighting } = useWorldSettings();
  // The frame's origin is the field center, so the building around it is the stadium itself.
  const buildings = data.campus.buildings.filter(
    (building) => building.footprint.length >= 3 && !isInside([0, 0], building.footprint),
  );
  const roads = data.campus.roads.filter((road) => road.path.length >= 2);
  return (
    <group>
      <mesh rotation={groundRotation} position={[0, -0.2, 0]} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color="#b5aa8c" roughness={1} />
      </mesh>
      {roads.map((road) => (
        <RoadStrip key={road.id} road={road} />
      ))}
      <StreetLamps roads={roads} />
      {buildings.map((building) => (
        <BuildingBlock key={building.id} building={building} nightGlow={lighting.night} />
      ))}
      <WaterTower />
    </group>
  );
}
