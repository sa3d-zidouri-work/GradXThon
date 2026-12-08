// The station's rules and its warning note ("no entry without an invitation"), set apart so
// they are hard to miss, under a heading in Arabic or English. Feature 4.
// Owner: stream 3 (app shell and cards).
"use client";

import { WarningIcon } from "@/components/shell/icons";
import { useT } from "@/i18n/use-t";

export function RulesList({ rules, note }: { rules: string[]; note: string | null }) {
  const t = useT();
  if (rules.length === 0 && !note) return null;
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-red/40 bg-red/5 p-4">
      <h3 className="flex items-center gap-2 font-bold text-red">
        <WarningIcon className="size-5" />
        {t("cards.headsUp")}
      </h3>
      <ul className="flex flex-col gap-1.5 ps-7">
        {rules.map((rule) => (
          <li key={rule} className="list-disc leading-relaxed marker:text-red">
            {rule}
          </li>
        ))}
        {note && <li className="list-disc leading-relaxed font-medium marker:text-red">{note}</li>}
      </ul>
    </section>
  );
}
