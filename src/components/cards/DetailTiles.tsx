// The station's details for this graduate's gender (time window, place, dress code, what is not
// allowed) and its general place, as labeled tiles in two columns; long tiles and a tile left
// alone in its row take the whole row. Requirement: show only relevant info.
// Labels in Arabic and English. Feature 4. Owner: stream 3 (app shell and cards).
"use client";

import type { GenderDetails } from "@/contracts/domain";
import { PinIcon, WarningIcon } from "@/components/shell/icons";
import { useLanguage } from "@/i18n/use-t";
import { detailLabel } from "./detail-labels";

type DetailEntry = [string, string | string[]];

/** Which tiles span both columns: lists, the dress code, and any tile that would sit alone. */
function wideTiles(entries: DetailEntry[]): boolean[] {
  const isWide = entries.map(([key, value]) => Array.isArray(value) || key === "dress_code");
  let rowLength = 0;
  entries.forEach((_, index) => {
    if (!isWide[index]) {
      rowLength += 1;
      return;
    }
    if (rowLength % 2 === 1) isWide[index - 1] = true;
    rowLength = 0;
  });
  if (rowLength % 2 === 1) isWide[entries.length - 1] = true;
  return isWide;
}

interface DetailTilesProps {
  details: GenderDetails | null;
  location: string;
}

export function DetailTiles({ details, location }: DetailTilesProps) {
  const language = useLanguage();
  const entries: DetailEntry[] = Object.entries(details ?? {});
  if (location && !details?.location) entries.unshift(["location", location]);
  if (entries.length === 0) return null;
  const isWide = wideTiles(entries);

  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {entries.map(([key, value], index) => (
        <div
          key={key}
          className={`flex flex-col gap-1.5 rounded-2xl border border-line p-4 ${
            isWide[index] ? "sm:col-span-2" : ""
          }`}
        >
          <dt className="flex items-center gap-1.5 text-sm text-ink-quiet">
            {key === "location" && <PinIcon className="size-4" />}
            {Array.isArray(value) && <WarningIcon className="size-4 text-red" />}
            {detailLabel(key, language) ?? key}
          </dt>
          <dd>
            {Array.isArray(value) ? (
              <ul className="flex flex-wrap gap-2">
                {value.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-red/50 bg-red/10 px-3 py-1 text-sm font-medium text-ink"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="leading-relaxed font-medium text-pretty">{value}</p>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
