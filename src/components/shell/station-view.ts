// Where the open station page lives, and how to bring it into view after a time machine jump
// or a judge tour step. Phones show the station page alone; from the lg breakpoint it sits
// beside the journey list. Feature 28 (layout). Owner: stream 3 (app shell and cards).

export const stationViewId = "station-view";

/** True when the station page replaces the journey list (below Tailwind's lg breakpoint). */
export function isOneColumn(): boolean {
  return !window.matchMedia("(min-width: 1024px)").matches;
}

/** Scrolls to the top of the station page once the page has drawn. */
export function bringStationIntoView(): void {
  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
}
