// Turns an engine change ("detailsByGender.male.location", "closesAt" as epoch digits) into
// words a graduate reads: an Arabic field name and dates written out.
// Feature 48. Owner: stream 3 (app shell and cards).
import type { DataChange } from "@/contracts/engine";
import { formatInZone } from "@/lib/time-zone";
import { changedFieldLabels } from "./card-text";
import { detailLabels } from "./detail-labels";

export interface ChangeInWords {
  label: string;
  before: string;
  after: string;
}

const epochDigits = /^\d{12,}$/;

export function describeChange(change: DataChange, timeZone: string): ChangeInWords {
  const path = change.field.split(".");
  const label = detailLabels[path[path.length - 1]] ?? changedFieldLabels[path[0]] ?? change.field;
  const inWords = (value: string) =>
    epochDigits.test(value)
      ? formatInZone(Number(value), timeZone, { dateStyle: "medium", timeStyle: "short" })
      : value;
  return { label, before: inWords(change.before), after: inWords(change.after) };
}
