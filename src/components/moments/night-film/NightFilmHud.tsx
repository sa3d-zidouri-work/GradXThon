// What the night film writes over the picture: its name and a close button, the night's clock
// ticking at the top, and at the bottom the shot's number ("2 من 6"), its station, the
// graduate's own line and a bar of chapters that jumps to any shot, in Arabic or English.
// Each shot's words fade in as the last ones fade out, so no shot starts without its caption.
// The clock and the bar fills are moved by the film's frame loop through refs.
// Part of "your night in a minute". Owner: stream 4 (moments).
"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Ref } from "react";
import { CloseIcon } from "@/components/shell/icons";
import { useLanguage } from "@/i18n/use-t";
import { ShowClock } from "../night-alive/ShowClock";
import { nightFilmWords } from "./night-film-text";
import type { NightShot } from "./night-script";

interface NightFilmHudProps {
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
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
  transition: { duration: 0.45 },
};

export function NightFilmHud(props: NightFilmHudProps) {
  const { shots, shotIndex, clockRef, barRef, onJump, onClose } = props;
  const shot = shots[shotIndex];
  const text = nightFilmWords(useLanguage());
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start gap-2 bg-linear-to-b from-brand-deep from-20% via-brand-deep/70 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-14 text-white sm:px-8">
        <p className="line-clamp-2 min-w-0 pt-2 text-sm leading-tight font-semibold text-balance text-white/85">{text.name}</p>
        <div className="flex flex-col items-center gap-1.5">
          <ShowClock
            faceRef={clockRef}
            digitsClassName="text-4xl sm:text-5xl"
            periodClassName="text-lg sm:text-xl"
            className="drop-shadow-[0_2px_10px_rgb(0_0_0/0.35)]"
          />
          <span className="text-xs text-gold">{text.clockLabel}</span>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label={text.close}
            className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur hover:bg-black/75"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
      </div>

      {!props.hasEnded && (
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-brand-deep via-brand-deep/80 to-transparent px-4 pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white sm:px-8">
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <div className="grid">
              <AnimatePresence>
                {shotIndex < 0 && (
                  <motion.div key="intro" {...fade} className="flex flex-col gap-1 [grid-area:1/1]">
                    <p className="text-3xl font-bold text-gold sm:text-4xl lg:text-5xl">
                      {props.introTitle}
                    </p>
                    <p className="text-base text-white/85">{props.introLine}</p>
                  </motion.div>
                )}
                {shot && (
                  <motion.div
                    key={shot.stationId}
                    {...fade}
                    className="flex flex-col gap-1 [grid-area:1/1]"
                  >
                    <p className="text-xs font-semibold text-gold">
                      {text.shotCount(shotIndex + 1, shots.length)}
                    </p>
                    <p className="text-3xl font-bold sm:text-4xl lg:text-5xl">{shot.title}</p>
                    <p className="text-base leading-relaxed text-white/90 sm:text-lg lg:text-xl">
                      {shot.line}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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
                      className="absolute inset-0 origin-right rounded-full ltr:origin-left bg-gold"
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
