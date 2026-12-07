// The blueprint drawing: one SVG of the campus and stadium in meters. Parking is blue, the
// stadium green, and what the station is about is gold. The camera (BlueprintHero) moves
// the "world" group; lines keep their screen width at any zoom, and labels keep their screen
// size through the --u variable (screen pixels per meter, inverted). Feature 28.
// Owner: stream 3 (app shell and cards).
import { memo, type Ref } from "react";
import { seatPosition } from "@/three/stadium/seat-layout";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { BlueprintMarks } from "./BlueprintMarks";
import type { BlueprintFocus } from "./blueprint-focus";
import type { BlueprintShapes } from "./blueprint-shapes";

interface BlueprintWorldProps {
  shapes: BlueprintShapes;
  focus: BlueprintFocus;
  blocks: SeatingLayoutFile["blocks"];
  worldRef: Ref<SVGGElement>;
}

const thin = { vectorEffect: "non-scaling-stroke" } as const;

function Grid() {
  return (
    <defs>
      <pattern id="bp-grid-fine" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M10 0H0V10" fill="none" className="stroke-brand/10 bp-hair" />
      </pattern>
      <pattern id="bp-grid" width="50" height="50" patternUnits="userSpaceOnUse">
        <rect width="50" height="50" fill="url(#bp-grid-fine)" />
        <path d="M50 0H0V50" fill="none" className="stroke-brand/20 bp-hair" />
      </pattern>
    </defs>
  );
}

function Stadium({ shapes, focus }: { shapes: BlueprintShapes; focus: BlueprintFocus }) {
  const { field, track, stage } = shapes;
  return (
    <g>
      <rect
        x={-track.width / 2}
        y={-track.height / 2}
        width={track.width}
        height={track.height}
        rx={track.radius}
        className="fill-[#e3b7a2] stroke-[#b98a74]"
        style={thin}
      />
      <rect
        x={-field.length / 2}
        y={-field.width / 2}
        width={field.length}
        height={field.width}
        className="fill-[#cfe3d2] stroke-white"
        strokeWidth={1.5}
        style={thin}
      />
      <path d={`M0 ${-field.width / 2}V${field.width / 2}`} className="stroke-white" style={thin} />
      <circle r={9.15} fill="none" className="stroke-white" style={thin} />
      <rect
        {...stage}
        rx={1.5}
        className={
          focus.showsStage ? "bp-pulse-fill fill-gold stroke-gold" : "fill-brand/60 stroke-brand"
        }
        style={thin}
      />
    </g>
  );
}

function Seats({ blocks, focus }: Pick<BlueprintWorldProps, "blocks" | "focus">) {
  const block = blocks.find((each) => each.id === focus.blockId);
  if (!block) return null;
  const seats = [];
  for (let row = 1; row <= block.rows; row += 1) {
    for (let number = 1; number <= block.seatsPerRow; number += 1) {
      const [x, y] = seatPosition(block, row, number);
      seats.push(<circle key={`${row}-${number}`} cx={x} cy={y} r={0.22} className="fill-brand" />);
    }
  }
  return <g className="bp-level-seat">{seats}</g>;
}

function BlueprintWorldDrawing({ shapes, focus, blocks, worldRef }: BlueprintWorldProps) {
  return (
    <g ref={worldRef}>
      <Grid />
      <rect x={-3000} y={-3000} width={6000} height={6000} fill="url(#bp-grid)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {shapes.roads.map((road) => (
          <path
            key={road.id}
            d={road.d}
            strokeWidth={road.width + 4}
            className="stroke-[#d6cebb]"
          />
        ))}
        {shapes.roads.map((road) => (
          <path key={road.id} d={road.d} strokeWidth={road.width} className="stroke-white" />
        ))}
      </g>
      {shapes.lots.map((lot) => (
        <path
          key={lot.id}
          d={lot.d}
          style={thin}
          strokeLinejoin="round"
          className={
            lot.id === focus.lotId
              ? "bp-pulse-fill fill-gold stroke-[#8a6410]"
              : "fill-[#7fa9d6] stroke-[#3f6f9f]"
          }
          strokeWidth={lot.id === focus.lotId ? 2.5 : 1.25}
        />
      ))}
      {shapes.buildings.map((building) => (
        <path
          key={building.id}
          d={building.d}
          style={thin}
          className={
            building.isStadium ? "fill-[#bfd6d3] stroke-brand" : "fill-[#e0dccf] stroke-[#aaa391]"
          }
          strokeWidth={building.isStadium ? 2 : 1}
        />
      ))}
      <Stadium shapes={shapes} focus={focus} />
      {shapes.blocks.map((block) => (
        <path
          key={block.id}
          d={block.d}
          fill={block.color}
          fillOpacity={block.id === focus.blockId ? 0.9 : 0.45}
          className={block.id === focus.blockId ? "stroke-gold" : "stroke-none"}
          strokeWidth={2}
          style={thin}
        />
      ))}
      <Seats blocks={blocks} focus={focus} />
      {shapes.lines
        .filter((line) => line.id === focus.lineId)
        .map((line) => (
          <path
            key={line.id}
            d={line.d}
            fill="none"
            stroke={line.color}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={thin}
          />
        ))}
      {focus.showsMarch && (
        <path
          d={shapes.march}
          fill="none"
          className="bp-march stroke-[#6b4fa8]"
          strokeWidth={4}
          style={thin}
        />
      )}
      {focus.paths.map((path, index) => (
        <path
          key={index}
          d={path.map(([x, y], at) => `${at === 0 ? "M" : "L"}${x} ${y}`).join("")}
          fill="none"
          className="bp-walk stroke-green"
          strokeWidth={4}
          strokeLinecap="round"
          style={thin}
        />
      ))}
      <BlueprintMarks shapes={shapes} focus={focus} />
    </g>
  );
}

export const BlueprintWorld = memo(BlueprintWorldDrawing);
