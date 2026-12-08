// Swipe between station cards: a clear sideways finger swipe on a touch screen (100 px, twice
// as far sideways as up or down, never starting on a 3D scene, map, slider, scroller, field or
// button), the arrow keys on a computer, or the previous/next bar under the card. The card
// follows the finger only a little, so its text stays readable. The next station waits on the
// side the line ends: the left in Arabic, so pulling the card to the right brings it in, and
// the right in English. Labels are in Arabic or English. On laptops cards turn in depth as they
// swap, like pages of a book; on phones they fade with a short flat slide, and with reduced
// motion or easy-read they only fade. Thin lines of gold light race across the new card. The
// bar is a solid strip pinned to the screen's bottom edge (full width on one-column screens)
// that hides while a show or dialog is open; on the last station its gold button leads on to
// "share and save".
// Feature 5. Owner: stream 3 (app shell and cards).
"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotionConfig,
} from "motion/react";
import {
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DoneStamp } from "@/components/moments/DoneStamp";
import { SwitchStreaks } from "@/components/motion/SwitchStreaks";
import type { StationView } from "@/contracts/engine";
import { useLanguage, useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { revealCardHeader, stationBarId, stationCardsId } from "./card-header-reveal";
import { ArrowEndIcon, ArrowStartIcon } from "./icons";
import { useOverlayOpen } from "./use-overlay-open";

/** A swipe switches station only past this many pixels sideways... */
const swipeDistance = 100;
/** ...and only when it went at least this many times further sideways than up or down. */
const sidewaysRatio = 2;
/** How far the card follows the finger, at most, in pixels. */
const followLimit = 20;
/** Swipes never start on these: they have their own drag, scroll or tap. */
const ownGestures =
  "canvas, [data-station-scene], svg, input, textarea, select, button, a, [role=slider], [data-no-swipe]";

const wideQuery = "(min-width: 64rem)";

/** True from lg up, where the cards keep the book turn. */
function useIsWide(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(wideQuery);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => matchMedia(wideQuery).matches,
    () => true,
  );
}

/** True when the swipe starts inside something that scrolls sideways on its own. */
function startsInSideScroller(target: Element, card: Element): boolean {
  for (let node: Element | null = target; node && node !== card; node = node.parentElement) {
    if (node.scrollWidth > node.clientWidth + 1) {
      const overflow = getComputedStyle(node).overflowX;
      if (overflow === "auto" || overflow === "scroll") return true;
    }
  }
  return false;
}

// drift 1 = toward the left: the new card comes from the left, the old one leaves right, each
// turned away a little in depth. Moving forward drifts left in Arabic and right in English.
const bookTurn = {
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

/** Phones: a quick fade with a short, flat slide. */
const phoneSwap = {
  enter: (direction: number) => ({ x: direction > 0 ? "-12%" : "12%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? "12%" : "-12%", opacity: 0 }),
};

/** Reduced motion and easy-read: only a fade. */
const calmSwap = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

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
  const easyRead = useJourneyStore((state) => state.easyRead);
  const isWide = useIsWide();
  const swap = isCalm || easyRead ? calmSwap : isWide ? bookTurn : phoneSwap;
  const follow = useMotionValue(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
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

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    const target = event.target as Element;
    const isOwnGesture =
      target.closest(ownGestures) !== null || startsInSideScroller(target, event.currentTarget);
    swipe.current =
      event.pointerType === "mouse" || isOwnGesture ? null : { x: event.clientX, y: event.clientY };
  }

  function followSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!swipe.current) return;
    const sideways = event.clientX - swipe.current.x;
    const upDown = event.clientY - swipe.current.y;
    if (Math.abs(sideways) < Math.abs(upDown)) return;
    follow.set(Math.max(-followLimit, Math.min(followLimit, sideways / 5)));
  }

  /** Pulling the card away from the side the next station waits on brings it in. */
  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    swipe.current = null;
    animate(follow, 0, { duration: 0.2 });
    if (!start || event.type === "pointercancel") return;
    const sideways = event.clientX - start.x;
    const upDown = event.clientY - start.y;
    const isClearSwipe =
      Math.abs(sideways) >= swipeDistance && Math.abs(sideways) >= sidewaysRatio * Math.abs(upDown);
    if (!isClearSwipe) return;
    if (sideways * reading > 0) goTo(next);
    else goTo(previous);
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
            variants={swap}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              swap === bookTurn
                ? { type: "spring", stiffness: 280, damping: 32 }
                : { duration: 0.22, ease: "easeOut" }
            }
            onPointerDown={startSwipe}
            onPointerMove={followSwipe}
            onPointerUp={endSwipe}
            onPointerCancel={endSwipe}
            className="relative touch-pan-y overflow-hidden rounded-[2rem]"
          >
            <motion.div style={{ x: follow }}>{children}</motion.div>
            {!isCalm && direction !== 0 && <SwitchStreaks direction={drift} />}
            <DoneStamp station={station} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div
        id={stationBarId}
        className={`fixed inset-x-0 bottom-0 z-20 bg-page px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-5 before:bg-linear-to-t before:from-page before:to-transparent sm:px-6 lg:sticky lg:inset-x-auto lg:px-0 ${
          isCovered ? "invisible" : ""
        }`}
      >
        {/* Below lg this bar stays on screen at the bottom of the page, and the helper and tour
            buttons sit at the two ends of its row, so they never float over the page. */}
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
