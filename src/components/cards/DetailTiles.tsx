// The station's details for this graduate's gender (time window, place, dress code, what is not
// allowed) and its general place, as labeled tiles. Requirement: show only relevant info.
// Feature 4. Owner: stream 3 (app shell and cards).
import type { GenderDetails } from "@/contracts/domain";
import { PinIcon, WarningIcon } from "@/components/shell/icons";
import { detailLabels } from "./detail-labels";

interface DetailTilesProps {
  details: GenderDetails | null;
  location: string;
}

export function DetailTiles({ details, location }: DetailTilesProps) {
  const entries = Object.entries(details ?? {});
  if (location && !details?.location) entries.unshift(["location", location]);
  if (entries.length === 0) return null;

  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {entries.map(([key, value]) => (
        <div
          key={key}
          className={`flex flex-col gap-1.5 rounded-2xl border border-line p-4 ${
            Array.isArray(value) || key === "dress_code" ? "sm:col-span-2" : ""
          }`}
        >
          <dt className="flex items-center gap-1.5 text-sm text-ink-quiet">
            {key === "location" && <PinIcon className="size-4" />}
            {Array.isArray(value) && <WarningIcon className="size-4 text-red" />}
            {detailLabels[key] ?? key}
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
              <p className="leading-relaxed font-medium">{value}</p>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
