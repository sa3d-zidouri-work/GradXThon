// "Your night in a minute": the graduate's whole ceremony night as a film on the KFUPM
// blueprint. The camera swoops from their lot onto their bus, the walk to the gate, their
// seat, the march across the stage and the way out to their family, while their route grows
// in gold, the night's clock ticks and each place is named for them. It ends on the whole
// route at once, in the chosen language. The film stays on its deep teal night in the dark
// look too. Built on features 10, 14, 18 to 24 and 49. Owner: stream 4 (moments).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { buildShapes } from "@/components/blueprint/blueprint-shapes";
import type { Graduate, Profile } from "@/contracts/domain";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { walkedShare } from "./night-film-draw";
import { playFinale, playShotCue } from "./night-film-sound";
import { nightFilmWords } from "./night-film-text";
import { planNightFilm } from "./night-film-plan";
import type { NightFrame } from "./night-timeline";
import { NightFilmEnd } from "./NightFilmEnd";
import { NightFilmHud } from "./NightFilmHud";
import { NightFilmStage, type NightStageHandle } from "./NightFilmStage";
import { useNightPlayback } from "./use-night-playback";

interface NightFilmProps {
  profile: Profile;
  graduate: Graduate | null;
  onClose: () => void;
}

export function NightFilm({ profile, graduate, onClose }: NightFilmProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const text = useMemo(() => nightFilmWords(language), [language]);
  const dateLocale = language === "ar" ? undefined : localeOf(language);
  const { timeZone, ceremonyStartsAt } = data.meta;
  const calm = useReducedMotionConfig() ?? false;
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const firstName = profile.name?.trim().split(/\s+/)[0] || null;

  const film = useMemo(() => {
    const plan = planNightFilm(data, profile, graduate, calm, language);
    return { ...plan, shapes: buildShapes(data) };
  }, [data, profile, graduate, calm, language]);
  const { shots } = film.script;

  const stage = useRef<NightStageHandle>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const shownMinute = useRef<number | null>(null);
  const draw = (frame: NightFrame) => {
    stage.current?.draw(frame);
    const minute = Math.floor(frame.clock / 60_000);
    if (clock.current && minute !== shownMinute.current) {
      shownMinute.current = minute;
      clock.current.textContent = formatInZone(
        frame.clock,
        timeZone,
        { hour: "numeric", minute: "2-digit" },
        dateLocale,
      );
    }
    bar.current?.querySelectorAll<HTMLElement>("[data-fill]").forEach((fill, index) => {
      fill.style.transform = `scaleX(${walkedShare(index, frame)})`;
    });
  };
  const { shotIndex, hasEnded, playFrom } = useNightPlayback(film.timeline, draw);

  useEffect(() => {
    const flightSeconds = (film.timeline.parts[shotIndex + 1]?.flight ?? 0) / 1000;
    if (shotIndex === shots.length) playFinale(flightSeconds);
    else if (shotIndex >= 0) {
      playShotCue(shotIndex, flightSeconds, shots[shotIndex].stationId === "procession");
    }
  }, [shotIndex, shots, film.timeline]);

  const closeOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onClose();
  });
  useEffect(() => {
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const liveTheNight = () => {
    setSimulatedNow(ceremonyStartsAt);
    onClose();
  };
  const date = formatInZone(
    ceremonyStartsAt,
    timeZone,
    { day: "numeric", month: "long" },
    dateLocale,
  );

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={text.name}
      className="fixed inset-0 z-50 overflow-hidden bg-brand-deep dark:[--brand-deep:#1f454a]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <NightFilmStage
        ref={stage}
        shapes={film.shapes}
        focus={film.views.focuses[Math.min(shotIndex + 1, film.views.focuses.length - 1)]}
        blocks={data.seating.blocks}
        shots={shots}
        walkerName={firstName ?? text.you}
      />
      <NightFilmHud
        words={text}
        shots={shots}
        shotIndex={shotIndex}
        hasEnded={hasEnded}
        introTitle={text.introTitle(firstName)}
        introLine={text.introLine(date)}
        clockRef={clock}
        barRef={bar}
        onJump={playFrom}
        onClose={onClose}
      />
      {hasEnded && (
        <NightFilmEnd
          words={text}
          firstName={firstName}
          walkedMeters={film.script.walkedMeters}
          rodeMeters={film.script.rodeMeters}
          placeCount={shots.length}
          onAgain={() => playFrom(-1)}
          onLiveTheNight={liveTheNight}
          onClose={onClose}
        />
      )}
    </motion.div>
  );
}
