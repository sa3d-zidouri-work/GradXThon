// The color of each parking lot on the 3D and 2D campus maps. The organizers' approved parking
// and bus map colors every lot by who parks there, the same color as the bus line that serves
// it, so each lot here takes its line's color from data/bus-lines.json; the VIP lots, which no
// shuttle serves, take that map's olive. Plain data, no 3D. Features 16, 21.
// Owner: stream 7 (campus, buses and exit).
import type { JourneyData } from "@/contracts/domain";

/** The olive of the organizers' map legend for the VIP lots ("كبار الزوار"). */
export const unservedLotColor = "#897401";

/** Lot id to the color of the bus line whose stop serves it. */
export function lotColorsByLine(data: JourneyData): Map<string, string> {
  const colors = new Map<string, string>();
  for (const line of data.busLines.lines) {
    for (const stop of line.stops) {
      for (const lotId of stop.lotIds) {
        if (!colors.has(lotId)) colors.set(lotId, line.color);
      }
    }
  }
  return colors;
}

export function lotColorOf(colors: Map<string, string>, lotId: string): string {
  return colors.get(lotId) ?? unservedLotColor;
}
