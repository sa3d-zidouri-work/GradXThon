// The judge tour's control bar while it plays: which station, whose journey, what to notice
// there, a progress line, and previous, pause or play, next and stop. Feature 46 (judge tour).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useJourneyStore } from "@/state/journey-store";
import { tourBarId } from "./tour-page";
import type { useTourPlayer } from "./use-tour-player";

type TourPlayer = ReturnType<typeof useTourPlayer>;

export function TourBar({ player, total }: { player: TourPlayer; total: number }) {
  const name = useJourneyStore((state) => state.profile?.name);
  const progress = ((player.stepIndex + 1) / total) * 100;
  const control =
    "flex-1 whitespace-nowrap rounded border border-line px-2 py-1.5 text-sm pointer-coarse:min-h-10 sm:flex-none sm:px-3 sm:py-1";

  return (
    <div
      id={tourBarId}
      role="region"
      aria-label="جولة المحكّمين"
      className="fixed inset-x-4 bottom-20 z-30 mx-auto flex max-w-xl flex-col gap-2 rounded-xl border border-brand/50 bg-card/95 p-3 shadow-lg shadow-brand-deep/10 backdrop-blur"
    >
      <p className="text-sm">
        <span className="font-bold text-brand">
          المحطة {player.stepIndex + 1} من {total}: {player.step.title}
        </span>
        {name && <span className="text-ink-quiet"> · رحلة {name}</span>}
      </p>
      {player.step.note && (
        <p aria-live="polite" className="text-sm leading-relaxed text-ink">
          <span className="font-bold text-brand">لاحظ: </span>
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
          السابق
        </button>
        {player.status === "playing" ? (
          <button className={control} onClick={player.pause}>
            إيقاف مؤقت
          </button>
        ) : (
          <button className={control} onClick={player.resume}>
            متابعة
          </button>
        )}
        <button className={control} onClick={player.next}>
          التالي
        </button>
        <button className={`${control} sm:ms-auto`} onClick={player.stop}>
          إنهاء الجولة
        </button>
      </div>
    </div>
  );
}
