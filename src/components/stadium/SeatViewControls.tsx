// The buttons over the stadium view: what the view shows, jump to your seat or to your
// family's view, sit in your seat on ceremony night (stream 4's "look around from your
// seat"), back to the overview, full screen and the 3D level. Features 12, 13, 28.
// Owner: stream 5 (3D stadium and world).
"use client";

import { SeatLookButton } from "@/components/moments/seat-look/SeatLookButton";
import type { JourneyData } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import { chairViewShot, familyViewShot } from "@/three/stadium/seat-view";
import { useStadiumView } from "@/three/stadium/stadium-view-store";
import { placeCaption } from "./seat-labels";
import { TierSwitch } from "./TierSwitch";

interface SeatViewControlsProps {
  data: JourneyData;
  mySeat: SeatSpot | null;
  expanded: boolean;
  onToggleExpanded: () => void;
}

const buttonClass =
  "rounded-full bg-page/80 px-3 py-1.5 text-sm font-bold text-ink backdrop-blur pointer-coarse:min-h-11 " +
  "border border-line hover:border-brand focus-visible:outline-2 focus-visible:outline-brand";

export function SeatViewControls({
  data,
  mySeat,
  expanded,
  onToggleExpanded,
}: SeatViewControlsProps) {
  const place = useStadiumView((state) => state.place);
  const showView = useStadiumView((state) => state.showView);
  const showOverview = useStadiumView((state) => state.showOverview);
  const { blocks, stage } = data.seating;
  const language = useLanguage();
  const t = useT();

  const openMySeat = () => {
    if (!mySeat) return;
    const { blockId, row, number } = mySeat;
    showView(chairViewShot(mySeat, stage), { kind: "chair", blockId, row, number, isYours: true });
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2"
      data-seat-view-overlay
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p
          className="pointer-events-auto rounded-lg bg-page/75 px-3 py-1 text-sm backdrop-blur"
          aria-live="polite"
        >
          {placeCaption(place, blocks, data.colleges, language)}
        </p>
        <div className="pointer-events-auto">
          <TierSwitch />
        </div>
      </div>
      <div className="pointer-events-auto flex flex-wrap gap-2">
        {mySeat && <SeatLookButton seat={mySeat} />}
        {mySeat && (
          <button type="button" className={buttonClass} onClick={openMySeat}>
            {t("stadium.viewFromMySeat")}
          </button>
        )}
        {mySeat && (
          <button
            type="button"
            className={buttonClass}
            onClick={() => showView(familyViewShot(mySeat), { kind: "family" })}
          >
            {t("stadium.familyView")}
          </button>
        )}
        {place && (
          <button type="button" className={buttonClass} onClick={showOverview}>
            {t("stadium.overview")}
          </button>
        )}
        <button
          type="button"
          className={`${buttonClass} ms-auto`}
          onClick={onToggleExpanded}
          aria-pressed={expanded}
        >
          {expanded ? t("stadium.exitFullScreen") : t("stadium.fullScreen")}
        </button>
      </div>
    </div>
  );
}
