// Swipe between station cards: drag sideways on a phone, use the arrow keys on a computer, or
// the previous/next bar under the card. The next station waits on the side the line ends: the
// left in Arabic, so pulling the card to the right brings it in, and the right in English.
// Labels are in Arabic or English. Cards turn in depth as they swap, like pages of a book, and
// a band of gold light sweeps across the new one. The bar is a solid strip pinned to the
// screen's bottom edge (full width on one-column screens) that hides while a show or dialog is
// open; on the last station its gold button leads on to "share and save".
// Feature 5. Owner: stream 3 (app shell and cards).
"use client";

import { AnimatePresence, motion, type PanInfo, useReducedMotionConfig } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DoneStamp } from "@/components/moments/DoneStamp";
import type { StationView } from "@/contracts/engine";
import { useLanguage, useT } from "@/i18n/use-t";
import { revealCardHeader, stationBarId, stationCardsId } from "./card-header-reveal";
import { ArrowEndIcon, ArrowStartIcon } from "./icons";
import { useOverlayOpen } from "./use-overlay-open";

const swipeDistance = 70;
const swipeSpeed = 450;

// drift 1 = toward the left: the new card comes from the left, the old one leaves right, each
// turned away a little in depth. Moving forward drifts left in Arabic and right in English.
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
  /** What the gold button does on the last station: lead on past the cards. */
  onFinish: () => void;
  children: ReactNode;
}

export function StationCarousel(props: StationCarouselProps) {
  const { stations, station, onSelect, onFinish, children } = props;
  const sectionRef = useRef<HTMLElement>(null);
  const isCalm = useReducedMotionConfig() ?? false;
  const isCovered = useOverlayOpen();
  const t = useT();
  // +1 when the line runs right to left (Arabic), -1 when it runs left to right (English).
  const reading = useLanguage() === "ar" ? 1 : -1;
  const [shownOrder, setShownOrder] = useState(station.order);
  const [direction, setDirection] = useState(0);
  if (station.order !== shownOrder) {
    setDirection(station.order > shownOrder ? 1 : -1);
    setShownOrder(station.order);
  }

  const drift = direction * reading;
  const index = stations.findIndex((candidate) => candidate.id === station.id);
  const previous = stations[index - 1];
  const next = stations[index + 1];

  function goTo(target: StationView | undefined) {
    if (!target) return;
    onSelect(target.id);
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    const behavior = isCalm ? "instant" : "smooth";
    if (top < 0) sectionRef.current?.scrollIntoView({ behavior, block: "start" });
    else revealCardHeader(target.id, isCalm);
  }

  /** Pulling the card away from the side the next station waits on brings it in. */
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
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={t("shell.stationCards")}
      className="relative flex scroll-mt-16 flex-col gap-3"
    >
      <div id={stationCardsId} className="relative overflow-x-clip perspective-[1600px]">
        <AnimatePresence mode="popLayout" initial={false} custom={drift}>
          <motion.div
            key={station.id}
            custom={drift}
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
            {!isCalm && direction !== 0 && <ArrivalSweep direction={drift} />}
            <DoneStamp station={station} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div
        id={stationBarId}
        className={`sticky bottom-0 z-20 -mx-4 bg-page px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-5 before:bg-linear-to-t before:from-page before:to-transparent sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 ${
          isCovered ? "invisible" : ""
        }`}
      >
        {/* Below lg the helper and tour buttons sit at the two ends of this row. */}
        <div className="mx-14 grid grid-cols-[3rem_minmax(0,1fr)] gap-2 sm:grid-cols-2 lg:mx-0">
          <button
            type="button"
            disabled={!previous}
            onClick={() => goTo(previous)}
            aria-label={t("shell.previousStation", {
              title: previous?.title ?? t("shell.journeyStart"),
            })}
            className="flex h-12 min-w-0 items-center justify-center gap-2 rounded-xl border border-line bg-card text-start transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:border-dashed disabled:bg-transparent disabled:text-ink-quiet disabled:opacity-60 sm:justify-start sm:px-3"
          >
            <ArrowStartIcon className="size-5 shrink-0" />
            <span className="hidden min-w-0 flex-1 flex-col sm:flex">
              <span className="text-xs opacity-75">{t("shell.previous")}</span>
              <span className="truncate text-sm">{previous?.title ?? t("shell.journeyStart")}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => (next ? goTo(next) : onFinish())}
            aria-label={
              next ? t("shell.nextStation", { title: next.title }) : t("shell.journeyEndShare")
            }
            className="flex h-12 min-w-0 items-center gap-1.5 rounded-xl bg-gold px-2 font-bold text-on-gold transition hover:brightness-105 sm:gap-2 sm:px-3"
          >
            <span className="flex min-w-0 flex-1 flex-col text-end">
              <span className="hidden text-xs opacity-75 sm:block">
                {next ? t("shell.next") : t("shell.shareAndSave")}
              </span>
              <span className="line-clamp-2 text-sm leading-tight sm:truncate">
                {next?.title ?? t("shell.journeyEnd")}
              </span>
            </span>
            <ArrowEndIcon className="size-5 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
