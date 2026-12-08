// The judge tour's control bar while it plays: which station (or closing screen), whose
// journey, what to notice there, a progress line, and previous, pause or play, next and stop,
// in Arabic and English. It sits above the demo screens, so the closing steps keep controls.
// Feature 46 (judge tour).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { tourBarId } from "./tour-page";
import type { useTourPlayer } from "./use-tour-player";

type TourPlayer = ReturnType<typeof useTourPlayer>;

export function TourBar({ player }: { player: TourPlayer }) {
  const name = useJourneyStore((state) => state.profile?.name);
  const stations = useJourneyData().stations;
  const t = useT();
  const progress = ((player.stepIndex + 1) / player.stepCount) * 100;
  const stationNumber = stations.findIndex((station) => station.id === player.step.stationId) + 1;
  const control =
    "flex-1 whitespace-nowrap rounded border border-line px-2 py-1.5 text-sm pointer-coarse:min-h-10 sm:flex-none sm:px-3 sm:py-1";

  return (
    <div
      id={tourBarId}
      role="region"
      aria-label={t("moments.tourTitle")}
      className="fixed inset-x-4 bottom-20 z-[45] mx-auto flex max-w-xl flex-col gap-2 rounded-xl border border-brand/50 bg-card/95 p-3 shadow-lg shadow-brand-deep/10 backdrop-blur"
    >
      <p className="text-sm">
        <span className="font-bold text-brand">
          {player.step.screen || player.step.press
            ? player.step.title
            : t("moments.tourStep", {
                step: stationNumber,
                total: stations.length,
                title: player.step.title,
              })}
        </span>
        {name && <span className="text-ink-quiet"> · {t("moments.tourWhose", { name })}</span>}
      </p>
      {player.step.note && (
        <p aria-live="polite" className="text-sm leading-relaxed text-ink">
          <span className="font-bold text-brand">{t("moments.tourNotice")}</span>
          {player.step.note}
        </p>
      )}
      <div className="h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div
          className="h-full bg-brand transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex gap-1.5 sm:gap-2">
        <button className={control} onClick={player.previous}>
          {t("moments.tourPrevious")}
        </button>
        {player.status === "playing" ? (
          <button className={control} onClick={player.pause}>
            {t("moments.tourPause")}
          </button>
        ) : (
          <button className={control} onClick={player.resume}>
            {t("moments.tourResume")}
          </button>
        )}
        <button className={control} onClick={player.next}>
          {t("moments.tourNext")}
        </button>
        <button className={`${control} sm:ms-auto`} onClick={player.stop}>
          {t("moments.tourStop")}
        </button>
      </div>
    </div>
  );
}
