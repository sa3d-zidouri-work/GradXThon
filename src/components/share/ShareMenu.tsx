// Share and save, in the "For my family" sheet: send the family guide, open the graduation
// pass, add every date to the calendar, share a story card, continue on the phone by QR code,
// install the app for offline use, and turn celebration sounds on or off. Everything it makes
// (links, files, cards) follows the chosen language.
// Features 25, 26, 27, 30, 35 and 47.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { SoundToggle } from "@/components/moments/SoundToggle";
import { findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { InstallAppButton } from "@/pwa/InstallAppButton";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { AddToCalendar } from "./AddToCalendar";
import { ContinueOnPhone } from "./ContinueOnPhone";
import { FamilyShareButton } from "./FamilyShareButton";
import { GraduationPassButton } from "./GraduationPassButton";
import { StoryCardButton } from "./StoryCardButton";

export function ShareMenu() {
  const profile = useJourneyStore((state) => state.profile);
  const simulatedNow = useJourneyStore((state) => state.simulatedNow);
  const selectedStationId = useJourneyStore((state) => state.selectedStationId);
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const now = useNow();
  if (!profile || now === null) return null;
  const graduate = findGraduate(data, profile);

  return (
    <section aria-labelledby="share-menu-title" className="flex flex-col gap-3">
      <p id="share-menu-title" className="text-sm text-ink-quiet">
        {t("share.menuIntro")}
      </p>
      <FamilyShareButton profile={profile} />
      <GraduationPassButton profile={profile} graduate={graduate} />
      <AddToCalendar graduate={graduate} />
      <StoryCardButton profile={profile} now={now} />
      <ContinueOnPhone
        link={{
          profile,
          simulatedNow: simulatedNow ?? undefined,
          stationId: selectedStationId ?? undefined,
          language,
        }}
      />
      <InstallAppButton />
      <SoundToggle />
    </section>
  );
}
