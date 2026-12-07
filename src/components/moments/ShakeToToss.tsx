// A hidden surprise: shake the phone anywhere in the journey and the whole class throws its
// caps, with fireworks and a cheer. Feature 35 (small surprises: motion and sound), reusing
// the finale celebration (feature 19). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useState } from "react";
import { findCollege } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { CelebrationBurst } from "./CelebrationBurst";
import { canSenseShake } from "./motion-permission";
import { createShakeDetector } from "./shake-detector";

export function ShakeToToss() {
  const profile = useJourneyStore((state) => state.profile);
  const [shakes, setShakes] = useState(0);
  const data = useJourneyData();
  const t = useT();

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
  const firstName = profile?.name?.trim().split(/\s+/)[0];
  return (
    <CelebrationBurst
      key={shakes}
      size="finale"
      words={{
        headline: firstName ? t("moments.tossNamed", { name: firstName }) : t("moments.toss"),
        detail: t("moments.tossDetail", { batch: data.meta.batch }),
      }}
      collegeColor={profile ? findCollege(data, profile.collegeCode)?.color : undefined}
      seed={shakes * 131}
    />
  );
}
