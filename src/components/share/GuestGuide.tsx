// What guests need from the stations' guest notes: arrival time, which gate, what to do
// before the ceremony. Feature 25 (family share link). Owner: stream 4 (moments, sharing and
// offline).
import type { Station } from "@/contracts/domain";
import { guestLabels } from "./guest-labels";

export function GuestGuide({ stations }: { stations: Station[] }) {
  const notes = stations.flatMap((station) => Object.entries(station.guests ?? {}));
  if (notes.length === 0) return null;
  return (
    <dl className="flex flex-col gap-3">
      {notes.map(([key, value]) => (
        <div key={key}>
          <dt className="font-bold">{guestLabels[key] ?? key}</dt>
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
