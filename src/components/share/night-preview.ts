// The preview of the live family companion: before ceremony night the family (and a judge)
// can play the minutes around the graduate's turn, sped up, to see what the page will do.
// Plain TypeScript, tested. Feature 25 (family share link), ceremony night.
// Owner: stream 4 (moments, sharing and offline).
import { GET_READY_SECONDS } from "./family-companion";

/** The preview runs this many times faster than the real night. */
const PREVIEW_SPEED = 6;
/** It starts a little before the alert, so the family sees the wait turn into the alert. */
const LEAD_SECONDS = GET_READY_SECONDS + 30;
/** And it ends a little after the turn, on the congratulations. */
const TAIL_SECONDS = 70;

/** The moment of the night the preview shows after playing for this long. */
export function previewMoment(turnStartsAt: number, playedMs: number): number {
  return turnStartsAt - LEAD_SECONDS * 1000 + playedMs * PREVIEW_SPEED;
}

export function isPreviewOver(turnStartsAt: number, playedMs: number): boolean {
  return previewMoment(turnStartsAt, playedMs) > turnStartsAt + TAIL_SECONDS * 1000;
}
