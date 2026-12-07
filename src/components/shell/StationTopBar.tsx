// The bar above a station page on phones: back to the journey list, "your night in a minute"
// (stream 4) and listen to the station one tap away, and, where there is room, which station
// of the journey this is. Wide screens show the list and the tools beside the page instead.
// Features 5 and 43.
// Owner: stream 3 (app shell and cards).
import { ReadAloudButton } from "@/components/cards/ReadAloudButton";
import { NightFilmButton } from "@/components/moments/night-film/NightFilmButton";
import { ArrowStartIcon } from "./icons";

interface StationTopBarProps {
  order: number;
  total: number;
  speechText: string;
  onBack: () => void;
}

export function StationTopBar({ order, total, speechText, onBack }: StationTopBarProps) {
  return (
    <div className="flex items-center justify-between gap-2 lg:hidden">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-card ps-2 pe-4 text-sm font-semibold text-brand"
      >
        <ArrowStartIcon className="size-5" />
        رحلتي
      </button>
      <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
        <NightFilmButton look="chip" />
        <ReadAloudButton
          text={speechText}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-sm font-semibold text-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand"
        />
        <span className="font-mono text-xs text-ink-quiet max-sm:hidden" dir="ltr">
          {String(order).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
