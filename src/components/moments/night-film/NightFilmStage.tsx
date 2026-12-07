// The night film's picture: the same KFUPM blueprint as the station pages, filling the screen,
// with the graduate's route drawn over it in gold and their marker carrying their first name.
// The film calls `draw` every frame; React only redraws when the shot changes what the
// blueprint lights up. Part of "your night in a minute". Owner: stream 4 (moments).
"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import type { BlueprintFocus } from "@/components/blueprint/blueprint-focus";
import type { BlueprintShapes } from "@/components/blueprint/blueprint-shapes";
import { BlueprintWorld } from "@/components/blueprint/BlueprintWorld";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { drawFrame, type StageParts } from "./night-film-draw";
import type { NightShot } from "./night-script";
import type { NightFrame } from "./night-timeline";

export interface NightStageHandle {
  draw: (frame: NightFrame) => void;
}

interface NightFilmStageProps {
  ref: Ref<NightStageHandle>;
  shapes: BlueprintShapes;
  focus: BlueprintFocus;
  blocks: SeatingLayoutFile["blocks"];
  shots: NightShot[];
  walkerName: string;
}

/** A line width that stays the same on screen at any zoom. */
const onScreen = (pixels: number) => `calc(var(--u, 1) * ${pixels}px)`;

export function NightFilmStage(props: NightFilmStageProps) {
  const { ref, shapes, focus, blocks, shots, walkerName } = props;
  const view = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const mapSvg = useRef<SVGSVGElement>(null);
  const mapWorld = useRef<SVGGElement>(null);
  const routeSvg = useRef<SVGSVGElement>(null);
  const routeWorld = useRef<SVGGElement>(null);
  const walker = useRef<SVGGElement>(null);

  useImperativeHandle(ref, () => ({
    draw(frame) {
      const [box, lean, map, mapGroup] = [
        view.current,
        tilt.current,
        mapSvg.current,
        mapWorld.current,
      ];
      const [route, routeGroup, marker] = [routeSvg.current, routeWorld.current, walker.current];
      if (!box || !lean || !map || !mapGroup || !route || !routeGroup || !marker) return;
      const stage: StageParts = {
        view: box,
        tilt: lean,
        layers: [
          { svg: map, world: mapGroup },
          { svg: route, world: routeGroup },
        ],
        routes: [...routeGroup.querySelectorAll<SVGPathElement>("path[data-route]")],
        walker: marker,
      };
      drawFrame(stage, shots, frame);
    },
  }));

  const nameWidth = walkerName.length * 7.4 + 20;
  return (
    <div ref={view} className="bp-hero absolute inset-0 overflow-hidden bg-[#f3efe4]">
      <div ref={tilt} className="absolute -inset-[35%] origin-center will-change-transform">
        <svg ref={mapSvg} className="absolute inset-0 size-full" aria-hidden="true">
          <BlueprintWorld shapes={shapes} focus={focus} blocks={blocks} worldRef={mapWorld} />
        </svg>
        <svg ref={routeSvg} className="absolute inset-0 size-full" aria-hidden="true">
          <g ref={routeWorld} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {shots.map((shot) => [
              <path
                key={`${shot.stationId}-glow`}
                data-route
                className="stroke-gold/35"
                style={{ strokeWidth: onScreen(14) }}
              />,
              <path
                key={`${shot.stationId}-line`}
                data-route
                className="stroke-gold"
                style={{
                  strokeWidth: onScreen(5),
                  strokeDasharray: shot.rides ? `${onScreen(10)} ${onScreen(7)}` : undefined,
                }}
              />,
            ])}
            <g ref={walker}>
              <circle r={22} className="bp-ring fill-gold/40" />
              <circle r={9} className="fill-brand-deep stroke-gold" strokeWidth={4} />
              <g transform="translate(0 -30)">
                <rect
                  x={-nameWidth / 2}
                  y={-12}
                  width={nameWidth}
                  height={24}
                  rx={12}
                  className="fill-brand-deep"
                />
                <text y={5} textAnchor="middle" className="fill-white text-[13px] font-bold">
                  {walkerName}
                </text>
              </g>
            </g>
          </g>
        </svg>
      </div>
      <div aria-hidden="true" className="bp-vignette pointer-events-none absolute inset-0" />
    </div>
  );
}
