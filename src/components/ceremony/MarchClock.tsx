// The procession's clock inside "ليلة الحفل": the simulated time on ceremony night, a thin
// line from the moment you rise to the moment you sit back down with the stage in between,
// play and pause, and the ride along with your own figure.
// Features 10 and 15. Owner: stream 3 (app shell and cards).
"use client";

import { formatInZone } from "@/lib/time-zone";
import { startWalkWithMe, stopWalkWithMe, yourWalker } from "@/three/procession/procession-actions";
import { useProcessionClock } from "@/three/procession/procession-clock";
import type { ProcessionPlan } from "@/three/procession/procession-plan";

interface MarchClockProps {
  plan: ProcessionPlan;
  timeZone: string;
  canRide: boolean;
}

export function MarchClock({ plan, timeZone, canRide }: MarchClockProps) {
  const time = useProcessionClock((clock) => clock.time);
  const playing = useProcessionClock((clock) => clock.playing);
  const riding = useProcessionClock((clock) => clock.riding);
  const walker = yourWalker(plan);
  const from = walker ? plan.timeline.leavesSeatAt(walker) : plan.window.from;
  const to = walker ? plan.timeline.backInSeatAt(walker) : plan.window.to;
  const stage = plan.crossingAt(plan.yourPlace?.position ?? 0);
  const share = (at: number) => Math.min(1, Math.max(0, (at - from) / (to - from || 1)));
  const toggle = () => useProcessionClock.getState().setPlaying(!playing);

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
      <div className="flex items-center justify-between gap-3">
        <span className="text-3xl font-semibold tabular-nums tracking-tight">
          <bdi>
            {formatInZone(time, timeZone, {
              hour: "numeric",
              minute: "2-digit",
              second: "2-digit",
            })}
          </bdi>
        </span>
        <button
          type="button"
          onClick={toggle}
          className="grid size-11 place-items-center rounded-full bg-white text-[#0a1220] transition active:scale-95"
          aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
        >
          {playing ? <PauseGlyph /> : <PlayGlyph />}
        </button>
      </div>
      <div className="relative h-1.5 rounded-full bg-white/15" aria-hidden>
        <span
          className="absolute inset-y-0 start-0 rounded-full bg-gold"
          style={{ width: `${share(time) * 100}%` }}
        />
        <span
          className="absolute top-1/2 size-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-white ring-4 ring-gold/40"
          style={{ insetInlineStart: `${share(stage) * 100}%` }}
        />
      </div>
      <div className="flex justify-between text-[11px] text-white/55">
        <span>تقوم</span>
        <span>المنصة</span>
        <span>تعود</span>
      </div>
      {canRide && walker && (
        <button
          type="button"
          onClick={() => (riding ? stopWalkWithMe() : startWalkWithMe(plan))}
          className="rounded-full bg-gold/15 px-4 py-2.5 text-sm font-semibold text-gold ring-1 ring-gold/40 transition hover:bg-gold/25"
        >
          {riding ? "أوقف المشي معك" : "امشِ مع نفسك في المسيرة"}
        </button>
      )}
    </div>
  );
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M8 5v14l11-7z" fill="currentColor" />
    </svg>
  );
}

function PauseGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" />
    </svg>
  );
}
