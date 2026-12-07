// The bar above a station page on phones: back to the journey list, and how far along the
// journey this station is. Wide screens show the list beside the page instead.
// Feature 5. Owner: stream 3 (app shell and cards).
import { ArrowStartIcon } from "./icons";

interface StationTopBarProps {
  order: number;
  total: number;
  onBack: () => void;
}

export function StationTopBar({ order, total, onBack }: StationTopBarProps) {
  return (
    <div className="flex items-center justify-between gap-3 lg:hidden">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-card ps-2 pe-4 text-sm font-semibold text-brand"
      >
        <ArrowStartIcon className="size-5" />
        رحلتي
      </button>
      <div className="flex items-center gap-1" aria-label={`المحطة ${order} من ${total}`}>
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`h-1.5 rounded-full ${index + 1 === order ? "w-5 bg-brand" : "w-1.5 bg-line-strong"}`}
          />
        ))}
      </div>
    </div>
  );
}
