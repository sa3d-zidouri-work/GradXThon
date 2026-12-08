// The big clock face of the night shows (the living night and the night film): the time in
// KFUPM Display with even-width digits and a smaller "م"/"ص" right beside them. The shows'
// frame loops write the time through `writeShowClock`, so React never re-renders per minute.
// Part of "the whole night, alive" and "your night in a minute". Owner: stream 4 (moments).
"use client";

import type { Ref } from "react";
import type { EpochMs } from "@/contracts/domain";

interface ShowClockProps {
  faceRef: Ref<HTMLSpanElement>;
  /** Text sizes for the digits and for the day period beside them. */
  digitsClassName: string;
  periodClassName: string;
  className?: string;
}

export function ShowClock({
  faceRef,
  digitsClassName,
  periodClassName,
  className,
}: ShowClockProps) {
  return (
    <span
      ref={faceRef}
      className={`flex items-baseline gap-1 font-display leading-none font-bold tabular-nums ${className ?? ""}`}
    >
      <span data-clock="digits" dir="ltr" className={digitsClassName} />
      <span data-clock="period" className={periodClassName} />
    </span>
  );
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function clockFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** Writes the moment's time into a clock face drawn by `ShowClock`. */
export function writeShowClock(face: HTMLElement, moment: EpochMs, timeZone: string) {
  const parts = clockFormatter(timeZone).formatToParts(new Date(moment));
  const period = parts.find((part) => part.type === "dayPeriod")?.value ?? "";
  const digits = parts
    .filter((part) => part.type !== "dayPeriod")
    .map((part) => part.value)
    .join("")
    .trim();
  const digitsFace = face.querySelector('[data-clock="digits"]');
  const periodFace = face.querySelector('[data-clock="period"]');
  if (digitsFace) digitsFace.textContent = digits;
  if (periodFace) periodFace.textContent = period;
}
