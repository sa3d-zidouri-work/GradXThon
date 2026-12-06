// Seating station panel: your block, row and seat, your gate, and a switch that previews
// your name on the stadium screens. Features 12, 13 and 45.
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
  const { blocks, estimate } = data.seating;
  const seat = seatForProfile(blocks, profile, graduate);
  const block = blocks.find((candidate) => candidate.id === seat?.blockId);
  const hasName = Boolean(profile.name ?? graduate?.name);

  if (!seat || !block) return null;
  return (
    <section className="grid gap-2 rounded-lg border border-line p-3" aria-label="مقعدك">
      <h3 className="font-bold">مقعدك في الحفل</h3>
      <p>{blockLabel(block, data.colleges)}</p>
      {graduate ? (
        <dl className="flex flex-wrap gap-x-6 gap-y-1">
          <SeatFact label="المنطقة" value={graduate.seat.zone} />
          <SeatFact label="الصف" value={String(seat.row)} />
          <SeatFact label="المقعد" value={String(seat.number)} />
          <SeatFact label="البوابة" value={graduate.stadiumGate} />
        </dl>
      ) : (
        <p className="text-sm text-text-quiet">
          نعرض منتصف منطقة كليتك؛ يظهر صفك ومقعدك بالتحديد عند ربط بياناتك.
        </p>
      )}
      <p className="text-sm text-text-quiet">
        العمود الذهبي في الاستاد يحدد مقعدك، وتراه عائلتك من المدرجات.
      </p>
      {hasName && (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={namePreview}
            onChange={(event) => setNamePreview(event.target.checked)}
          />
          اعرض اسمي على شاشات الاستاد كما سيظهر لحظة تسلمك الشهادة
        </label>
      )}
      {estimate && (
        <p className="text-xs text-text-quiet">مواقع المقاعد تقديرية حتى يعتمدها المنظمون.</p>
      )}
    </section>
  );
}

function SeatFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-text-quiet">{label}</dt>
      <dd className="font-bold">{value}</dd>
    </div>
  );
}
