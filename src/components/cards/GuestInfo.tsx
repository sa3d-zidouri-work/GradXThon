// "For your guests", in Arabic and English: what the graduate's family needs to know on this
// station (their gates, when the welcome starts, what is on outside the stadium), so the
// graduate can pass it on. Feature 4. Owner: stream 3 (app shell and cards).
"use client";

import type { Station } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { guestLabel } from "./detail-labels";

export function GuestInfo({ guests }: { guests: Station["guests"] }) {
  const t = useT();
  const language = useLanguage();
  if (!guests) return null;
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-page p-4">
      <h3 className="text-lg font-bold">{t("cards.forYourGuests")}</h3>
      {Object.entries(guests).map(([key, value]) => (
        <div key={key} className="flex flex-col gap-1">
          <h4 className="text-sm text-ink-quiet">{guestLabel(key, language) ?? key}</h4>
          {typeof value === "string" ? (
            <p className="leading-relaxed">{value}</p>
          ) : (
            <dl className="grid gap-2 sm:grid-cols-3">
              {Object.entries(value).map(([who, where]) => (
                <div key={who} className="rounded-xl border border-line px-3 py-2">
                  <dt className="text-xs text-ink-quiet">{who}</dt>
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
