// A passport-style stamp on each station the graduate has finished. It sits at the end of the
// "finished" line at the bottom of the station page, and slams down with a thump the moment the
// graduate taps "I finished this station"; on a station finished earlier it simply stays.
// Features 6 and 8 (progress and a small celebration per station), 35 (sound and haptics).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useEffect } from "react";
import { CheckIcon } from "@/components/shell/icons";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { playStamp } from "./stride-sound";

/** The stamp lands just after the finish button turns into the "finished" line. */
const landsAfterSeconds = 0.15;

interface DoneStampProps {
  stationOrder: number;
  /** True when the graduate finished the station just now, on this page. */
  justFinished: boolean;
}

export function DoneStamp({ stationOrder, justFinished }: DoneStampProps) {
  const reduceMotion = useReducedMotionConfig();
  const slams = justFinished && !reduceMotion;
  const { batch } = useJourneyData().meta;
  const t = useT();

  useEffect(() => {
    if (!justFinished) return;
    const timer = setTimeout(playStamp, landsAfterSeconds * 1000 + 120);
    return () => clearTimeout(timer);
  }, [justFinished]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none -my-7 shrink-0"
      initial={slams ? { scale: 2.4, opacity: 0, rotate: -32 } : false}
      animate={{ scale: 1, opacity: 1, rotate: -14 }}
      transition={{ type: "spring", stiffness: 520, damping: 20, delay: landsAfterSeconds }}
    >
      <div className="flex size-20 flex-col items-center justify-center rounded-full border-[3px] border-double border-green bg-card text-green-800 shadow-lg shadow-green/25 dark:text-green">
        <span className="text-[0.65rem] leading-none font-medium">
          {t("moments.stampClass", { batch })}
        </span>
        <span className="flex items-center gap-0.5 text-lg leading-tight font-bold">
          <CheckIcon className="size-4" />
          {t("moments.stampDone")}
        </span>
        <span className="text-[0.65rem] leading-none font-medium">
          {t("moments.stampStation", { order: stationOrder })}
        </span>
      </div>
    </motion.div>
  );
}
