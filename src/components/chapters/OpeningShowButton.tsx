// Plays the opening show on a tap from the journey home: the stadium lights up, a follow spot
// finds the graduate's own chair and their name appears with a cheer, ending on "عِش ليلة
// الحفل الآن". It never starts on its own. Feature 34. Owner: stream 8 (chapters and card
// objects); the button comes from stream 4.
"use client";

import { AnimatePresence } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ShowLaunchButton } from "@/components/moments/ShowLaunchButton";
import { getJourneyData } from "@/data";
import { useDeviceTier } from "@/three/world/device-tier";
import { openingCues } from "./opening/opening-script";
import { OpeningFilm } from "./OpeningFilm";

const noChanges = () => () => {};

/** Seconds the show runs: the clip, if there is one, then the live show from its cue. */
function showSeconds(clipSeconds: number | null): number {
  const liveSeconds = openingCues.end - (clipSeconds === null ? 0 : openingCues.showOn);
  return Math.round((clipSeconds ?? 0) + liveSeconds);
}

export function OpeningShowButton() {
  const { opening } = getJourneyData().chapters;
  const tier = useDeviceTier();
  const [isOpen, setIsOpen] = useState(false);
  // The show opens over the whole page, which only exists in the browser.
  const isInBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  const plan = tier !== "flat" ? "film-then-live" : opening.video ? "film-only" : null;
  if (!plan) return null;

  const seconds = showSeconds(opening.video ? opening.durationSeconds : null);
  return (
    <>
      <ShowLaunchButton
        title="الملعب يناديك"
        detail={`${plan === "film-only" ? "فيلم قصير" : "عرض حيّ"} · ${seconds} ثانية`}
        onClick={() => setIsOpen(true)}
      />
      {isInBrowser &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <OpeningFilm
                key="opening"
                opening={opening}
                plan={plan}
                tier={tier}
                onClose={() => setIsOpen(false)}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
