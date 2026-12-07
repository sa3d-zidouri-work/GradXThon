// The Arabic helper's floating button: opens a chat sheet with scripted answers from
// data/faq.json, each linked to its station (feature 31). A round icon in the corner the
// shell leaves free; the label shows once the screen is wide.
// Owner: stream 9 (helper, live mode and prayer).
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
      <button
        type="button"
        onClick={() => openSheet("helper")}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="fixed end-4 bottom-4 z-30 flex size-14 items-center justify-center gap-2 rounded-full bg-gold text-xl font-bold text-on-brand shadow-lg shadow-black/40 xl:size-auto xl:px-4 xl:py-2.5 xl:text-sm"
      >
        <span aria-hidden>💬</span>
        <span className="sr-only xl:not-sr-only">اسأل المساعد</span>
      </button>
      <AnimatePresence>
        {isOpen && <HelperPanel key="helper" profile={profile} now={now} onClose={close} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
