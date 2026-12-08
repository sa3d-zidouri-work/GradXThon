// Turns celebration sound and vibration on or off; the choice is saved on the phone.
// In Arabic and English. Feature 35 (sound and haptics).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useT } from "@/i18n/use-t";
import { setSoundOn, useSoundOn } from "./sound-setting";

export function SoundToggle() {
  const isOn = useSoundOn();
  const t = useT();
  return (
    <button
      aria-pressed={isOn}
      className="self-start rounded-full border border-line px-3 py-1 text-sm pointer-coarse:min-h-11 text-ink-quiet"
      onClick={() => setSoundOn(!isOn)}
    >
      {t("moments.sound", { state: isOn ? t("moments.soundOn") : t("moments.soundOff") })}
    </button>
  );
}
