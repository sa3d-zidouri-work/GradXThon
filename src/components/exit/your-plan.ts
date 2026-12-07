// Everything the exit panels and the campus scene need to know about one graduate's way in
// and out: their lot, their bus, their walk to the gate and their exit plan. The plan is found
// in the Arabic source, where the organizers' instructions name stops and exits exactly as the
// other files do, then read back by id from the data in the chosen language.
// Features 18, 20 to 24. Owner: stream 7 (campus, buses and exit).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import type { ArrivalPlan, ExitPlan, ParkingLot } from "./plan-types";
import { findYourBus, type YourBus } from "./your-bus";
import { findExitPlan, findYourExitName } from "./your-exit";
import { findLot, findYourLot } from "./your-lot";

export interface YourPlan {
  lot: ParkingLot | null;
  bus: YourBus | null;
  arrival: ArrivalPlan | null;
  exit: ExitPlan | null;
}

/** The same bus, its stops worded in the chosen language. */
function busIn(data: JourneyData, bus: YourBus | null): YourBus | null {
  const line = bus && data.busLines.lines.find((each) => each.id === bus.line.id);
  if (!bus || !line) return bus;
  const stop = (id: string) => line.stops.find((each) => each.id === id);
  return {
    line,
    pickup: stop(bus.pickup.id) ?? bus.pickup,
    dropOff: stop(bus.dropOff.id) ?? bus.dropOff,
  };
}

/** The Arabic source when data is its English wording; any other data is its own source. */
function sourceOf(data: JourneyData): JourneyData {
  return data === getJourneyData("en") ? getJourneyData() : data;
}

export function findYourPlan(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null = null,
): YourPlan {
  const source = sourceOf(data);
  const sourceGraduate = graduate && source.graduates.find((each) => each.id === graduate.id);
  const lot = findYourLot(source, profile.gender);
  const exit = findExitPlan(source, findYourExitName(source, profile, sourceGraduate ?? graduate));
  const exitIndex = exit ? source.campus.exitPlans.indexOf(exit) : -1;
  return {
    lot: lot && (findLot(data, lot.id) ?? lot),
    bus: busIn(data, findYourBus(source, profile.gender, lot)),
    arrival: data.campus.arrivalPlans.find((plan) => plan.gender === profile.gender) ?? null,
    exit: exitIndex >= 0 ? (data.campus.exitPlans[exitIndex] ?? exit) : null,
  };
}
