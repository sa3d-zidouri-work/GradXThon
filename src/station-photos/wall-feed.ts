// What the class wall shows at a given moment: the posts already shared by then (newest
// first; your own always), how many each station has, and the station trending now (the most
// snapshots in the last two days). Follows the time machine, so the wall fills up as the
// journey moves on. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { WallPost } from "./types";

const HOUR = 3_600_000;

/** How far back "trending now" looks. */
export const trendWindowMs = 48 * HOUR;

export interface Trend {
  stationId: string;
  count: number;
}

/** The posts shared by this moment, newest first. Your own snapshots always show. */
export function visiblePosts(posts: WallPost[], now: number): WallPost[] {
  return posts
    .filter((post) => post.isMine || post.postedAt <= now)
    .sort((a, b) => b.postedAt - a.postedAt);
}

/** One station's posts, or all of them when no station is picked. */
export function postsAtStation(posts: WallPost[], stationId: string | null): WallPost[] {
  return stationId === null ? posts : posts.filter((post) => post.stationId === stationId);
}

export function countByStation(posts: WallPost[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const post of posts) counts.set(post.stationId, (counts.get(post.stationId) ?? 0) + 1);
  return counts;
}

/**
 * The station with the most snapshots in the last two days; on a tie, the one posted to most
 * recently. Null when nobody posted in that time.
 */
export function trendingStation(posts: WallPost[], now: number): Trend | null {
  const recent = posts.filter(
    (post) => post.postedAt <= now && post.postedAt > now - trendWindowMs,
  );
  const counts = countByStation(recent);
  const latest = new Map<string, number>();
  for (const post of recent) {
    latest.set(post.stationId, Math.max(latest.get(post.stationId) ?? 0, post.postedAt));
  }
  let trend: Trend | null = null;
  for (const [stationId, count] of counts) {
    const isBetter =
      !trend ||
      count > trend.count ||
      (count === trend.count && latest.get(stationId)! > latest.get(trend.stationId)!);
    if (isBetter) trend = { stationId, count };
  }
  return trend;
}
