// Whether something covers the journey: a full-screen show, a dialog or the helper (any
// element marked aria-modal), and on request the judge tour's panel or bar too. The prev/next
// bar and the floating buttons hide meanwhile, so they never sit on top of show controls.
// Feature 28 (layout). Owner: stream 3 (app shell and cards).
"use client";

import { useSyncExternalStore } from "react";
import { tourBarId } from "@/components/moments/tour/tour-page";

const modalSelector = '[aria-modal="true"]';
const modalOrTourSelector = `${modalSelector}, [role="dialog"], #${tourBarId}`;

function watchPage(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-modal", "role", "id"],
  });
  return () => observer.disconnect();
}

/** True while a show, a dialog or the helper is open; with `orTour`, also while the tour is up. */
export function useOverlayOpen(orTour = false): boolean {
  const selector = orTour ? modalOrTourSelector : modalSelector;
  return useSyncExternalStore(
    watchPage,
    () => document.querySelector(selector) !== null,
    () => false,
  );
}
