// The dive from the stadium overview into one chair, in two moves like an arena seat map:
// down to a close look along the chair's college block, a short pause, then into the chair.
// From a seat view, with reduced motion or in easy-read, it goes straight to the chair.
// Features 12 and 13 (seat views), with the presentation's camera flights. Owner: stream 5.
"use client";

import { useEffect, useRef } from "react";
import type { CameraShot } from "@/contracts/scene";
import { useJourneyStore } from "@/state/journey-store";
import { usePrefersReducedMotion } from "@/three/objects/motion-preferences";
import type { SeatBlock } from "./seat-layout";
import { blockViewShot } from "./seat-view";
import { type SeatViewPlace, useStadiumView } from "./stadium-view-store";

/** The longest flight takes 1.7 s (camera-flight.ts); then a short pause over the block. */
const blockStopMs = 2100;

/** Returns dive(seatShot, place, blockId). */
export function useSeatDive(blocks: SeatBlock[]) {
  const showView = useStadiumView((state) => state.showView);
  const prefersLessMotion = usePrefersReducedMotion();
  const isEasyRead = useJourneyStore((state) => state.easyRead);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (seatShot: CameraShot, place: SeatViewPlace, blockId: string) => {
    clearTimeout(timer.current);
    const block = blocks.find((candidate) => candidate.id === blockId);
    const isOnOverview = useStadiumView.getState().view === null;
    if (!block || !isOnOverview || prefersLessMotion || isEasyRead) {
      showView(seatShot, place);
      return;
    }
    const blockShot = blockViewShot(block);
    showView(blockShot, place);
    timer.current = setTimeout(() => {
      // Only if the person is still on that block (not back on the overview, say).
      if (useStadiumView.getState().view === blockShot) showView(seatShot, place);
    }, blockStopMs);
  };
}
