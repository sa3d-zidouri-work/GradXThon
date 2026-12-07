// One parking category's lots in the order to try them: if the first is full, move to the
// next. Feature 21. Owner: stream 7 (campus, buses and exit).
import { getJourneyData } from "@/data";
import { lotLabel } from "./lot-label";

interface LotOrderProps {
  name: string;
  lotIds: string[];
  isYours: boolean;
}

export function LotOrder({ name, lotIds, isYours }: LotOrderProps) {
  const data = getJourneyData();
  return (
    <li className={`flex flex-col gap-1.5 rounded-xl p-3 ${isYours ? "bg-brand-soft" : "bg-page"}`}>
      <span className={`text-sm ${isYours ? "font-bold text-brand" : "font-medium"}`}>
        {name}
        {isYours && " (فئتك)"}
      </span>
      <ol className="flex flex-wrap items-center gap-1.5" aria-label={`ترتيب مواقف ${name}`}>
        {lotIds.map((lotId, index) => (
          <li key={lotId} className="flex items-center gap-1.5">
            {index > 0 && (
              <span aria-hidden className="text-ink-quiet">
                ←
              </span>
            )}
            <span className="min-w-10 rounded-lg border border-line bg-card px-2 py-1 text-center text-sm font-semibold tabular-nums">
              {lotLabel(data, lotId)}
            </span>
          </li>
        ))}
      </ol>
    </li>
  );
}
