// The door into "ليلة الحفل": the real stadium on the night of the last ceremony, the
// chapters waiting inside, and one gold button. The home page, the seating station and the
// certificate station each open it on their own chapter.
// Owner: stream 3 (app shell and cards).
"use client";

import type { ChapterId } from "./ceremony-chapters";
import { useCeremony } from "./ceremony-store";

interface CeremonyPosterProps {
  chapter: ChapterId;
  title: string;
  line: string;
  /** Short words for the chapters waiting inside, shown as a row. */
  steps: string[];
  size?: "hero" | "card";
}

export function CeremonyPoster({
  chapter,
  title,
  line,
  steps,
  size = "card",
}: CeremonyPosterProps) {
  const openAt = useCeremony((state) => state.openAt);
  const isHero = size === "hero";

  return (
    <button
      type="button"
      onClick={() => openAt(chapter)}
      className={`group relative isolate flex w-full flex-col justify-end overflow-hidden rounded-3xl bg-[#04070d] text-start text-white shadow-xl shadow-brand-deep/20 ring-1 ring-black/5 ${
        isHero ? "min-h-[min(48vh,380px)] lg:min-h-[400px]" : "min-h-[260px]"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a static photo, no resizing needed */}
      <img
        src="/media/stadium-night.jpg"
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover opacity-80 transition duration-[1600ms] ease-out group-hover:scale-[1.04] group-hover:opacity-95"
      />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#04070d] via-[#04070d]/55 to-[#04070d]/10" />
      <span className="absolute start-5 top-5 flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-xs backdrop-blur">
        <span className="size-1.5 animate-pulse rounded-full bg-gold" />
        تجربة ثلاثية الأبعاد
      </span>
      <span className="flex flex-col gap-3 p-5 sm:p-7">
        <span className={`font-bold leading-tight ${isHero ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
          {title}
        </span>
        <span className="max-w-md text-[15px] leading-relaxed text-white/75">{line}</span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/55">
          {steps.map((step, index) => (
            <span key={step} className="flex items-baseline gap-1.5">
              <span className="font-mono text-gold">{String(index + 1).padStart(2, "0")}</span>
              {step}
            </span>
          ))}
        </span>
        <span className="mt-1 inline-flex h-12 w-fit items-center gap-3 rounded-full bg-gold px-6 font-semibold text-[#1a1204] shadow-[0_8px_30px_-8px_var(--gold)] transition group-hover:brightness-110 group-active:scale-[0.98]">
          ادخل ليلة الحفل
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path
              d="M14 6l-6 6 6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
    </button>
  );
}
