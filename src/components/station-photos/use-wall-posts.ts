// The class wall as it stands at the journey's current moment: the wall source's posts (read
// once per visit), plus the graduate's own snapshots they chose to show, newest first. Follows
// the time machine. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useMemo, useState } from "react";
import { useJourneyData } from "@/i18n/use-journey-data";
import { pictureUrl } from "@/station-photos/snapshot-library";
import type { MySnapshot, StationOpenings, WallPost } from "@/station-photos/types";
import { visiblePosts } from "@/station-photos/wall-feed";
import { classWall } from "@/station-photos/wall-source";
import { useMySnapshots } from "./use-my-snapshots";

let wallPosts: Promise<WallPost[]> | null = null;

function loadWall(openings: StationOpenings): Promise<WallPost[]> {
  wallPosts ??= classWall.loadPosts(openings).catch(() => {
    wallPosts = null; // try again next time the wall is shown
    return [];
  });
  return wallPosts;
}

function postOf(snapshot: MySnapshot): WallPost {
  return {
    id: `mine-${snapshot.stationId}`,
    stationId: snapshot.stationId,
    studentId: null,
    postedAt: snapshot.takenAt,
    photoUrl: snapshot.photo && pictureUrl(snapshot.photo),
    caption: { ar: "", en: "" },
    cheers: 0,
    isMine: true,
  };
}

export function useWallPosts(now: number): WallPost[] {
  const { stations } = useJourneyData();
  const [shared, setShared] = useState<WallPost[]>([]);
  const snapshots = useMySnapshots();

  useEffect(() => {
    let isCurrent = true;
    const openings = Object.fromEntries(stations.map((station) => [station.id, station.opensAt]));
    loadWall(openings).then((posts) => isCurrent && setShared(posts));
    return () => {
      isCurrent = false;
    };
  }, [stations]);

  const mine = useMemo(
    () => snapshots.filter((snapshot) => snapshot.onWall).map(postOf),
    [snapshots],
  );
  return useMemo(() => visiblePosts([...mine, ...shared], now), [mine, shared, now]);
}
