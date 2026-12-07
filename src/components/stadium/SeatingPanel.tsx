// Seating station panel: your block, row and seat, your gate, and a switch that previews
// your name on the stadium screens. Features 12, 13 and 45.
// Owner: stream 5 (3D stadium and world).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { useStadiumView } from "@/three/stadium/stadium-view-store";
import { blockLabel } from "./seat-labels";

export function SeatingPanel({ profile, graduate }: StationPanelProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const namePreview = useStadiumView((state) => state.namePreview);
  const setNamePreview = useStadiumView((state) => state.setNamePreview);
  const { blocks, estimate } = data.seating;
  const seat = seatForProfile(blocks, profile, graduate);
  const block = blocks.find((candidate) => candidate.id === seat?.blockId);
  const hasName = Boolean(profile.name ?? graduate?.name);

  if (!seat || !block) return null;
  return (
    <section
      className="grid gap-2 rounded-lg border border-line p-3"
      aria-label={t("stadium.yourSeat")}
    >
      <h3 className="font-bold">{t("stadium.yourSeatTitle")}</h3>
      <p>{blockLabel(block, data.colleges, language)}</p>
      {graduate ? (
        <dl className="flex flex-wrap gap-x-6 gap-y-1">
          <SeatFact label={t("stadium.zone")} value={graduate.seat.zone} />
          <SeatFact label={t("stadium.row")} value={String(seat.row)} />
          <SeatFact label={t("stadium.seat")} value={String(seat.number)} />
          <SeatFact label={t("stadium.gate")} value={graduate.stadiumGate} />
        </dl>
      ) : (
        <p className="text-sm text-ink-quiet">{t("stadium.seatNotLinked")}</p>
      )}
      <p className="text-sm text-ink-quiet">{t("stadium.goldPillar")}</p>
      {hasName && (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={namePreview}
            onChange={(event) => setNamePreview(event.target.checked)}
          />
          {t("stadium.namePreview")}
        </label>
      )}
      {estimate && <p className="text-xs text-ink-quiet">{t("stadium.seatsEstimate")}</p>}
    </section>
  );
}

function SeatFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-quiet">{label}</dt>
      <dd className="font-bold">{value}</dd>
    </div>
  );
}
