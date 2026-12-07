// The jump bar at the top of a station page: its numbered steps, with the one on screen marked,
// so the graduate always sees where they are inside the station. Feature 4.
// Owner: stream 3 (app shell and cards).
"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/use-t";
import { sectionAnchor, type StationSection } from "./station-sections";

interface SectionNavProps {
  stationId: string;
  sections: StationSection[];
}

export function SectionNav({ stationId, sections }: SectionNavProps) {
  const [currentId, setCurrentId] = useState(sections[0]?.id);
  const navRef = useRef<HTMLElement>(null);
  const t = useT();

  // The step on screen is the last one whose top has passed the upper third of the window.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      let current = sections[0]?.id;
      for (const section of sections) {
        const element = document.getElementById(sectionAnchor(stationId, section.id));
        if (element && element.getBoundingClientRect().top <= line) current = section.id;
      }
      setCurrentId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [stationId, sections]);

  // Keep the marked step in sight when the pills overflow a phone's width. Only the bar
  // scrolls sideways; the page itself must not move.
  useEffect(() => {
    const nav = navRef.current;
    const pill = nav?.querySelector("[aria-current=step]");
    if (!nav || !pill) return;
    const pillBox = pill.getBoundingClientRect();
    const navBox = nav.getBoundingClientRect();
    const offCenter = pillBox.left + pillBox.width / 2 - (navBox.left + navBox.width / 2);
    nav.scrollBy({ left: offCenter, behavior: "smooth" });
  }, [currentId]);

  return (
    <nav
      ref={navRef}
      aria-label={t("cards.stepsLabel")}
      className="sticky top-0 z-20 -mx-4 flex gap-2 overflow-x-auto bg-page/95 px-4 py-2.5 backdrop-blur sm:-mx-0 sm:rounded-2xl sm:px-2"
    >
      {sections.map((section, index) => (
        <a
          key={section.id}
          href={`#${sectionAnchor(stationId, section.id)}`}
          aria-current={section.id === currentId ? "step" : undefined}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-sm whitespace-nowrap pointer-coarse:min-h-10 text-ink-quiet transition-colors aria-[current=step]:border-brand aria-[current=step]:bg-brand aria-[current=step]:text-on-brand"
        >
          <span className="font-bold tabular-nums">{index + 1}</span>
          {section.title}
        </a>
      ))}
    </nav>
  );
}
