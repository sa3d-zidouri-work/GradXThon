// The procession's controls over the scene: the clock, live and estimate tags, your moment,
// play and pause, a scrubber across the whole procession, playback speed, and the
// walk-with-me ride. Features 10, 14 (view) and 15. Owner: stream 6.
"use client";

import { screenLocale } from "@/components/exit/screen-locale";
import { findCollege, getPlaceOnStage } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import {
  followRealTime,
  isDuringProcession,
  isYourMomentOnStage,
  jumpToYourMoment,
  startWalkWithMe,
  stopWalkWithMe,
  yourCrossingAt,
} from "@/three/procession/procession-actions";
import { useProcessionClock } from "@/three/procession/procession-clock";
import { playbackSpeeds } from "@/three/procession/procession-look";
import type { ProcessionPlan } from "@/three/procession/procession-plan";

interface ProcessionControlsProps {
  plan: ProcessionPlan;
  now: number;
  timeZone: string;
  /** The ride needs the 3D view. */
  canRide: boolean;
}

const chip = "rounded bg-page/85 px-2 py-1";

/** The next playback speed in the cycle ×1, ×10, ×60, ×300, ×1... */
function nextSpeed(speed: number): number {
  return playbackSpeeds.find((option) => option > speed) ?? playbackSpeeds[0];
}
const button =
  "rounded px-2 py-1 font-bold border border-line bg-card pointer-coarse:min-h-10 pointer-coarse:min-w-10 aria-pressed:bg-brand aria-pressed:text-on-brand";

export function ProcessionControls({ plan, now, timeZone, canRide }: ProcessionControlsProps) {
  const language = useLanguage();
  const t = useT();
  const time = useProcessionClock((clock) => Math.floor(clock.time / 1000) * 1000);
  const { from, to, playing, speed, riding, seek, setPlaying, setSpeed } = useProcessionClock();
  const clockTime = (moment: number) =>
    formatInZone(moment, timeZone, { hour: "numeric", minute: "2-digit" }, screenLocale(language));
  const crossing = yourCrossingAt(plan);
  const onStage = isYourMomentOnStage(plan, time, speed);
  const duringProcession = isDuringProcession(plan, now);
  const live = duringProcession && speed === 1 && Math.abs(time - now) < 5_000;
  const data = useJourneyData();
  const placeOnStage = getPlaceOnStage(data, time);
  const collegeOnStage = placeOnStage && findCollege(data, placeOnStage.collegeCode);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-2 p-2 text-sm">
      <div className="flex flex-wrap items-start gap-2">
        <span className={`${chip} font-bold tabular-nums`}>{clockTime(time)}</span>
        {live && (
          <span className="rounded bg-red-700 px-2 py-1 font-bold">● {t("procession.live")}</span>
        )}
        {plan.yourPlace && (
          <span className={`${chip} text-brand`}>
            {plan.yourPlace.exact ? t("procession.yourCrossing") : t("procession.collegeCrossing")}{" "}
            {clockTime(crossing)}
          </span>
        )}
        {collegeOnStage && !onStage && (
          <span className={chip}>
            {t("procession.nowOnStage")} {collegeOnStage.name}
          </span>
        )}
        {plan.isEstimate && (
          <span className={`${chip} text-ink-quiet`}>{t("procession.estimate")}</span>
        )}
      </div>

      {onStage && (
        <p
          role="status"
          className="self-center rounded-full bg-brand px-4 py-1 font-bold text-on-brand"
        >
          {t("procession.onStage")}
        </p>
      )}

      <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-lg bg-page/85 p-1.5">
        <button
          type="button"
          className={button}
          aria-label={playing ? t("procession.pause") : t("procession.play")}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <input
          type="range"
          className="h-6 min-w-32 flex-1 cursor-pointer accent-brand pointer-coarse:h-10"
          aria-label={t("procession.timeline")}
          min={from}
          max={to}
          step={1000}
          value={time}
          onChange={(event) => seek(Number(event.target.value))}
        />
        <button
          type="button"
          className={`${button} tabular-nums`}
          aria-label={`${t("procession.speeds")} ×${speed}`}
          onClick={() => setSpeed(nextSpeed(speed))}
        >
          ×{Math.round(speed)}
        </button>
        {plan.yourPlace && (
          <button type="button" className={button} onClick={() => jumpToYourMoment(plan)}>
            {t("procession.yourMoment")}
          </button>
        )}
        {canRide && plan.yourPlace && (
          <button
            type="button"
            className={button}
            aria-pressed={riding}
            onClick={() => (riding ? stopWalkWithMe() : startWalkWithMe(plan))}
          >
            {riding ? t("procession.endWalk") : t("procession.walkWithMe")}
          </button>
        )}
        {duringProcession && !live && (
          <button type="button" className={button} onClick={() => followRealTime(now)}>
            {t("procession.followNow")}
          </button>
        )}
      </div>
    </div>
  );
}
