// The judge tour's control bar while it plays: which station (or closing screen), whose
// journey, what to notice there, a progress line, and previous, pause or play, next and stop,
// in Arabic and English. It never covers the page: on wide screens it sits in the side column
// under the header; on phones, and over the demo screens, it docks across the bottom of the
// screen in place of the previous and next bar. Feature 46 (judge tour).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { createPortal } from "react-dom";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { tourBarId } from "./tour-page";
import { useTourDock } from "./use-tour-dock";
import type { useTourPlayer } from "./use-tour-player";

type TourPlayer = ReturnType<typeof useTourPlayer>;

export function TourBar({ player }: { player: TourPlayer }) {
  const name = useJourneyStore((state) => state.profile?.name);
  const stations = useJourneyData().stations;
  const t = useT();
  const progress = ((player.stepIndex + 1) / player.stepCount) * 100;
  const stationNumber = stations.findIndex((station) => station.id === player.step.stationId) + 1;
  const sideDock = useTourDock();
  // The demo screens cover the whole page, so over them the bar docks at the bottom.
  const dock = player.step.screen ? null : sideDock;
  const control =
    "flex-1 whitespace-nowrap rounded-lg border border-line px-2 py-1.5 text-sm pointer-coarse:min-h-10";
  const placement = dock
    ? "rounded-2xl border border-brand/40 bg-card p-3"
    : "fixed inset-x-0 bottom-0 z-[45] border-t border-brand/40 bg-page px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px] shadow-brand-deep/30";

  const bar = (
    <div id={tourBarId} role="region" aria-label={t("moments.tourTitle")} className={placement}>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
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
          <button
            className={`${control} border-brand bg-brand font-bold text-on-brand`}
            onClick={player.next}
          >
            {t("moments.tourNext")}
          </button>
          <button className={control} onClick={player.stop}>
            {t("moments.tourStop")}
          </button>
        </div>
      </div>
    </div>
  );
  return dock ? createPortal(bar, dock) : bar;
}
