// A small Arabic name tag that floats above a place on the campus (a lot, a stop, a gate).
// Feature 16. Owner: stream 7 (campus, buses and exit).
"use client";

import { Html } from "@react-three/drei";
import type { GroundPoint } from "@/contracts/data-files";

interface MapLabelProps {
  at: GroundPoint;
  text: string;
  height?: number;
  /** The label of the graduate's own place: gold and larger. */
  isYours?: boolean;
}

export function MapLabel({ at, text, height = 8, isYours = false }: MapLabelProps) {
  return (
    <Html position={[at[0], height, at[1]]} center zIndexRange={[10, 0]}>
      <span
        dir="rtl"
        className={`pointer-events-none whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold shadow ${
          isYours ? "bg-gold text-night" : "bg-night/80 text-text"
        }`}
      >
        {text}
      </span>
    </Html>
  );
}
