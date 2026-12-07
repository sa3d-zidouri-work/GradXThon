// The whole miniature world in one piece, for the 3D station map and the night film: the
// campus with its KFUPM buildings and water tower, every lot and bus line with moving
// shuttles, the stadium built from its parts, and on top what the station is about (your
// lot, your line, your walk and pins, your seat as a light pillar, the march route in gold).
// Every map in 3D (features 9, 16, 18, 20 to 24, 28). Owner: landmark parts (src/three/miniature).
"use client";

import { useEffect, useMemo } from "react";
import type { BlueprintFocus } from "@/components/blueprint/blueprint-focus";
import type { JourneyData } from "@/contracts/domain";
import { BusLines } from "@/three/campus/BusLines";
import { Campus } from "@/three/campus/Campus";
import { ribbonGeometry } from "@/three/campus/ground-geometry";
import { ParkingLots } from "@/three/campus/ParkingLots";
import { WalkPaths } from "@/three/campus/WalkPaths";
import { LightPillar } from "@/three/stadium/LightPillar";
import { Stadium } from "@/three/stadium/Stadium";

interface MiniatureWorldProps {
  data: JourneyData;
  /** What to light up; null shows the world alone. */
  focus: BlueprintFocus | null;
  collegeCode?: string;
}

const noFills = new Map<string, number | null>();

function MarchRoute({ data }: { data: JourneyData }) {
  const geometry = useMemo(() => ribbonGeometry(data.procession.route, 1.6), [data]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={[0, 0.25, 0]}>
      <meshStandardMaterial
        color="#f5c542"
        emissive="#f5c542"
        emissiveIntensity={1.4}
        toneMapped={false}
      />
    </mesh>
  );
}

export function MiniatureWorld({ data, focus, collegeCode }: MiniatureWorldProps) {
  return (
    <group>
      <Campus data={data} />
      <ParkingLots data={data} yourLotId={focus?.lotId ?? null} fills={noFills} />
      <BusLines data={data} yourLineId={focus?.lineId ?? null} />
      <WalkPaths paths={focus?.paths ?? []} pins={focus?.pins ?? []} />
      <Stadium data={data} highlightCollegeCode={collegeCode} />
      {focus?.seat && <LightPillar position={focus.seat} height={30} />}
      {focus?.showsMarch && <MarchRoute data={data} />}
    </group>
  );
}
