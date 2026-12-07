// A hidden surprise: shake the phone anywhere in the journey and the whole class throws its
// caps, with fireworks and a cheer. Feature 35 (small surprises: motion and sound), reusing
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
  return (
    <CelebrationBurst
      key={shakes}
      size="finale"
      words={{
        headline: firstName ? `ارمِ قبعتك يا ${firstName}!` : "ارمِ قبعتك!",
        detail: `دفعة ${data.meta.batch} ترمي معك`,
      }}
      collegeColor={profile ? findCollege(data, profile.collegeCode)?.color : undefined}
      seed={shakes * 131}
    />
  );
}
