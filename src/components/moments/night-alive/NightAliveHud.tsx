// What the living night writes over the 3D world: its name, the night's clock (ticked by the
// playback loop through a ref) with the live phase under it, a close button, the live count
// of graduates seated or marching (hidden while it is zero), the graduate's own gold line
// saying where they are now, and the scrubber. Its two panels carry data-hud-edge so the
// world's name tags keep clear of them. In Arabic and English.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import type { ReactNode, Ref } from "react";
import { CloseIcon } from "@/components/shell/icons";
import type { LivePhase } from "@/contracts/engine";
import type { MessageKey } from "@/i18n/messages";
import { useLanguage, useT } from "@/i18n/use-t";
import type { NightCounts } from "./night-alive-sim";
import { nightAliveWords } from "./night-alive-text";
import type { NightWindow } from "./night-window";
import { NightScrubber } from "./NightScrubber";
import { ShowClock } from "./ShowClock";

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

/** The night's phases, named as the helper's live banner names them (feature 42). */
const phaseKeys: Record<LivePhase, MessageKey> = {
  before: "helper.phaseBefore",
  "gates-open": "helper.phaseGatesOpen",
  seated: "helper.phaseSeated",
  speeches: "helper.phaseSpeeches",
  procession: "helper.phaseProcession",
  exit: "helper.phaseExit",
  after: "helper.phaseAfter",
};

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
  const isSeating = !isMarching && counts.graduatesSeated > 0;
  const t = useT();
  const text = nightAliveWords(useLanguage());
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-[#030716] via-[#030716]/70 to-transparent px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-12 text-white sm:px-8">
        <div data-hud-edge="top" className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
          <p className="line-clamp-2 min-w-0 pt-2 text-sm leading-tight font-bold text-balance sm:text-lg">{text.name}</p>
          <div className="flex flex-col items-center gap-1.5">
            <ShowClock
              faceRef={clockRef}
              digitsClassName="text-4xl sm:text-6xl"
              periodClassName="text-lg sm:text-2xl"
              className="drop-shadow-[0_2px_14px_rgb(0_0_0/0.6)]"
            />
            <span className="text-xs font-semibold text-white/85 sm:text-sm">
              {t(phaseKeys[counts.phase])}
            </span>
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
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#030716] via-[#030716]/85 to-transparent px-4 pt-20 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-white sm:px-8">
        <div data-hud-edge="bottom" className="mx-auto flex max-w-4xl flex-col gap-3">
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
          {(isMarching || isSeating) && (
            <ul className="flex flex-wrap gap-1.5">
              {isMarching ? (
                <Chip tone="live">{text.counts.marching(counts.graduatesMarching)}</Chip>
              ) : (
                <Chip>{text.counts.seated(counts.graduatesSeated)}</Chip>
              )}
            </ul>
          )}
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
