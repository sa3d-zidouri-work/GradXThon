// The blueprint's marks that keep their screen size at any zoom: parking and building labels,
// the gates, the CAD dimension lines and the pins of the station on screen. Each level of
// detail fades in as the camera comes close enough to read it. Feature 28.
// Owner: stream 3 (app shell and cards).
import type { CSSProperties, ReactNode } from "react";
import type { GroundPoint } from "@/contracts/data-files";
import type { BlueprintFocus } from "./blueprint-focus";
import type { BlueprintShapes, Dimension } from "./blueprint-shapes";

/** A mark drawn in screen pixels, placed at a ground point. */
function Mark({
  at,
  children,
  className,
}: {
  at: GroundPoint;
  children: ReactNode;
  className?: string;
}) {
  const style: CSSProperties = { transform: `translate(${at[0]}px, ${at[1]}px) scale(var(--u))` };
  return (
    <g style={style} className={className}>
      {children}
    </g>
  );
}

/** A rounded label; text-anchor middle keeps Arabic centered on its point. */
function Chip({ text, tone }: { text: string; tone: "brand" | "lot" | "gold" }) {
  const width = text.length * 6.4 + 16;
  const fill = {
    brand: "fill-card stroke-brand",
    lot: "fill-card stroke-[#5b7f99] dark:stroke-[#7fa3bd]",
    gold: "fill-gold stroke-gold",
  }[tone];
  const ink = {
    brand: "fill-brand",
    lot: "fill-[#2f5670] dark:fill-[#a9c6da]",
    gold: "fill-ink dark:fill-on-brand",
  }[tone];
  return (
    <>
      <rect
        x={-width / 2}
        y={-11}
        width={width}
        height={22}
        rx={6}
        className={fill}
        strokeWidth={1}
      />
      <text y={4} textAnchor="middle" className={`${ink} text-[11px] font-semibold`}>
        {text}
      </text>
    </>
  );
}

function DimensionLine({ dimension }: { dimension: Dimension }) {
  const [x1, y1] = dimension.from;
  const [x2, y2] = dimension.to;
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  // The dimension line runs beside the measured edge, offset along its normal.
  const nx = (-(y2 - y1) / length) * dimension.offset;
  const ny = ((x2 - x1) / length) * dimension.offset;
  const a: GroundPoint = [x1 + nx, y1 + ny];
  const b: GroundPoint = [x2 + nx, y2 + ny];
  const thin = { vectorEffect: "non-scaling-stroke" } as const;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g className="bp-level-stadium">
      <path
        d={`M${x1} ${y1}L${a[0]} ${a[1]}M${x2} ${y2}L${b[0]} ${b[1]}`}
        className="stroke-brand/40"
        style={thin}
      />
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} className="stroke-brand" style={thin} />
      {[a, b].map((end, index) => (
        <Mark key={index} at={end}>
          <path
            d="M-4 4L4 -4"
            className="stroke-brand"
            strokeWidth={1.5}
            transform={`rotate(${angle})`}
          />
        </Mark>
      ))}
      <Mark at={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]}>
        <rect x={-26} y={-9} width={52} height={18} rx={3} className="fill-page" />
        <text
          y={4}
          textAnchor="middle"
          className="fill-brand font-mono text-[10.5px] font-semibold"
        >
          {dimension.label}
        </text>
      </Mark>
    </g>
  );
}

function Pin({ at, name }: { at: GroundPoint; name: string }) {
  return (
    <Mark at={at}>
      <circle r={16} className="bp-ring fill-gold/30" />
      <circle r={6} className="fill-gold stroke-card" strokeWidth={2.5} />
      <g transform="translate(0 -26)">
        <Chip text={name} tone="gold" />
      </g>
    </Mark>
  );
}

export function BlueprintMarks({
  shapes,
  focus,
}: {
  shapes: BlueprintShapes;
  focus: BlueprintFocus;
}) {
  return (
    <g style={{ fontFamily: "inherit" }}>
      <g className="bp-level-campus">
        {shapes.lots.map((lot) => (
          <Mark key={lot.id} at={lot.center}>
            <Chip text={/^\d/.test(lot.id) ? `P ${lot.id}` : lot.id} tone="lot" />
          </Mark>
        ))}
        {shapes.buildings.map((building) => (
          <Mark key={building.id} at={building.center}>
            <text textAnchor="middle" className="fill-ink-quiet text-[10px] font-semibold">
              {building.name}
            </text>
          </Mark>
        ))}
      </g>
      <g className="bp-level-stadium">
        {shapes.gates.map((gate) => (
          <Mark key={gate.id} at={gate.at}>
            <circle r={9} className="fill-brand" />
            <text
              y={3.5}
              textAnchor="middle"
              className="fill-on-brand font-mono text-[10px] font-bold"
            >
              {gate.id}
            </text>
          </Mark>
        ))}
      </g>
      {shapes.dimensions.map((dimension) => (
        <DimensionLine key={`${dimension.label}-${dimension.offset}`} dimension={dimension} />
      ))}
      {focus.pins.map((pin) => (
        <Pin key={`${pin.name}-${pin.at.join()}`} at={pin.at} name={pin.name} />
      ))}
    </g>
  );
}
