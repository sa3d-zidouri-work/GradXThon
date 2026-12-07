// A passport-style stamp on each station the graduate has finished: it slams onto the card
// with a thump the first time they see it this visit, then simply stays. Features 6 and 8
// (progress and a small celebration per station), 35 (sound and haptics). In Arabic and English.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useEffect } from "react";
import type { StationView } from "@/contracts/engine";
import { CheckIcon } from "@/components/shell/icons";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { playStamp } from "./stride-sound";
import { useFirstTime } from "./use-first-time";

/** The stamp lands after the card has slid into place. */
const landsAfterSeconds = 0.35;

export function DoneStamp({ station }: { station: StationView }) {
  const isDone = station.status === "done";
  const isFirst = useFirstTime(`stamp:${station.id}`);
  const reduceMotion = useReducedMotionConfig();
  const slams = isDone && isFirst && !reduceMotion;
  const { batch } = useJourneyData().meta;
  const t = useT();

  useEffect(() => {
    if (!slams) return;
    const timer = setTimeout(playStamp, landsAfterSeconds * 1000 + 120);
    return () => clearTimeout(timer);
  }, [slams]);

  if (!isDone) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute end-3 top-3 z-10 sm:end-5 sm:top-5"
      initial={slams ? { scale: 2.4, opacity: 0, rotate: -32 } : false}
      animate={{ scale: 1, opacity: 1, rotate: -14 }}
      transition={{ type: "spring", stiffness: 520, damping: 20, delay: landsAfterSeconds }}
    >
      <div className="flex size-20 flex-col items-center justify-center rounded-full border-[3px] border-double border-green bg-page/70 text-green shadow-lg shadow-black/30 backdrop-blur-sm sm:size-24">
        <span className="text-[0.6rem] leading-none font-medium">
          {t("moments.stampClass", { batch })}
        </span>
        <span className="flex items-center gap-0.5 text-lg leading-tight font-bold sm:text-xl">
          <CheckIcon className="size-4" />
          {t("moments.stampDone")}
        </span>
        <span className="text-[0.6rem] leading-none font-medium">
          {t("moments.stampStation", { order: station.order })}
        </span>
      </div>
    </motion.div>
  );
}
