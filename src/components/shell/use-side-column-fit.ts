// Keeps the side column clear of the floating helper and tour buttons on laptops. The buttons
// stand at the bottom of the same corner, so on a short screen (or with display scaling) the
// running track would slide under them. The track shrinks to the height left above the
// buttons; if the column still does not fit at the smallest track, it scrolls up with the
// page until its foot clears the buttons, then stays there. Wider screens keep the full size.
// Feature 28 (layout). Owner: stream 3 (app shell and cards).
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { floatingReservePx } from "./floating-buttons";

/** Where the column sticks when it fits: Tailwind's top-14. */
const stickyTopPx = 56;
/** The running track's drawing is 400 by 210; it never gets narrower than this. */
const trackRatio = 400 / 210;
const smallestTrackPx = 280;
const sideBySide = "(min-width: 1024px)";

/** Returns the ref to put on the side column; `track` selects the running track inside it. */
export function useSideColumnFit(track: string): RefObject<HTMLElement | null> {
  const column = useRef<HTMLElement>(null);
  useEffect(() => {
    const aside = column.current;
    if (!aside) return;
    const wide = window.matchMedia(sideBySide);

    const fit = () => {
      if (!wide.matches) {
        aside.style.removeProperty("--track-fit");
        aside.style.removeProperty("top");
        return;
      }
      const trackBox = aside.querySelector<HTMLElement>(track);
      if (!trackBox) return;
      const room = window.innerHeight - stickyTopPx - floatingReservePx;
      const rest = aside.offsetHeight - trackBox.offsetHeight;
      const width = Math.max(smallestTrackPx, (room - rest) * trackRatio);
      aside.style.setProperty("--track-fit", `${Math.floor(width)}px`);
      // Still too tall: let it rise with the page until its foot is above the buttons.
      const overflow = aside.offsetHeight - room;
      aside.style.top = overflow > 0 ? `${stickyTopPx - overflow}px` : "";
    };

    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(aside);
    window.addEventListener("resize", fit);
    wide.addEventListener("change", fit);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", fit);
      wide.removeEventListener("change", fit);
    };
  }, [track]);
  return column;
}
