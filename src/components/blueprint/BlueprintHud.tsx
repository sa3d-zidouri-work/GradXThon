// The strip under the station's picture: a legend for its colors, a north arrow and a scale
// bar. It sits under the drawing, not over it, so it never hides what the picture shows. The camera updates the arrow and the bar straight in the DOM
// each frame (updateHud), so React does not re-render.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
import type { Ref } from "react";
import type { CampusFile } from "@/contracts/data-files";
import { scaleBarMeters, type BlueprintCamera } from "./blueprint-camera";
import type { LegendItem, LegendMark } from "./blueprint-caption";

/** The scale bar aims for about this many screen pixels. */
const barTargetPx = 72;

export function updateHud(
  hud: HTMLElement,
  camera: BlueprintCamera,
  scale: number,
  campus: CampusFile,
) {
  const meters = scaleBarMeters(barTargetPx / scale);
  const bar = hud.querySelector<HTMLElement>("[data-hud=bar]");
  if (bar) bar.style.width = `${Math.round(meters * scale)}px`;
  const barLabel = hud.querySelector<HTMLElement>("[data-hud=bar-label]");
  if (barLabel) barLabel.textContent = meters >= 1000 ? `${meters / 1000} كم` : `${meters} م`;
  const north = hud.querySelector<HTMLElement>("[data-hud=north]");
  if (north) north.style.transform = `rotate(${(campus.frameBearingDeg ?? 0) + camera.spin}deg)`;
}

/** How each legend entry is drawn: the same color and stroke the picture uses. */
const legendMarks: Record<LegendMark, string> = {
  you: "size-3 rounded-full bg-gold ring-2 ring-card",
  lot: "size-3 rounded-sm border border-[#3f6f9f] bg-[#7fa9d6]",
  stadium: "size-3 rounded-sm border border-brand bg-[#cfe3d2]",
  seats: "size-3 rounded-sm bg-brand/60",
  walk: "w-5 border-t-[3px] border-dashed border-green",
  march: "w-5 border-t-[3px] border-dashed border-[#6b4fa8]",
};

interface BlueprintHudProps {
  ref: Ref<HTMLDivElement>;
  legend: LegendItem[];
}

export function BlueprintHud({ ref, legend }: BlueprintHudProps) {
  return (
    <div
      ref={ref}
      className="flex items-center justify-between gap-3 border-t border-line bg-card px-4 py-2.5"
    >
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink">
        {legend.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={legendMarks[item.mark]} />
            {item.label}
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="flex shrink-0 items-end gap-3">
        <span data-hud="north" className="grid size-6 place-items-center text-brand">
          <svg viewBox="0 0 24 24" className="size-6">
            <path d="M12 2l5 14-5-3-5 3z" className="fill-brand" />
            <text
              x="12"
              y="23"
              textAnchor="middle"
              className="fill-brand font-mono text-[7px] font-bold"
            >
              N
            </text>
          </svg>
        </span>
        <span className="flex flex-col items-start gap-1" dir="ltr">
          <span data-hud="bar-label" className="font-mono text-[10px] font-semibold text-brand" />
          <span
            data-hud="bar"
            className="h-1.5 border-x-2 border-b-2 border-brand transition-[width]"
          />
        </span>
      </div>
    </div>
  );
}
