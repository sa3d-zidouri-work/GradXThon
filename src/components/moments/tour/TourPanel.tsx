// The judge tour's start panel: what the tour does, the persona switcher, and start; once a
// tour has finished, the shows to try by hand, replay and back to real time. Feature 46.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { getJourneyData } from "@/data";
import { useJourneyStore } from "@/state/journey-store";
import { PersonaPicker } from "./PersonaPicker";
import { randomGraduateProfile } from "./random-graduate";
import { TourEncore } from "./TourEncore";

interface TourPanelProps {
  hasFinished: boolean;
  onStart: () => void;
  onClose: () => void;
}

export function TourPanel({ hasFinished, onStart, onClose }: TourPanelProps) {
  const hasProfile = useJourneyStore((state) => state.profile !== null);
  const setProfile = useJourneyStore((state) => state.setProfile);
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  // A judge who presses start straight away gets a sample graduate picked for them.
  const start = () => {
    if (!hasProfile) setProfile(randomGraduateProfile(getJourneyData()));
    onStart();
  };

  return (
    <div
      role="dialog"
      aria-label="جولة المحكّمين"
      className="fixed inset-x-4 bottom-20 z-30 mx-auto flex max-h-[calc(100dvh-6rem)] max-w-xl flex-col gap-3 overflow-y-auto lg:bottom-4 rounded-xl border border-brand/50 bg-card p-4 shadow-lg shadow-brand-deep/10"
    >
      <h2 className="text-lg font-bold text-brand">جولة المحكّمين</h2>
      <p className="text-sm text-ink-quiet">
        {hasFinished
          ? "انتهت الجولة. جرّب العروض بنفسك، أو أعدها بخريج آخر، أو عد إلى الوقت الحقيقي."
          : "اختر خريجًا من بيانات المنظمين، أو ابدأ مباشرة ونختار لك واحدًا، وشاهد المحطات كلها تمر وحدها في دقيقتين تقريبًا، من أول يوم حتى ليلة الحفل."}
      </p>
      {hasFinished && <TourEncore />}
      <PersonaPicker />
      <div className="flex flex-wrap gap-2">
        <button className="rounded bg-brand px-4 py-2 font-bold text-on-brand" onClick={start}>
          {hasFinished ? "أعد الجولة" : "ابدأ الجولة"}
        </button>
        {hasFinished && (
          <button
            className="rounded border border-line px-4 py-2"
            onClick={() => setSimulatedNow(null)}
          >
            العودة إلى الوقت الحقيقي
          </button>
        )}
        <button className="ms-auto rounded px-4 py-2 text-ink-quiet" onClick={onClose}>
          إغلاق
        </button>
      </div>
    </div>
  );
}
