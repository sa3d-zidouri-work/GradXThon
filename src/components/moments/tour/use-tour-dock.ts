// Where the judge tour's bar lives: on wide screens, the dock in the journey's side column
// (under the header, so it never covers the station card or the track); on phones, null, so
// the bar docks at the bottom of the screen instead. It follows the window's width and the
// dock appearing when the journey opens. Feature 46 (judge tour).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useSyncExternalStore } from "react";
import { tourDockId } from "./tour-page";

const wideQuery = "(min-width: 1024px)";

function watchPage(onChange: () => void): () => void {
  const query = window.matchMedia(wideQuery);
  const observer = new MutationObserver(onChange);
  query.addEventListener("change", onChange);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    query.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

const findDock = () =>
  window.matchMedia(wideQuery).matches ? document.getElementById(tourDockId) : null;

/** The side-column dock on a wide screen, or null where the bar docks at the bottom. */
export function useTourDock(): HTMLElement | null {
  return useSyncExternalStore(watchPage, findDock, () => null);
}
