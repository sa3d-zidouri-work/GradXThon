// The buttons over the stadium view: what the view shows, jump to your seat or to your
// family's view, sit in your seat on ceremony night (stream 4's "look around from your
// seat"), back to the overview, full screen and the 3D level. On a phone-wide view only the
// caption and a small full-screen icon stay over the stadium; the buttons and the 3D level
// move just below it, so the stadium stays clear. Features 12, 13, 28.
// Owner: stream 5 (3D stadium and world).
"use client";

import { LivingModelButton } from "@/components/moments/living-model/LivingModelButton";
import { SeatLookButton } from "@/components/moments/seat-look/SeatLookButton";
import type { JourneyData } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import { chairViewShot, familyViewShot } from "@/three/stadium/seat-view";
import { useStadiumView } from "@/three/stadium/stadium-view-store";
import { FullScreenButton } from "./FullScreenButton";
import { placeCaption } from "./seat-labels";
import { TierSwitch } from "./TierSwitch";

interface SeatViewControlsProps {
  data: JourneyData;
  mySeat: SeatSpot | null;
  expanded: boolean;
  onToggleExpanded: () => void;
}

const buttonClass =
  "rounded-full bg-page/80 px-3 py-1.5 text-sm font-bold text-ink backdrop-blur " +
  "pointer-coarse:min-h-11 @max-md:px-2.5 @max-md:text-xs " +
  "border border-line hover:border-brand focus-visible:outline-2 focus-visible:outline-brand";

/**
 * Wide views: one layer over the whole stadium, caption on top and buttons at the bottom.
 * Phone-wide views (the scene is a @container): the layer becomes a strip below the stadium,
 * and only its top row (caption and full-screen icon) stays over the stadium.
 */
const layerClass =
  "pointer-events-none absolute inset-0 flex flex-col justify-between p-2 " +
  "@max-md:pointer-events-auto @max-md:static @max-md:gap-1.5 @max-md:bg-page @max-md:p-1.5";
const topRowClass =
  "flex items-start justify-between gap-2 " +
  "@max-md:pointer-events-none @max-md:absolute @max-md:inset-x-0 @max-md:top-0 @max-md:p-1.5";
const buttonRowClass =
  "pointer-events-auto flex flex-wrap gap-2 " +
  "@max-md:flex-nowrap @max-md:gap-1.5 @max-md:overflow-x-auto @max-md:[scrollbar-width:none] " +
  "@max-md:*:shrink-0 @max-md:*:whitespace-nowrap";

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
    <div className={layerClass} data-seat-view-overlay>
      <div className={topRowClass}>
        <p
          className="pointer-events-auto min-w-0 rounded-lg bg-page/75 px-3 py-1 text-sm backdrop-blur @max-md:px-2 @max-md:text-xs"
          aria-live="polite"
        >
          {placeCaption(place, blocks, data.colleges, language)}
        </p>
        <div className="pointer-events-auto @max-md:hidden">
          <TierSwitch />
        </div>
        <FullScreenButton
          compact
          expanded={expanded}
          onToggle={onToggleExpanded}
          className="hidden shrink-0 @max-md:flex"
        />
      </div>
      <div className={buttonRowClass}>
        {mySeat && <SeatLookButton seat={mySeat} />}
        <LivingModelButton className={buttonClass} />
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
        <FullScreenButton
          expanded={expanded}
          onToggle={onToggleExpanded}
          className="ms-auto @max-md:hidden"
        />
      </div>
      <div className="hidden @max-md:flex">
        <TierSwitch />
      </div>
    </div>
  );
}
