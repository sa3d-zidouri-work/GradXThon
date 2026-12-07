// The Arabic helper's floating button: opens a chat sheet with scripted answers from
// data/faq.json, each linked to its station (feature 31). It shares the judge tour button's
// look and placement rules (shell's floating-buttons) and hides while its own sheet, a show
// or the tour is up. Owner: stream 9 (helper, live mode and prayer).
"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import { useCallback } from "react";
import { ChatIcon } from "@/components/shell/ChatIcon";
import { floatingButtonClass, floatingLabelClass } from "@/components/shell/floating-buttons";
import { useOverlayOpen } from "@/components/shell/use-overlay-open";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { HelperPanel } from "./HelperPanel";

export function HelperButton() {
  const profile = useJourneyStore((state) => state.profile);
  const isOpen = useJourneyStore((state) => state.sheet === "helper");
  const openSheet = useJourneyStore((state) => state.openSheet);
  const now = useNow();
  const close = useCallback(() => openSheet(null), [openSheet]);
  const isCovered = useOverlayOpen(true);
  if (!profile || now === null) return null;

  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        onClick={() => openSheet("helper")}
        aria-label="اسأل المساعد"
        title="اسأل المساعد"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={floatingButtonClass("helper", isCovered || isOpen)}
      >
        <ChatIcon className="size-5 shrink-0" />
        <span className={floatingLabelClass}>اسأل المساعد</span>
      </button>
      <AnimatePresence>
        {isOpen && <HelperPanel key="helper" profile={profile} now={now} onClose={close} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
