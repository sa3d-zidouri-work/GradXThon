// The name tags on the 3D campus: every parking lot, the stops of your bus line and the
// station's own pins, each with the height it floats at above the ground and a rank that
// decides which tag stays when two would cover each other. A lot whose only bus stop is on
// your line is named by that stop ("موقف 900"), so it gets no second tag.
// Features 16, 21, 24. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { lotLabel } from "@/components/exit/lot-label";
import type { CampusView } from "./campus-view";
import { centerOf } from "./ground-geometry";

export interface CampusLabel {
  id: string;
  at: GroundPoint;
  /** Meters above the ground. */
  height: number;
  text: string;
  /** The graduate's own place: gold and larger. */
  isYours: boolean;
  /** Lower ranks win when tags overlap on screen: pins, your lot, your stops, other lots. */
  rank: number;
}

/** Lot names sit low, stop names just above the stop pins, place names above the gold pins. */
const lotHeight = 8;
const stopHeight = 12;
const pinHeight = 28;

const rankOf = { pin: 0, yourLot: 1, stop: 2, lot: 3 };

/** Lots that a stop of your line already names, because the stop serves only that lot. */
export function lotsNamedByYourStops(data: JourneyData, view: CampusView): Set<string> {
  const yourLine = data.busLines.lines.find((line) => line.id === view.yourLineId);
  const singleLotStops = (yourLine?.stops ?? []).filter((stop) => stop.lotIds.length === 1);
  return new Set(singleLotStops.map((stop) => stop.lotIds[0]));
}

export function getCampusLabels(data: JourneyData, view: CampusView): CampusLabel[] {
  const yourLine = data.busLines.lines.find((line) => line.id === view.yourLineId);
  const namedByStop = lotsNamedByYourStops(data, view);
  const lots = data.parking.lots
    .filter((lot) => lot.polygon.length >= 3)
    .filter((lot) => lot.id === view.yourLotId || !namedByStop.has(lot.id))
    .map((lot) => {
      const isYours = lot.id === view.yourLotId;
      return {
        id: `lot-${lot.id}`,
        at: centerOf(lot.polygon),
        height: lotHeight,
        text: isYours ? lot.name : lotLabel(data, lot.id),
        isYours,
        rank: isYours ? rankOf.yourLot : rankOf.lot,
      };
    });
  const stops = (yourLine?.stops ?? []).map((stop) => ({
    id: `stop-${stop.id}`,
    at: stop.position,
    height: stopHeight,
    text: stop.name,
    isYours: true,
    rank: rankOf.stop,
  }));
  const pins = view.pins.map((pin) => ({
    id: `pin-${pin.name}`,
    at: pin.at,
    height: pinHeight,
    text: pin.name,
    isYours: true,
    rank: rankOf.pin,
  }));
  return [...lots, ...stops, ...pins];
}
