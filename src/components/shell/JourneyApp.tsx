// The app shell: asks for the profile once, then shows the journey.
// Requirement: ask gender, college and degree once. Owner: stream 3 (app shell and cards).
"use client";

import { useNow } from "@/state/use-now";
import { useJourneyStore } from "@/state/journey-store";
import { Journey } from "./Journey";
import { Onboarding } from "./Onboarding";

export function JourneyApp() {
  const now = useNow();
  const profile = useJourneyStore((state) => state.profile);
  if (now === null) return null; // wait for the browser, so the saved profile is known
  if (!profile) return <Onboarding />;
  return <Journey profile={profile} now={now} />;
}
