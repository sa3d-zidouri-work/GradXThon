// The campus at night as a living map: a deep navy ground with a faint survey grid, the
// roads of campus.json as dark lanes with a glowing line down the middle and warm street
// lamps along them, and every building as a dark block outlined in light with lit windows.
// The stadium's own building is left to the stadium model. Part of "the whole night, alive"
// (feature 16, night look). Owner: stream 4 (moments, sharing and offline).
"use client";

import { Grid } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { EdgesGeometry, ExtrudeGeometry, type Texture } from "three";
import type { JourneyData } from "@/contracts/domain";
import { groundShape, ribbonGeometry } from "@/three/campus/ground-geometry";
import { StreetLamps } from "@/three/campus/StreetLamps";
import { nightLook } from "./night-look";
import { isInsideOutline } from "./path-track";
import { makeWindowTexture } from "./window-texture";

type Road = JourneyData["campus"]["roads"][number];
type Building = JourneyData["campus"]["buildings"][number];

const flat: [number, number, number] = [-Math.PI / 2, 0, 0];

function GlowingRoad({ road }: { road: Road }) {
  const lane = useMemo(() => ribbonGeometry(road.path, road.width), [road]);
  const line = useMemo(() => ribbonGeometry(road.path, Math.max(road.width * 0.08, 0.8)), [road]);
  return (
    <group>
      <mesh geometry={lane} position={[0, 0.04, 0]}>
        <meshBasicMaterial color={nightLook.road} />
      </mesh>
      <mesh geometry={line} position={[0, 0.08, 0]}>
        <meshBasicMaterial color={nightLook.roadGlow} toneMapped={false} />
      </mesh>
    </group>
  );
}

function LitBuilding({ building, windows }: { building: Building; windows: Texture }) {
  const { body, edges } = useMemo(() => {
    const extruded = new ExtrudeGeometry(groundShape(building.footprint), {
      depth: building.height,
      bevelEnabled: false,
    });
    return { body: extruded, edges: new EdgesGeometry(extruded) };
  }, [building]);
  // An extruded shape draws its roof and floor with material 0 and its walls with material 1.
  return (
    <group rotation={flat}>
      <mesh geometry={body}>
        <meshBasicMaterial attach="material-0" color={nightLook.building} />
        <meshBasicMaterial attach="material-1" map={windows} toneMapped={false} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={nightLook.buildingEdge} transparent opacity={0.7} />
      </lineSegments>
    </group>
  );
}

export function NightCampus({ data }: { data: JourneyData }) {
  const windows = useMemo(() => makeWindowTexture(nightLook.windows, nightLook.building), []);
  useEffect(() => () => windows.dispose(), [windows]);
  const roads = data.campus.roads.filter((road) => road.path.length >= 2);
  // The frame's origin is the field center, so the building around it is the stadium itself.
  const buildings = data.campus.buildings.filter(
    (building) => building.footprint.length >= 3 && !isInsideOutline([0, 0], building.footprint),
  );
  return (
    <group>
      <mesh rotation={flat} position={[0, -0.3, 0]}>
        <planeGeometry args={[30000, 30000]} />
        <meshBasicMaterial color={nightLook.ground} />
      </mesh>
      <Grid
        position={[0, -0.05, 0]}
        infiniteGrid
        cellSize={25}
        sectionSize={125}
        cellThickness={0.6}
        sectionThickness={1}
        cellColor={nightLook.gridCell}
        sectionColor={nightLook.gridSection}
        fadeDistance={3200}
        fadeStrength={1.5}
        followCamera
      />
      {roads.map((road) => (
        <GlowingRoad key={road.id} road={road} />
      ))}
      <StreetLamps roads={roads} />
      {buildings.map((building) => (
        <LitBuilding key={building.id} building={building} windows={windows} />
      ))}
    </group>
  );
}
