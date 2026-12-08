// The class wall shows only what was shared by the journey's moment (your own always), counts
// each station, and finds the station trending in the last two days.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import type { WallPost } from "@/station-photos/types";
import {
  countByStation,
  postsAtStation,
  trendingStation,
  trendWindowMs,
  visiblePosts,
} from "@/station-photos/wall-feed";

const HOUR = 3_600_000;
const now = Date.UTC(2027, 3, 15, 22, 0);

function post(id: string, stationId: string, hoursAgo: number, isMine = false): WallPost {
  return {
    id,
    stationId,
    studentId: isMine ? null : "s1",
    postedAt: now - hoursAgo * HOUR,
    photoUrl: null,
    caption: { ar: "", en: "" },
    cheers: 0,
    isMine,
  };
}

describe("class wall feed", () => {
  const posts = [
    post("old", "gown-pickup", 200),
    post("gate", "gate", 3),
    post("later", "after", -2),
    post("mine-later", "after", -5, true),
    post("seat-1", "seating", 2),
    post("seat-2", "seating", 1),
  ];

  it("shows what was shared by now, newest first, and your own even if dated later", () => {
    expect(visiblePosts(posts, now).map((shown) => shown.id)).toEqual([
      "mine-later",
      "seat-2",
      "seat-1",
      "gate",
      "old",
    ]);
  });

  it("filters by station, or keeps all when none is picked", () => {
    expect(postsAtStation(posts, "seating")).toHaveLength(2);
    expect(postsAtStation(posts, null)).toHaveLength(posts.length);
  });

  it("counts posts per station", () => {
    expect(countByStation(posts).get("after")).toBe(2);
    expect(countByStation(posts).has("parking")).toBe(false);
  });

  it("trends the busiest station of the last two days, and ignores what is not shared yet", () => {
    expect(trendingStation(posts, now)).toEqual({ stationId: "seating", count: 2 });
  });

  it("breaks a tie with the station posted to most recently", () => {
    const tie = [post("a", "gate", 5), post("b", "parking", 1)];
    expect(trendingStation(tie, now)?.stationId).toBe("parking");
  });

  it("has no trend when nothing was shared in the window", () => {
    expect(trendingStation([post("old", "gate", trendWindowMs / HOUR + 1)], now)).toBeNull();
  });
});
