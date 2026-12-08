// The procession's controls over the scene: the clock, the live tag, your moment,
// play and pause, a scrubber across the whole procession, playback speed, and the
// walk-with-me ride with the views it watches from (the clock hides while the ride walks you
// in, before the night's moment moves on). On a phone-wide scene (the controls
// are a @container) the chips and the bar shrink to slim rows, so the walker stays in view.
// Its words and times are in Arabic or English. Features 10, 14 (view) and 15. Owner: stream 6.
"use client";

import { findCollege, getPlaceOnStage } from "@/engine";
import { localeOf } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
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
import { type RideView, rideViews } from "@/three/procession/ride-views";

interface ProcessionControlsProps {
  plan: ProcessionPlan;
  now: number;
  timeZone: string;
  /** The ride needs the 3D view. */
  canRide: boolean;
}

const rideViewNames: Record<RideView, MessageKey> = {
  auto: "procession.rideViewAuto",
  eyes: "procession.rideViewEyes",
  behind: "procession.rideViewBehind",
  stands: "procession.rideViewStands",
  above: "procession.rideViewAbove",
};

const chip = "rounded bg-page/85 px-2 py-1 @max-md:px-1.5 @max-md:py-0.5";

/** The next playback speed in the cycle ×1, ×2, ×1... */
function nextSpeed(speed: number): number {
  return playbackSpeeds.find((option) => option > speed) ?? playbackSpeeds[0];
}
const button =
  "shrink-0 whitespace-nowrap rounded px-2 py-1 font-bold border border-line bg-card pointer-coarse:min-h-10 pointer-coarse:min-w-10 aria-pressed:bg-brand aria-pressed:text-on-brand @max-md:px-1.5";

export function ProcessionControls({ plan, now, timeZone, canRide }: ProcessionControlsProps) {
  const time = useProcessionClock((clock) => Math.floor(clock.time / 1000) * 1000);
  const { from, to, playing, speed, riding, rideView, walkInSeconds } = useProcessionClock();
  const { seek, setPlaying, setSpeed, setRideView } = useProcessionClock.getState();
  const language = useLanguage();
  const t = useT();
  const clockTime = (moment: number) =>
    formatInZone(moment, timeZone, { hour: "numeric", minute: "2-digit" }, localeOf(language));
  const crossing = yourCrossingAt(plan);
  const onStage = isYourMomentOnStage(plan, time, speed);
  const duringProcession = isDuringProcession(plan, now);
  const live = duringProcession && speed === 1 && Math.abs(time - now) < 5_000;
  const data = useJourneyData();
  const placeOnStage = getPlaceOnStage(data, time);
  const collegeOnStage = placeOnStage && findCollege(data, placeOnStage.collegeCode);

  return (
    <div className="@container pointer-events-none absolute inset-0 flex flex-col justify-between gap-2 p-2 text-sm">
      <div className="flex flex-wrap items-start gap-2 @max-md:gap-1 @max-md:text-xs">
        {walkInSeconds === null && (
          <span className={`${chip} font-bold tabular-nums`}>{clockTime(time)}</span>
        )}
        {live && (
          <span className="rounded bg-red-700 px-2 py-1 font-bold @max-md:px-1.5 @max-md:py-0.5">
            ● {t("procession.live")}
          </span>
        )}
        {plan.yourPlace && (
          <span className={`${chip} text-brand`}>
            {t(plan.yourPlace.exact ? "procession.yourCrossing" : "procession.collegeCrossing")}{" "}
            {clockTime(crossing)}
          </span>
        )}
        {collegeOnStage && !onStage && (
          <span className={chip}>
            {t("procession.nowOnStage")} {collegeOnStage.name}
          </span>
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

      <div className="flex flex-col gap-1">
        {riding && (
          <div
            role="group"
            aria-label={t("procession.rideViews")}
            className="pointer-events-auto flex gap-1 self-center rounded-lg bg-page/85 p-1 @max-md:text-xs"
          >
            {rideViews.map((view) => (
              <button
                key={view}
                type="button"
                className={button}
                aria-pressed={rideView === view}
                onClick={() => setRideView(view)}
              >
                {t(rideViewNames[view])}
              </button>
            ))}
          </div>
        )}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-lg bg-page/85 p-1.5 @max-md:p-1 @max-md:text-xs">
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
            className="h-6 min-w-32 flex-1 cursor-pointer accent-brand pointer-coarse:h-10 @max-md:min-w-14"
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
    </div>
  );
}
