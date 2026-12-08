// "The whole night, alive": ceremony night as one living 3D world, over the whole page. The
// campus and the stadium together at night; a clock that runs from the first arrivals to
// the last bus home while lots fill, buses run, families stream to the gates, the stands and
// chairs fill, the class marches over the stage and everyone flows out to the meeting
// plazas. The graduate's own route and figure glow gold. Close with the button or Escape.
// In Arabic and English.
// Built on features 10, 14, 16, 18 to 24, 42 and 49. Owner: stream 4 (moments).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { findYourPlan } from "@/components/exit/your-plan";
import type { Graduate, Profile } from "@/contracts/domain";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { LabelBoard } from "@/three/campus/label-board";
import { isYourMomentNow, yourMomentMessage } from "@/three/stadium/your-moment-screens";
import { useDeviceTier } from "@/three/world/device-tier";
import { showLevel } from "@/three/world/living-clock";
import { buildNightAlive, countNight } from "./night-alive-sim";
import { nightAliveWords } from "./night-alive-text";
import { NightClock } from "./night-clock";
import { nightLabels } from "./night-labels";
import { nightRates } from "./night-rates";
import { momentAtShare, shareOfNight } from "./night-window";
import { NightAliveHud } from "./NightAliveHud";
import { NightCaption } from "./NightCaption";
import { NightLabelLayer } from "./NightLabels";
import { scrubberSteps } from "./NightScrubber";
import { writeShowClock } from "./ShowClock";
import { NightWorld } from "./NightWorld";
import { useNightLoop } from "./use-night-loop";
import { newYourSpot, placeYou } from "./your-spot";

interface NightAliveProps {
  profile: Profile;
  graduate: Graduate | null;
  onClose: () => void;
}

/** Stands and show levels change the stadium in steps this small, not every frame. */
const levelSteps = 40;
const stepped = (level: number) => Math.round(level * levelSteps) / levelSteps;

export function NightAlive({ profile, graduate, onClose }: NightAliveProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const text = nightAliveWords(language);
  const tier = useDeviceTier();
  const calm = useReducedMotionConfig() ?? false;
  const [dotTier] = useState<"full" | "lite">(tier === "full" ? "full" : "lite");
  const night = useMemo(
    () => buildNightAlive(data, profile, graduate, nightRates.peoplePerDot[dotTier]),
    [data, profile, graduate, dotTier],
  );
  const plan = useMemo(() => findYourPlan(data, profile, graduate), [data, profile, graduate]);
  const yourMomentAt = night.window.marks.find((mark) => mark.id === "your-moment")?.at ?? null;
  const [clock] = useState(() => {
    const playback = new NightClock(night.window, yourMomentAt);
    if (calm) {
      playback.seek(data.meta.ceremonyStartsAt);
      playback.pause();
    }
    return playback;
  });
  const [isFilming, setIsFilming] = useState(true);
  const [boards] = useState(() => ({ far: new LabelBoard(), near: new LabelBoard() }));
  const farLayer = useRef<HTMLDivElement>(null);
  const nearLayer = useRef<HTMLDivElement>(null);

  const clockFace = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const scrubber = useRef<HTMLInputElement>(null);
  const shownMinute = useRef<number | null>(null);
  const { timeZone } = data.meta;
  const shown = useNightLoop(clock, (moment) => {
    const share = shareOfNight(night.window, moment);
    if (fill.current) fill.current.style.width = `${share * 100}%`;
    if (scrubber.current && document.activeElement !== scrubber.current) {
      scrubber.current.value = String(Math.round(share * scrubberSteps));
    }
    const minute = Math.floor(moment / 60_000);
    if (clockFace.current && minute !== shownMinute.current) {
      shownMinute.current = minute;
      writeShowClock(clockFace.current, moment, timeZone, language);
    }
  });

  const counts = countNight(night, data, shown.moment);
  const labels = nightLabels(
    data,
    plan.lot?.id ?? null,
    plan.arrival?.gateId ?? null,
    night.lots.fillsAt(shown.moment),
  );
  const yourLine = useMemo(() => {
    if (!night.you) return null;
    return nightAliveWords(language).activity(
      placeYou(night.you, night.procession, shown.moment, newYourSpot()),
      night.you,
    );
  }, [night, shown.moment, language]);
  const name = profile.name ?? graduate?.name ?? null;
  const firstName = name?.trim().split(/\s+/)[0] ?? null;
  const collegeName = data.colleges.find((college) => college.code === profile.collegeCode)?.name;
  const onStage = name !== null && isYourMomentNow(data, graduate, shown.moment);

  const closeOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onClose();
  });
  useEffect(() => {
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const playPause = () => {
    if (clock.isPlaying) clock.pause();
    else clock.play();
    shown.refresh();
  };
  const seek = (share: number) => {
    clock.seek(momentAtShare(night.window, share));
    shown.refresh();
  };

  return (
    <motion.div
      role="dialog"
      // Always ceremony night, whatever the page look: its tokens switch to the dark values.
      data-theme="dark"
      aria-modal
      aria-label={text.name}
      className="fixed inset-0 z-50 overflow-hidden bg-[#030716] text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        className="absolute inset-0"
        onPointerDown={() => setIsFilming(false)}
        onWheel={() => setIsFilming(false)}
      >
        {tier === "flat" ? (
          <p className="flex h-full items-center justify-center px-8 text-center text-white/70">
            {text.noWebGL}
          </p>
        ) : (
          <NightWorld
            data={data}
            night={night}
            clock={clock}
            tier={tier}
            lighting={{
              show: stepped(showLevel(shown.moment, data.meta)),
              crowd: stepped(counts.standsShare),
            }}
            screenMessage={
              onStage && name ? yourMomentMessage(name, collegeName, language) : undefined
            }
            isFilming={isFilming}
            places={{
              lotId: plan.lot?.id ?? null,
              lineId: plan.bus?.line.id ?? null,
              gateId: plan.arrival?.gateId ?? null,
              collegeCode: profile.collegeCode,
            }}
            labels={{
              far: { board: boards.far, layer: farLayer },
              near: { board: boards.near, layer: nearLayer },
            }}
          />
        )}
      </div>
      <NightAliveHud
        window={night.window}
        counts={counts}
        yourLine={yourLine}
        firstName={firstName}
        isPlaying={shown.isPlaying}
        isFilming={isFilming}
        clockRef={clockFace}
        fillRef={fill}
        inputRef={scrubber}
        onSeek={seek}
        onPlayPause={playPause}
        onFilm={() => setIsFilming(true)}
        onClose={onClose}
      />
      {/* Tags draw over the HUD's fades, kept clear of its panels, so none reads dimmed. */}
      <NightLabelLayer
        labels={labels.filter((label) => label.range === "far")}
        board={boards.far}
        layerRef={farLayer}
      />
      <NightLabelLayer
        labels={labels.filter((label) => label.range === "near")}
        board={boards.near}
        layerRef={nearLayer}
      />
      <NightCaption
        window={night.window}
        clock={clock}
        moment={shown.moment}
        firstName={firstName}
      />
    </motion.div>
  );
}
