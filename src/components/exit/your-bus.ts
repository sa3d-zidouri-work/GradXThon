// Finds the graduate's bus: the line that stops at their lot, or else the line whose stop
// is named in their pickup instruction, plus where they board and where it drops them off.
// Features 20, 24. Owner: stream 7 (campus, buses and exit).
import type { Gender, JourneyData } from "@/contracts/domain";
import type { BusLine, BusStop, ParkingLot } from "./plan-types";
import { detailKeys, findDetailText } from "./station-detail";

export interface YourBus {
  line: BusLine;
  pickup: BusStop;
  /** The last stop of the line. */
  dropOff: BusStop;
}

function firstMatch(lines: BusLine[], isPickup: (stop: BusStop) => boolean): YourBus | null {
  for (const line of lines) {
    const pickup = line.stops.find(isPickup);
    const dropOff = line.stops.at(-1);
    if (pickup && dropOff) return { line, pickup, dropOff };
  }
  return null;
}

export function findYourBus(
  data: JourneyData,
  gender: Gender,
  lot: ParkingLot | null,
): YourBus | null {
  const lines = data.busLines.lines;
  const pickupText = findDetailText(data, gender, detailKeys.pickup);
  return (
    (lot && firstMatch(lines, (stop) => stop.lotIds.includes(lot.id))) ||
    (pickupText && firstMatch(lines, (stop) => pickupText.includes(stop.name))) ||
    null
  );
}
