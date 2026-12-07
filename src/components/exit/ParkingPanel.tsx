// Parking station: the graduate's own lot, and every category's lots in the order they fill,
// with an estimate of how full each is at the moment shown (the time machine moves it).
// Features 21 (and the view for 49). Owner: stream 7 (campus, buses and exit).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { isCeremonyDay } from "./ceremony-day";
import { EstimateNote } from "./EstimateNote";
import { FillOrder } from "./FillOrder";
import { estimateLotFill } from "./lot-fill";
import { screenLocale } from "./screen-locale";
import { findCategory, findYourLot } from "./your-lot";

export function ParkingPanel({ profile, now }: StationPanelProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const lot = findYourLot(data, profile.gender);
  const yourCategory = lot && findCategory(data, lot.categoryId);
  const categories = data.parking.categories
    .filter((category) => category.fillOrder.length > 0)
    .sort((a, b) => Number(b.id === yourCategory?.id) - Number(a.id === yourCategory?.id));
  const atTime = formatInZone(
    now,
    data.meta.timeZone,
    { timeStyle: "short" },
    screenLocale(language),
  );

  return (
    <section
      aria-label={t("exit.yourParking")}
      className="flex flex-col gap-3 rounded-lg border border-line p-3"
    >
      {lot && (
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-brand px-3 py-1 text-2xl font-bold text-on-brand">
            {lot.id}
          </span>
          <div>
            <p className="font-bold">{t("exit.yourLotIs", { name: lot.name })}</p>
            {yourCategory && <p className="text-sm text-ink-quiet">{yourCategory.name}</p>}
          </div>
        </div>
      )}
      <div>
        <h3 className="font-bold">{t("exit.fillOrderTitle")}</h3>
        <p className="text-sm text-ink-quiet">
          {isCeremonyDay(data, now)
            ? t("exit.fillAtTime", { time: atTime })
            : t("exit.fillOnCeremonyDay")}
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {categories.map((category) => (
          <FillOrder
            key={category.id}
            name={category.name}
            fills={estimateLotFill(data, category, now)}
            isYours={category.id === yourCategory?.id}
          />
        ))}
      </ul>
      {data.parking.estimate && <EstimateNote />}
    </section>
  );
}
