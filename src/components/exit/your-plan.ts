// Everything the exit panels and the campus scene need to know about one graduate's way in
// and out: their lot, their bus, their walk to the gate and their exit plan.
// Features 18, 20 to 24. Owner: stream 7 (campus, buses and exit).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { ArrivalPlan, ExitPlan, ParkingLot } from "./plan-types";
import { findYourBus, type YourBus } from "./your-bus";
import { findExitPlan, findYourExitName } from "./your-exit";
import { findYourLot } from "./your-lot";

export interface YourPlan {
  lot: ParkingLot | null;
  bus: YourBus | null;
  arrival: ArrivalPlan | null;
  exit: ExitPlan | null;
}

export function findYourPlan(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null = null,
): YourPlan {
  const lot = findYourLot(data, profile.gender);
  return {
    lot,
    bus: findYourBus(data, profile.gender, lot),
    arrival: data.campus.arrivalPlans.find((plan) => plan.gender === profile.gender) ?? null,
    exit: findExitPlan(data, findYourExitName(data, profile, graduate)),
  };
}
