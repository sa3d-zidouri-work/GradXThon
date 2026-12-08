// The rules for when a chapter plays, kept apart from React so they can be tested alone:
// each chapter plays once by itself, then waits behind a replay button; nothing moves by
// itself when the phone asks for reduced motion or data saver; and folding the film never
// moves the card the reader is reading. Features 33 and 34.
// Owner: stream 8 (chapters and card objects).
import type { ChaptersFile } from "@/contracts/data-files";
import type { DeviceTier } from "@/contracts/scene";

export type Chapter = ChaptersFile["chapters"][number];
export type OpeningChapter = ChaptersFile["opening"];

/** The memory key of the opening, next to the station ids of the chapters. */
export const openingKey = "opening";

export function findChapter(chapters: ChaptersFile, stationId: string): Chapter | null {
  return chapters.chapters.find((chapter) => chapter.stationId === stationId) ?? null;
}

/** playing = the chapter runs now; resting = a slim bar with a replay button. */
export type ChapterMode = "playing" | "resting";

interface PlaybackContext {
  hasSeen: boolean;
  mayAutoplay: boolean;
}

export function initialChapterMode({ hasSeen, mayAutoplay }: PlaybackContext): ChapterMode {
  return !hasSeen && mayAutoplay ? "playing" : "resting";
}

/**
 * How the chapter band changes height (the film folding away, or opening again): glide = in sight, it
 * glides to the new height; hold-page = the reader has scrolled past its top, so it changes
 * at once and the page scrolls by the same amount; instant = reduced motion or easy-read.
 */
export type BandChange = "glide" | "hold-page" | "instant";

interface BandContext {
  /** The band's top edge on the screen, in pixels; below zero once scrolled past. */
  bandTop: number;
  isCalm: boolean;
}

export function planBandChange({ bandTop, isCalm }: BandContext): BandChange {
  if (bandTop < 0) return "hold-page";
  return isCalm ? "instant" : "glide";
}

/**
 * skip = no opening; film-only = the clip, then straight into the journey (no WebGL);
 * film-then-live = the clip, then the live 3D stadium in the same frame.
 */
export type OpeningPlan = "skip" | "film-only" | "film-then-live";

export function planOpening(
  opening: OpeningChapter,
  { hasSeen, mayAutoplay, tier }: PlaybackContext & { tier: DeviceTier },
): OpeningPlan {
  if (hasSeen || !mayAutoplay) return "skip";
  if (tier !== "flat") return "film-then-live";
  return opening.video ? "film-only" : "skip";
}

/** How long to wait for a clip before moving on anyway (slow network, stalled video). */
export function filmTimeLimitMs(chapter: OpeningChapter): number {
  return (chapter.durationSeconds + 4) * 1000;
}

/** Station chapters play faster than recorded so the band moves on quickly (Reval, Dec 8). */
export const chapterSpeed = 1.5;

/** How long a station chapter is on screen at chapter speed. */
export function shownSeconds(chapter: OpeningChapter): number {
  return chapter.durationSeconds / chapterSpeed;
}
