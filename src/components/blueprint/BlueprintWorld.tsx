// The blueprint drawing: one SVG of the campus and stadium in meters, drawn in the
// university's colors like the organizers' gates schematic. The camera (BlueprintHero) moves
// the "world" group; lines keep their screen width at any zoom, and labels keep their screen
// size through the --u variable (screen pixels per meter, inverted). On the dark theme the same
// drawing becomes a night plan: dark paper and lit lines. Feature 28.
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
        className="fill-[#e3b7a2] stroke-[#b98a74] dark:fill-[#5a3a2e] dark:stroke-[#7d5443]"
        style={thin}
      />
      <rect
        x={-field.length / 2}
        y={-field.width / 2}
        width={field.length}
        height={field.width}
        className="fill-[#cfe3d2] stroke-white dark:fill-[#1f3a2b] dark:stroke-white/50"
        strokeWidth={1.5}
        style={thin}
      />
      <path
        d={`M0 ${-field.width / 2}V${field.width / 2}`}
        className="stroke-white dark:stroke-white/50"
        style={thin}
      />
      <circle r={9.15} fill="none" className="stroke-white dark:stroke-white/50" style={thin} />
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
  const hasLine = focus.lineId !== null;
  return (
    <g ref={worldRef}>
      <Grid />
      <rect x={-3000} y={-3000} width={6000} height={6000} fill="url(#bp-grid)" />
      <g
        className="stroke-[#e9e2d2] dark:stroke-[#1f3236]"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shapes.roads.map((road) => (
          <path key={road.id} d={road.d} strokeWidth={road.width} />
        ))}
      </g>
      <g fill="none" className="stroke-line-strong" strokeDasharray="6 8" style={thin}>
        {shapes.roads.map((road) => (
          <path key={road.id} d={road.d} style={thin} />
        ))}
      </g>
      {shapes.lots.map((lot) => (
        <path
          key={lot.id}
          d={lot.d}
          style={thin}
          className={
            lot.id === focus.lotId
              ? "bp-pulse-fill fill-gold/40 stroke-gold"
              : "fill-[#dfe9ef] stroke-[#9db4c2] dark:fill-[#1a2c36] dark:stroke-[#4d6b7e]"
          }
          strokeWidth={lot.id === focus.lotId ? 2.5 : 1}
        />
      ))}
      {shapes.buildings.map((building) => (
        <g key={building.id}>
          <path
            d={building.d}
            transform="translate(3 4)"
            className="fill-ink/10 dark:fill-black/30"
          />
          <path
            d={building.d}
            className="fill-[#d7dcd6] stroke-brand/60 dark:fill-[#23302f]"
            style={thin}
          />
        </g>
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
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {shapes.lines.map((line) => (
          <path
            key={line.id}
            d={line.d}
            stroke={line.color}
            strokeWidth={line.id === focus.lineId ? 5 : 2.5}
            strokeOpacity={hasLine && line.id !== focus.lineId ? 0.2 : 0.85}
            style={thin}
          />
        ))}
      </g>
      {focus.showsMarch && (
        <path
          d={shapes.march}
          fill="none"
          className="bp-march stroke-[#6b4fa8] dark:stroke-[#a48ae0]"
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
          strokeWidth={3.5}
          strokeLinecap="round"
          style={thin}
        />
      ))}
      <BlueprintMarks shapes={shapes} focus={focus} />
    </g>
  );
}

export const BlueprintWorld = memo(BlueprintWorldDrawing);
