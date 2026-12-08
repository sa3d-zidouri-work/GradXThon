// Share and save, under each station: open the graduation pass, add every date to the
// calendar, send the family guide, share a story card, continue on the phone by QR code,
// install the app for offline use, and turn celebration sounds on or off.
// Features 25, 26, 27, 30, 35 and 47.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { SoundToggle } from "@/components/moments/SoundToggle";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";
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
  const now = useNow();
  if (!profile || now === null) return null;
  const graduate = findGraduate(getJourneyData(), profile);

  return (
    <section
      aria-labelledby="share-menu-title"
      className="flex flex-col gap-3 rounded-[2rem] border border-line bg-card p-5 sm:p-7"
    >
      <h2 id="share-menu-title" className="text-lg font-bold">
        شارك واحفظ
      </h2>
      <GraduationPassButton profile={profile} graduate={graduate} />
      <AddToCalendar graduate={graduate} />
      <div className="grid gap-2 sm:grid-cols-2">
        <FamilyShareButton profile={profile} />
        <StoryCardButton profile={profile} now={now} />
      </div>
      <ContinueOnPhone
        link={{
          profile,
          simulatedNow: simulatedNow ?? undefined,
          stationId: selectedStationId ?? undefined,
        }}
      />
      <InstallAppButton />
      <SoundToggle />
    </section>
  );
}
