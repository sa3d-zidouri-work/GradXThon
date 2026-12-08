// The graduate's walk to their chair, drawn on the 3D ground as a gold dashed line: in through
// their gate, to the start of the procession route, along the field to the chair's aisle, then
// to the chair. The same points as the 2D map's route (gateToSeatRoute).
// Requirement: seating route gate → procession start → seat. Feature 12. Owner: stream 5.
"use client";

import { Line } from "@react-three/drei";
import type { JourneyData } from "@/contracts/domain";
import { gateToSeatRoute } from "@/components/stadium/map-geometry";
import type { SeatSpot } from "./seat-layout";

/** Just above the grass and the track, so the line never flickers into them. */
const lineHeight = 0.12;

interface SeatRouteLineProps {
  data: JourneyData;
  gateId?: number;
  seat: SeatSpot;
}

export function SeatRouteLine({ data, gateId, seat }: SeatRouteLineProps) {
  const gate = data.seating.gates.find((candidate) => candidate.id === gateId);
  if (!gate) return null;
  const route = gateToSeatRoute(gate.position, data.procession.route[0], [seat.x, seat.z]);
  return (
    <Line
      points={route.map(([x, z]) => [x, lineHeight, z] as [number, number, number])}
      color="#f5c542"
      lineWidth={3}
      dashed
      dashSize={1.2}
      gapSize={0.8}
      toneMapped={false}
    />
  );
}
