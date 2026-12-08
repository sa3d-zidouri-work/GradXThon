// The "Updated" badge on a station the organizers changed since the graduate last looked, in
// Arabic and English: tap it to see what changed, then "Got it" to clear it. Feature 48.
// Owner: stream 3 (app shell and cards).
"use client";

import { useState } from "react";
import type { DataChange } from "@/contracts/engine";
import { SparkIcon } from "@/components/shell/icons";
import { useLanguage, useT } from "@/i18n/use-t";
import { describeChange } from "./describe-change";

interface UpdatedBadgeProps {
  changes: DataChange[];
  timeZone: string;
  onSeen: () => void;
}

export function UpdatedBadge({ changes, timeZone, onSeen }: UpdatedBadgeProps) {
  const [open, setOpen] = useState(false);
  const t = useT();
  const language = useLanguage();
  if (changes.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-7 items-center gap-1 rounded-full bg-red px-2.5 text-xs font-bold text-white"
      >
        <SparkIcon className="size-3.5" />
        {t("cards.updated")}
      </button>
      {open && (
        <div className="absolute start-0 top-9 z-20 w-72 max-w-[80vw] animate-rise rounded-2xl border border-line-strong bg-subtle p-4 shadow-2xl shadow-brand-deep/10">
          <p className="mb-2 text-sm font-bold">{t("cards.whatChanged")}</p>
          <ul className="flex flex-col gap-2 text-sm">
            {changes.map((change) => {
              const { label, before, after } = describeChange(change, timeZone, language);
              return (
                <li key={change.field}>
                  <span className="text-ink-quiet">{label}:</span>{" "}
                  <del className="text-ink-quiet/70">{before}</del>{" "}
                  <ins className="font-medium text-brand no-underline">{after}</ins>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={onSeen}
            className="mt-3 h-9 w-full rounded-xl bg-brand text-sm font-bold text-on-brand"
          >
            {t("cards.gotIt")}
          </button>
        </div>
      )}
    </div>
  );
}
