// Live ceremony mode: on ceremony night a banner at the top of the journey says what is
// happening now, what it means for this graduate (their turn on stage, their exit wave) and
// shows the night's timeline. Hidden on every other day. Feature 42.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { motion } from "motion/react";
import { screenLocale } from "@/components/exit/screen-locale";
import { findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { getLiveStatus } from "./live-status";
import { livePhaseLabels } from "./live-phase-labels";
import { LiveTimeline } from "./LiveTimeline";

export function LiveBanner({ now }: { now: number }) {
  const profile = useJourneyStore((state) => state.profile);
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  if (!profile) return null;
  const status = getLiveStatus(data, profile, findGraduate(data, profile), now, language);
  if (!status) return null;
  const { timeZone } = data.meta;

  return (
    <motion.aside
      aria-label={t("helper.liveNow")}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-2 rounded-lg border border-brand/50 bg-card p-3 shadow-lg shadow-brand-deep/10"
    >
      <div className="flex items-center gap-2">
        <span className="relative flex size-2.5" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
        </span>
        <span className="text-sm font-bold text-red-400">{t("helper.live")}</span>
        <h2 className="font-bold">{t(livePhaseLabels[status.phase])}</h2>
        <span className="ms-auto text-sm text-ink-quiet tabular-nums">
          {formatInZone(now, timeZone, { timeStyle: "short" }, screenLocale(language))}
        </span>
      </div>
      <p aria-live="polite">{status.personalLine}</p>
      {status.onStageNow && <p className="text-sm text-brand">{status.onStageNow}</p>}
      <LiveTimeline steps={status.timeline} timeZone={timeZone} />
    </motion.aside>
  );
}
