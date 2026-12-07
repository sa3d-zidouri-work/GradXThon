// Move between station pages: swipe sideways on a phone, use the arrow keys on a computer, or
// the previous/next buttons at the end of the page. In Arabic the next station waits on the
// left, so pulling the page to the right brings it in. Feature 5.
// Owner: stream 3 (app shell and cards).
"use client";

import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { DoneStamp } from "@/components/moments/DoneStamp";
import type { StationView } from "@/contracts/engine";
import { ArrowEndIcon, ArrowStartIcon } from "./icons";
import { useReveal } from "./use-reveal";

const swipeDistance = 80;
const swipeSpeed = 500;

// The old page fades into a blur and drifts the way the graduate is going (forward is to the
// left in Arabic); the new page then reveals its pieces one after another (use-reveal.ts)
// while the blueprint camera flies to the new place.
const page = {
  enter: { opacity: 1 },
  center: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? "6%" : "-6%",
    filter: "blur(6px)",
    transition: { duration: 0.22, ease: "easeIn" as const },
  }),
};

/** One station page, revealing its pieces in turn when it appears. */
function RevealPage({ children }: { children: ReactNode }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} data-reveal>
      {children}
    </div>
  );
}

interface StationCarouselProps {
  stations: StationView[];
  station: StationView;
  onSelect: (stationId: string) => void;
  children: ReactNode;
}

export function StationCarousel({ stations, station, onSelect, children }: StationCarouselProps) {
  const [shownOrder, setShownOrder] = useState(station.order);
  const [direction, setDirection] = useState(0);
  if (station.order !== shownOrder) {
    setDirection(station.order > shownOrder ? 1 : -1);
    setShownOrder(station.order);
  }

  const index = stations.findIndex((candidate) => candidate.id === station.id);
  const previous = stations[index - 1];
  const next = stations[index + 1];

  function goTo(target: StationView | undefined) {
    if (!target) return;
    onSelect(target.id);
    window.scrollTo({ top: 0 });
  }

  function handleDragEnd(_event: unknown, { offset, velocity }: PanInfo) {
    if (offset.x > swipeDistance || velocity.x > swipeSpeed) goTo(next);
    else if (offset.x < -swipeDistance || velocity.x < -swipeSpeed) goTo(previous);
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea");
      if (typing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft" && next) onSelect(next.id);
      if (event.key === "ArrowRight" && previous) onSelect(previous.id);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [next, previous, onSelect]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="صفحات المحطات"
      className="flex flex-col gap-4"
    >
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={station.id}
          custom={direction}
          variants={page}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2 }}
          drag="x"
          dragDirectionLock
          dragSnapToOrigin
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className="relative touch-pan-y"
        >
          <RevealPage>{children}</RevealPage>
          <DoneStamp station={station} />
        </motion.div>
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!previous}
          onClick={() => goTo(previous)}
          className="flex h-14 min-w-0 items-center gap-2 rounded-2xl border border-line bg-card px-3 text-start transition-colors hover:border-brand disabled:opacity-40"
        >
          <ArrowStartIcon className="size-5 shrink-0 text-brand" />
          <span className="flex min-w-0 flex-col">
            <span className="text-xs text-ink-quiet">السابقة</span>
            <span className="truncate text-sm font-semibold">{previous?.title ?? "البداية"}</span>
          </span>
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => goTo(next)}
          className="flex h-14 min-w-0 items-center justify-end gap-2 rounded-2xl bg-brand px-3 text-on-brand transition hover:bg-brand-deep disabled:bg-subtle disabled:text-ink-quiet"
        >
          <span className="flex min-w-0 flex-col text-end">
            <span className="text-xs opacity-80">التالية</span>
            <span className="truncate text-sm font-semibold">{next?.title ?? "نهاية الرحلة"}</span>
          </span>
          <ArrowEndIcon className="size-5 shrink-0" />
        </button>
      </div>
    </section>
  );
}
