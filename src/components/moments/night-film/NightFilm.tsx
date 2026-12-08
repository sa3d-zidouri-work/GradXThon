// "Your night in a minute": the graduate's whole ceremony night as a film over the live 3D
// KFUPM campus and stadium (or the flat blueprint on devices without 3D, or once the browser
// takes the 3D away mid-film). The camera swoops from their lot onto their bus, the walk to
// the gate, their seat, the march across the stage and the way out to their family, while
// their route grows in gold, the night's clock ticks and each place is named for them, in
// Arabic or English. It ends on the whole route at once.
// Built on features 10, 14, 18 to 24, 28 and 49. Owner: stream 4 (moments).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { buildShapes } from "@/components/blueprint/blueprint-shapes";
import type { Graduate, Profile } from "@/contracts/domain";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { useDeviceTier } from "@/three/world/device-tier";
import { writeShowClock } from "../night-alive/ShowClock";
import { walkedShare } from "./night-film-draw";
import { playFinale, playShotCue } from "./night-film-sound";
import { nightFilmWords } from "./night-film-text";
import { planNightFilm } from "./night-film-plan";
import type { NightFrame } from "./night-timeline";
import { NightFilmEnd } from "./NightFilmEnd";
import { NightFilmHud } from "./NightFilmHud";
import { NightFilmStage, type NightStageHandle } from "./NightFilmStage";
import { useNightPlayback } from "./use-night-playback";

const NightFilmStage3D = dynamic(
  () => import("./NightFilmStage3D").then((module) => module.NightFilmStage3D),
  { ssr: false },
);

interface NightFilmProps {
  profile: Profile;
  graduate: Graduate | null;
  onClose: () => void;
}

export function NightFilm({ profile, graduate, onClose }: NightFilmProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const text = nightFilmWords(language);
  const { timeZone, ceremonyStartsAt } = data.meta;
  const calm = useReducedMotionConfig() ?? false;
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const tier = useDeviceTier();
  // If the browser takes the 3D away mid-film, the film carries on on its 2D map.
  const [is3DLost, setIs3DLost] = useState(false);
  const firstName = profile.name?.trim().split(/\s+/)[0] || null;

  const film = useMemo(() => {
    const plan = planNightFilm(data, profile, graduate, calm, language);
    return { ...plan, shapes: buildShapes(data) };
  }, [data, profile, graduate, calm, language]);
  const { shots } = film.script;
  const walkerName = firstName ?? text.you;

  const stage = useRef<NightStageHandle>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const shownMinute = useRef<number | null>(null);
  const draw = (frame: NightFrame) => {
    stage.current?.draw(frame);
    const minute = Math.floor(frame.clock / 60_000);
    if (clock.current && minute !== shownMinute.current) {
      shownMinute.current = minute;
      writeShowClock(clock.current, frame.clock, timeZone, language);
    }
    bar.current?.querySelectorAll<HTMLElement>("[data-fill]").forEach((fill, index) => {
      fill.style.transform = `scaleX(${walkedShare(index, frame)})`;
    });
  };
  const { shotIndex, hasEnded, playFrom } = useNightPlayback(film.timeline, draw);
  const focus = film.views.focuses[Math.min(shotIndex + 1, film.views.focuses.length - 1)];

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
    localeOf(language),
  );

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={text.name}
      className="blueprint-palette fixed inset-0 z-50 overflow-hidden bg-brand-deep"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {tier === "flat" || is3DLost ? (
        <NightFilmStage
          ref={stage}
          shapes={film.shapes}
          focus={focus}
          blocks={data.seating.blocks}
          shots={shots}
          walkerName={walkerName}
        />
      ) : (
        <NightFilmStage3D
          ref={stage}
          focus={focus}
          shots={shots}
          walkerName={walkerName}
          tier={tier}
          collegeCode={profile.collegeCode}
          calm={calm}
          onLost={() => setIs3DLost(true)}
        />
      )}
      <NightFilmHud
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
