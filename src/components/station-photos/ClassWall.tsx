// The class wall, over the whole page: every snapshot the class has shared so far, newest
// first, by station or all together, with the station trending now. Before the first station
// opens it says when, and offers a look at ceremony night with the time machine. Closes with
// the button or Escape. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import type { College, Graduate } from "@/contracts/domain";
import { CloseIcon } from "@/components/shell/icons";
import { displayName } from "@/components/shell/shell-text";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { countByStation, postsAtStation, trendingStation } from "@/station-photos/wall-feed";
import { wallIsSample } from "@/station-photos/wall-source";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { TrendBanner } from "./TrendBanner";
import { useWallPosts } from "./use-wall-posts";
import { useWallDialog } from "./wall-dialog-store";
import { authorOf, WallPostCard } from "./WallPostCard";
import { WallStationPicker } from "./WallStationPicker";

/** Ceremony night on the time machine: four hours after the ceremony starts. */
const nightAfterStartMs = 4 * 3_600_000;

export function ClassWall() {
  const isOpen = useWallDialog((state) => state.isOpen);
  const now = useNow();
  return <AnimatePresence>{isOpen && now !== null && <WallScreen now={now} />}</AnimatePresence>;
}

function WallScreen({ now }: { now: number }) {
  const t = useT();
  const language = useLanguage();
  const data = useJourneyData();
  const { meta, stations } = data;
  const { stationId, pickStation, closeWall } = useWallDialog();
  const profile = useJourneyStore((state) => state.profile);
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const posts = useWallPosts(now);
  const closeButton = useRef<HTMLButtonElement>(null);

  const graduates = useMemo(
    () =>
      new Map<string, Graduate>(data.graduates.map((graduate) => [graduate.studentId, graduate])),
    [data],
  );
  const colleges = useMemo(
    () => new Map<string, College>(data.colleges.map((college) => [college.code, college])),
    [data],
  );
  const stationById = new Map(stations.map((station) => [station.id, station]));
  const you = {
    name: profile ? displayName(profile, meta.batch, language) : "",
    college: (profile && colleges.get(profile.collegeCode)) ?? null,
  };
  const shown = postsAtStation(posts, stationId);
  const trend = trendingStation(posts, now);
  const firstOpening = Math.min(...stations.map((station) => station.opensAt));

  useEffect(() => {
    closeButton.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && closeWall();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [closeWall]);

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={t("share.wallTitle", { batch: meta.batch })}
      className="fixed inset-0 z-50 overflow-y-auto bg-page text-ink"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.25 }}
    >
      <header className="sticky top-0 z-10 border-b border-line bg-page">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <h2 className="flex-1 font-display text-2xl font-bold">
            {t("share.wallTitle", { batch: meta.batch })}
          </h2>
          <button
            ref={closeButton}
            type="button"
            onClick={closeWall}
            aria-label={t("share.wallClose")}
            className="grid size-11 place-items-center rounded-full border border-line-strong hover:border-brand"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-4 pb-16 sm:px-6">
        <p className="text-ink-quiet">{t("share.wallIntro")}</p>
        {trend && (
          <TrendBanner
            trend={trend}
            stationTitle={stationById.get(trend.stationId)?.title ?? ""}
            onShow={() => pickStation(trend.stationId)}
          />
        )}
        <WallStationPicker
          stations={stations}
          counts={countByStation(posts)}
          total={posts.length}
          picked={stationId}
          onPick={pickStation}
        />
        {posts.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-subtle p-5">
            <p className="font-medium">
              {t("share.wallEmpty", {
                date: formatInZone(
                  firstOpening,
                  meta.timeZone,
                  { dateStyle: "long" },
                  localeOf(language),
                ),
              })}
            </p>
            <button
              type="button"
              onClick={() => setSimulatedNow(meta.ceremonyStartsAt + nightAfterStartMs)}
              className="min-h-11 rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("share.wallSeeNight")}
            </button>
          </div>
        ) : shown.length === 0 ? (
          <p className="rounded-2xl bg-subtle p-5 font-medium">{t("share.wallStationEmpty")}</p>
        ) : (
          <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
            {shown.map((post) => (
              <WallPostCard
                key={post.id}
                post={post}
                station={stationById.get(post.stationId) ?? { order: 0, title: "" }}
                author={authorOf(post, graduates, colleges, you)}
                now={now}
              />
            ))}
          </div>
        )}
        {wallIsSample && <p className="text-xs text-ink-quiet">{t("share.wallSample")}</p>}
      </div>
    </motion.div>
  );
}
