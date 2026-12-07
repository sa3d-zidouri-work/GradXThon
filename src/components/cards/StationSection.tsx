// One numbered step of a station page: a number, a heading, and its content. Feature 4.
// Owner: stream 3 (app shell and cards).
import type { CSSProperties, ReactNode } from "react";

interface StationSectionProps {
  anchor: string;
  number: number;
  title: string;
  /** Its turn in the page's reveal (see use-reveal.ts). */
  revealOrder: number;
  children: ReactNode;
}

export function StationSection({
  anchor,
  number,
  title,
  revealOrder,
  children,
}: StationSectionProps) {
  return (
    <section
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      data-r
      style={{ "--r": revealOrder } as CSSProperties}
      className="flex scroll-mt-32 flex-col gap-4 rounded-3xl border border-line bg-card p-5 sm:p-6"
    >
      <h3 id={`${anchor}-title`} className="flex items-center gap-3 text-xl font-bold">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-base text-on-brand tabular-nums">
          {number}
        </span>
        {title}
      </h3>
      {children}
    </section>
  );
}
