// The runner's sprint on the running track: when the graduate moves to another station, a
// streak of light runs along the lap from the station they left to the one they chose, with
// a whoosh and a short tap on phones. Draws inside the track's SVG. Features 5 and 6 (swipe
// and progress), 35 (sound and haptics). Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import { lapPath, stationFraction } from "@/components/shell/track-geometry";
import { playStride } from "./stride-sound";

/** Length of the streak, as a share of the lap. */
const streakLength = 0.07;

interface Stride {
  from: number;
  to: number;
  count: number;
}

/** Seconds for a run: short hops are quick, a run across the whole lap takes under a second. */
function strideSeconds(fromFraction: number, toFraction: number): number {
  return 0.28 + Math.abs(toFraction - fromFraction) * 0.6;
}

export function StrideTrail({ selectedIndex, count }: { selectedIndex: number; count: number }) {
  const reduceMotion = useReducedMotionConfig();
  const [shownIndex, setShownIndex] = useState(selectedIndex);
  const [stride, setStride] = useState<Stride | null>(null);
  if (selectedIndex !== shownIndex) {
    setStride({ from: shownIndex, to: selectedIndex, count: (stride?.count ?? 0) + 1 });
    setShownIndex(selectedIndex);
  }

  const from = stride ? stationFraction(stride.from, count) : 0;
  const to = stride ? stationFraction(stride.to, count) : 0;
  const seconds = strideSeconds(from, to);

  useEffect(() => {
    if (stride) playStride(seconds);
  }, [stride, seconds]);

  if (!stride || reduceMotion) return null;
  return (
    <motion.path
      key={stride.count}
      d={lapPath()}
      fill="none"
      stroke="#fff3c4"
      strokeWidth={7}
      strokeLinecap="round"
      style={{ filter: "drop-shadow(0 0 5px #f5c542)" }}
      initial={{ pathLength: streakLength, pathOffset: from - streakLength / 2, opacity: 1 }}
      animate={{ pathOffset: to - streakLength / 2, opacity: [1, 1, 0] }}
      transition={{
        pathOffset: { duration: seconds, ease: "easeInOut" },
        opacity: { duration: seconds + 0.35, times: [0, 0.7, 1] },
      }}
    />
  );
}
