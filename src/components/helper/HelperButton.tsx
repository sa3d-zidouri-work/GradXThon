// The Arabic helper's sheet: scripted answers from data/faq.json, each linked to its station
// (feature 31). It opens from "اسأل" in the journey's bottom bar, so no button floats over
// the page. Owner: stream 9 (helper, live mode and prayer).
"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import { useCallback } from "react";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { HelperPanel } from "./HelperPanel";

export function HelperButton() {
  const profile = useJourneyStore((state) => state.profile);
  const isOpen = useJourneyStore((state) => state.sheet === "helper");
  const openSheet = useJourneyStore((state) => state.openSheet);
  const now = useNow();
  const close = useCallback(() => openSheet(null), [openSheet]);
  if (!profile || now === null) return null;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && <HelperPanel key="helper" profile={profile} now={now} onClose={close} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
