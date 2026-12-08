// The night's clock as a scrubber: a track from the first arrivals to the last bus, with the
// engine's moments marked on it (the graduate's own moment in gold), their names taking turns
// below and above the track (counted among the names shown on phones too) so neighbors never
// run into each other, a play and pause button, and a range input on top so a finger, a
// mouse or the keyboard can move through the night. The fill is moved by the playback loop
// through a ref. It runs the way the page reads: right to left in Arabic, left to right in
// English. Part of "the whole night, alive".
// Owner: stream 4 (moments).
"use client";

import type { Ref } from "react";
import { PlayIcon } from "@/components/shell/icons";
import { useLanguage } from "@/i18n/use-t";
import { nightAliveWords } from "./night-alive-text";
import { type NightWindow, shareOfNight } from "./night-window";

interface NightScrubberProps {
  window: NightWindow;
  isPlaying: boolean;
  fillRef: Ref<HTMLDivElement>;
  inputRef: Ref<HTMLInputElement>;
  onSeek: (share: number) => void;
  onPlayPause: () => void;
}

/** Marks named under the track on phones; the rest show as ticks until there is room. */
const namedOnPhones = new Set(["gates-open", "start", "your-moment"]);
const steps = 1000;

/** How many phone-named marks come before this one, so phone names take turns too. */
function namedBefore(marks: NightWindow["marks"], index: number) {
  return marks.slice(0, index).filter((mark) => namedOnPhones.has(mark.id)).length;
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export function NightScrubber(props: NightScrubberProps) {
  const { window, isPlaying, fillRef, inputRef, onSeek, onPlayPause } = props;
  const text = nightAliveWords(useLanguage());
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onPlayPause}
        aria-label={isPlaying ? text.pause : text.play}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-on-gold shadow-[0_0_24px] shadow-gold/50 transition hover:brightness-110 active:scale-95"
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon className="size-4" />}
      </button>
      <div className="relative min-w-0 flex-1 py-6">
        <div className="relative h-2 rounded-full bg-white/15">
          <div
            ref={fillRef}
            className="absolute inset-y-0 start-0 rounded-full bg-linear-to-l from-gold to-[#ff9f6b] ltr:bg-linear-to-r"
            style={{ width: "0%" }}
          />
          {window.marks.map((mark, index) => {
            const isYours = mark.id === "your-moment";
            const isAbove = index % 2 === 1;
            const isAboveOnPhones = namedBefore(window.marks, index) % 2 === 1;
            const share = shareOfNight(window, mark.at);
            return (
              <div
                key={mark.id}
                className="absolute top-1/2 flex -translate-y-1/2 translate-x-1/2 flex-col ltr:-translate-x-1/2 items-center"
                style={{ insetInlineStart: `${share * 100}%` }}
              >
                <span
                  className={
                    isYours
                      ? "size-3.5 rotate-45 rounded-[3px] bg-gold shadow-[0_0_12px] shadow-gold"
                      : "h-3.5 w-0.5 rounded-full bg-white/70"
                  }
                />
                <span
                  className={`absolute text-xs leading-none whitespace-nowrap [text-shadow:0_1px_4px_rgb(0_0_0/0.9)] sm:text-[13px] ${
                    isAboveOnPhones ? "max-sm:bottom-4" : "max-sm:top-4"
                  } ${isAbove ? "sm:bottom-4" : "sm:top-4"} ${isYours ? "font-bold text-gold" : "font-semibold text-white/90"} ${
                    namedOnPhones.has(mark.id) ? "" : "hidden sm:block"
                  }`}
                >
                  {text.mark(mark.id)}
                </span>
              </div>
            );
          })}
        </div>
        <input
          ref={inputRef}
          type="range"
          min={0}
          max={steps}
          defaultValue={0}
          aria-label={text.scrubber}
          onChange={(event) => onSeek(Number(event.target.value) / steps)}
          className="absolute inset-x-0 top-3 h-8 w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

export const scrubberSteps = steps;
