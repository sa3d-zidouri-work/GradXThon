// The buttons on the 2D stadium map: zoom in, zoom out, show everything and find my seat.
// Feature 9. Owner: stream 5 (3D stadium and world).
"use client";

interface MapZoomButtonsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onFindSeat?: () => void;
}

const buttonClass =
  "min-w-9 rounded-full border border-line bg-night/80 px-2.5 py-1 text-sm font-bold backdrop-blur";

export function MapZoomButtons({ onZoomIn, onZoomOut, onReset, onFindSeat }: MapZoomButtonsProps) {
  return (
    <div className="absolute bottom-2 start-2 flex gap-1.5">
      <button type="button" className={buttonClass} onClick={onZoomIn} aria-label="تكبير">
        +
      </button>
      <button type="button" className={buttonClass} onClick={onZoomOut} aria-label="تصغير">
        −
      </button>
      <button type="button" className={buttonClass} onClick={onReset}>
        الكل
      </button>
      {onFindSeat && (
        <button type="button" className={buttonClass} onClick={onFindSeat}>
          مقعدي
        </button>
      )}
    </div>
  );
}
