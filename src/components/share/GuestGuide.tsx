// What guests need from the stations' guest notes: arrival time, which gate, what to do
// before the ceremony, with headings in Arabic or English. Feature 25 (family share link).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import type { Station } from "@/contracts/domain";
import { useT } from "@/i18n/use-t";
import { guestLabelKeys } from "./guest-labels";

export function GuestGuide({ stations }: { stations: Station[] }) {
  const t = useT();
  const notes = stations.flatMap((station) => Object.entries(station.guests ?? {}));
  if (notes.length === 0) return null;
  return (
    <dl className="flex flex-col gap-3">
      {notes.map(([key, value]) => (
        <div key={key}>
          <dt className="font-bold">{guestLabelKeys[key] ? t(guestLabelKeys[key]) : key}</dt>
          {typeof value === "string" ? (
            <dd>{value}</dd>
          ) : (
            <dd>
              <ul className="list-disc ps-5">
                {Object.entries(value).map(([who, where]) => (
                  <li key={who}>
                    {who}: <span className="font-bold">{where}</span>
                  </li>
                ))}
              </ul>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
