// Small hand-made stations for engine tests, so each rule can be checked on its own,
// apart from the organizer data. Owner: stream 2 (journey engine).
import type { Station } from "@/contracts/domain";

const HOUR = 3_600_000;

/** A station open from hour `opens` to hour `closes` (hours after a fixed start). */
export function stationAt(id: string, order: number, opens: number, closes: number): Station {
  return {
    id,
    order,
    phase: "test",
    title: id,
    question: "",
    opensAt: opens * HOUR,
    closesAt: closes * HOUR,
    summary: "",
    steps: [],
    detailsByGender: { male: null, female: null },
    guests: null,
    rules: [],
    location: "",
    bring: [],
    nextDeadline: null,
    links: [],
    note: null,
    source: "test",
  };
}

export const hours = (count: number) => count * HOUR;
