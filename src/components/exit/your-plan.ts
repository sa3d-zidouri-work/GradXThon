// Everything the exit panels and the campus scene need to know about one graduate's way in
// and out: their lot and their bus. Features 20, 21, 24. Owner: stream 7 (campus, buses and exit).
import type { Gender, JourneyData } from "@/contracts/domain";
import type { ParkingLot } from "./plan-types";
import { findYourBus, type YourBus } from "./your-bus";
import { findYourLot } from "./your-lot";

export interface YourPlan {
  lot: ParkingLot | null;
  bus: YourBus | null;
}

export function findYourPlan(data: JourneyData, gender: Gender): YourPlan {
  const lot = findYourLot(data, gender);
  return { lot, bus: findYourBus(data, gender, lot) };
}
