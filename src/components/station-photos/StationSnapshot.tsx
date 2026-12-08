// The snapshot step at the end of every station card: once the graduate reaches the station,
// they take a photo with the in-app camera inside the station's frame, choose one, or keep the
// stamp alone, see it framed in KFUPM colors with the station's name, and share it; until then
// it says when it opens. Below it, the classmates who shared here and the way into the class
// wall. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import type { StationView } from "@/contracts/engine";
import type { Profile } from "@/contracts/domain";
import { LockIcon } from "@/components/shell/icons";
import { displayName } from "@/components/shell/shell-text";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { isSnapshotOpen } from "@/station-photos/snapshot-rules";
import { StationCamera } from "./camera/StationCamera";
import { ClassmatesStrip } from "./ClassmatesStrip";
import { PhotoPickButtons } from "./PhotoPickButtons";
import { CameraIcon } from "./snapshot-icons";
import { SnapshotEditor } from "./SnapshotEditor";
import { useMySnapshot } from "./use-my-snapshots";
import { usePhotoPicker } from "./use-photo-picker";
import { useWallPosts } from "./use-wall-posts";

/** Where the journey's end album sends a graduate to fill a station's snapshot. */
export const snapshotSectionId = "station-snapshot";

interface StationSnapshotProps {
  station: StationView;
  profile: Profile;
  now: number;
}

export function StationSnapshot({ station, profile, now }: StationSnapshotProps) {
  const t = useT();
  const language = useLanguage();
  const { meta } = useJourneyData();
  const snapshot = useMySnapshot(station.id);
  const picker = usePhotoPicker(station.id, now, snapshot);
  const posts = useWallPosts(now);
  const isOpen = isSnapshotOpen(station);
  const opensOn = formatInZone(
    station.opensAt,
    meta.timeZone,
    { dateStyle: "long" },
    localeOf(language),
  );

  return (
    <section
      id={snapshotSectionId}
      aria-labelledby={`${snapshotSectionId}-title`}
      className="flex scroll-mt-20 flex-col gap-4 rounded-3xl border border-line bg-page/60 p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand text-on-brand">
          <CameraIcon className="size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <h3 id={`${snapshotSectionId}-title`} className="text-lg font-bold">
            {t("share.photoTitle")}
          </h3>
          <p className="text-sm leading-relaxed text-ink-quiet">{t("share.photoIntro")}</p>
        </div>
      </div>

      {!isOpen && (
        <p className="flex items-center gap-2 rounded-2xl bg-subtle px-4 py-3 font-medium">
          <LockIcon className="size-5 shrink-0 text-ink-quiet" />
          {t("share.photoLocked", { date: opensOn })}
        </p>
      )}
      {isOpen && !snapshot && <PhotoPickButtons picker={picker} />}
      {isOpen && snapshot && (
        <SnapshotEditor
          snapshot={snapshot}
          station={station}
          picker={picker}
          personName={displayName(profile, meta.batch, language)}
        />
      )}
      {isOpen && <StationCamera picker={picker} station={station} now={now} />}
      {isOpen && <ClassmatesStrip stationId={station.id} posts={posts} />}
      {isOpen && <p className="text-xs text-ink-quiet">{t("share.photoPrivacy")}</p>}
    </section>
  );
}
