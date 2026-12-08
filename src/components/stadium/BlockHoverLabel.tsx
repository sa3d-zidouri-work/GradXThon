// The small label beside the mouse while it is over a college block in the 3D stadium: who
// sits there (college, men or women, degree), how many seats, and that a click shows the
// stage from that seat. Drawn as a page layer over the canvas, not inside the 3D scene.
// Features 11 and 12. Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect, useRef } from "react";
import type { JourneyData } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { useBlockHover } from "@/three/stadium/block-hover-store";
import { blockLabel } from "./seat-labels";

interface BlockHoverLabelProps {
  data: JourneyData;
}

/** Pixels between the pointer and the label. */
const gap = 14;

export function BlockHoverLabel({ data }: BlockHoverLabelProps) {
  const hover = useBlockHover((state) => state.hover);
  const layer = useRef<HTMLDivElement>(null);
  const t = useT();
  const language = useLanguage();
  const block = data.seating.blocks.find((candidate) => candidate.id === hover?.blockId);

  // A hand cursor over a block says it can be clicked.
  useEffect(() => {
    const scene = layer.current?.parentElement;
    if (scene) scene.style.cursor = hover ? "pointer" : "";
  }, [hover]);
  // The label sits above the pointer, so the outlined block stays in sight; near the right
  // edge it moves to the left of the pointer, so it is never cut off.
  const flip = (hover?.x ?? 0) > 0.6;

  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {hover && block && (
        <div
          className="absolute max-w-64 rounded-lg border border-white/25 bg-black/80 px-3 py-2 text-white shadow-lg backdrop-blur-sm"
          style={{
            left: `${hover.x * 100}%`,
            top: `${hover.y * 100}%`,
            transform: `translate(${flip ? `calc(-100% - ${gap}px)` : `${gap}px`}, calc(-100% - ${gap}px))`,
          }}
        >
          <p className="text-xs leading-snug font-semibold">
            {blockLabel(block, data.colleges, language)}
          </p>
          <p className="mt-1 text-[11px] text-white/75">
            {t("stadium.blockSeats", { count: block.rows * block.seatsPerRow })}
          </p>
        </div>
      )}
    </div>
  );
}
