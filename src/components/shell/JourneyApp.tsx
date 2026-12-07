// The app shell: a splash while the phone's saved answers load, then the start screen once, then
// the journey, the start screen giving way to the journey like a presentation's scene change.
// Applies easy-read and the light or dark look to the whole page, and calms every animation
// when easy-read is on. In Arabic and English.
// Requirement: ask gender, college and degree once. Features 1 and 43.
// Owner: stream 3 (app shell and cards).
"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { ScreenSwap } from "@/components/motion/ScreenSwap";
import { useT } from "@/i18n/use-t";
import { applyTheme } from "@/lib/theme";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { CapIcon } from "./icons";
import { Journey } from "./Journey";
import { Onboarding } from "./Onboarding";

function Splash() {
  const t = useT();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4" aria-busy="true">
      <span className="flex size-16 animate-float items-center justify-center rounded-full bg-brand text-on-brand">
        <CapIcon className="size-9" />
      </span>
      <p className="text-lg font-bold">{t("shell.appName")}</p>
    </main>
  );
}

export function JourneyApp() {
  const now = useNow();
  const profile = useJourneyStore((state) => state.profile);
  const easyRead = useJourneyStore((state) => state.easyRead);
  const theme = useJourneyStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-easy-read", easyRead);
  }, [easyRead]);

  useEffect(() => applyTheme(theme), [theme]);

  if (now === null) return <Splash />; // wait for the browser, so the saved profile is known
  return (
    <MotionConfig reducedMotion={easyRead ? "always" : "user"}>
      <ScreenSwap screen={profile ? "journey" : "start"}>
        {profile ? <Journey profile={profile} now={now} /> : <Onboarding now={now} />}
      </ScreenSwap>
    </MotionConfig>
  );
}
