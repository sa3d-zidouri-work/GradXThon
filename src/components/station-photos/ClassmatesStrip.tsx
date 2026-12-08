// Under a station's snapshot: the classmates who already shared one here, as a row of small
// pictures with their count, and the way into the class wall at this station.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useT } from "@/i18n/use-t";
import type { WallPost } from "@/station-photos/types";
import { postsAtStation } from "@/station-photos/wall-feed";
import { StampIcon } from "./snapshot-icons";
import { useWallDialog } from "./wall-dialog-store";

const shownFaces = 5;

export function ClassmatesStrip({ stationId, posts }: { stationId: string; posts: WallPost[] }) {
  const t = useT();
  const openWall = useWallDialog((state) => state.openWall);
  const classmates = postsAtStation(posts, stationId).filter((post) => !post.isMine);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-subtle p-3">
      {classmates.length > 0 && (
        <div className="flex -space-x-3" aria-hidden="true">
          {classmates.slice(0, shownFaces).map((post) =>
            post.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- small sample thumbnails
              <img
                key={post.id}
                src={post.photoUrl}
                alt=""
                loading="lazy"
                className="size-10 rounded-full border-2 border-card object-cover"
              />
            ) : (
              <span
                key={post.id}
                className="grid size-10 place-items-center rounded-full border-2 border-card bg-brand text-on-brand"
              >
                <StampIcon className="size-5" />
              </span>
            ),
          )}
        </div>
      )}
      <p className="min-w-40 flex-1 text-sm font-medium">
        {classmates.length > 0
          ? classmates.length === 1
            ? t("share.classmatesHereOne")
            : t("share.classmatesHere", { count: classmates.length })
          : t("share.classmatesNone")}
      </p>
      <button
        type="button"
        onClick={() => openWall(stationId)}
        className="min-h-10 rounded-full border border-line-strong px-4 text-sm font-bold hover:border-brand"
      >
        {t("share.openWall")}
      </button>
    </div>
  );
}
