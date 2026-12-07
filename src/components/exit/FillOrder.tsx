// One parking category's lots in the order they fill, each with a bar showing how full it is
// at the moment on screen. Feature 21. Owner: stream 7 (campus, buses and exit).
"use client";

import { useJourneyData } from "@/i18n/use-journey-data";
import { type Translator, useT } from "@/i18n/use-t";
import type { LotFill } from "./lot-fill";
import { fillColor } from "./fill-color";
import { lotLabel } from "./lot-label";

interface FillOrderProps {
  name: string;
  fills: LotFill[];
  isYours: boolean;
}

function fillWords(t: Translator, share: number | null): string {
  if (share === null) return "";
  if (share >= 0.98) return t("exit.lotFull");
  return t("exit.percent", { value: Math.round(share * 100) });
}

export function FillOrder({ name, fills, isYours }: FillOrderProps) {
  const data = useJourneyData();
  const t = useT();
  return (
    <li className={`flex flex-col gap-1 ${isYours ? "font-bold" : ""}`}>
      <span className="text-sm">{name}</span>
      <ol
        className="flex flex-wrap items-center gap-1"
        aria-label={t("exit.fillOrderOf", { name })}
      >
        {fills.map((fill, index) => (
          <li key={fill.lotId} className="flex items-center gap-1">
            {index > 0 && (
              <span aria-hidden className="text-ink-quiet ltr:-scale-x-100 ltr:inline-block">
                ←
              </span>
            )}
            <span className="flex min-w-12 flex-col rounded border border-line px-2 py-0.5 text-center">
              <span>{lotLabel(data, fill.lotId)}</span>
              {fill.share !== null && (
                <>
                  <span className="h-1 w-full overflow-hidden rounded bg-line">
                    <span
                      className="block h-full"
                      style={{ width: `${fill.share * 100}%`, background: fillColor(fill.share) }}
                    />
                  </span>
                  <span className="text-xs text-ink-quiet">{fillWords(t, fill.share)}</span>
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
    </li>
  );
}
