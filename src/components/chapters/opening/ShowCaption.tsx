// The words over the opening: the class title in the dark, "the light is looking for your
// seat" during the sweep, then the graduate's name in gold with their row and seat, and the
// way on to the journey, fading in within a second over a dark fade across the bottom third.
// In Arabic or English.
// Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { askToSenseShake, canSenseShake } from "@/components/moments/motion-permission";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { openingCues } from "./opening-script";
import type { WelcomeWords } from "./opening-words";

interface ShowCaptionProps {
  moment: number;
  title: string;
  searching: string;
  words: WelcomeWords;
  isExploring: boolean;
  onLeave: () => void;
  /** Leaves for the journey set to ceremony night, where the stadium stations come alive. */
  onLiveTheNight: () => void;
}

const neverChanges = () => () => {};

const rise = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.6, ease: "easeOut" },
} as const;

export function ShowCaption({
  moment,
  title,
  searching,
  words,
  isExploring,
  onLeave,
  onLiveTheNight,
}: ShowCaptionProps) {
  const isFound = moment >= openingCues.seatFound;
  const t = useT();
  const canShake = useSyncExternalStore(neverChanges, canSenseShake, () => false);
  // Only women wear the mortarboard at KFUPM; men celebrate without one.
  const isFemale = useJourneyStore((state) => state.profile?.gender === "female");
  const leaveBy = (way: () => void) => () => {
    void askToSenseShake();
    way();
  };
  const isSearching = !isFound && moment >= openingCues.sweepStart;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex min-h-[36dvh] flex-col items-center justify-end gap-4 bg-linear-to-t from-black/95 via-black/70 to-transparent px-5 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
      <AnimatePresence mode="wait">
        {isFound ? (
          <motion.div key="found" className="flex flex-col items-center gap-2" {...rise}>
            <motion.p
              className="rounded-2xl bg-black/65 px-5 pt-1 pb-3 text-4xl leading-[1.3] font-bold text-gold shadow-[0_0_40px_rgb(0_0_0/0.8)] sm:text-6xl"
              initial={{ scale: 0.85, filter: "blur(8px)" }}
              animate={{ scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              {words.name}
            </motion.p>
            <p className="text-lg font-medium sm:text-2xl">{words.line}</p>
            <ul className="flex flex-wrap justify-center gap-2 text-sm">
              {words.details.map((detail) => (
                <li
                  key={detail}
                  className="rounded-full border border-white/25 bg-black/40 px-3 py-1"
                >
                  {detail}
                </li>
              ))}
            </ul>
          </motion.div>
        ) : (
          <motion.p
            key={isSearching ? "searching" : "title"}
            className={
              isSearching ? "text-lg text-white/90 sm:text-xl" : "text-2xl font-bold sm:text-4xl"
            }
            {...rise}
          >
            {isSearching ? `${searching}…` : title}
          </motion.p>
        )}
      </AnimatePresence>

      {isFound && (
        <motion.div
          className="pointer-events-auto flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
        >
          <div className="flex flex-wrap justify-center gap-2">
            <button
              className="rounded-full bg-gold px-8 py-3 text-lg font-bold text-on-gold shadow-lg shadow-gold/30"
              onClick={leaveBy(onLeave)}
            >
              {t("chapters.toMyJourney")}
            </button>
            <button
              className="rounded-full border border-gold/70 bg-black/40 px-6 py-3 text-lg font-bold text-gold"
              onClick={leaveBy(onLiveTheNight)}
            >
              {t("chapters.liveTheNight")}
            </button>
          </div>
          {!isExploring && <p className="text-sm text-white/90">{t("chapters.dragToTurn")}</p>}
          {canShake && (
            <p className="text-sm text-gold">
              {t(isFemale ? "chapters.shakeToTossCap" : "chapters.shakeToCelebrate")}
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}
