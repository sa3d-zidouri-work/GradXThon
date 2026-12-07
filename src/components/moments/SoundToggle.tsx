// Turns celebration sound and vibration on or off; the choice is saved on the phone.
// Feature 35 (sound and haptics). Owner: stream 4 (moments, sharing and offline).
"use client";

import { setSoundOn, useSoundOn } from "./sound-setting";

export function SoundToggle() {
  const isOn = useSoundOn();
  return (
    <button
      aria-pressed={isOn}
      className="self-start rounded-full border border-line px-3 py-1 text-sm pointer-coarse:min-h-11 text-text-quiet"
      onClick={() => setSoundOn(!isOn)}
    >
      أصوات الاحتفال والاهتزاز: {isOn ? "تعمل" : "متوقفة"}
    </button>
  );
}
