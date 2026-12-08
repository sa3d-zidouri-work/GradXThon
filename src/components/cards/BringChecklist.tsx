// "Bring with you" as a checklist, in Arabic and English: tick each item as you pack it; ticks
// stay on the phone. A station with nothing to bring says so in one quiet line.
// Requirement: what to bring. Feature 41. Owner: stream 3 (app shell and cards).
"use client";

import { CheckIcon } from "@/components/shell/icons";
import { useT } from "@/i18n/use-t";
import { useBringChecklist } from "./bring-checklist-store";

/** The id of a station's checklist heading, so the finish button can lead back to it. */
export function bringChecklistId(stationId: string): string {
  return `bring-${stationId}`;
}

export function BringChecklist({ stationId, items }: { stationId: string; items: string[] }) {
  const packed = useBringChecklist((state) => state.packed[stationId]);
  const toggleItem = useBringChecklist((state) => state.toggleItem);
  const t = useT();
  // The organizers list nothing to bring for this station: say so, so every card answers it.
  if (items.length === 0) {
    return (
      <section aria-labelledby={bringChecklistId(stationId)} className="flex flex-col gap-1">
        <h3 id={bringChecklistId(stationId)} className="scroll-mt-24 text-lg font-bold">
          {t("cards.bringTitle")}
        </h3>
        <p className="text-sm text-ink-quiet">{t("cards.nothingToBring")}</p>
      </section>
    );
  }

  const packedCount = items.filter((item) => packed?.includes(item)).length;
  const allPacked = packedCount === items.length;

  return (
    <section aria-labelledby={bringChecklistId(stationId)} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h3 id={bringChecklistId(stationId)} className="scroll-mt-24 text-lg font-bold">
          {t("cards.bringTitle")}
        </h3>
        <span className="text-sm text-ink-quiet tabular-nums">
          {t("cards.packedOfTotal", { packed: packedCount, total: items.length })}
        </span>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item}>
            <label className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-page px-4 py-3 transition-colors has-checked:border-green/60 has-checked:bg-green/10">
              <input
                type="checkbox"
                checked={packed?.includes(item) ?? false}
                onChange={() => toggleItem(stationId, item)}
                className="peer size-5 shrink-0 accent-green"
              />
              <span className="transition-colors peer-checked:text-ink-quiet peer-checked:line-through">
                {item}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {allPacked && (
        <p
          role="status"
          className="flex animate-rise items-center gap-2 text-sm font-medium text-green"
        >
          <CheckIcon className="size-4" />
          {t("cards.allPacked")}
        </p>
      )}
    </section>
  );
}
