// Seating station scene: the stadium at ceremony night with the graduate's college glowing,
// their light pillar, tap-any-seat views and a full-screen mode. Your name reaches the
// screens at your moment; without 3D, the 2D map and still views. Features 9, 11 to 13,
// 29 and 45. On a phone-wide view the controls sit in a strip under the stadium.
// Owner: stream 5 (3D stadium and world).
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { StationSceneProps } from "@/contracts/scene";
import { BlockHoverLabel } from "@/components/stadium/BlockHoverLabel";
import { FlatSeating } from "@/components/stadium/FlatSeating";
import { SeatViewControls } from "@/components/stadium/SeatViewControls";
import { getJourneyData } from "@/data";
import { useLanguage, useT } from "@/i18n/use-t";
import { gateIdFor } from "./gate-lookup";
import { seatForProfile } from "./seat-layout";
import { SeatingWorld } from "./SeatingWorld";
import { useStadiumView } from "./stadium-view-store";
import { useSeatViewLink } from "./use-seat-view-link";
import { isYourMomentNow, yourMomentMessage } from "./your-moment-screens";

export function SeatingScene({ profile, graduate, tier, now }: StationSceneProps) {
  const language = useLanguage();
  const t = useT();
  // The chosen language's data, the same language as the graduate's own record, so names
  // (gate, march group) match; seats and times are the same in both languages.
  const data = getJourneyData(language);
  const [expanded, setExpanded] = useState(false);
  const namePreview = useStadiumView((state) => state.namePreview);
  const name = profile.name ?? graduate?.name;
  const collegeName = data.colleges.find((college) => college.code === profile.collegeCode)?.name;
  const showName = Boolean(name) && (namePreview || isYourMomentNow(data, graduate, now));
  const screenMessage =
    showName && name ? yourMomentMessage(name, collegeName, language) : undefined;
  const mySeat = seatForProfile(data.seating.blocks, profile, graduate);
  useSeatViewLink(data, mySeat, setExpanded);

  if (tier === "flat") return <FlatSeating data={data} profile={profile} graduate={graduate} />;

  const scene = (
    <div
      className={`@container flex flex-col ${expanded ? "fixed inset-0 z-50 bg-page" : "relative h-full w-full"}`}
      role="region"
      aria-label={t("three.stadiumIn3d")}
      data-stadium-scene
    >
      <div className="relative min-h-0 flex-1">
        <SeatingWorld
          data={data}
          tier={tier}
          collegeCode={profile.collegeCode}
          gateId={gateIdFor(data.meta.gates, graduate?.stadiumGate)}
          mySeat={mySeat}
          screenMessage={screenMessage}
        />
        <BlockHoverLabel data={data} />
      </div>
      <SeatViewControls
        data={data}
        mySeat={mySeat}
        expanded={expanded}
        onToggleExpanded={() => setExpanded(!expanded)}
      />
    </div>
  );
  // Full screen leaves the card, so the view is never clipped by the card's layout.
  return expanded ? createPortal(scene, document.body) : scene;
}
