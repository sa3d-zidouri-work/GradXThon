// The parking lots on the campus in one parking blue, with the graduate's own lot filled
// and outlined in gold and gently pulsing. Features 16, 21.
// Owner: stream 7 (campus, buses and exit).
"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { MeshStandardMaterial } from "three";
import type { JourneyData } from "@/contracts/domain";
import type { ParkingLot } from "@/components/exit/plan-types";
import { groundShape } from "./ground-geometry";

interface LotProps {
  lot: ParkingLot;
  isYours: boolean;
}

/** The blue the organizers' plans draw parking in. */
const lotColor = "#4f86c6";
const yourLotColor = "#f5c542";

function Lot({ lot, isYours }: LotProps) {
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
  const color = isYours ? yourLotColor : lotColor;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial
          ref={material}
          color={color}
          emissive={color}
          emissiveIntensity={0.25}
        />
      </mesh>
      <Line
        points={outline}
        color={isYours ? yourLotColor : "#e8e4da"}
        lineWidth={isYours ? 3 : 1}
      />
    </group>
  );
}

interface ParkingLotsProps {
  data: JourneyData;
  yourLotId: string | null;
}

export function ParkingLots({ data, yourLotId }: ParkingLotsProps) {
  const lots = data.parking.lots.filter((lot) => lot.polygon.length >= 3);
  return (
    <group>
      {lots.map((lot) => (
        <Lot key={lot.id} lot={lot} isYours={lot.id === yourLotId} />
      ))}
    </group>
  );
}
