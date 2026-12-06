// "لضيوفك": what the graduate's family needs to know on this station (their gates, when the
// welcome starts, what is on outside the stadium), so the graduate can pass it on.
// Feature 4. Owner: stream 3 (app shell and cards).
import type { Station } from "@/contracts/domain";
import { guestLabels } from "./detail-labels";

export function GuestInfo({ guests }: { guests: Station["guests"] }) {
  if (!guests) return null;
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-night p-4">
      <h3 className="text-lg font-bold">لضيوفك</h3>
      {Object.entries(guests).map(([key, value]) => (
        <div key={key} className="flex flex-col gap-1">
          <h4 className="text-sm text-text-quiet">{guestLabels[key] ?? key}</h4>
          {typeof value === "string" ? (
            <p className="leading-relaxed">{value}</p>
          ) : (
            <dl className="grid gap-2 sm:grid-cols-3">
              {Object.entries(value).map(([who, where]) => (
                <div key={who} className="rounded-xl border border-line px-3 py-2">
                  <dt className="text-xs text-text-quiet">{who}</dt>
                  <dd className="font-semibold">{where}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}
    </section>
  );
}
