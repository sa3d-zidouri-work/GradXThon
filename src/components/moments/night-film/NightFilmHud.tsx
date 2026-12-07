// What the night film writes over the picture: its name and a close button, the night's clock
// ticking at the top, and at the bottom the shot's station, the graduate's own line and a bar
// of chapters that jumps to any shot. The clock and the bar fills are moved by the film's
// frame loop through refs. Part of "your night in a minute". Owner: stream 4 (moments).
"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Ref } from "react";
import { CloseIcon } from "@/components/shell/icons";
import type { NightFilmWords } from "./night-film-text";
import type { NightShot } from "./night-script";

interface NightFilmHudProps {
  words: NightFilmWords;
  shots: NightShot[];
  shotIndex: number;
  hasEnded: boolean;
  introTitle: string;
  introLine: string;
  clockRef: Ref<HTMLSpanElement>;
  barRef: Ref<HTMLDivElement>;
  onJump: (shotIndex: number) => void;
  onClose: () => void;
}

const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.45 },
};

export function NightFilmHud(props: NightFilmHudProps) {
  const { words: text, shots, shotIndex, clockRef, barRef, onJump, onClose } = props;
  const shot = shots[shotIndex];
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-linear-to-b from-brand-deep from-20% via-brand-deep/70 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-14 text-white sm:px-8">
        <p className="text-sm font-semibold text-white/85">{text.name}</p>
        <div className="flex flex-col items-center">
          <span
            ref={clockRef}
            className="font-mono text-4xl font-bold tabular-nums drop-shadow-[0_2px_10px_rgb(0_0_0/0.35)] sm:text-5xl"
          />
          <span className="text-xs text-gold">
            {text.clockLabel} · {text.estimate}
          </span>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label={text.close}
          className="pointer-events-auto flex size-10 items-center justify-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>

      {!props.hasEnded && (
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-brand-deep via-brand-deep/80 to-transparent px-4 pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white sm:px-8">
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <AnimatePresence mode="wait">
              {shotIndex < 0 && (
                <motion.div key="intro" {...fade} className="flex flex-col gap-1">
                  <p className="text-3xl font-bold text-gold sm:text-4xl lg:text-5xl">
                    {props.introTitle}
                  </p>
                  <p className="text-base text-white/85">{props.introLine}</p>
                </motion.div>
              )}
              {shot && (
                <motion.div key={shot.stationId} {...fade} className="flex flex-col gap-1">
                  <p className="text-xs font-semibold text-gold">
                    {shotIndex + 1} / {shots.length}
                  </p>
                  <p className="text-3xl font-bold sm:text-4xl lg:text-5xl">{shot.title}</p>
                  <p className="text-base leading-relaxed text-white/90 sm:text-lg lg:text-xl">
                    {shot.line}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={barRef} className="flex gap-1.5" role="group" aria-label={text.name}>
              {shots.map((each, index) => (
                <button
                  key={each.stationId}
                  type="button"
                  onClick={() => onJump(index)}
                  aria-label={each.title}
                  aria-current={index === shotIndex ? "step" : undefined}
                  className="flex h-6 flex-1 items-center"
                >
                  <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                    <span
                      data-fill
                      className="absolute inset-0 origin-right rounded-full bg-gold ltr:origin-left"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
