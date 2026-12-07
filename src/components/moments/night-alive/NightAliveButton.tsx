// Opens "the whole night, alive" on a tap, over the whole page. Two looks, like the night
// film's launcher: the big button for the teal home header and a small chip for a bar. It
// never plays on its own. Usage: <NightAliveButton /> or <NightAliveButton look="chip" />;
// it reads the profile from the journey store and shows nothing before onboarding.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PlayIcon } from "@/components/shell/icons";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";
import { ShowLaunchButton } from "../ShowLaunchButton";
import { nightAliveText as text } from "./night-alive-text";
import { NightAlive } from "./NightAlive";

const noChanges = () => () => {};

export function NightAliveButton({ look = "header" }: { look?: "header" | "chip" }) {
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
      {look === "header" ? (
        <ShowLaunchButton title={text.name} detail={text.launchDetail} onClick={open} />
      ) : (
        <button
          type="button"
          onClick={open}
          className="flex h-10 items-center gap-1.5 rounded-full bg-brand ps-2 pe-3.5 text-sm font-semibold text-on-brand shadow-sm transition hover:bg-brand-deep"
        >
          <span className="flex size-6 items-center justify-center rounded-full bg-gold text-brand-deep">
            <PlayIcon className="size-3" />
          </span>
          {text.name}
        </button>
      )}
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
