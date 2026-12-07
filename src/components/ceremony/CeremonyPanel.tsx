// The words of one ceremony-night chapter, on glass over the stadium: a large chapter number,
// the title, one or two lines, three facts, the chapter's own action, and the way on. Each
// chapter's text rises in, line after line, as the camera flies.
// Owner: stream 3 (app shell and cards).
"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import type { CeremonyChapter } from "./ceremony-chapters";

interface CeremonyPanelProps {
  chapter: CeremonyChapter;
  index: number;
  total: number;
  /** The chapter's own controls, such as "sit in your chair" or the procession clock. */
  action: ReactNode;
  nextLabel: string | null;
  onNext: () => void;
  onPrevious: (() => void) | null;
}

const line = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  shown: (order: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { delay: 0.25 + order * 0.08, duration: 0.6, ease: [0.2, 0.7, 0.1, 1] as const },
  }),
  gone: { opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.18 } },
};

export function CeremonyPanel(props: CeremonyPanelProps) {
  const { chapter, index, total } = props;
  return (
    <section
      aria-live="polite"
      className="pointer-events-auto flex max-h-[52dvh] flex-col overflow-y-auto rounded-[28px] bg-[#08101d]/75 p-5 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl sm:p-7 lg:max-h-none"
    >
      <AnimatePresence mode="wait" initial>
        <motion.div
          key={chapter.id}
          initial="hidden"
          animate="shown"
          exit="gone"
          className="flex flex-col gap-4"
        >
          <motion.p variants={line} custom={0} className="flex items-baseline gap-2">
            <span className="font-mono text-5xl font-light leading-none text-gold sm:text-6xl">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="font-mono text-sm text-white/40">
              / {String(total).padStart(2, "0")}
            </span>
          </motion.p>
          <motion.h2
            variants={line}
            custom={1}
            className="text-2xl font-bold leading-snug sm:text-3xl"
          >
            {chapter.title}
          </motion.h2>
          <motion.p
            variants={line}
            custom={2}
            className="text-[15px] leading-relaxed text-white/70"
          >
            {chapter.body}
          </motion.p>
          <motion.dl
            variants={line}
            custom={3}
            className="grid grid-flow-col auto-cols-fr divide-x divide-x-reverse divide-white/10 border-y border-white/10 py-3"
          >
            {chapter.facts.map((fact) => (
              <div
                key={fact.label}
                className="flex flex-col-reverse gap-1 px-3 first:ps-0 last:pe-0"
              >
                <dt className="text-[11px] leading-tight text-white/55">{fact.label}</dt>
                <dd className="text-xl font-semibold tabular-nums sm:text-2xl">
                  <bdi>{fact.value}</bdi>
                </dd>
              </div>
            ))}
          </motion.dl>
          {props.action && (
            <motion.div variants={line} custom={4}>
              {props.action}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex items-center gap-2">
        {props.onPrevious && (
          <button
            type="button"
            onClick={props.onPrevious}
            aria-label="الفصل السابق"
            className="grid size-12 shrink-0 place-items-center rounded-full ring-1 ring-white/20 transition hover:bg-white/10"
          >
            <Arrow back />
          </button>
        )}
        <button
          type="button"
          onClick={props.onNext}
          className="flex h-12 flex-1 items-center justify-between gap-3 rounded-full bg-gold px-5 font-semibold text-[#1a1204] shadow-[0_8px_30px_-8px_var(--gold)] transition hover:brightness-110 active:scale-[0.98]"
        >
          <span className="truncate">
            {props.nextLabel ? `التالي: ${props.nextLabel}` : "عُد إلى رحلتك"}
          </span>
          <Arrow />
        </button>
      </div>
    </section>
  );
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-5 ${back ? "-scale-x-100" : ""}`} aria-hidden>
      <path
        d="M14 6l-6 6 6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
