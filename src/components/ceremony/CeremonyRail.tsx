// The chapter rail across the top of "ليلة الحفل": one segment per chapter, the open one in
// gold and filling, the ones seen in white. Tapping a segment flies there.
// Owner: stream 3 (app shell and cards).
"use client";

import { motion } from "motion/react";
import type { CeremonyChapter } from "./ceremony-chapters";

interface CeremonyRailProps {
  chapters: CeremonyChapter[];
  index: number;
  onPick: (index: number) => void;
}

export function CeremonyRail({ chapters, index, onPick }: CeremonyRailProps) {
  return (
    <nav aria-label="فصول ليلة الحفل" className="flex gap-1.5 sm:gap-2">
      {chapters.map((chapter, position) => {
        const isOpen = position === index;
        const isSeen = position < index;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => onPick(position)}
            aria-current={isOpen ? "step" : undefined}
            className={`group flex min-w-0 flex-col gap-2 py-2 text-start ${isOpen ? "flex-[2.2] sm:flex-1" : "flex-1"}`}
          >
            <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/15">
              {isSeen && <span className="absolute inset-0 bg-white/70" />}
              {isOpen && (
                <motion.span
                  key={chapter.id}
                  className="absolute inset-y-0 start-0 bg-gold shadow-[0_0_12px_var(--gold)]"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.4, ease: [0.2, 0.7, 0.1, 1] }}
                />
              )}
            </span>
            <span
              className={`flex items-baseline gap-1.5 truncate text-xs transition-colors ${
                isOpen ? "text-white" : "text-white/45 group-hover:text-white/75"
              }`}
            >
              <span className={`font-mono tabular-nums ${isOpen ? "text-gold" : ""}`}>
                {String(position + 1).padStart(2, "0")}
              </span>
              <span className={`${isOpen ? "inline" : "hidden sm:inline"} truncate font-medium`}>
                {chapter.label}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
