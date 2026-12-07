// Opens "your night in a minute" on a tap, over the whole page. Two looks: the big button in
// the teal home header, and a small chip for the bar above a station page on phones, so
// judges find it wherever they are. It never plays on its own. Owner: stream 4 (moments).
"use client";

import { AnimatePresence } from "motion/react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PlayIcon } from "@/components/shell/icons";
import { findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { ShowLaunchButton } from "../ShowLaunchButton";
import { planNightFilm } from "./night-film-plan";
import { nightFilmWords } from "./night-film-text";
import { NightFilm } from "./NightFilm";

const noChanges = () => () => {};

export function NightFilmButton({ look = "header" }: { look?: "header" | "chip" }) {
  const profile = useJourneyStore((state) => state.profile);
  const data = useJourneyData();
  const text = nightFilmWords(useLanguage());
  const graduate = profile ? findGraduate(data, profile) : null;
  const filmSeconds = useMemo(
    () =>
      profile ? Math.round(planNightFilm(data, profile, graduate).timeline.totalMs / 1000) : 0,
    [data, profile, graduate],
  );
  const [isOpen, setIsOpen] = useState(false);
  // The film opens over the whole page, which only exists in the browser.
  const isInBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  if (!profile) return null;
  const open = () => setIsOpen(true);

  return (
    <>
      {look === "header" ? (
        <ShowLaunchButton
          title={text.name}
          detail={text.launchDetail(filmSeconds)}
          onClick={open}
        />
      ) : (
        <button
          type="button"
          onClick={open}
          className="flex h-10 items-center gap-1.5 rounded-full bg-brand ps-2 pe-3.5 text-sm font-semibold text-on-brand shadow-sm transition hover:bg-brand-deep"
        >
          <span className="flex size-6 items-center justify-center rounded-full bg-gold text-brand-deep dark:text-on-brand">
            <PlayIcon className="size-3" />
          </span>
          {text.name}
        </button>
      )}
      {isInBrowser &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <NightFilm
                key="night-film"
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
