// The blueprint's marks that keep their screen size at any zoom: parking and building labels,
// the gates and the pins of the station on screen. The stadium's name shows from far away
// and its gates once the camera is close enough to read them. Feature 28.
// Owner: stream 3 (app shell and cards).
import type { CSSProperties, ReactNode } from "react";
import type { GroundPoint } from "@/contracts/data-files";
import type { BlueprintFocus } from "./blueprint-focus";
import type { BlueprintShapes } from "./blueprint-shapes";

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
    lot: "fill-card stroke-[#3f6f9f]",
    gold: "fill-gold stroke-gold",
  }[tone];
  const ink = { brand: "fill-brand", lot: "fill-[#1f4466]", gold: "fill-ink" }[tone];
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
  /** A building under one of the station's pins is already named by the pin. */
  const isUnpinned = (building: BlueprintShapes["buildings"][number]) =>
    !focus.pins.some(
      (pin) => Math.hypot(pin.at[0] - building.center[0], pin.at[1] - building.center[1]) < 1,
    );
  return (
    <g style={{ fontFamily: "inherit" }}>
      {shapes.lots
        .filter((lot) => lot.id !== focus.lotId)
        .map((lot) => (
          <Mark key={lot.id} at={lot.center}>
            {lot.categoryId === focus.lotCategoryId ? (
              <Chip text={lot.label} tone="lot" />
            ) : (
              <text y={4} textAnchor="middle" className="fill-[#1f4466] text-[10px] font-bold">
                {lot.label}
              </text>
            )}
          </Mark>
        ))}
      {shapes.buildings.filter(isUnpinned).map((building) => (
        <Mark
          key={building.id}
          at={building.center}
          className={building.isStadium ? "bp-level-campus" : "bp-level-stadium"}
        >
          {building.isStadium ? (
            <Chip text={building.name} tone="brand" />
          ) : (
            <text y={4} textAnchor="middle" className="fill-ink-quiet text-[10px] font-semibold">
              {building.name}
            </text>
          )}
        </Mark>
      ))}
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
      {focus.pins.map((pin) => (
        <Pin key={`${pin.name}-${pin.at.join()}`} at={pin.at} name={pin.name} />
      ))}
    </g>
  );
}
