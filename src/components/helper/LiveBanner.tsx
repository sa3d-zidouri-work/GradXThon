// Live ceremony mode: on ceremony night a banner at the top of the journey says what is
// happening now, what it means for this graduate (their turn on stage, their exit wave) and
// shows the night's timeline. Hidden on every other day. Feature 42.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { motion } from "motion/react";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { getLiveStatus } from "./live-status";
import { livePhaseLabels } from "./live-phase-labels";
import { LiveTimeline } from "./LiveTimeline";

export function LiveBanner({ now }: { now: number }) {
  const profile = useJourneyStore((state) => state.profile);
  if (!profile) return null;
  const data = getJourneyData();
  const status = getLiveStatus(data, profile, findGraduate(data, profile), now);
  if (!status) return null;
  const { timeZone } = data.meta;

  return (
    <motion.aside
      aria-label="الحفل مباشر"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-2 rounded-lg border border-gold/50 bg-night-raised p-3 shadow-lg shadow-black/40"
    >
      <div className="flex items-center gap-2">
        <span className="relative flex size-2.5" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
        </span>
        <span className="text-sm font-bold text-red-400">مباشر</span>
        <h2 className="font-bold">{livePhaseLabels[status.phase]}</h2>
        <span className="ms-auto text-sm text-text-quiet tabular-nums">
          {formatInZone(now, timeZone, { timeStyle: "short" })}
        </span>
      </div>
      <p aria-live="polite">{status.personalLine}</p>
      {status.onStageNow && <p className="text-sm text-gold">{status.onStageNow}</p>}
      <LiveTimeline steps={status.timeline} timeZone={timeZone} />
    </motion.aside>
  );
}
