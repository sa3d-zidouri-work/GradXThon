// The KFUPM lockup on the start screen, in the negative (white) version that the brand guide
// sets for dark backgrounds. It draws itself in once, from the university's own lockup
// animation; with reduced motion it shows the still lockup. Feature 1 (welcome).
// Owner: stream 3 (app shell and cards).
"use client";

import { useReducedMotionConfig } from "motion/react";

const universityName = "جامعة الملك فهد للبترول والمعادن";

export function KfupmLockup() {
  const reduceMotion = useReducedMotionConfig();
  if (reduceMotion) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a plain SVG file, no resizing needed
      <img
        src="/media/brand/kfupm-lockup-negative.svg"
        alt={universityName}
        className="h-16 w-auto self-start"
      />
    );
  }
  return (
    <video
      src="/media/brand/kfupm-lockup-negative.mp4"
      aria-label={universityName}
      autoPlay
      muted
      playsInline
      className="h-20 w-auto self-start mix-blend-screen"
    />
  );
}
