// The Arabic helper's floating button: opens a chat sheet with scripted answers from
// data/faq.json, each linked to its station (feature 31).
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { HelperPanel } from "./HelperPanel";

export function HelperButton() {
  const profile = useJourneyStore((state) => state.profile);
  const now = useNow();
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  if (!profile || now === null) return null;

  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="fixed end-4 bottom-4 z-30 flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-sm font-bold text-night shadow-lg shadow-black/40"
      >
        <span aria-hidden>💬</span>
        اسأل المساعد
      </button>
      <AnimatePresence>
        {isOpen && <HelperPanel key="helper" profile={profile} now={now} onClose={close} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
