// Estimates how full each lot is at a given moment on ceremony day: cars arrive along the
// crowd curve in crowd.json and fill each category's lots in its fill order. Every number
// here is an estimate; the living night uses it to park cars and shows no percentages.
// Feature 21. Owner: stream 7 (campus, buses and exit).
import type { JourneyData } from "@/contracts/domain";
import { isCeremonyDay, onCeremonyDay } from "./ceremony-day";
import type { ParkingCategory } from "./plan-types";
import { findLot } from "./your-lot";

const lastSlotMs = 30 * 60 * 1000;

export interface LotFill {
  lotId: string;
  /** 0 = empty, 1 = full; null when the lot's capacity is unknown. */
  share: number | null;
}

/** Share of the day's visitors who have arrived by this moment (0 on any other day). */
export function arrivedShare(data: JourneyData, now: number): number {
  if (!isCeremonyDay(data, now)) return 0;
  const slots = data.crowd.arrival
    .map((slot) => ({ start: onCeremonyDay(data, slot.time), share: slot.share }))
    .sort((a, b) => a.start - b.start);
  return slots.reduce((arrived, slot, index) => {
    const end =
      slots[index + 1]?.start ?? Math.max(data.meta.ceremonyStartsAt, slot.start + lastSlotMs);
    const progress = Math.min(Math.max((now - slot.start) / (end - slot.start), 0), 1);
    return arrived + slot.share * progress;
  }, 0);
}

/** Cars this category expects: its slice of all cars, by its share of known capacity. */
function expectedCars(data: JourneyData, category: ParkingCategory): number | null {
  if (category.capacity === null) return null;
  const knownCapacity = data.parking.categories.reduce(
    (sum, candidate) => sum + (candidate.capacity ?? 0),
    0,
  );
  return (data.crowd.cars * category.capacity) / knownCapacity;
}

export function estimateLotFill(
  data: JourneyData,
  category: ParkingCategory,
  now: number,
): LotFill[] {
  const cars = expectedCars(data, category);
  const evenShare = category.capacity && category.capacity / category.fillOrder.length;
  let carsLeft = cars === null ? 0 : cars * arrivedShare(data, now);
  return category.fillOrder.map((lotId) => {
    const capacity = findLot(data, lotId)?.capacity ?? evenShare;
    if (cars === null || !capacity) return { lotId, share: null };
    const parked = Math.min(carsLeft, capacity);
    carsLeft -= parked;
    return { lotId, share: parked / capacity };
  });
}

/** The estimated fill of every lot that sits in a category's fill order, by lot id. */
export function estimateAllLotFills(data: JourneyData, now: number): Map<string, number | null> {
  const fills = new Map<string, number | null>();
  for (const category of data.parking.categories) {
    for (const fill of estimateLotFill(data, category, now)) fills.set(fill.lotId, fill.share);
  }
  return fills;
}
