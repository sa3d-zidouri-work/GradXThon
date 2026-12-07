// Opens "the whole night, alive" on a tap, over the whole page; it never plays on its own.
// Usage: <NightAliveButton />; it reads the profile from the journey store and shows
// nothing before onboarding.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";
import { ShowLaunchButton } from "../ShowLaunchButton";
import { nightAliveText as text } from "./night-alive-text";
import { NightAlive } from "./NightAlive";

const noChanges = () => () => {};

export function NightAliveButton() {
  const profile = useJourneyStore((state) => state.profile);
  const [isOpen, setIsOpen] = useState(false);
  // The world opens over the whole page, which only exists in the browser.
  const isInBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  if (!profile) return null;
  const graduate = findGraduate(getJourneyData(), profile);
  const open = () => setIsOpen(true);

  return (
    <>
      <ShowLaunchButton title={text.name} detail={text.launchDetail} onClick={open} />
      {isInBrowser &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <NightAlive
                key="night-alive"
                profile={profile}
                graduate={graduate}
                onClose={() => setIsOpen(false)}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
