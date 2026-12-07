// "Listen": reads the station card aloud in the chosen language (Arabic or English), and stops
// when tapped again or when the graduate moves to another station. Feature 43.
// Owner: stream 3 (app shell and cards).
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SpeakerIcon, StopIcon } from "@/components/shell/icons";
import { useLanguage, useT } from "@/i18n/use-t";
import { canReadAloud, readAloud, stopReading } from "./read-aloud";

const neverChanges = () => () => {};

export function ReadAloudButton({ text }: { text: string }) {
  const [reading, setReading] = useState(false);
  const t = useT();
  const language = useLanguage();
  const supported = useSyncExternalStore(neverChanges, canReadAloud, () => false);

  useEffect(() => stopReading, []);

  if (!supported) return null;

  function toggle() {
    if (reading) {
      stopReading();
      setReading(false);
      return;
    }
    setReading(true);
    readAloud(text, language, () => setReading(false));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={reading}
      className="flex h-9 items-center gap-1.5 rounded-full pointer-coarse:h-11 border border-line px-3 text-sm text-ink-quiet transition-colors hover:border-line-strong hover:text-ink aria-pressed:border-brand aria-pressed:text-brand easy-read:border-brand easy-read:text-brand"
    >
      {reading ? <StopIcon className="size-4" /> : <SpeakerIcon className="size-4" />}
      {reading ? t("cards.stopListening") : t("cards.listen")}
    </button>
  );
}
