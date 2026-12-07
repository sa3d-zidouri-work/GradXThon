// The one thing a ceremony-night chapter lets the graduate do: sit in their own chair, run
// the procession clock and ride along, or watch their stage moment again.
// Owner: stream 3 (app shell and cards).
"use client";

import { replayYourMoment } from "@/three/ceremony/ceremony-clock";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import type { ChapterId } from "./ceremony-chapters";
import { MarchClock } from "./MarchClock";

interface ChapterActionProps {
  chapter: ChapterId;
  plan: ProcessionPlan;
  timeZone: string;
  canSit: boolean;
  sitting: boolean;
  onSit: (sitting: boolean) => void;
}

const quiet =
  "w-full rounded-full bg-white/10 px-4 py-3 text-sm font-semibold ring-1 ring-white/15 transition hover:bg-white/15";

export function ChapterAction({
  chapter,
  plan,
  timeZone,
  canSit,
  sitting,
  onSit,
}: ChapterActionProps) {
  if (chapter === "seat" && canSit) {
    return (
      <button
        type="button"
        onClick={() => onSit(!sitting)}
        className={quiet}
        aria-pressed={sitting}
      >
        {sitting ? "قُم من مقعدك وارجع للأعلى" : "اجلس في مقعدك وشاهد المنصة"}
      </button>
    );
  }
  if (chapter === "march") return <MarchClock plan={plan} timeZone={timeZone} canRide={canSit} />;
  if (chapter === "moment" && plan.yourPlace) {
    return (
      <button type="button" onClick={() => replayYourMoment(plan)} className={quiet}>
        شاهد لحظتك مرة أخرى
      </button>
    );
  }
  return null;
}
