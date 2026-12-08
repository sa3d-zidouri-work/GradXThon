// Opens "the whole night, alive" on a tap, over the whole page; it never plays on its own.
// Usage: <NightAliveButton />; it reads the profile from the journey store and shows
// nothing before onboarding. The show and its 3D world load only when it is opened, so no
// page pays for three.js up front.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { ShowLaunchButton } from "../ShowLaunchButton";
import { nightAliveWords } from "./night-alive-text";

const NightAlive = dynamic(() => import("./NightAlive").then((module) => module.NightAlive), {
  ssr: false,
});

const noChanges = () => () => {};

export function NightAliveButton() {
  const profile = useJourneyStore((state) => state.profile);
  const [isOpen, setIsOpen] = useState(false);
  const data = useJourneyData();
  const text = nightAliveWords(useLanguage());
  // The world opens over the whole page, which only exists in the browser.
  const isInBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  if (!profile) return null;
  const graduate = findGraduate(data, profile);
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
