// Plays the night preview on the family page: while it runs, the page's clock is the
// previewed moment (so the stadium, the countdown and the companion all follow it), and it
// hands the clock back when the preview ends. Feature 25 (family share link), ceremony night.
// Owner: stream 4 (moments, sharing and offline).
import { useEffect, useState } from "react";
import { isPreviewOver, previewMoment } from "./night-preview";

/** Smooth enough for a countdown in seconds. */
const TICK_MS = 200;

export interface NightPreview {
  /** The moment the page should show: the previewed one, or the real one. */
  time: number;
  isPlaying: boolean;
  start: () => void;
  stop: () => void;
}

export function useNightPreview(now: number, turnStartsAt: number | null): NightPreview {
  const [playedMs, setPlayedMs] = useState<number | null>(null);
  const isPlaying = playedMs !== null && turnStartsAt !== null;

  useEffect(() => {
    if (!isPlaying) return;
    const startedAt = performance.now();
    const timer = setInterval(() => {
      const played = performance.now() - startedAt;
      setPlayedMs(isPreviewOver(turnStartsAt, played) ? null : played);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isPlaying, turnStartsAt]);

  return {
    time: isPlaying ? previewMoment(turnStartsAt, playedMs) : now,
    isPlaying,
    start: () => setPlayedMs(0),
    stop: () => setPlayedMs(null),
  };
}
