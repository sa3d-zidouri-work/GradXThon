// Parking station: the graduate's own lot, then every category's lots in the order to try
// them on ceremony day. Feature 21. Owner: stream 7 (campus, buses and exit).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { LotOrder } from "./LotOrder";
import { findCategory, findYourLot } from "./your-lot";

export function ParkingPanel({ profile }: StationPanelProps) {
  const data = getJourneyData();
  const lot = findYourLot(data, profile.gender);
  const yourCategory = lot && findCategory(data, lot.categoryId);
  const categories = data.parking.categories
    .filter((category) => category.fillOrder.length > 0)
    .sort((a, b) => Number(b.id === yourCategory?.id) - Number(a.id === yourCategory?.id));

  return (
    <section aria-label="مواقفك" className="flex flex-col gap-4">
      {lot && (
        <div className="flex items-center gap-3 rounded-2xl bg-brand p-4 text-on-brand">
          <span className="rounded-xl bg-on-brand/10 px-3 py-1 text-2xl font-bold">{lot.id}</span>
          <div>
            <p className="font-bold">موقفك: {lot.name}</p>
            {yourCategory && <p className="text-sm text-on-brand/80">{yourCategory.name}</p>}
          </div>
        </div>
      )}
      <div>
        <h3 className="font-bold">مواقف كل فئة بالترتيب</h3>
        <p className="text-sm text-ink-quiet">إذا امتلأ موقف فانتقل إلى التالي في السهم.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {categories.map((category) => (
          <LotOrder
            key={category.id}
            name={category.name}
            lotIds={category.fillOrder}
            isYours={category.id === yourCategory?.id}
          />
        ))}
      </ul>
    </section>
  );
}
