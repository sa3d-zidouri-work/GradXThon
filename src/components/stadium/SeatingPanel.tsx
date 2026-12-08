// Seating station panel: your row and column in large figures, your block and gate, and a
// gold check box that previews your name on the stadium screens, in Arabic and English.
// Features 12, 13 and 45.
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
  const { blocks } = data.seating;
  const seat = seatForProfile(blocks, profile, graduate);
  const block = blocks.find((candidate) => candidate.id === seat?.blockId);
  const hasName = Boolean(profile.name ?? graduate?.name);

  if (!seat || !block) return null;
  return (
    <section
      className="grid gap-3 rounded-2xl border border-line p-4"
      aria-label={t("stadium.yourSeat")}
    >
      <h3 className="font-bold">{t("stadium.yourSeatTitle")}</h3>
      <p>{blockLabel(block, data.colleges, language)}</p>
      {graduate ? (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <SeatFact label={t("stadium.row")} value={String(seat.row)} isMain />
          <SeatFact label={t("stadium.seatColumn")} value={String(seat.number)} isMain />
          <SeatFact label={t("stadium.zone")} value={graduate.seat.zone} />
          <SeatFact label={t("stadium.gate")} value={graduate.stadiumGate} />
        </dl>
      ) : (
        <p className="text-sm text-ink-quiet">{t("stadium.seatNotLinked")}</p>
      )}
      <p className="text-sm text-ink-quiet">{t("stadium.goldPillar")}</p>
      {hasName && (
        <label className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-page px-4 py-3 transition-colors has-checked:border-brand has-checked:bg-brand/10">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-gold"
            checked={namePreview}
            onChange={(event) => setNamePreview(event.target.checked)}
          />
          {t("stadium.namePreview")}
        </label>
      )}
    </section>
  );
}

/** One fact of the seat; the row and the column stand out, since they find the chair. */
function SeatFact({ label, value, isMain }: { label: string; value: string; isMain?: boolean }) {
  return (
    <div
      className={`flex flex-col gap-0.5 rounded-2xl px-4 py-3 ${isMain ? "bg-brand text-on-brand" : "bg-page"}`}
    >
      <dt className={`text-xs ${isMain ? "text-on-brand/80" : "text-ink-quiet"}`}>{label}</dt>
      <dd className={`font-bold tabular-nums ${isMain ? "text-4xl leading-none" : "text-lg"}`}>
        {value}
      </dd>
    </div>
  );
}
