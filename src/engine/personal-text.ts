// Personal station text. The organizers' texts name graduate fields in parentheses, such as
// "(seat_zone)". For a known graduate each name becomes their own value; for a typed profile
// with no record the parentheses are dropped. stations.json itself stays as received. The
// words around a value and the dates follow the language the texts are written in.
// Requirement: show only relevant info, name on every station. Owner: stream 2.
import type { GenderDetails, Graduate, Station } from "@/contracts/domain";
import { defaultLanguage, localeOf, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";

/** How some fields read inside a sentence; any other field shows its bare value. */
const fieldLabels: Record<string, MessageKey> = {
  seat_zone: "engine.seatZone",
  seat_row: "engine.seatRow",
  seat_number: "engine.seatNumber",
  college_order_in_march: "engine.collegeOrderInMarch",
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

function readable(field: string, value: string, timeZone: string, language: Language): string {
  // Latin digits in both languages, as everywhere else on the site.
  const shown = isoDate.test(value)
    ? formatInZone(
        zonedLocalToEpoch(value, timeZone),
        timeZone,
        { weekday: "long", day: "numeric", month: "long" },
        `${localeOf(language)}-u-nu-latn`,
      )
    : value;
  const label = fieldLabels[field];
  return label ? `${translate(language, label)} ${shown}` : shown;
}

/**
 * "(seat_row and seat_number)" becomes "(row 3 and seat 12)", in the text's language. Without
 * a graduate, or when the record lacks a named field, the whole group is dropped. Groups that
 * name no field stay.
 */
function personalizeText(
  text: string,
  facts: Map<string, string> | null,
  timeZone: string,
  language: Language,
) {
  return text.replace(parenthesizedGroup, (group, inside: string) => {
    const fields = inside.match(fieldName) ?? [];
    if (fields.length === 0) return group;
    if (!facts || fields.some((field) => !facts.has(field))) return "";
    return group.replace(fieldName, (field) =>
      readable(field, facts.get(field)!, timeZone, language),
    );
  });
}

/** The station with every text a graduate reads made personal, in the station's language. */
export function personalizeStation(
  station: Station,
  graduate: Graduate | null,
  timeZone: string,
  language: Language = defaultLanguage,
): Station {
  const facts = graduate ? factsOf(graduate) : null;
  const text = (value: string) => personalizeText(value, facts, timeZone, language);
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
