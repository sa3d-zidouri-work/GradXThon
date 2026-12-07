// Swipe between station cards: drag sideways on a phone, use the arrow keys on a computer, or
// the previous/next bar under the card. In Arabic the next station waits on the left, so
// pulling the card to the right brings it in. Cards turn in depth as they swap, like pages of
// a book, and a band of gold light sweeps across the new one.
// Feature 5. Owner: stream 3 (app shell and cards).
"use client";

import { AnimatePresence, motion, type PanInfo, useReducedMotionConfig } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DoneStamp } from "@/components/moments/DoneStamp";
import type { StationView } from "@/contracts/engine";
import { ArrowEndIcon, ArrowStartIcon } from "./icons";

const swipeDistance = 70;
const swipeSpeed = 450;

// direction 1 = moving forward: the new card comes from the left, the old one leaves right,
// each turned away a little in depth.
const slide = {
  enter: (direction: number) => ({
    x: direction > 0 ? "-45%" : "45%",
    rotateY: direction > 0 ? -24 : 24,
    opacity: 0,
    scale: 0.9,
  }),
  center: { x: 0, rotateY: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? "45%" : "-45%",
    rotateY: direction > 0 ? 24 : -24,
    opacity: 0,
    scale: 0.9,
  }),
};

/** The band of gold light that crosses a card as it arrives, in the travel direction. */
function ArrivalSweep({ direction }: { direction: number }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 z-10 w-2/3 bg-linear-to-r from-transparent via-gold/25 to-transparent"
      initial={{ x: direction > 0 ? "-120%" : "170%", opacity: 0 }}
      animate={{ x: direction > 0 ? "170%" : "-120%", opacity: [0, 1, 0] }}
      transition={{ duration: 1.1, ease: "easeOut", delay: 0.15 }}
    />
  );
}

interface StationCarouselProps {
  stations: StationView[];
  station: StationView;
  onSelect: (stationId: string) => void;
  children: ReactNode;
}

export function StationCarousel({ stations, station, onSelect, children }: StationCarouselProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isCalm = useReducedMotionConfig();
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
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="بطاقات المحطات"
      className="relative flex scroll-mt-16 flex-col gap-3 overflow-x-clip perspective-[1600px]"
    >
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.div
          key={station.id}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: "spring", stiffness: 280, damping: 32 }}
          drag="x"
          dragDirectionLock
          dragSnapToOrigin
          dragElastic={0.25}
          onDragEnd={handleDragEnd}
          className="relative touch-pan-y overflow-hidden rounded-[2rem]"
        >
          {children}
          {!isCalm && direction !== 0 && <ArrivalSweep direction={direction} />}
          <DoneStamp station={station} />
        </motion.div>
      </AnimatePresence>

      {/* Both corners stay clear until the page is wide: the judge tour button sits at the
          start, the helper's button at the end. On phones "previous" is just an arrow and "next"
          is the station's name on up to two lines, so the name is never cut. */}
      <div className="sticky bottom-3 z-10 mx-[4.5rem] grid grid-cols-[3rem_minmax(0,1fr)] gap-2 rounded-2xl xl:mx-0 border border-line bg-page-deep/85 p-2 shadow-xl shadow-black/40 backdrop-blur-md sm:grid-cols-2">
        <button
          type="button"
          disabled={!previous}
          onClick={() => goTo(previous)}
          aria-label={`السابقة: ${previous?.title ?? "البداية"}`}
          className="flex h-12 min-w-0 items-center justify-center gap-2 rounded-xl text-start transition-colors hover:bg-subtle disabled:opacity-30 sm:justify-start sm:px-3"
        >
          <ArrowStartIcon className="size-5 shrink-0" />
          <span className="hidden min-w-0 flex-1 flex-col sm:flex">
            <span className="text-xs opacity-75">السابقة</span>
            <span className="truncate text-sm">{previous?.title ?? "البداية"}</span>
          </span>
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => goTo(next)}
          aria-label={`التالية: ${next?.title ?? "نهاية الرحلة"}`}
          className="flex h-12 min-w-0 items-center gap-1.5 rounded-xl bg-gold px-2 font-bold text-on-gold transition hover:brightness-105 disabled:bg-subtle disabled:text-ink-quiet sm:gap-2 sm:px-3"
        >
          <span className="flex min-w-0 flex-1 flex-col text-end">
            <span className="hidden text-xs opacity-75 sm:block">التالية</span>
            <span className="line-clamp-2 text-sm leading-tight sm:truncate">
              {next?.title ?? "نهاية الرحلة"}
            </span>
          </span>
          <ArrowEndIcon className="size-5 shrink-0" />
        </button>
      </div>
    </section>
  );
}
