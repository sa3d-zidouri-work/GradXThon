// "Trending now": the station the class is sharing the most in the last two days, with its
// hashtag and count. Tapping it shows that station on the wall. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useLanguage, useT } from "@/i18n/use-t";
import { stationHashtag } from "@/station-photos/snapshot-rules";
import type { Trend } from "@/station-photos/wall-feed";
import { FlameIcon } from "./snapshot-icons";

interface TrendBannerProps {
  trend: Trend;
  stationTitle: string;
  onShow: () => void;
}

export function TrendBanner({ trend, stationTitle, onShow }: TrendBannerProps) {
  const t = useT();
  const language = useLanguage();
  return (
    <button
      type="button"
      onClick={onShow}
      className="flex w-full items-center gap-3 rounded-2xl bg-gold px-4 py-3 text-start text-on-gold shadow-lg shadow-gold/20"
    >
      <FlameIcon className="size-7 shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="text-xs font-bold">{t("share.wallTrending")}</span>
        <span className="truncate text-lg font-bold">{stationTitle}</span>
        <span className="truncate text-sm">
          <span dir="auto" className="font-bold">
            {stationHashtag(stationTitle, language)}
          </span>
          {" · "}
          {trend.count === 1
            ? t("share.wallTrendCountOne")
            : t("share.wallTrendCount", { count: trend.count })}
        </span>
      </span>
    </button>
  );
}
