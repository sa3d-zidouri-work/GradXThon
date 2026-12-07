// The runner's sprint along the progress bar: when the graduate moves to another station, a
// streak of gold light runs along the bar from the segment they left to the one they chose,
// with a whoosh and a short tap on phones. Sits over the segment row of JourneyProgress.
// Features 5 and 6 (swipe and progress), 35 (sound and haptics).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { animate, useReducedMotionConfig } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";
import { playStride } from "./stride-sound";

/** Spread on each segment of the row the streak runs along, so the streak can find it. */
export const strideSegmentProps = { "data-stride-segment": "" };

/** Seconds for a run: short hops are quick, a run across the whole bar takes under a second. */
function strideSeconds(shareOfBar: number): number {
  return 0.28 + shareOfBar * 0.6;
}

/** Centre of a segment, in pixels from the left edge of the row. */
function segmentCentre(row: HTMLElement, index: number): number | null {
  const segment = row.querySelectorAll("[data-stride-segment]")[index];
  if (!segment) return null;
  const box = segment.getBoundingClientRect();
  return box.left + box.width / 2 - row.getBoundingClientRect().left;
}

interface StrideTrailProps {
  rowRef: RefObject<HTMLElement | null>;
  currentIndex: number;
}

export function StrideTrail({ rowRef, currentIndex }: StrideTrailProps) {
  const reduceMotion = useReducedMotionConfig();
  const streakRef = useRef<HTMLSpanElement>(null);
  const shownIndex = useRef(currentIndex);

  useEffect(() => {
    const fromIndex = shownIndex.current;
    shownIndex.current = currentIndex;
    const row = rowRef.current;
    const streak = streakRef.current;
    if (fromIndex < 0 || currentIndex < 0 || fromIndex === currentIndex) return;
    if (!row || !streak || row.clientWidth === 0) return;
    const from = segmentCentre(row, fromIndex);
    const to = segmentCentre(row, currentIndex);
    if (from === null || to === null) return;

    const seconds = strideSeconds(Math.abs(to - from) / row.clientWidth);
    playStride(seconds);
    if (reduceMotion) return;
    const half = streak.offsetWidth / 2;
    streak.dataset.run = to > from ? "right" : "left";
    const run = animate(
      streak,
      { x: [from - half, to - half], opacity: [1, 1, 0] },
      {
        x: { duration: seconds, ease: "easeInOut" },
        opacity: { duration: seconds + 0.35, times: [0, 0.7, 1] },
      },
    );
    return () => run.stop();
  }, [currentIndex, rowRef, reduceMotion]);

  return (
    <span
      ref={streakRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-[12px] left-0 h-2 w-12 rounded-full bg-linear-to-r from-gold/0 via-gold to-[#fff3c4] opacity-0 shadow-[0_0_12px] shadow-gold/80 data-[run=left]:bg-linear-to-l"
    />
  );
}
