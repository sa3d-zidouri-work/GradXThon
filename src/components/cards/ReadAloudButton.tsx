// "استمع": reads the open station aloud in Arabic, and stops when tapped again or when the
// graduate moves to another station. It sits with the tools in the journey header, and in the
// station's top bar on phones, so each place gives it its own look.
// Feature 43. Owner: stream 3 (app shell and cards).
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SpeakerIcon, StopIcon } from "@/components/shell/icons";
import { canReadAloud, readAloud, stopReading } from "./read-aloud";

const neverChanges = () => () => {};

export function ReadAloudButton({ text, className }: { text: string; className: string }) {
  const [reading, setReading] = useState(false);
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
    readAloud(text, () => setReading(false));
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={reading} className={className}>
      {reading ? <StopIcon className="size-4" /> : <SpeakerIcon className="size-4" />}
      {reading ? "إيقاف" : "استمع"}
    </button>
  );
}
