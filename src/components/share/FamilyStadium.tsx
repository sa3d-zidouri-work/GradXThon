// The stadium as the family will see it: the live 3D from the guest stands, looking down at
// their graduate's chair on the field, where the gold light pillar rises. Tapping a seat
// looks from there; one button brings back the view from the stands. Without 3D, the flat
// seating map. In Arabic or English.
// Feature 25 (family share link), with the seating 3D of features 12 and 45. Owner: stream 4.
"use client";

import { useEffect, useEffectEvent } from "react";
import type { Graduate, Profile } from "@/contracts/domain";
import { FlatSeating } from "@/components/stadium/FlatSeating";
import { getJourneyData } from "@/data";
import { useLanguage, useT } from "@/i18n/use-t";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { familyViewShot } from "@/three/stadium/seat-view";
import { SeatingWorld } from "@/three/stadium/SeatingWorld";
import { useStadiumView } from "@/three/stadium/stadium-view-store";
import { useDeviceTier } from "@/three/world/device-tier";

interface FamilyStadiumProps {
  profile: Profile;
  graduate: Graduate | null;
}

export function FamilyStadium({ profile, graduate }: FamilyStadiumProps) {
  const language = useLanguage();
  const t = useT();
  const tier = useDeviceTier();
  const data = getJourneyData(language);
  const mySeat = seatForProfile(data.seating.blocks, profile, graduate);
  const place = useStadiumView((state) => state.place);
  const showView = useStadiumView((state) => state.showView);
  const showOverview = useStadiumView((state) => state.showOverview);
  const showFamilyView = () => mySeat && showView(familyViewShot(mySeat), { kind: "family" });

  const openFamilyView = useEffectEvent(showFamilyView);

  // Opens once on the view from the stands (the page re-renders every second, which must not
  // undo a seat the family tapped), and leaves the shared stadium view as it found it.
  useEffect(() => {
    openFamilyView();
    return showOverview;
  }, [showOverview]);

  if (tier === "flat") return <FlatSeating data={data} profile={profile} graduate={graduate} />;

  return (
    <div
      role="region"
      aria-label={t("three.stadiumIn3d")}
      className="relative h-80 overflow-hidden rounded-2xl border border-line sm:h-96"
    >
      <SeatingWorld data={data} tier={tier} collegeCode={profile.collegeCode} mySeat={mySeat} />
      {mySeat && place?.kind !== "family" && (
        <button
          type="button"
          onClick={showFamilyView}
          className="absolute start-3 bottom-3 rounded-full bg-card/90 px-4 py-2 text-sm font-semibold shadow backdrop-blur"
        >
          {t("share.viewBack")}
        </button>
      )}
    </div>
  );
}
