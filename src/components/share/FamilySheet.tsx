// "For my family": everything to share and save in one sheet (family guide link, story card,
// calendar, continue on the phone, install), instead of a block under every station.
// Features 25, 26, 27, 30, 35 and 47. Owner: stream 4 (moments, sharing and offline).
"use client";

import { Sheet } from "@/components/shell/Sheet";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { ShareMenu } from "./ShareMenu";

export function FamilySheet() {
  const openSheet = useJourneyStore((state) => state.openSheet);
  const t = useT();
  return (
    <Sheet title={t("share.sheetTitle")} onClose={() => openSheet(null)}>
      <ShareMenu />
    </Sheet>
  );
}
