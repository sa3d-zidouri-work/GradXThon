// Seating station panel: your row and column in large figures, your block and gate, and a
// gold check box that previews your name on the stadium screens. Features 12, 13 and 45.
// Owner: stream 5 (3D stadium and world).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { useStadiumView } from "@/three/stadium/stadium-view-store";
import { blockLabel } from "./seat-labels";

export function SeatingPanel({ profile, graduate }: StationPanelProps) {
  const data = getJourneyData();
  const namePreview = useStadiumView((state) => state.namePreview);
  const setNamePreview = useStadiumView((state) => state.setNamePreview);
  const { blocks } = data.seating;
  const seat = seatForProfile(blocks, profile, graduate);
  const block = blocks.find((candidate) => candidate.id === seat?.blockId);
  const hasName = Boolean(profile.name ?? graduate?.name);

  if (!seat || !block) return null;
  return (
    <section className="grid gap-3 rounded-2xl border border-line p-4" aria-label="مقعدك">
      <h3 className="font-bold">مقعدك في الحفل</h3>
      <p>{blockLabel(block, data.colleges)}</p>
      {graduate ? (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <SeatFact label="الصف" value={String(seat.row)} isMain />
          <SeatFact label="العمود (رقم المقعد)" value={String(seat.number)} isMain />
          <SeatFact label="المنطقة" value={graduate.seat.zone} />
          <SeatFact label="البوابة" value={graduate.stadiumGate} />
        </dl>
      ) : (
        <p className="text-sm text-ink-quiet">
          نعرض منتصف منطقة كليتك؛ يظهر صفك ومقعدك بالتحديد عند ربط بياناتك.
        </p>
      )}
      <p className="text-sm text-ink-quiet">
        العمود الذهبي في الاستاد يحدد مقعدك، وتراه عائلتك من المدرجات.
      </p>
      {hasName && (
        <label className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-page px-4 py-3 transition-colors has-checked:border-brand has-checked:bg-brand/10">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-gold"
            checked={namePreview}
            onChange={(event) => setNamePreview(event.target.checked)}
          />
          اعرض اسمي على شاشات الاستاد كما سيظهر لحظة مروري بالمنصة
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
