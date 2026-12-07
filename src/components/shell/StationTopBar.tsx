// The bar above a station page on phones: back to the journey list, "your night in a minute"
// (stream 4) one tap away, and which station of the journey this is. Wide screens show the
// list beside the page instead. Feature 5. Owner: stream 3 (app shell and cards).
import { NightFilmButton } from "@/components/moments/night-film/NightFilmButton";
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
      <NightFilmButton look="chip" />
      <span className="font-mono text-xs text-ink-quiet" dir="ltr">
        {String(order).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
    </div>
  );
}
