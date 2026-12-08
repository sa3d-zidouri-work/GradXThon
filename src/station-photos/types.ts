// The shapes of station snapshots: the graduate's own snapshot of a station (kept on the
// device), a post on the class wall, and the wall source, the one place the wall's posts come
// from. Swap the source (sample album today, the university's storage later) and nothing else
// changes. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { Language } from "@/i18n/language";

/** Epoch milliseconds. */
type Moment = number;

/** The graduate's snapshot of one station. Stays on the device unless they share it. */
export interface MySnapshot {
  stationId: string;
  /** The moment it was taken (the time machine's moment when one is set). */
  takenAt: Moment;
  /** The photo, made smaller for the phone; null when they chose the stamp only. */
  photo: Blob | null;
  /** True once the graduate chose to show it on the class wall. */
  onWall: boolean;
}

/** One snapshot on the class wall. */
export interface WallPost {
  id: string;
  stationId: string;
  /** Who posted it, by student id in data/graduates.json; null for your own snapshot. */
  studentId: string | null;
  postedAt: Moment;
  /** A picture URL, or null for a stamp-only post. */
  photoUrl: string | null;
  caption: Record<Language, string>;
  cheers: number;
  /** True for the graduate's own snapshot. */
  isMine: boolean;
}

/** Each station's opening moment, which sample posts are timed from. */
export type StationOpenings = Record<string, Moment>;

/** Where the class wall's posts come from. */
export interface WallSource {
  /** Every post the source holds; the screen decides which ones are visible yet. */
  loadPosts(openings: StationOpenings): Promise<WallPost[]>;
}
