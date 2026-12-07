// A hidden surprise: shake the phone anywhere in the journey and the class celebrates with
// fireworks and a cheer; women graduates throw their caps (only women wear the mortarboard
// at KFUPM), men get a bigger shower of confetti. Feature 35 (small surprises: motion and sound), reusing
// the finale celebration (feature 19). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useState } from "react";
import { getJourneyData } from "@/data";
import { findCollege } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";
import { CelebrationBurst } from "./CelebrationBurst";
import { canSenseShake } from "./motion-permission";
import { createShakeDetector } from "./shake-detector";

export function ShakeToToss() {
  const profile = useJourneyStore((state) => state.profile);
  const [shakes, setShakes] = useState(0);

  useEffect(() => {
    if (!canSenseShake()) return;
    const isShake = createShakeDetector();
    const onMotion = (event: DeviceMotionEvent) => {
      const { x, y, z } = event.accelerationIncludingGravity ?? {};
      if (x == null || y == null || z == null) return;
      if (isShake({ x, y, z, at: event.timeStamp })) setShakes((count) => count + 1);
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, []);

  if (shakes === 0) return null;
  const data = getJourneyData();
  const firstName = profile?.name?.trim().split(/\s+/)[0];
  const throwsCaps = profile?.gender === "female";
  const words = throwsCaps
    ? { headline: firstName ? `ارمي قبعتك يا ${firstName}!` : "ارمي قبعتك!", detail: "ترمي معك" }
    : { headline: firstName ? `مبروك يا ${firstName}!` : "مبروك!", detail: "تحتفل معك" };
  return (
    <CelebrationBurst
      key={shakes}
      size="finale"
      words={{ headline: words.headline, detail: `دفعة ${data.meta.batch} ${words.detail}` }}
      collegeColor={profile ? findCollege(data, profile.collegeCode)?.color : undefined}
      throwsCaps={throwsCaps}
      seed={shakes * 131}
    />
  );
}
