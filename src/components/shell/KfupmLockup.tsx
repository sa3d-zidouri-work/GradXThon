// The KFUPM lockup on the start screen: the turquoise (positive) version on the light page and
// the white (negative) version on ceremony night, as the brand guide sets for light and dark
// backgrounds. It draws itself in once, from the university's own lockup animation; with
// reduced motion it shows the still lockup. Its name for screen readers is in Arabic or
// English. Feature 1 (welcome).
// Owner: stream 3 (app shell and cards).
"use client";

import { useReducedMotionConfig } from "motion/react";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";

/** The lockup files in public/media/brand, and how the video's plain background melts away. */
const lockups = {
  light: { name: "kfupm-lockup-positive", blend: "mix-blend-multiply" },
  dark: { name: "kfupm-lockup-negative", blend: "mix-blend-screen" },
} as const;

export function KfupmLockup() {
  const reduceMotion = useReducedMotionConfig();
  const theme = useJourneyStore((state) => state.theme);
  const universityName = useT()("shell.universityName");
  const lockup = lockups[theme];
  if (reduceMotion) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a plain SVG file, no resizing needed
      <img
        src={`/media/brand/${lockup.name}.svg`}
        alt={universityName}
        className="h-16 w-auto self-start"
      />
    );
  }
  return (
    <video
      key={lockup.name}
      src={`/media/brand/${lockup.name}.mp4`}
      aria-label={universityName}
      autoPlay
      muted
      playsInline
      className={`h-20 w-auto self-start ${lockup.blend}`}
    />
  );
}
