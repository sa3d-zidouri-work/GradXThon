// The parking lots on the campus, each tinted on the asphalt in the color the organizers' map
// gives it (its bus line's color, see lot-colors), with the graduate's own lot filled and
// outlined in gold and gently pulsing. Features 16, 21.
// Owner: stream 7 (campus, buses and exit).
"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, type MeshStandardMaterial } from "three";
import type { JourneyData } from "@/contracts/domain";
import type { ParkingLot } from "@/components/exit/plan-types";
import { groundShape } from "./ground-geometry";
import { lotColorOf, lotColorsByLine } from "./lot-colors";

interface LotProps {
  lot: ParkingLot;
  /** The lot's color on the organizers' map. */
  tint: string;
  isYours: boolean;
}

const yourLotColor = "#f5c542";
/** Asphalt gray: the map's color is mixed into it, so lots read as paved ground, not water. */
const asphalt = "#55565a";
const tintShare = 0.55;

function Lot({ lot, tint, isYours }: LotProps) {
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
  const color = useMemo(
    () =>
      isYours
        ? yourLotColor
        : `#${new Color(asphalt).lerp(new Color(tint), tintShare).getHexString()}`,
    [isYours, tint],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial
          ref={material}
          color={color}
          emissive={color}
          emissiveIntensity={isYours ? 0.45 : 0.08}
          roughness={1}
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
  const colors = useMemo(() => lotColorsByLine(data), [data]);
  return (
    <group>
      {lots.map((lot) => (
        <Lot
          key={lot.id}
          lot={lot}
          tint={lotColorOf(colors, lot.id)}
          isYours={lot.id === yourLotId}
        />
      ))}
    </group>
  );
}
