// Personal station text. The organizers' texts name graduate fields in parentheses, such as
// "(seat_zone)". For a known graduate each name becomes their own value; for a typed profile
// with no record the parentheses are dropped. stations.json itself stays as received.
// Requirement: show only relevant info, name on every station. Owner: stream 2.
import type { GenderDetails, Graduate, Station } from "@/contracts/domain";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";

/** How some fields read inside a sentence; any other field shows its bare value. */
const fieldLabels: Record<string, string> = {
  seat_zone: "المنطقة",
  seat_row: "الصف",
  seat_number: "المقعد",
  college_order_in_march: "الكلية رقم",
};

/** A group in parentheses, with the space before it. */
const parenthesizedGroup = /\s*\(([^()]*)\)/g;
/** A field name as the organizers write it: lowercase words joined by underscores. */
const fieldName = /[a-z]+(?:_[a-z]+)+/g;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

const snakeCase = (key: string) => key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

/** The graduate's facts under the organizers' field names: seat.zone becomes seat_zone. */
function factsOf(graduate: Graduate): Map<string, string> {
  const facts = new Map<string, string>();
  const add = (key: string, value: unknown) => {
    if (value !== null && typeof value === "object") {
      for (const [childKey, child] of Object.entries(value)) add(`${key}_${childKey}`, child);
    } else {
      facts.set(snakeCase(key), String(value));
    }
  };
  for (const [key, value] of Object.entries(graduate)) add(key, value);
  return facts;
}

function readable(field: string, value: string, timeZone: string): string {
  const shown = isoDate.test(value)
    ? formatInZone(zonedLocalToEpoch(value, timeZone), timeZone, {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : value;
  const label = fieldLabels[field];
  return label ? `${label} ${shown}` : shown;
}

/**
 * "(seat_row وseat_number)" becomes "(الصف 3 والمقعد 12)". Without a graduate, or when the
 * record lacks a named field, the whole group is dropped. Groups that name no field stay.
 */
function personalizeText(text: string, facts: Map<string, string> | null, timeZone: string) {
  return text.replace(parenthesizedGroup, (group, inside: string) => {
    const fields = inside.match(fieldName) ?? [];
    if (fields.length === 0) return group;
    if (!facts || fields.some((field) => !facts.has(field))) return "";
    return group.replace(fieldName, (field) => readable(field, facts.get(field)!, timeZone));
  });
}

/** The station with every text a graduate reads made personal. */
export function personalizeStation(
  station: Station,
  graduate: Graduate | null,
  timeZone: string,
): Station {
  const facts = graduate ? factsOf(graduate) : null;
  const text = (value: string) => personalizeText(value, facts, timeZone);
  const texts = (values: string[]) => values.map(text);
  const details = (values: GenderDetails | null): GenderDetails | null =>
    values &&
    Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        Array.isArray(value) ? texts(value) : text(value),
      ]),
    );
  return {
    ...station,
    title: text(station.title),
    question: text(station.question),
    summary: text(station.summary),
    steps: texts(station.steps),
    detailsByGender: {
      male: details(station.detailsByGender.male),
      female: details(station.detailsByGender.female),
    },
    rules: texts(station.rules),
    location: text(station.location),
    bring: texts(station.bring),
    note: station.note && text(station.note),
  };
}
