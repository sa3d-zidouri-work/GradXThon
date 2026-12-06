// The bus lines on the campus: a colored ribbon along each route, a pin at every stop and
// small buses driving back and forth. The graduate's own line glows; the others dim.
// Features 16, 24. Owner: stream 7 (campus, buses and exit).
"use client";

import { useMemo } from "react";
import type { JourneyData } from "@/contracts/domain";
import type { BusLine } from "@/components/exit/plan-types";
import { ribbonGeometry } from "./ground-geometry";
import { MapLabel } from "./MapLabel";
import { MovingBus } from "./MovingBus";

/** Enough buses to read as a busy line without crowding a phone. */
const mostBusesShownPerLine = 4;

interface RouteProps {
  line: BusLine;
  yourLotId: string | null;
  layer: number;
  isYours: boolean;
  isDimmed: boolean;
  busCount: number;
}

function BusRoute({ line, yourLotId, layer, isYours, isDimmed, busCount }: RouteProps) {
  const geometry = useMemo(() => ribbonGeometry(line.path, isYours ? 6 : 3.5), [line, isYours]);
  return (
    <group>
      <mesh geometry={geometry} position={[0, 0.12 + layer * 0.04, 0]}>
        <meshStandardMaterial
          color={line.color}
          emissive={line.color}
          emissiveIntensity={isYours ? 0.9 : 0.3}
          transparent
          opacity={isDimmed ? 0.35 : 0.95}
        />
      </mesh>
      {line.stops.map((stop) => (
        <group key={stop.id} position={[stop.position[0], 0, stop.position[1]]}>
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 6, 8]} />
            <meshStandardMaterial color="#e8e4da" />
          </mesh>
          <mesh position={[0, 6.5, 0]}>
            <sphereGeometry args={[isYours ? 2.4 : 1.6, 16, 12]} />
            <meshStandardMaterial
              color={line.color}
              emissive={line.color}
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      ))}
      {isYours &&
        line.stops
          // The lot's own label already marks a stop that serves your lot.
          .filter((stop) => !yourLotId || !stop.lotIds.includes(yourLotId))
          .map((stop) => (
            <MapLabel key={stop.id} at={stop.position} text={stop.name} height={12} isYours />
          ))}
      {line.path.length >= 2 &&
        Array.from({ length: busCount }, (_, index) => (
          <MovingBus key={index} path={line.path} color={line.color} phase={index / busCount} />
        ))}
    </group>
  );
}

interface BusLinesProps {
  data: JourneyData;
  yourLineId: string | null;
  yourLotId: string | null;
}

export function BusLines({ data, yourLineId, yourLotId }: BusLinesProps) {
  const lines = data.busLines.lines.filter((line) => line.path.length >= 2 || line.stops.length);
  const busCount = Math.min(
    mostBusesShownPerLine,
    Math.ceil(data.crowd.exit.vehicles / Math.max(lines.length, 1)),
  );
  return (
    <group>
      {lines.map((line, layer) => (
        <BusRoute
          key={line.id}
          line={line}
          yourLotId={yourLotId}
          layer={layer}
          isYours={line.id === yourLineId}
          isDimmed={yourLineId !== null && line.id !== yourLineId}
          busCount={busCount}
        />
      ))}
    </group>
  );
}
