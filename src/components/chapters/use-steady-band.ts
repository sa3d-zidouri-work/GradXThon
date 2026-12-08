// Keeps the page calm while a station's chapter band changes height (the film folding into
// its replay chip, or the chip opening into the film). In sight, the band glides to its new
// height; once the reader has scrolled past its top, it changes at once and the page scrolls
// by the same amount, so the card they are reading stays still. Feature 33.
// Owner: stream 8 (chapters and card objects).
"use client";

import { animate } from "motion/react";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { planBandChange, type BandChange } from "./chapter-plan";

const glide = { duration: 0.5, ease: "easeOut" } as const;

interface PendingChange {
  /** The band's height just before its content changed. */
  height: number;
  /** Where the band's bottom edge sat on the screen just before the change. */
  bottom: number;
  plan: BandChange;
}

/**
 * Returns `prepareChange`: call it right before the band's content changes. It answers true
 * when the reader has scrolled past the band's top, so the change happens in place.
 */
export function useSteadyBand(
  bandRef: RefObject<HTMLElement | null>,
  isCalm: boolean,
): () => boolean {
  const pending = useRef<PendingChange | null>(null);
  const runningGlide = useRef<ReturnType<typeof animate> | null>(null);

  // Runs after every render; it only acts on the render that follows prepareChange.
  useLayoutEffect(() => {
    const band = bandRef.current;
    const change = pending.current;
    if (!band || !change) return;
    pending.current = null;
    band.style.height = "";
    band.style.overflow = "";
    const newHeight = band.offsetHeight;
    if (change.plan === "hold-page") {
      window.scrollBy(0, band.getBoundingClientRect().bottom - change.bottom);
    }
    if (change.plan !== "glide" || newHeight === change.height) return;

    band.style.height = `${change.height}px`;
    band.style.overflow = "hidden";
    const controls = animate(band, { height: [`${change.height}px`, `${newHeight}px`] }, glide);
    runningGlide.current = controls;
    controls.then(() => {
      if (runningGlide.current !== controls) return;
      runningGlide.current = null;
      band.style.height = "";
      band.style.overflow = "";
    });
  });

  return () => {
    const band = bandRef.current;
    if (!band) return false;
    runningGlide.current?.stop();
    runningGlide.current = null;
    const box = band.getBoundingClientRect();
    const plan = planBandChange({ bandTop: box.top, isCalm });
    band.style.height = `${box.height}px`;
    pending.current = { height: box.height, bottom: box.bottom, plan };
    return plan === "hold-page";
  };
}
