// What changed: compares two versions of the station data (feature 48).
// Owner: stream 2 (journey engine). Stub until stream 2 implements it.
import type { Station } from "@/contracts/domain";
import type { DataChange } from "@/contracts/engine";

export function diffStations(_before: Station[], _after: Station[]): DataChange[] {
  return [];
}
