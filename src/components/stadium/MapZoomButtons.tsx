// The buttons on the 2D stadium map: zoom in, zoom out, show everything and find my seat.
// Feature 9. Owner: stream 5 (3D stadium and world).
"use client";

import { useT } from "@/i18n/use-t";

interface MapZoomButtonsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onFindSeat?: () => void;
}

const buttonClass =
  "min-w-9 rounded-full border border-line bg-page/80 px-2.5 py-1 text-sm font-bold backdrop-blur";

export function MapZoomButtons({ onZoomIn, onZoomOut, onReset, onFindSeat }: MapZoomButtonsProps) {
  const t = useT();
  return (
    <div className="absolute bottom-2 start-2 flex gap-1.5">
      <button
        type="button"
        className={buttonClass}
        onClick={onZoomIn}
        aria-label={t("stadium.zoomIn")}
      >
        +
      </button>
      <button
        type="button"
        className={buttonClass}
        onClick={onZoomOut}
        aria-label={t("stadium.zoomOut")}
      >
        −
      </button>
      <button type="button" className={buttonClass} onClick={onReset}>
        {t("stadium.showAll")}
      </button>
      {onFindSeat && (
        <button type="button" className={buttonClass} onClick={onFindSeat}>
          {t("stadium.mySeat")}
        </button>
      )}
    </div>
  );
}
