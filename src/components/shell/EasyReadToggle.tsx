// The easy-read switch: bigger text, high contrast and no motion, for anyone who needs it.
// Its label is in Arabic or English. Feature 43. Owner: stream 3 (app shell and cards).
"use client";

import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { IconButton } from "./IconButton";
import { TextSizeIcon } from "./icons";

export function EasyReadToggle() {
  const easyRead = useJourneyStore((state) => state.easyRead);
  const setEasyRead = useJourneyStore((state) => state.setEasyRead);
  const t = useT();
  return (
    <IconButton
      label={t("shell.easyReadLong")}
      aria-pressed={easyRead}
      onClick={() => setEasyRead(!easyRead)}
    >
      <TextSizeIcon className="size-5" />
    </IconButton>
  );
}
