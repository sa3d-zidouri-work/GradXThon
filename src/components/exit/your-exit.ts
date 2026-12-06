// The graduate's way out after the ceremony: their exit (from their record, or their
// gender's exit text), the exit plan with the family meeting point and safe walking path,
// and the bus ride home from that plan's stop. Feature 22. Owner: stream 7.
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { ExitPlan, ParkingLot } from "./plan-types";
import { detailKeys, findDetailText } from "./station-detail";
import type { YourBus } from "./your-bus";

export function findYourExitName(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
): string | null {
  return graduate?.stadiumExit ?? findDetailText(data, profile.gender, detailKeys.exit);
}

export function findExitPlan(data: JourneyData, exitName: string | null): ExitPlan | null {
  return data.campus.exitPlans.find((plan) => plan.exitName === exitName) ?? null;
}

/**
 * The ride home: board at the exit plan's stop and ride back to the stop that serves your lot,
 * or to the start of the line. Your own line comes first when it calls at that stop.
 */
export function findRideHome(
  data: JourneyData,
  plan: ExitPlan,
  yourBus: YourBus | null,
  lot: ParkingLot | null,
): YourBus | null {
  const lines = yourBus ? [yourBus.line, ...data.busLines.lines] : data.busLines.lines;
  for (const line of lines) {
    const pickup = line.stops.find((stop) => stop.id === plan.busStopId);
    if (!pickup) continue;
    const atYourLot = lot ? line.stops.find((stop) => stop.lotIds.includes(lot.id)) : undefined;
    const dropOff = [atYourLot, line.stops[0], line.stops.at(-1)].find(
      (stop) => stop && stop.id !== pickup.id,
    );
    if (dropOff) return { line, pickup, dropOff };
  }
  return null;
}
