// The line under the running track: which station is today's, and a way back to it after
// browsing other stations, in Arabic and English. Features 2 and 5.
// Owner: stream 3 (app shell and cards).
"use client";

import type { StationView } from "@/contracts/engine";
import { useT } from "@/i18n/use-t";

interface TodayCaptionProps {
  today: StationView;
  selectedId: string;
  onBackToToday: () => void;
}

export function TodayCaption({ today, selectedId, onBackToToday }: TodayCaptionProps) {
  const t = useT();
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 text-sm">
      <p className="line-clamp-2 min-w-0 leading-snug text-ink-quiet">
        {t("shell.todayStationLead")}{" "}
        <span className="font-semibold text-ink">
          {today.order}. {today.title}
        </span>
      </p>
      {selectedId !== today.id && (
        <button
          type="button"
          onClick={onBackToToday}
          className="shrink-0 animate-rise rounded-full border border-gold/60 px-3 py-1.5 font-medium text-gold-ink transition-colors hover:bg-gold hover:text-on-gold"
        >
          {t("shell.backToToday")}
        </button>
      )}
    </div>
  );
}
