// Everything written on a framed snapshot, in the chosen language: the station and its place
// in the journey, the graduate's name and college with its color, the class, the day it was
// taken, the passport stamp and the hashtags. Also the text that goes with a shared picture.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useCallback } from "react";
import type { StationView } from "@/contracts/engine";
import { displayName } from "@/components/shell/shell-text";
import { findCollege } from "@/engine";
import { directionOf, localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { stationHashtag, universityHashtag } from "@/station-photos/snapshot-rules";
import { useJourneyStore } from "@/state/journey-store";
import type { FrameContent } from "./frame/draw-frame";

export type FrameWords = Omit<FrameContent, "photo">;

export function useFrameWords() {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const profile = useJourneyStore((state) => state.profile);
  const { batch, timeZone } = data.meta;
  const stationCount = data.stations.length;

  const wordsFor = useCallback(
    (station: Pick<StationView, "order" | "title">, takenAt: number): FrameWords => {
      const college = profile ? findCollege(data, profile.collegeCode) : null;
      return {
        stationOrder: station.order,
        stationCount,
        stationOf: t("share.frameStationOf", { order: station.order, count: stationCount }),
        stationTitle: station.title,
        personName: profile ? displayName(profile, batch, language) : "",
        collegeName: college?.name ?? "",
        collegeColor: college?.color ?? "#115f66",
        classLabel: t("share.classLabel", { batch }),
        dateLine: formatInZone(takenAt, timeZone, { dateStyle: "long" }, localeOf(language)),
        hashtags: `${t("share.classHashtag", { batch })} ${stationHashtag(station.title, language)} ${universityHashtag}`,
        stamp: {
          top: t("moments.stampClass", { batch }),
          middle: t("moments.stampDone"),
          bottom: t("moments.stampStation", { order: station.order }),
        },
        direction: directionOf(language),
      };
    },
    [data, profile, batch, timeZone, stationCount, language, t],
  );

  /** The words that go with a shared snapshot: what this moment is, and the hashtags. */
  const shareTextFor = useCallback(
    (station: Pick<StationView, "order" | "title">) =>
      `${t("share.shareText", { station: station.title, order: station.order, count: stationCount, batch })}\n${t("share.classHashtag", { batch })} ${stationHashtag(station.title, language)} ${universityHashtag}`,
    [t, stationCount, batch, language],
  );

  return { wordsFor, shareTextFor };
}
