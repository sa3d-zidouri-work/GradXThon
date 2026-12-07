// Where the station card lives on the page, and how to bring it into view. On one-column
// screens the card sits under the track and the time machine; from the lg breakpoint it sits
// beside them. Used after a time machine jump and by the judge tour. Feature 28 (layout).
// Owner: stream 3 (app shell and cards).

export const stationViewId = "station-view";

/** True when the card sits under the track (below Tailwind's lg breakpoint). */
export function isOneColumn(): boolean {
  return !window.matchMedia("(min-width: 1024px)").matches;
}

/** Scrolls the station's chapter and card to the top of the screen once the page has drawn. */
export function bringStationIntoView(): void {
  requestAnimationFrame(() =>
    document.getElementById(stationViewId)?.scrollIntoView({ behavior: "smooth", block: "start" }),
  );
}
