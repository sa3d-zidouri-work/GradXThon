// Sets the procession clock for the open ceremony-night chapter, keeps it ticking while the
// night is open, and ends any ride along when it closes. Features 10 and 15.
// Owner: stream 3 (app shell and cards).
"use client";

import { useEffect } from "react";
import { setClockForChapter } from "@/three/ceremony/ceremony-clock";
import { stopWalkWithMe } from "@/three/procession/procession-actions";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import { useClockTicker } from "@/three/procession/use-clock-ticker";
import type { ChapterId } from "./ceremony-chapters";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useChapterClock(plan: ProcessionPlan, chapter: ChapterId) {
  useClockTicker();
  useEffect(() => setClockForChapter(plan, chapter, prefersReducedMotion()), [plan, chapter]);
  useEffect(() => stopWalkWithMe, []);
}
