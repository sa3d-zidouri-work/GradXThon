// The parking lots on the campus, colored by how full they are at the moment shown, with
// the graduate's own lot outlined in gold and gently pulsing. Features 16, 21.
// Owner: stream 7 (campus, buses and exit).
"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { MeshStandardMaterial } from "three";
import type { JourneyData } from "@/contracts/domain";
import { fillColor } from "@/components/exit/fill-color";
import type { ParkingLot } from "@/components/exit/plan-types";
import { centerOf, groundShape } from "./ground-geometry";
import { MapLabel } from "./MapLabel";

interface LotProps {
  lot: ParkingLot;
  share: number | null | undefined;
  isYours: boolean;
}

function Lot({ lot, share, isYours }: LotProps) {
  const shape = useMemo(() => groundShape(lot.polygon), [lot]);
  const outline = useMemo(
    () => [...lot.polygon, lot.polygon[0]].map(([x, z]) => [x, 0.3, z] as [number, number, number]),
    [lot],
  );
  const material = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (isYours && material.current) {
      material.current.emissiveIntensity = 0.45 + 0.3 * Math.sin(clock.elapsedTime * 3);
    }
  });
  const color = fillColor(share);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial
          ref={material}
          color={color}
          emissive={isYours ? "#f5c542" : color}
          emissiveIntensity={0.25}
        />
      </mesh>
      <Line points={outline} color={isYours ? "#f5c542" : "#e8e4da"} lineWidth={isYours ? 3 : 1} />
      <MapLabel at={centerOf(lot.polygon)} text={isYours ? lot.name : lot.id} isYours={isYours} />
    </group>
  );
}

interface ParkingLotsProps {
  data: JourneyData;
  yourLotId: string | null;
  fills: Map<string, number | null>;
}

export function ParkingLots({ data, yourLotId, fills }: ParkingLotsProps) {
  const lots = data.parking.lots.filter((lot) => lot.polygon.length >= 3);
  return (
    <group>
      {lots.map((lot) => (
        <Lot key={lot.id} lot={lot} share={fills.get(lot.id)} isYours={lot.id === yourLotId} />
      ))}
    </group>
  );
}
