// Finds the graduate's own parking lot: the lot whose number appears in their gender's
// parking instruction in stations.json. Feature 21. Owner: stream 7 (campus, buses and exit).
import type { Gender, JourneyData } from "@/contracts/domain";
import type { ParkingCategory, ParkingLot } from "./plan-types";
import { detailKeys, findDetailText, textNamesId } from "./station-detail";

export function findYourLot(data: JourneyData, gender: Gender): ParkingLot | null {
  const instruction = findDetailText(data, gender, detailKeys.parking);
  if (!instruction) return null;
  return data.parking.lots.find((lot) => textNamesId(instruction, lot.id)) ?? null;
}

export function findCategory(data: JourneyData, categoryId: string): ParkingCategory | null {
  return data.parking.categories.find((category) => category.id === categoryId) ?? null;
}

export function findLot(data: JourneyData, lotId: string): ParkingLot | null {
  return data.parking.lots.find((lot) => lot.id === lotId) ?? null;
}
