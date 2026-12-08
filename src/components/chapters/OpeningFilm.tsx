// The opening, the first time the journey opens. With a clip, a 16:9 film plays first and
// hands off to the live 3D stadium in the same frame; without one, the live show fills the
// screen at once: the stadium lights up, a follow spot finds the graduate's own chair, and
// their name appears with a cheer. Then it steps aside for the journey, or for ceremony night
// on the time machine, where the stadium stations come alive ("skip" while the show runs; it
// steps aside once the show's own way-on buttons appear). The voice speaks the chosen language.
// Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import { AnimatePresence, motion, useIsPresent } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { useLanguage, useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { filmTimeLimitMs, type OpeningChapter, type OpeningPlan } from "./chapter-plan";
import { AiMadeLabel, FilmCaption, Letterbox } from "./FilmDecor";
import { openingCues } from "./opening/opening-script";
import { ShowCaption } from "./opening/ShowCaption";
import { useOpeningAudio } from "./opening/use-opening-audio";
import { useOpeningGuest } from "./opening/use-opening-guest";
import { useShowMoment } from "./opening/use-show-moment";

const OpeningStadium = dynamic(
  () => import("./OpeningStadium").then((module) => module.OpeningStadium),
  { ssr: false },
);

/** Seconds the finished show stays before the journey shows, unless someone turns it. */
const lingerSeconds = 3;
/** If the 3D has drawn nothing by then (a phone without working WebGL), move on. */
const pictureTimeLimitMs = 7000;

interface OpeningFilmProps {
  opening: OpeningChapter;
  plan: Exclude<OpeningPlan, "skip">;
  tier: DeviceTier;
  onClose: () => void;
}

export function OpeningFilm({ opening, plan, tier, onClose }: OpeningFilmProps) {
  const hasFilm = opening.video !== null;
  const showsLive = plan === "film-then-live";
  const offset = hasFilm ? openingCues.showOn : 0;
  const [phase, setPhase] = useState<"film" | "show">(hasFilm ? "film" : "show");
  const [isExploring, setIsExploring] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const hasPicture = useRef(false);
  // While the opening fades out, the stadium holds its last frame instead of drawing new ones.
  const isClosing = !useIsPresent();
  const guest = useOpeningGuest();
  const { moment, secondsNow } = useShowMoment(startedAt, offset);
  const startSound = useOpeningAudio(guest?.words.spoken ?? "", useLanguage());
  const t = useT();
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const hasWayOn = phase === "show" && guest !== null && moment >= openingCues.seatFound;
  const liveTheNight = () => {
    setSimulatedNow(getJourneyData().meta.ceremonyStartsAt);
    onClose();
  };

  const startShow = () => {
    if (startedAt !== null) return;
    setStartedAt(performance.now());
    startSound(offset);
  };
  const onFirstFrame = () => {
    hasPicture.current = true;
    if (phase === "show") startShow();
  };
  const endFilm = () => {
    if (!showsLive) return onClose();
    setPhase("show");
    if (hasPicture.current) startShow();
  };
  const endFilmLater = useEffectEvent(endFilm);
  const closeLater = useEffectEvent(onClose);

  useEffect(() => {
    if (phase !== "film") return;
    const timer = setTimeout(endFilmLater, filmTimeLimitMs(opening));
    return () => clearTimeout(timer);
  }, [phase, opening]);

  useEffect(() => {
    if (phase !== "show" || startedAt !== null) return;
    const timer = setTimeout(closeLater, pictureTimeLimitMs);
    return () => clearTimeout(timer);
  }, [phase, startedAt]);

  useEffect(() => {
    if (startedAt === null || isExploring) return;
    const showMs = (openingCues.end - offset + lingerSeconds) * 1000;
    const timer = setTimeout(closeLater, startedAt + showMs - performance.now());
    return () => clearTimeout(timer);
  }, [startedAt, isExploring, offset]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && closeLater();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <motion.div
      role="dialog"
      // Always ceremony night, whatever the page look: its tokens switch to the dark values.
      data-theme="dark"
      aria-modal
      aria-label={opening.caption}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black text-white"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div
        className={hasFilm ? "relative aspect-video" : "absolute inset-0"}
        style={hasFilm ? { width: "min(100vw, calc(100dvh * 16 / 9))" } : undefined}
        onPointerDown={() => setIsExploring(true)}
      >
        {showsLive && guest && tier !== "flat" && (
          <div className="absolute inset-0">
            <OpeningStadium
              tier={tier}
              guest={guest}
              moment={moment}
              secondsNow={secondsNow}
              onFirstFrame={onFirstFrame}
              isPaused={isClosing}
            />
          </div>
        )}
        {opening.video && (
          <motion.video
            className="pointer-events-none absolute inset-0 size-full object-cover"
            src={opening.video}
            poster={opening.poster ?? undefined}
            autoPlay
            muted
            playsInline
            onEnded={endFilm}
            onError={endFilm}
            animate={{ opacity: phase === "film" ? 1 : 0 }}
            transition={{ duration: 0.8 }}
          />
        )}
        {hasFilm && <Letterbox />}
        {hasFilm && phase === "film" && <AiMadeLabel />}
        {hasFilm && phase === "film" && <FilmCaption caption={opening.caption} />}
      </div>

      {phase === "show" && guest && (
        <ShowCaption
          moment={moment}
          title={opening.caption}
          searching={guest.searching}
          words={guest.words}
          isExploring={isExploring}
          onLeave={onClose}
          onLiveTheNight={liveTheNight}
        />
      )}
      <AnimatePresence>
        {!hasWayOn && (
          <motion.button
            key="skip"
            className="absolute end-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 min-w-11 items-center justify-center rounded-full border border-white/30 bg-black/55 px-5 text-sm font-semibold text-white backdrop-blur hover:bg-black/75"
            onClick={onClose}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {t("chapters.skip")}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
