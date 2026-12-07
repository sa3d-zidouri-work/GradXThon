// Buses station: the graduate's digital bus card, built from their lot and pickup
// instruction and the bus lines in data/bus-lines.json. Features 20, 24.
// Owner: stream 7 (campus, buses and exit).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { BusCard } from "./BusCard";
import { busCardCode, cardHolderName } from "./bus-card-code";
import { EstimateNote } from "./EstimateNote";
import { findYourPlan } from "./your-plan";

export function BusPanel({ profile, graduate }: StationPanelProps) {
  const data = getJourneyData();
  const { lot, bus } = findYourPlan(data, profile, graduate);
  if (!bus) return null;
  return (
    <section aria-label="حافلتك" className="flex flex-col gap-2">
      <BusCard
        bus={bus}
        lot={lot}
        holderName={cardHolderName(data.meta.batch, profile, graduate)}
        code={busCardCode(data.meta.batch, profile, bus)}
      />
      {data.busLines.estimate && (
        <EstimateNote>
          مسارات الحافلات من خريطة المواقف المعتمدة، ومواضع المحطات تقديرية.
        </EstimateNote>
      )}
    </section>
  );
}
