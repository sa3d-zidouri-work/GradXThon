// "My journey in pictures", at the end of the journey: a tile for every station with the
// graduate's snapshot, an empty tile that leads to the station, or a locked one not reached
// yet; sharing the whole journey as one picture; the station trending now; and the class wall.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import { primaryButton, secondaryButton } from "@/components/cards/button-styles";
import { LockIcon } from "@/components/shell/icons";
import type { StationView } from "@/contracts/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { pictureUrl } from "@/station-photos/snapshot-library";
import { isSnapshotOpen, universityHashtag } from "@/station-photos/snapshot-rules";
import type { MySnapshot } from "@/station-photos/types";
import { trendingStation } from "@/station-photos/wall-feed";
import { useJourneyStore } from "@/state/journey-store";
import { ClassWall } from "./ClassWall";
import { shareJourneyCollage } from "./share-journey-collage";
import { CameraIcon, ShareIcon, StampIcon } from "./snapshot-icons";
import { snapshotSectionId } from "./StationSnapshot";
import { TrendBanner } from "./TrendBanner";
import { useFrameWords } from "./use-frame-words";
import { useMySnapshots } from "./use-my-snapshots";
import { useWallPosts } from "./use-wall-posts";
import { useWallDialog } from "./wall-dialog-store";

export function JourneyAlbum({ stations, now }: { stations: StationView[]; now: number }) {
  const t = useT();
  const { meta } = useJourneyData();
  const snapshots = useMySnapshots();
  const posts = useWallPosts(now);
  const openWall = useWallDialog((state) => state.openWall);
  const selectStation = useJourneyStore((state) => state.selectStation);
  const { wordsFor } = useFrameWords();
  const [isSharing, setIsSharing] = useState(false);
  const byStation = new Map(snapshots.map((snapshot) => [snapshot.stationId, snapshot]));
  const trend = trendingStation(posts, now);
  const count = stations.length;
  const done = stations.filter((station) => byStation.has(station.id)).length;

  const goToStation = (stationId: string) => {
    selectStation(stationId);
    setTimeout(
      () =>
        document
          .getElementById(snapshotSectionId)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      120,
    );
  };

  const shareJourney = async () => {
    setIsSharing(true);
    const words = wordsFor(stations[count - 1], now);
    try {
      await shareJourneyCollage(stations, snapshots, {
        heading: t("share.collageTitle"),
        personName: words.personName,
        collegeName: words.collegeName,
        collegeColor: words.collegeColor,
        countLine: t("share.collageCount", { done, count }),
        hashtags: `${t("share.classHashtag", { batch: meta.batch })} ${universityHashtag}`,
        direction: words.direction,
        shareText: `${t("share.collageTitle")} · ${t("share.collageCount", { done, count })}\n${t("share.classHashtag", { batch: meta.batch })} ${universityHashtag}`,
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <section
      aria-labelledby="journey-album-title"
      className="flex flex-col gap-4 rounded-[2rem] border border-line bg-card p-5 sm:p-7"
    >
      <div className="flex flex-col gap-1">
        <h2 id="journey-album-title" className="font-display text-2xl font-bold">
          {t("share.albumTitle")}
        </h2>
        <p className="text-ink-quiet">{t("share.albumProgress", { done, count })}</p>
      </div>
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {stations.map((station) => (
          <li key={station.id}>
            <AlbumTile
              station={station}
              snapshot={byStation.get(station.id) ?? null}
              onOpen={() => goToStation(station.id)}
            />
          </li>
        ))}
      </ol>
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          className={primaryButton}
          onClick={shareJourney}
          disabled={done === 0 || isSharing}
        >
          <ShareIcon className="size-5" />
          {isSharing ? t("share.photoPreparing") : t("share.albumShare")}
        </button>
        <button type="button" className={secondaryButton} onClick={() => openWall(null)}>
          {t("share.openWall")}
        </button>
      </div>
      {trend && (
        <TrendBanner
          trend={trend}
          stationTitle={stations.find((station) => station.id === trend.stationId)?.title ?? ""}
          onShow={() => openWall(trend.stationId)}
        />
      )}
      <ClassWall />
    </section>
  );
}

function AlbumTile({
  station,
  snapshot,
  onOpen,
}: {
  station: StationView;
  snapshot: MySnapshot | null;
  onOpen: () => void;
}) {
  const t = useT();
  const isOpen = isSnapshotOpen(station);
  const status = snapshot ? "" : isOpen ? t("share.albumSlotEmpty") : t("share.albumSlotLocked");
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${t("share.albumOpenStation", { station: station.title })}${status ? ` (${status})` : ""}`}
      className={`relative flex aspect-[4/5] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl text-center ${snapshot ? "bg-brand-deep text-gold" : "border-2 border-dashed border-line text-ink-quiet hover:border-brand"} ${!snapshot && !isOpen ? "opacity-60" : ""}`}
    >
      {snapshot?.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- the graduate's own photo on the device
        <img
          src={pictureUrl(snapshot.photo)}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      ) : snapshot ? (
        <StampIcon className="size-8" />
      ) : isOpen ? (
        <CameraIcon className="size-7" />
      ) : (
        <LockIcon className="size-6" />
      )}
      <span className="absolute inset-x-1.5 bottom-1.5 line-clamp-2 rounded-xl bg-black/60 px-2 py-0.5 text-[0.7rem] leading-tight font-bold text-white">
        {station.order}. {station.title}
      </span>
    </button>
  );
}
