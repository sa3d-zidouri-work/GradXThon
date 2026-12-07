// The seating station without 3D (flat tier): the 2D stadium map with your route, and the
// pre-rendered view from your block or any block you tap, one at a time so it fits the card.
// Features 9 and 29. Owner: stream 5 (3D stadium and world).
"use client";

import { useState } from "react";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { gateIdFor } from "@/three/stadium/gate-lookup";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { blockLabel } from "./seat-labels";
import { SeatViewImage } from "./SeatViewImage";
import { StadiumMap2D } from "./StadiumMap2D";
import { TierSwitch } from "./TierSwitch";

interface FlatSeatingProps {
  data: JourneyData;
  profile: Profile;
  graduate: Graduate | null;
}

const tabClass = (isOn: boolean) =>
  `rounded-full px-3 py-1 text-sm font-bold ${isOn ? "bg-brand text-on-brand" : "border border-line"}`;

export function FlatSeating({ data, profile, graduate }: FlatSeatingProps) {
  const { blocks } = data.seating;
  const language = useLanguage();
  const t = useT();
  const mySeat = seatForProfile(blocks, profile, graduate);
  const [blockId, setBlockId] = useState(mySeat?.blockId ?? null);
  const [showingView, setShowingView] = useState(false);
  const block = blocks.find((candidate) => candidate.id === blockId);
  const caption =
    block && block.id === mySeat?.blockId
      ? t("stadium.yourSeatInSentence")
      : block
        ? blockLabel(block, data.colleges, language)
        : "";

  const openBlock = (tappedId: string) => {
    setBlockId(tappedId);
    setShowingView(true);
  };

  return (
    <div className="flex h-full min-h-80 flex-col gap-2 p-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5" role="tablist" aria-label={t("stadium.viewMode")}>
          <button
            type="button"
            role="tab"
            aria-selected={!showingView}
            className={tabClass(!showingView)}
            onClick={() => setShowingView(false)}
          >
            {t("stadium.mapTab")}
          </button>
          {block && (
            <button
              type="button"
              role="tab"
              aria-selected={showingView}
              className={tabClass(showingView)}
              onClick={() => setShowingView(true)}
            >
              {t("stadium.seatViewTab")}
            </button>
          )}
        </div>
        <TierSwitch />
      </div>
      {showingView && block ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SeatViewImage blockId={block.id} caption={caption} />
        </div>
      ) : (
        <StadiumMap2D
          data={data}
          collegeCode={profile.collegeCode}
          mySeat={mySeat}
          gateId={gateIdFor(data.meta.gates, graduate?.stadiumGate)}
          onBlockTap={openBlock}
        />
      )}
    </div>
  );
}
