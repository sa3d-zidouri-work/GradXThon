// The crowd curve of ceremony day (crowd.json arrival slots) as a running total: what share
// of the visitors has arrived by a moment, and the moment by which a share has arrived. It
// reads the slots once, so the simulation can ask thousands of times per second.
// Each slot spreads its share evenly until the next slot starts; the last slot ends at the
// ceremony start, as the lot fill estimate (stream 7) reads it.
// Part of "the whole night, alive" (features 21, 49). Owner: stream 4 (moments).
import type { JourneyData } from "@/contracts/domain";
import { onCeremonyDay } from "@/components/exit/ceremony-day";
import { minute } from "./night-rates";

interface Slot {
  startsAt: number;
  endsAt: number;
  share: number;
  /** Share arrived before this slot starts. */
  before: number;
}

export interface ArrivalCurve {
  /** Share of all visitors (0 to 1) who have arrived by this moment. */
  shareBy(moment: number): number;
  /** The moment by which this share of the visitors has arrived. */
  momentFor(share: number): number;
}

/** The last slot runs at least this long when the ceremony starts sooner. */
const shortestLastSlot = 30 * minute;

export function buildArrivalCurve(data: JourneyData): ArrivalCurve {
  const starts = data.crowd.arrival
    .map((slot) => ({ startsAt: onCeremonyDay(data, slot.time), share: slot.share }))
    .sort((a, b) => a.startsAt - b.startsAt);
  const slots: Slot[] = [];
  let before = 0;
  starts.forEach((slot, index) => {
    const endsAt =
      starts[index + 1]?.startsAt ??
      Math.max(data.meta.ceremonyStartsAt, slot.startsAt + shortestLastSlot);
    slots.push({ ...slot, endsAt, before });
    before += slot.share;
  });
  const total = before;

  const shareBy = (moment: number) => {
    let arrived = 0;
    for (const slot of slots) {
      const progress = (moment - slot.startsAt) / (slot.endsAt - slot.startsAt);
      arrived += slot.share * Math.min(Math.max(progress, 0), 1);
    }
    return arrived;
  };

  const momentFor = (share: number) => {
    const wanted = Math.min(Math.max(share, 0), 1) * total;
    const slot = slots.find((each) => wanted <= each.before + each.share) ?? slots.at(-1);
    if (!slot) return data.meta.ceremonyStartsAt;
    const progress = slot.share === 0 ? 0 : (wanted - slot.before) / slot.share;
    return slot.startsAt + Math.min(Math.max(progress, 0), 1) * (slot.endsAt - slot.startsAt);
  };

  return { shareBy, momentFor };
}
