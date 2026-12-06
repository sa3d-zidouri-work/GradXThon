// What changed: compares two versions of the station data field by field, so a card can
// show an "updated" badge when the organizers change something (feature 48).
// Owner: stream 2 (journey engine).
import type { Gender, Profile, Station } from "@/contracts/domain";
import type { DataChange } from "@/contracts/engine";

/** The fields a graduate reads on a card (not the id or the source note). */
const comparedFields = [
  "order",
  "phase",
  "title",
  "question",
  "opensAt",
  "closesAt",
  "summary",
  "steps",
  "detailsByGender",
  "guests",
  "rules",
  "location",
  "bring",
  "nextDeadline",
  "links",
  "note",
] as const satisfies readonly (keyof Station)[];

/**
 * One text per leaf, keyed by its path, e.g. "detailsByGender.male.location". Lists of
 * texts become one line each; times stay epoch milliseconds, written as digits.
 */
function flatten(value: unknown, path: string, into: Record<string, string>): void {
  if (value === null || value === undefined) return;
  if (Array.isArray(value) && value.every((item) => typeof item !== "object")) {
    into[path] = value.join("\n");
  } else if (typeof value === "object") {
    for (const [key, child] of Object.entries(value)) flatten(child, `${path}.${key}`, into);
  } else {
    into[path] = String(value);
  }
}

function fieldsOf(station: Station): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const field of comparedFields) flatten(station[field], field, fields);
  return fields;
}

/** Every field that differs; a station that appears or disappears is one "station" change. */
export function diffStations(before: Station[], after: Station[]): DataChange[] {
  const beforeById = new Map(before.map((station) => [station.id, station]));
  const afterIds = new Set(after.map((station) => station.id));
  const changes: DataChange[] = [];
  for (const station of after) {
    const old = beforeById.get(station.id);
    if (!old) {
      changes.push({ stationId: station.id, field: "station", before: "", after: station.title });
      continue;
    }
    const [oldFields, newFields] = [fieldsOf(old), fieldsOf(station)];
    for (const field of new Set([...Object.keys(oldFields), ...Object.keys(newFields)])) {
      const [was, is] = [oldFields[field] ?? "", newFields[field] ?? ""];
      if (was !== is) changes.push({ stationId: station.id, field, before: was, after: is });
    }
  }
  for (const old of before) {
    if (!afterIds.has(old.id)) {
      changes.push({ stationId: old.id, field: "station", before: old.title, after: "" });
    }
  }
  return changes;
}

/** Only the changes this graduate would see: the other gender's details are left out. */
export function changesForProfile(changes: DataChange[], profile: Profile): DataChange[] {
  const otherGender: Gender = profile.gender === "male" ? "female" : "male";
  return changes.filter((change) => !change.field.startsWith(`detailsByGender.${otherGender}`));
}
