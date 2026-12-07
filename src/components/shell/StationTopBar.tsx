// The bar above a station page on phones: back to the journey list, which station of the
// journey this is, the language and light/dark switches (so they are in reach on any station),
// and "your night in a minute" (stream 4) one tap away. Wide screens show the list and its
// header beside the page instead. Feature 5; Arabic and English, light and dark mode.
// Owner: stream 3 (app shell and cards).
"use client";

import { NightFilmButton } from "@/components/moments/night-film/NightFilmButton";
import { SettingsToggles } from "@/components/settings/SettingsToggles";
import { useT } from "@/i18n/use-t";
import { ArrowStartIcon } from "./icons";

interface StationTopBarProps {
  order: number;
  total: number;
  onBack: () => void;
}

export function StationTopBar({ order, total, onBack }: StationTopBarProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-3 lg:hidden">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-card ps-2 pe-4 text-sm font-semibold text-brand"
        >
          <ArrowStartIcon className="size-5" />
          {t("shell.navJourney")}
        </button>
        <span className="font-mono text-xs text-ink-quiet" dir="ltr">
          {String(order).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <SettingsToggles />
      </div>
      <div className="flex justify-center">
        <NightFilmButton look="chip" />
      </div>
    </div>
  );
}
