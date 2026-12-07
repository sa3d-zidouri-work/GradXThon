// The name a lot goes by on screen: its sign number (59, P1, 59B) when it has one, otherwise
// its Arabic name without the note in brackets, so no raw id such as "east-park" shows.
// Feature 21. Owner: stream 7 (campus, buses and exit).
import type { JourneyData } from "@/contracts/domain";
import { findLot } from "./your-lot";

const signNumber = /^[A-Z]?\d+[A-Z0-9-]*$/i;

export function lotLabel(data: JourneyData, lotId: string): string {
  if (signNumber.test(lotId)) return lotId;
  const name = findLot(data, lotId)?.name;
  return name ? name.replace(/\s*\([^)]*\)\s*$/, "") : lotId;
}
