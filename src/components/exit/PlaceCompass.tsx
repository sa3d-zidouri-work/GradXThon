// The phone compass: an arrow that points to your gate or your family meeting point, with the
// distance, once you allow location and motion, in Arabic and English. Feature 32.
// Owner: stream 7.
"use client";

import { useState } from "react";
import type { GroundPoint } from "@/contracts/data-files";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { bearingBetween, frameToLatLon, metersBetween } from "./compass-math";
import { allowCompass, useCompass } from "./use-compass";

export function PlaceCompass({ target, name }: { target: GroundPoint; name: string }) {
  const { campus } = useJourneyData();
  const t = useT();
  const [isOn, setIsOn] = useState(false);
  const [isDenied, setIsDenied] = useState(false);
  const { position, heading, locationFailed } = useCompass(isOn);
  if (!campus.origin) return null;
  const place = frameToLatLon(target, campus.origin, campus.frameBearingDeg);
  const turnOn = async () => {
    const allowed = await allowCompass();
    setIsDenied(!allowed);
    setIsOn(allowed);
  };
  const bearing = position && bearingBetween(position, place);
  const arrowTurn = bearing !== null && heading !== null ? bearing - heading : null;

  if (!isOn) {
    return (
      <button
        type="button"
        onClick={turnOn}
        className="self-start rounded-full border border-brand px-3 py-1 text-brand pointer-coarse:min-h-11"
      >
        🧭 {t("exit.guideMeTo", { name })}
        {isDenied && (
          <span className="block text-xs text-ink-quiet">{t("exit.compassDenied")}</span>
        )}
      </button>
    );
  }
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <span
        aria-hidden
        className="text-4xl text-brand transition-transform"
        style={{ transform: `rotate(${arrowTurn ?? 0}deg)`, opacity: arrowTurn === null ? 0.3 : 1 }}
      >
        ⬆
      </span>
      <p className="text-sm">
        {position
          ? t("exit.distanceTo", { name, meters: Math.round(metersBetween(position, place)) })
          : t(locationFailed ? "exit.locationFailed" : "exit.findingYou")}
        {position && heading === null && t("exit.holdPhoneFlat")}
      </p>
    </div>
  );
}
