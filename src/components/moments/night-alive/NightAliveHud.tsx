// What the living night writes over the 3D world: its name and the estimate label, the
// night's clock (ticked by the playback loop through a ref) with the live phase under it, a
// close button, the live counts of the night (cars, stands, chairs, marchers, homes), the
// graduate's own gold line saying where they are now, and the scrubber.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import type { ReactNode, Ref } from "react";
import { livePhaseLabels } from "@/components/helper/live-phase-labels";
import { CloseIcon } from "@/components/shell/icons";
import type { NightCounts } from "./night-alive-sim";
import { nightAliveText as text } from "./night-alive-text";
import type { NightWindow } from "./night-window";
import { NightScrubber } from "./NightScrubber";

interface NightAliveHudProps {
  window: NightWindow;
  counts: NightCounts;
  /** What the graduate is doing now, or null for a profile with no place in the line. */
  yourLine: string | null;
  firstName: string | null;
  isPlaying: boolean;
  isFilming: boolean;
  clockRef: Ref<HTMLSpanElement>;
  fillRef: Ref<HTMLDivElement>;
  inputRef: Ref<HTMLInputElement>;
  onSeek: (share: number) => void;
  onPlayPause: () => void;
  onFilm: () => void;
  onClose: () => void;
}

function Chip({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "live" }) {
  return (
    <li
      className={`rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap backdrop-blur sm:text-sm ${
        tone === "live" ? "border-gold/60 bg-gold/15 text-gold" : "border-white/20 bg-white/10"
      }`}
    >
      {children}
    </li>
  );
}

export function NightAliveHud(props: NightAliveHudProps) {
  const { counts, yourLine, firstName, isPlaying, isFilming, clockRef, fillRef, inputRef } = props;
  const { window, onSeek, onPlayPause, onFilm, onClose } = props;
  const isMarching = counts.graduatesMarching > 0;
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start gap-2 bg-linear-to-b from-[#030716] via-[#030716]/70 to-transparent px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-12 text-white sm:px-8">
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm font-bold sm:text-lg">{text.name}</p>
          <p className="text-[11px] text-gold sm:text-xs">{text.estimate}</p>
        </div>
        <div className="flex flex-col items-center">
          <span
            ref={clockRef}
            className="font-mono text-4xl font-bold tabular-nums drop-shadow-[0_2px_14px_rgb(0_0_0/0.6)] sm:text-6xl"
          />
          <span className="text-xs font-semibold text-white/80 sm:text-sm">
            {livePhaseLabels[counts.phase]}
          </span>
        </div>
        <div className="flex justify-end">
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
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#030716] via-[#030716]/85 to-transparent px-4 pt-20 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-white sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-3">
          {!isFilming && (
            <button
              type="button"
              onClick={onFilm}
              className="self-center rounded-full border border-gold/60 bg-[#030716]/70 px-4 py-1.5 text-sm font-semibold text-gold backdrop-blur hover:bg-gold/15"
            >
              {text.backToFilm}
            </button>
          )}
          {yourLine && (
            <p className="flex items-center gap-2 self-start rounded-2xl border border-gold/50 bg-gold/10 px-3 py-2 text-sm font-semibold text-white backdrop-blur sm:text-base">
              <span className="size-2.5 shrink-0 animate-pulse rounded-full bg-gold shadow-[0_0_10px] shadow-gold" />
              <span className="text-gold">{firstName ?? text.you}</span>
              <span className="min-w-0">{yourLine}</span>
            </p>
          )}
          <ul className="flex flex-wrap gap-1.5">
            <Chip>{text.counts.cars(counts.carsParked)}</Chip>
            <Chip>{text.counts.stands(counts.standsShare)}</Chip>
            {isMarching ? (
              <Chip tone="live">{text.counts.marching(counts.graduatesMarching)}</Chip>
            ) : (
              <Chip>{text.counts.seated(counts.graduatesSeated)}</Chip>
            )}
            {counts.homeShare > 0 && <Chip>{text.counts.home(counts.homeShare)}</Chip>}
          </ul>
          <NightScrubber
            window={window}
            isPlaying={isPlaying}
            fillRef={fillRef}
            inputRef={inputRef}
            onSeek={onSeek}
            onPlayPause={onPlayPause}
          />
        </div>
      </div>
    </>
  );
}
