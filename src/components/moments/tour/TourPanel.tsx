// The judge tour's start panel: what the tour does, the demo shortcuts (team, station 1, the
// stadium stop, phone, what makes it different), the persona switcher, and start; once a tour has finished, the
// shows to try by hand, replay and back to real time. In Arabic and
// English. Feature 46.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { DemoShortcuts } from "@/components/demo/DemoShortcuts";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { PersonaPicker } from "./PersonaPicker";
import { randomGraduateProfile } from "./random-graduate";
import { TourEncore } from "./TourEncore";

interface TourPanelProps {
  hasFinished: boolean;
  /** Where the stadium stop starts in the tour, or -1 without one. */
  stadiumStepIndex: number;
  onStart: (fromIndex?: number) => void;
  onClose: () => void;
}

export function TourPanel({ hasFinished, stadiumStepIndex, onStart, onClose }: TourPanelProps) {
  const hasProfile = useJourneyStore((state) => state.profile !== null);
  const setProfile = useJourneyStore((state) => state.setProfile);
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const data = useJourneyData();
  const t = useT();
  // A judge who presses start straight away gets a sample graduate picked for them.
  const start = (fromIndex = 0) => {
    if (!hasProfile) setProfile(randomGraduateProfile(data));
    onStart(fromIndex);
  };

  return (
    <div
      role="dialog"
      aria-label={t("moments.tourTitle")}
      className="fixed inset-x-4 bottom-20 z-30 mx-auto flex max-h-[calc(100dvh-6rem)] max-w-xl flex-col gap-3 overflow-y-auto rounded-xl border border-brand/50 bg-card p-4 shadow-lg shadow-brand-deep/10"
    >
      <h2 className="text-lg font-bold text-brand">{t("moments.tourTitle")}</h2>
      <p className="text-sm text-ink-quiet">
        {hasFinished ? t("moments.tourFinished") : t("moments.tourIntro")}
      </p>
      {hasFinished && <TourEncore />}
      <DemoShortcuts
        onPick={onClose}
        onStadium={stadiumStepIndex >= 0 ? () => start(stadiumStepIndex) : undefined}
      />
      <PersonaPicker />
      <div className="flex flex-wrap gap-2">
        <button
          className="rounded bg-brand px-4 py-2 font-bold text-on-brand"
          onClick={() => start()}
        >
          {hasFinished ? t("moments.tourReplay") : t("moments.tourStart")}
        </button>
        {hasFinished && (
          <button
            className="rounded border border-line px-4 py-2"
            onClick={() => setSimulatedNow(null)}
          >
            {t("moments.tourRealTime")}
          </button>
        )}
        <button className="ms-auto rounded px-4 py-2 text-ink-quiet" onClick={onClose}>
          {t("moments.close")}
        </button>
      </div>
    </div>
  );
}
