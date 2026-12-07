// The small line that tells the graduate a number is our estimate, not yet confirmed by the
// organizers (rule: unconfirmed values say so). Owner: stream 7 (campus, buses and exit).
"use client";

import { useT } from "@/i18n/use-t";

export function EstimateNote({ children }: { children?: React.ReactNode }) {
  const t = useT();
  return (
    <p className="text-xs text-ink-quiet">
      <span aria-hidden>≈ </span>
      {children ?? t("exit.estimateNote")}
    </p>
  );
}
