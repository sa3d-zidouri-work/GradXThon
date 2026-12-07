// Move between station pages: swipe sideways on a phone, use the arrow keys on a computer, or
// the previous/next buttons at the end of the page. The next station waits on the side the
// line ends: the left in Arabic, so pulling the page to the right brings it in, and the right
// in English. Feature 5. Owner: stream 3 (app shell and cards).
"use client";

import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import type { StationView } from "@/contracts/engine";
import { useLanguage, useT } from "@/i18n/use-t";
import { ArrowEndIcon, ArrowStartIcon } from "./icons";
import { useReveal } from "./use-reveal";

const swipeDistance = 80;
const swipeSpeed = 500;

// The old page fades into a blur and drifts away from the side the next station comes from;
// the new page then reveals its pieces one after another (use-reveal.ts) while the blueprint
// camera flies to the new place. `custom` is the step times the reading direction (+1 for
// Arabic, -1 for English), so the drift mirrors with the page.
const page = {
  enter: { opacity: 1 },
  center: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (drift: number) => ({
    opacity: 0,
    x: drift > 0 ? "6%" : "-6%",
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

  const t = useT();
  // +1 when the line runs right to left (Arabic), -1 when it runs left to right (English).
  const reading = useLanguage() === "ar" ? 1 : -1;
  const drift = direction * reading;

  const index = stations.findIndex((candidate) => candidate.id === station.id);
  const previous = stations[index - 1];
  const next = stations[index + 1];

  function goTo(target: StationView | undefined) {
    if (!target) return;
    onSelect(target.id);
    window.scrollTo({ top: 0 });
  }

  /** Pulling the page away from the side the next station waits on brings it in. */
  function handleDragEnd(_event: unknown, { offset, velocity }: PanInfo) {
    const pull = offset.x * reading;
    const speed = velocity.x * reading;
    if (pull > swipeDistance || speed > swipeSpeed) goTo(next);
    else if (pull < -swipeDistance || speed < -swipeSpeed) goTo(previous);
  }

  useEffect(() => {
    const towardEnd = reading > 0 ? "ArrowLeft" : "ArrowRight";
    const towardStart = reading > 0 ? "ArrowRight" : "ArrowLeft";
    function handleKey(event: KeyboardEvent) {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea");
      if (typing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === towardEnd && next) onSelect(next.id);
      if (event.key === towardStart && previous) onSelect(previous.id);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [next, previous, onSelect, reading]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("shell.stationPages")}
      className="flex flex-col gap-4"
    >
      <AnimatePresence mode="wait" initial={false} custom={drift}>
        <motion.div
          key={station.id}
          custom={drift}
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
          className="touch-pan-y"
        >
          <RevealPage>{children}</RevealPage>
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
            <span className="text-xs text-ink-quiet">{t("shell.previous")}</span>
            <span className="truncate text-sm font-semibold">
              {previous?.title ?? t("shell.journeyStart")}
            </span>
          </span>
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => goTo(next)}
          className="flex h-14 min-w-0 items-center justify-end gap-2 rounded-2xl bg-brand px-3 text-on-brand transition hover:bg-brand-deep disabled:bg-subtle disabled:text-ink-quiet"
        >
          <span className="flex min-w-0 flex-col text-end">
            <span className="text-xs opacity-80">{t("shell.next")}</span>
            <span className="truncate text-sm font-semibold">
              {next?.title ?? t("shell.journeyEnd")}
            </span>
          </span>
          <ArrowEndIcon className="size-5 shrink-0" />
        </button>
      </div>
    </section>
  );
}
