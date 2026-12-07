// Lets anyone pick how much 3D they want: automatic, full 3D, light 3D or the 2D map. The
// choice is saved on the phone with the rest of the journey. Feature 28.
// Owner: stream 5 (3D stadium and world).
"use client";

import type { DeviceTier } from "@/contracts/scene";
import { useJourneyStore } from "@/state/journey-store";

const choices: { tier: DeviceTier | null; label: string }[] = [
  { tier: null, label: "تلقائي" },
  { tier: "full", label: "3D كامل" },
  { tier: "lite", label: "3D خفيف" },
  { tier: "flat", label: "2D" },
];

export function TierSwitch() {
  const tierOverride = useJourneyStore((state) => state.tierOverride);
  const setTierOverride = useJourneyStore((state) => state.setTierOverride);

  return (
    <div
      role="radiogroup"
      aria-label="مستوى العرض"
      className="inline-flex overflow-hidden rounded-full border border-line bg-page/80 text-xs backdrop-blur"
    >
      {choices.map(({ tier, label }) => {
        const isChosen = tier === tierOverride;
        return (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={isChosen}
            onClick={() => setTierOverride(tier)}
            className={`px-2.5 py-1 font-bold pointer-coarse:min-h-10 pointer-coarse:px-3.5 ${isChosen ? "bg-brand text-on-brand" : "text-ink"}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
