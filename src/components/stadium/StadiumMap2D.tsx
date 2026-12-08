// The 2D stadium map for devices without 3D: stands, track, field, stage, every seat block in
// its college color, the gates and the walking route from your gate to your seat, with zoom
// and pan. Tap a block to see the view from it. Feature 9. Owner: stream 5.
"use client";

import type { JourneyData } from "@/contracts/domain";
import { useT } from "@/i18n/use-t";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import {
  halfStraight,
  palette,
  perimeterRadius,
  stands,
  standsBackRadius,
  track,
  trackOuterRadius,
} from "@/three/stadium/stadium-shape";
import { blockPoints, gateToSeatRoute, ovalPath, ringPath, stagePoints } from "./map-geometry";
import { MapZoomButtons } from "./MapZoomButtons";
import { useMapZoom } from "./use-map-zoom";

interface StadiumMap2DProps {
  data: JourneyData;
  collegeCode: string;
  mySeat: SeatSpot | null;
  gateId?: number;
  onBlockTap: (blockId: string) => void;
}

const reach = halfStraight + perimeterRadius + 4;
const home = {
  x: -reach,
  y: -perimeterRadius - 4,
  width: reach * 2,
  height: perimeterRadius * 2 + 8,
};

export function StadiumMap2D({ data, collegeCode, mySeat, gateId, onBlockTap }: StadiumMap2DProps) {
  const zoom = useMapZoom(home);
  const t = useT();
  const { field, stage, gates, blocks } = data.seating;
  const colorOf = (code: string) => data.colleges.find((college) => college.code === code)?.color;
  const myGate = gates.find((gate) => gate.id === gateId);
  const route =
    myGate && mySeat
      ? gateToSeatRoute(myGate.position, data.procession.route[0], [mySeat.x, mySeat.z])
      : [];

  return (
    <div className="relative min-h-0 flex-1">
      <svg
        viewBox={zoom.viewBox}
        className="h-full min-h-56 w-full touch-none select-none rounded-lg bg-[#2a2620]"
        role="img"
        aria-label={t("stadium.mapLabel")}
        {...zoom.handlers}
      >
        <path d={ovalPath(perimeterRadius)} fill="#3c3933" stroke="#c9ccd6" strokeWidth={0.4} />
        <path
          d={ringPath(standsBackRadius, perimeterRadius - 10)}
          fill={palette.bank}
          fillRule="evenodd"
        />
        <path
          d={ringPath(stands.frontRadius, standsBackRadius)}
          fill={palette.seat}
          fillRule="evenodd"
        />
        <text
          x={0}
          y={-stands.frontRadius - 5}
          fontSize={5}
          fill={palette.seatLetter}
          textAnchor="middle"
          fontWeight={900}
        >
          KFUPM
        </text>
        <path
          d={ringPath(track.innerRadius, trackOuterRadius)}
          fill={palette.trackRed}
          fillRule="evenodd"
        />
        <path d={ovalPath(track.innerRadius)} fill={palette.grass} />
        <rect
          x={-field.length / 2}
          y={-field.width / 2}
          width={field.length}
          height={field.width}
          fill="none"
          stroke="#ffffff55"
          strokeWidth={0.4}
        />
        <polygon points={stagePoints(stage)} fill={palette.stageGlow} />
        <text
          x={stage.center[0]}
          y={stage.center[1] + 1.5}
          fontSize={4}
          fill="#0b1020"
          textAnchor="middle"
          fontWeight={700}
        >
          {t("stadium.stage")}
        </text>
        {blocks.map((block) => (
          <polygon
            key={block.id}
            points={blockPoints(block)}
            fill={colorOf(block.collegeCode)}
            opacity={block.collegeCode === collegeCode ? 1 : 0.45}
            onClick={() => zoom.wasTap() && onBlockTap(block.id)}
            className="cursor-pointer"
          >
            <title>{block.id}</title>
          </polygon>
        ))}
        {route.length > 0 && (
          <polyline
            points={route.map(([x, z]) => `${x},${z}`).join(" ")}
            fill="none"
            stroke="#f5c542"
            strokeWidth={0.9}
            strokeDasharray="2.5 1.5"
            strokeLinejoin="round"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="8"
              to="0"
              dur="1s"
              repeatCount="indefinite"
            />
          </polyline>
        )}
        {gates.map((gate) => (
          <g key={gate.id} transform={`translate(${gate.position[0]} ${gate.position[1]})`}>
            <circle r={4} fill={gate.id === gateId ? "#f5c542" : "#3fae6a"} />
            <text y={1.6} fontSize={4.5} textAnchor="middle" fill="#0b1020" fontWeight={700}>
              {gate.id}
            </text>
          </g>
        ))}
        {mySeat && (
          <g transform={`translate(${mySeat.x} ${mySeat.z})`}>
            <circle r={1.2} fill="#f5c542" stroke="#0b1020" strokeWidth={0.3} />
            <circle r={1.2} fill="none" stroke="#f5c542" strokeWidth={0.5}>
              <animate attributeName="r" from="1.2" to="6" dur="1.6s" repeatCount="indefinite" />
              <animate
                attributeName="opacity"
                from="1"
                to="0"
                dur="1.6s"
                repeatCount="indefinite"
              />
            </circle>
          </g>
        )}
      </svg>
      <MapZoomButtons
        onZoomIn={zoom.zoomIn}
        onZoomOut={zoom.zoomOut}
        onReset={zoom.reset}
        onFindSeat={mySeat ? () => zoom.focusOn(mySeat.x, mySeat.z, 50) : undefined}
      />
    </div>
  );
}
