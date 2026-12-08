// "Just for you", in Arabic and English: the graduate's own facts on this station (their day,
// their room, their invitations), shown in gold so they stand out from the general text.
// Features 4 and 7. Owner: stream 3 (app shell and cards).
"use client";

import { useT } from "@/i18n/use-t";
import type { PersonalFact } from "./personal-facts";

export function PersonalFacts({ facts }: { facts: PersonalFact[] }) {
  const t = useT();
  if (facts.length === 0) return null;
  return (
    <section className="rounded-2xl border border-brand/40 bg-brand/5 p-4">
      <h3 className="mb-2 text-sm font-bold text-brand">{t("cards.justForYou")}</h3>
      <dl className="grid gap-3 sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-sm text-ink-quiet">{fact.label}</dt>
            <dd className="text-lg font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
