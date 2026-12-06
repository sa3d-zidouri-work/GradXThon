// The drawing of the stadium's running track seen from above: a striped grass field, the red
// lanes and the start line. Used by the progress track and the start screen.
// Feature 6. Owner: stream 3 (app shell and cards).
import type { ReactNode } from "react";
import { lapPath, laneWidth, pointOnTrack, trackBox } from "./track-geometry";

const laneLines = [-laneWidth / 2, -laneWidth / 6, laneWidth / 6, laneWidth / 2];

export function TrackShape({ children, className }: { children?: ReactNode; className?: string }) {
  const start = pointOnTrack(0);
  return (
    <svg
      viewBox={`0 0 ${trackBox.width} ${trackBox.height}`}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <pattern id="field-stripes" width="24" height="10" patternUnits="userSpaceOnUse">
          <rect width="12" height="10" fill="var(--grass-light)" />
          <rect x="12" width="12" height="10" fill="var(--grass)" />
        </pattern>
        <radialGradient id="field-light" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="white" stopOpacity="0.14" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={lapPath(-laneWidth / 2)} fill="url(#field-stripes)" />
      <path d={lapPath(-laneWidth / 2)} fill="url(#field-light)" />
      <path d={lapPath()} fill="none" stroke="var(--track)" strokeWidth={laneWidth} />
      {laneLines.map((offset) => (
        <path
          key={offset}
          d={lapPath(offset)}
          fill="none"
          stroke="white"
          strokeOpacity={Math.abs(offset) === laneWidth / 2 ? 0.55 : 0.25}
          strokeWidth={0.8}
        />
      ))}
      <line
        x1={start.x}
        x2={start.x}
        y1={start.y - laneWidth / 2}
        y2={start.y + laneWidth / 2}
        stroke="white"
        strokeWidth={3}
        strokeDasharray="3.5 3.5"
      />
      {children}
    </svg>
  );
}
